"use client";

import { useEffect } from "react";
import { useToast } from "@/components/ui";
import { useI18n } from "@/hooks/useI18n";
import { API_ERROR_EVENT } from "@/lib/api";

/** Shows a toast for unexpected API failures reported by the store actions. */
export function ApiErrorToaster() {
  const { t } = useI18n();
  const toast = useToast();

  useEffect(() => {
    const onError = (event: Event) => {
      const code = (event as CustomEvent<{ code: string }>).detail?.code;
      const message = code === "network" ? t.common.networkError : code === "forbidden" ? t.common.forbidden : t.common.error;
      toast(message, { kind: "error" });
    };
    window.addEventListener(API_ERROR_EVENT, onError);
    return () => window.removeEventListener(API_ERROR_EVENT, onError);
  }, [t, toast]);

  return null;
}
