import { CurriculumEditor } from "@/components/features/admin/CurriculumEditor";
import { titled } from "@/i18n/server";

export const generateMetadata = titled((t) => t.admin.curriculum);

export default function AdminCurriculumPage() {
  return <CurriculumEditor />;
}
