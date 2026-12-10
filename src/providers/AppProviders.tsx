"use client";

import { MotionConfig } from "motion/react";
import type { ReactNode } from "react";
import { ApiErrorToaster } from "@/components/layout/ApiErrorToaster";
import { ToastProvider } from "@/components/ui/Toast";
import type { Locale } from "@/i18n/config";
import { I18nProvider } from "./I18nProvider";
import { StoreProvider } from "./StoreProvider";

/** Every client-side provider, mounted once by the locale layout. */
export function AppProviders({ locale, children }: Readonly<{ locale: Locale; children: ReactNode }>) {
  return (
    <StoreProvider>
      <I18nProvider locale={locale}>
        {/* "user" = respect prefers-reduced-motion everywhere */}
        <MotionConfig reducedMotion="user">
          <ToastProvider>
            <ApiErrorToaster />
            {children}
          </ToastProvider>
        </MotionConfig>
      </I18nProvider>
    </StoreProvider>
  );
}
