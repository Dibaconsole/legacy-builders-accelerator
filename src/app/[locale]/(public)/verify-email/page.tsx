import { VerifyEmailResult } from "@/components/features/auth/VerifyEmailResult";
import { Container } from "@/components/ui";
import { titled } from "@/i18n/server";

export const generateMetadata = titled((t) => t.auth.verifyTitle);

export default async function VerifyEmailPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const { status } = await searchParams;
  return (
    <Container className="flex justify-center py-16">
      <VerifyEmailResult ok={status === "ok"} />
    </Container>
  );
}
