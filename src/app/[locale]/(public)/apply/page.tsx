import { ApplyLanding } from "@/components/features/application/ApplyLanding";
import { Container } from "@/components/ui";
import { titled } from "@/i18n/server";

export const generateMetadata = titled((t) => t.apply.landingTitle);

export default function ApplyPage() {
  return (
    <Container className="max-w-4xl py-14">
      <ApplyLanding />
    </Container>
  );
}
