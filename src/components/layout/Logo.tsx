import Image from "next/image";
import Link from "next/link";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";

/** Wordmark + "ACCELERATOR" label in a white pill, linking to the localized home page. */
export function Logo({ href, compact, className }: { href: string; compact?: boolean; className?: string }) {
  const width = compact ? 132 : 150;
  return (
    <Link href={href} aria-label="Legacy Builders Accelerator, home" className={cn("flex flex-none flex-col items-center rounded-full bg-white px-4 py-1.5 leading-none shadow-sm", className)}>
      <Image src={siteConfig.logo} alt="Legacy Builders" width={width} height={Math.round((width * 166) / 599)} preload />
      <span className="mt-0.5 text-[9px] font-bold uppercase tracking-[0.42em] text-forest-800">Accelerator</span>
    </Link>
  );
}
