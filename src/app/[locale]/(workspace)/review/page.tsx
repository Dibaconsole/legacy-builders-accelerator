import { ReviewQueue } from "@/components/features/admissions/ReviewQueue";
import { titled } from "@/i18n/server";

export const generateMetadata = titled((t) => t.nav.reviews);

export default function ReviewPage() {
  return <ReviewQueue />;
}
