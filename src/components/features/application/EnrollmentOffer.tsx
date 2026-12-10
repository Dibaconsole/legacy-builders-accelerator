"use client";

import { useState, type FormEvent } from "react";
import { Reveal } from "@/components/motion";
import { Button, Card, Checkbox } from "@/components/ui";
import { routes } from "@/config/routes";
import { useI18n } from "@/hooks/useI18n";
import { useNavigate } from "@/hooks/useNavigate";
import { enroll } from "@/store/actions/application.actions";
import { useAppDispatch } from "@/store/hooks";

/** Acceptance card: agree to the program agreement and code of conduct, then enroll. */
export function EnrollmentOffer() {
  const { t } = useI18n();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const [program, setProgram] = useState(false);
  const [conduct, setConduct] = useState(false);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!program || !conduct) return;
    if (await dispatch(enroll())) navigate(routes.dashboard);
  };

  return (
    <Reveal>
      <Card className="mt-6 border-forest-600 bg-forest-50">
        <h2 className="text-2xl font-semibold text-forest-900">{t.apply.acceptedTitle}</h2>
        <p className="mt-2 text-charcoal-700">{t.apply.acceptedBody}</p>
        <form onSubmit={onSubmit} className="mt-5 space-y-3">
          <Checkbox required checked={program} onCheckedChange={setProgram} label={t.apply.agreeProgram} />
          <Checkbox required checked={conduct} onCheckedChange={setConduct} label={t.apply.agreeConduct} />
          <Button type="submit" variant="gold" disabled={!program || !conduct}>
            {t.apply.enroll}
          </Button>
        </form>
      </Card>
    </Reveal>
  );
}
