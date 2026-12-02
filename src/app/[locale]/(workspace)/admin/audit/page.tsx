import { AuditLog } from "@/components/features/admin/AuditLog";
import { titled } from "@/i18n/server";

export const generateMetadata = titled((t) => t.admin.audit);

export default function AdminAuditPage() {
  return <AuditLog />;
}
