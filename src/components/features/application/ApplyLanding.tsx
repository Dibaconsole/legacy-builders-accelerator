"use client";

import { Reveal, Stagger, StaggerItem } from "@/components/motion";
import { Photo } from "@/components/shared/Photo";
import { Alert, Button, ButtonLink, Card, NumberedList, PageHeader, Skeleton } from "@/components/ui";
import { routes } from "@/config/routes";
import { images } from "@/data/images";
import { useI18n } from "@/hooks/useI18n";
import { useNavigate } from "@/hooks/useNavigate";
import { useSession } from "@/hooks/useSession";
import { startApplication } from "@/store/actions/application.actions";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { selectActiveApplication, selectCohorts } from "@/store/selectors";

/** "Apply" landing: open cohorts, what will be asked, and start / resume / status actions. */
export function ApplyLanding() {
  const { t, href, date } = useI18n();
  const { user, can, hydrated } = useSession();
  const app = useAppSelector(selectActiveApplication);
  const open = useAppSelector(selectCohorts).filter((c) => c.status === "ADMISSIONS_OPEN");
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const actions = !hydrated ? (
    <Skeleton className="h-12 w-56" />
  ) : user ? (
    app && app.status !== "DRAFT" ? (
      <ButtonLink href={href(routes.applyStatus)} size="lg">
        {t.apply.viewStatus}
      </ButtonLink>
    ) : can("application:own") ? (
      <Button size="lg" onClick={async () => navigate(await dispatch(startApplication()))}>
        {app ? t.apply.resume : t.apply.start}
      </Button>
    ) : null
  ) : (
    <>
      <ButtonLink href={href(routes.signUp)} size="lg">
        {t.apply.start}
      </ButtonLink>
      <ButtonLink href={href(routes.signIn)} variant="secondary" size="lg">
        {t.nav.signIn}
      </ButtonLink>
    </>
  );

  return (
    <>
      <Reveal>
        <PageHeader title={t.apply.landingTitle} lead={t.apply.landingLead} eyebrow={t.nav.apply} />
      </Reveal>
      <Reveal delay={0.1}>
        <Photo
          src={images.buildingTogether}
          alt={t.home.images.hero}
          position="30% 50%"
          preload
          className="mb-8 aspect-[21/9] w-full rounded-2xl"
          sizes="(min-width: 896px) 896px, 100vw"
        />
      </Reveal>
      {open.length === 0 ? (
        <Alert>{t.apply.noCohort}</Alert>
      ) : (
        <Stagger className="grid gap-4 sm:grid-cols-2">
          {open.map((c) => (
            <StaggerItem key={c.id}>
              <Card className="border-forest-600">
                <p className="eyebrow">{t.admin.cohortStatus.ADMISSIONS_OPEN}</p>
                <h2 className="mt-1 text-xl font-semibold text-forest-900">{c.name}</h2>
                <p className="mt-2 text-sm text-charcoal-700">
                  {t.program.deadline}: <strong>{date(c.deadline)}</strong>
                </p>
              </Card>
            </StaggerItem>
          ))}
        </Stagger>
      )}
      <Reveal delay={0.15}>
        <Card className="mt-8">
          <h2 className="text-xl font-semibold text-forest-900">{t.apply.whatYouNeed}</h2>
          <NumberedList items={t.apply.sectionsShort} className="mt-4 grid gap-2 space-y-0 sm:grid-cols-2" />
          <div className="mt-8 flex flex-wrap gap-3">{actions}</div>
        </Card>
      </Reveal>
    </>
  );
}
