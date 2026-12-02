import { CohortsManager } from "@/components/features/admin/CohortsManager";
import { titled } from "@/i18n/server";

export const generateMetadata = titled((t) => t.admin.cohorts);

export default function AdminCohortsPage() {
  return <CohortsManager />;
}
