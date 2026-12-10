import { ResetPasswordForm } from "@/components/features/auth/ResetPasswordForm";
import { Container } from "@/components/ui";
import { titled } from "@/i18n/server";

export const generateMetadata = titled((t) => t.auth.resetTitle);

export default async function ResetPasswordPage({ searchParams }: { searchParams: Promise<{ token?: string; email?: string }> }) {
  const { token, email } = await searchParams;
  return (
    <Container className="flex justify-center py-16">
      <ResetPasswordForm token={token} email={email} />
    </Container>
  );
}
