import { ApplicationReviewScreen } from "@/components/features/application/ApplicationReviewScreen";
import { RequirePermission } from "@/components/layout/RequirePermission";

export default function ApplicationReviewPage() {
  return (
    <RequirePermission anyOf={["application:own"]}>
      <ApplicationReviewScreen />
    </RequirePermission>
  );
}
