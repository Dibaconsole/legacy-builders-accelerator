import { ForgotPasswordForm } from "@/components/features/auth/ForgotPasswordForm";
import { Container } from "@/components/ui";
import { titled } from "@/i18n/server";

export const generateMetadata = titled((t) => t.auth.resetTitle);

export default function ForgotPasswordPage() {
  return (
    <Container className="flex justify-center py-16">
      <ForgotPasswordForm />
    </Container>
  );
}
