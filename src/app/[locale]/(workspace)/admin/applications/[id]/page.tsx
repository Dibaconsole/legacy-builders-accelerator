import { ApplicationDetail } from "@/components/features/admissions/ApplicationDetail";
import { titled } from "@/i18n/server";

export const generateMetadata = titled((t) => t.admin.applications);

export default async function AdminApplicationPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ApplicationDetail id={id} />;
}
