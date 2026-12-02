import { AdminOverview } from "@/components/features/admin/AdminOverview";
import { titled } from "@/i18n/server";

export const generateMetadata = titled((t) => t.admin.title);

export default function AdminPage() {
  return <AdminOverview />;
}
