import type { ReactNode } from "react";
import { PageTransition } from "@/components/motion";

/** Re-mounted on every navigation → each page fades in. */
export default function Template({ children }: Readonly<{ children: ReactNode }>) {
  return <PageTransition>{children}</PageTransition>;
}
