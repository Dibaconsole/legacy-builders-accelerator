import { SprintsOverview } from "@/components/features/sprints/SprintsOverview";
import { RequirePermission } from "@/components/layout/RequirePermission";

export default function SprintsPage() {
  return (
    <RequirePermission anyOf={["founder:workspace"]}>
      <SprintsOverview />
    </RequirePermission>
  );
}
