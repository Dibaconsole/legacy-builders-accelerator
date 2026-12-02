import { MentorQueue } from "@/components/features/mentor/MentorQueue";
import { titled } from "@/i18n/server";

export const generateMetadata = titled((t) => t.sprint.reviewQueue);

export default async function MentorSubmissionsPage({ searchParams }: { searchParams: Promise<{ view?: string }> }) {
  const { view = "" } = await searchParams;
  return <MentorQueue view={view} />;
}
