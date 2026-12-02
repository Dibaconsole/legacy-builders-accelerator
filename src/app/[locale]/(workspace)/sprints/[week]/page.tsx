import { notFound } from "next/navigation";
import { SprintDetail } from "@/components/features/sprints/SprintDetail";
import { RequirePermission } from "@/components/layout/RequirePermission";

export default async function SprintPage({ params }: { params: Promise<{ locale: string; week: string }> }) {
  const { week } = await params;
  if (!/^\d+$/.test(week)) notFound();
  return (
    <RequirePermission anyOf={["founder:workspace"]}>
      <SprintDetail key={week} week={Number(week)} />
    </RequirePermission>
  );
}
