"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Provider } from "react-redux";
import { siteConfig } from "@/config/site";
import { hydrated, isSnapshot, makeStore, snapshotReplaced, toSnapshot, type AppStore } from "@/store/store";

/**
 * Creates the Redux store once per browser session, restores the persisted demo
 * platform from localStorage, then saves every change (debounced).
 */
export function StoreProvider({ children }: Readonly<{ children: ReactNode }>) {
  const [store] = useState<AppStore>(() => makeStore());
  const saveTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(siteConfig.storageKey);
      const data: unknown = raw ? JSON.parse(raw) : null;
      if (isSnapshot(data)) store.dispatch(snapshotReplaced(data));
    } catch {
      // Storage unavailable or corrupted: keep the fresh seed.
    }
    store.dispatch(hydrated());

    const unsubscribe = store.subscribe(() => {
      clearTimeout(saveTimer.current);
      saveTimer.current = setTimeout(() => {
        try {
          window.localStorage.setItem(siteConfig.storageKey, JSON.stringify(toSnapshot(store.getState())));
        } catch {
          // Quota exceeded or private mode: persistence is best effort.
        }
      }, 300);
    });
    return () => {
      unsubscribe();
      clearTimeout(saveTimer.current);
    };
  }, [store]);

  return <Provider store={store}>{children}</Provider>;
}
