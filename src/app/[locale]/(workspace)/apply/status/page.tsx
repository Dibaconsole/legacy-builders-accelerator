import { ApplicationStatusScreen } from "@/components/features/application/ApplicationStatusScreen";
import { RequirePermission } from "@/components/layout/RequirePermission";

export default async function ApplicationStatusPage({ searchParams }: { searchParams: Promise<{ submitted?: string }> }) {
  const { submitted } = await searchParams;
  return (
    <RequirePermission anyOf={["application:own"]}>
      <ApplicationStatusScreen submitted={!!submitted} />
    </RequirePermission>
  );
}
