import type { StaticImageData } from "next/image";
import buildingTogether from "@/assets/images/building-together.webp";
import communityTable from "@/assets/images/community-table.webp";
import founderPortrait1 from "@/assets/images/founder-portrait-1.webp";
import founderPortrait2 from "@/assets/images/founder-portrait-2.webp";
import founderPortrait3 from "@/assets/images/founder-portrait-3.webp";
import mentorshipConversation from "@/assets/images/mentorship-conversation.webp";

/**
 * Editorial photos of the site (static imports: Next generates the sizes and a blur placeholder).
 * Alt texts live in the dictionaries under `home.images`.
 */
export const images = {
  buildingTogether,
  communityTable,
  mentorshipConversation,
  founderPortraits: [founderPortrait1, founderPortrait2, founderPortrait3],
} satisfies Record<string, StaticImageData | StaticImageData[]>;
