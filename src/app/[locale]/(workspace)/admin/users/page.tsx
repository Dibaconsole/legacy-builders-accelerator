import { UsersManager } from "@/components/features/admin/UsersManager";
import { titled } from "@/i18n/server";

export const generateMetadata = titled((t) => t.admin.users);

export default function AdminUsersPage() {
  return <UsersManager />;
}
