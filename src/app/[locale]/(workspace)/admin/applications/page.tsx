import { ApplicationsList } from "@/components/features/admin/ApplicationsList";
import { titled } from "@/i18n/server";

export const generateMetadata = titled((t) => t.admin.applications);

export default async function AdminApplicationsPage({ searchParams }: { searchParams: Promise<{ q?: string; status?: string }> }) {
  const { q = "", status = "" } = await searchParams;
  return <ApplicationsList key={`${q}|${status}`} q={q} status={status} />;
}
