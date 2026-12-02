import { SignInForm } from "@/components/features/auth/SignInForm";
import { Container } from "@/components/ui";
import { titled } from "@/i18n/server";

export const generateMetadata = titled((t) => t.auth.signInTitle);

export default async function SignInPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  // Only accept internal, locale-less paths.
  const safeNext = next && next.startsWith("/") && !next.startsWith("//") ? next : undefined;
  return (
    <Container className="flex justify-center py-16">
      <SignInForm next={safeNext} />
    </Container>
  );
}
