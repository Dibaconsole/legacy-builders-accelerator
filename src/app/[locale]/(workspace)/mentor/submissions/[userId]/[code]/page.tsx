import { SubmissionReview } from "@/components/features/mentor/SubmissionReview";
import { titled } from "@/i18n/server";

export const generateMetadata = titled((t) => t.sprint.reviewQueue);

export default async function MentorSubmissionPage({ params }: { params: Promise<{ userId: string; code: string }> }) {
  const { userId, code } = await params;
  return <SubmissionReview userId={decodeURIComponent(userId)} code={code} />;
}
