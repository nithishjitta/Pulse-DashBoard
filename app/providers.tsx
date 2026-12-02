"use client";
import { useEffect } from "react";
import { Provider } from "react-redux";
import { store, hydrate } from "@/store";

const KEY = "pulse:v1";
export default function Providers({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) ?? "null");
      if (saved) store.dispatch(hydrate(saved));
    } catch { /* corrupted storage: start fresh */ }
    const apply = () => document.documentElement.classList.toggle("dark", store.getState().prefs.dark);
    apply();
    return store.subscribe(() => {
      const { prefs, favs } = store.getState();
      apply();
      try { localStorage.setItem(KEY, JSON.stringify({ prefs, favs })); } catch { /* quota */ }
    });
  }, []);
  return <Provider store={store}>{children}</Provider>;
}
