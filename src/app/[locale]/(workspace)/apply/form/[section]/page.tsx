import { ApplicationFormScreen } from "@/components/features/application/ApplicationFormScreen";
import { RequirePermission } from "@/components/layout/RequirePermission";

export default async function ApplicationSectionPage({ params }: { params: Promise<{ locale: string; section: string }> }) {
  const { section } = await params;
  return (
    <RequirePermission anyOf={["application:own"]}>
      <ApplicationFormScreen section={section} />
    </RequirePermission>
  );
}
