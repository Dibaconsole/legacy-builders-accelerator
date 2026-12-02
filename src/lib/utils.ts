import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/** Merge conditional class names and resolve Tailwind conflicts. */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Short random identifier (demo data only). */
export const createId = () => Math.random().toString(36).slice(2, 10);

export const nowIso = () => new Date().toISOString();

/** ISO date `days` days in the past. */
export const daysAgo = (days: number) => new Date(Date.now() - days * 864e5).toISOString();

/** Replace `{key}` placeholders in a translated string. */
export const interpolate = (template: string, values: Record<string, string | number>) =>
  template.replace(/\{(\w+)\}/g, (_, key: string) => String(values[key] ?? ""));

export const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
