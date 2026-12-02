import Image from "next/image";
import Link from "next/link";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";

/** Wordmark + "ACCELERATOR" label, linking to the localized home page. */
export function Logo({ href, compact, className }: { href: string; compact?: boolean; className?: string }) {
  const width = compact ? 150 : 190;
  return (
    <Link href={href} aria-label="Legacy Builders Accelerator, home" className={cn("flex flex-col items-center leading-none", className)}>
      <Image src={siteConfig.logo} alt="Legacy Builders" width={width} height={Math.round((width * 166) / 599)} priority />
      <span className="mt-0.5 text-[10px] font-bold uppercase tracking-[0.42em] text-gold-700">Accelerator</span>
    </Link>
  );
}
