import { SignUpForm } from "@/components/features/auth/SignUpForm";
import { Container } from "@/components/ui";
import { titled } from "@/i18n/server";

export const generateMetadata = titled((t) => t.auth.signUpTitle);

export default function SignUpPage() {
  return (
    <Container className="flex justify-center py-16">
      <SignUpForm />
    </Container>
  );
}
