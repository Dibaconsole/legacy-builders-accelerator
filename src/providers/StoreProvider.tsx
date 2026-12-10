"use client";

import { useEffect, useState, type ReactNode } from "react";
import { Provider } from "react-redux";
import { loadState } from "@/store/actions/shared";
import { makeStore, type AppStore } from "@/store/store";

/**
 * Creates the Redux store once per browser session and loads the platform state from the
 * Laravel API (the session cookie decides who is signed in). Refreshes when the tab regains focus.
 */
export function StoreProvider({ children }: Readonly<{ children: ReactNode }>) {
  const [store] = useState<AppStore>(() => makeStore());

  useEffect(() => {
    void store.dispatch(loadState());
    let last = Date.now();
    const onVisible = () => {
      if (document.visibilityState === "visible" && Date.now() - last > 30_000) {
        last = Date.now();
        void store.dispatch(loadState());
      }
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, [store]);

  return <Provider store={store}>{children}</Provider>;
}
