import localFont from "next/font/local";

/**
 * Brand typefaces, self-hosted (same variable files as the standalone, no network at build time).
 * Exposed as CSS variables consumed by the Tailwind theme in globals.css.
 */
export const fontSans = localFont({
  src: [
    { path: "../assets/fonts/SourceSans3-normal.woff2", weight: "100 900", style: "normal" },
    { path: "../assets/fonts/SourceSans3-italic.woff2", weight: "100 900", style: "italic" },
  ],
  variable: "--font-source-sans",
  display: "swap",
});

export const fontSerif = localFont({
  src: [
    { path: "../assets/fonts/Fraunces-normal.woff2", weight: "100 900", style: "normal" },
    { path: "../assets/fonts/Fraunces-italic.woff2", weight: "100 900", style: "italic" },
  ],
  variable: "--font-fraunces",
  display: "swap",
});
