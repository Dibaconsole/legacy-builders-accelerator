"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/** `true` once rendering in the browser (safe for portals), `false` during SSR. */
export const useIsClient = () =>
  useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
