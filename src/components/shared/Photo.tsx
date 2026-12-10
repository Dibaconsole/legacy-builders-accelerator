import Image, { type StaticImageData } from "next/image";
import { cn } from "@/lib/utils";

export interface PhotoProps {
  src: StaticImageData;
  /** Empty string for decorative photos. */
  alt: string;
  /** Classes of the frame (aspect ratio, radius, shadow…). */
  className?: string;
  /** CSS object-position, e.g. "30% 50%". */
  position?: string;
  /** `sizes` hint for responsive srcset. */
  sizes?: string;
  /** Load immediately (above-the-fold images). */
  preload?: boolean;
}

/** Cropped responsive photo filling its frame, with a blur placeholder while loading. */
export function Photo({ src, alt, className, position, sizes = "(min-width: 1024px) 60vw, 100vw", preload }: PhotoProps) {
  return (
    <div className={cn("relative overflow-hidden", className)}>
      <Image
        src={src}
        alt={alt}
        fill
        sizes={sizes}
        placeholder="blur"
        preload={preload}
        className="object-cover"
        style={position ? { objectPosition: position } : undefined}
      />
    </div>
  );
}
