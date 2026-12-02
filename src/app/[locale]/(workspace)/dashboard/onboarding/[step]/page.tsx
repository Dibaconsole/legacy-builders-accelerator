import { OnboardingStepForm } from "@/components/features/founder/OnboardingStepForm";
import { RequirePermission } from "@/components/layout/RequirePermission";

export default async function OnboardingStepPage({ params }: { params: Promise<{ locale: string; step: string }> }) {
  const { step } = await params;
  return (
    <RequirePermission anyOf={["founder:workspace"]}>
      <OnboardingStepForm step={step} />
    </RequirePermission>
  );
}
