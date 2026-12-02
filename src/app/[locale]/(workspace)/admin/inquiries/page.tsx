import { InquiriesList } from "@/components/features/admin/InquiriesList";
import { titled } from "@/i18n/server";

export const generateMetadata = titled((t) => t.admin.inquiries);

export default function AdminInquiriesPage() {
  return <InquiriesList />;
}
