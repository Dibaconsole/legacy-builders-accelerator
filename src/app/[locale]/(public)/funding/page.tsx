import { InquiryForm } from "@/components/features/inquiry/InquiryForm";
import { Reveal, Stagger, StaggerItem } from "@/components/motion";
import { Alert, Card, Container, PageHeader, SectionTitle } from "@/components/ui";
import { getPageI18n, titled, type PageProps } from "@/i18n/server";

export const generateMetadata = titled((t) => t.funding.title);

export default async function FundingPage({ params }: PageProps) {
  const { t } = await getPageI18n(params);
  const f = t.funding;
  return (
    <Container className="py-14">
      <Reveal>
        <PageHeader title={f.title} lead={f.lead} eyebrow={t.nav.funding} />
      </Reveal>
      <SectionTitle>{f.pathwaysTitle}</SectionTitle>
      <Alert variant="warn" className="mt-3">
        {f.pathwaysNote}
      </Alert>
      <Stagger inView className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {f.pathways.map(([name, body]) => (
          <StaggerItem key={name}>
            <Card className="h-full">
              <h3 className="text-lg font-semibold text-forest-900">{name}</h3>
              <p className="mt-1 text-sm text-charcoal-700">{body}</p>
            </Card>
          </StaggerItem>
        ))}
      </Stagger>
      <p className="mt-6 text-sm font-medium text-forest-800">{f.consent}</p>
      <Reveal inView>
        <Card className="mt-10">
          <h2 className="text-2xl font-semibold text-forest-900">{f.investorTitle}</h2>
          <p className="mb-5 mt-2 text-charcoal-700">{f.investorLead}</p>
          <InquiryForm type="INVESTOR" />
        </Card>
      </Reveal>
    </Container>
  );
}
