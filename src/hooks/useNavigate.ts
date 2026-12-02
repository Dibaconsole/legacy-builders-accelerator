"use client";

import { useRouter } from "next/navigation";
import { useCallback } from "react";
import type { Locale } from "@/i18n/config";
import { useI18nContext } from "@/providers/I18nProvider";

/**
 * Locale-aware navigation. `go("/apply")` → `/{locale}/apply`.
 * Pass `locale` to switch language at the same time (e.g. after signing in).
 */
export function useNavigate() {
  const router = useRouter();
  const { locale: current } = useI18nContext();
  return useCallback(
    (path: string, opts?: { locale?: Locale; replace?: boolean }) => {
      const url = `/${opts?.locale ?? current}${path}`;
      if (opts?.replace) router.replace(url);
      else router.push(url);
      window.scrollTo({ top: 0 });
    },
    [router, current],
  );
}
