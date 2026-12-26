"use client";

import { useEffect, useState, type ReactNode } from "react";
import { Provider } from "react-redux";
import { makeStore } from "../store";
import { attemptsLoaded } from "../store/attemptsSlice";
import { loadAttempts, storeAttempts } from "../store/storage";

export default function Providers({ children }: { children: ReactNode }) {
  const [store] = useState(() => makeStore());

  // Saved attempts exist only in the browser, so they load after the page appears.
  useEffect(() => {
    store.dispatch(attemptsLoaded(loadAttempts()));
    let last = store.getState().attempts;
    return store.subscribe(() => {
      const { attempts } = store.getState();
      if (attempts === last) return;
      last = attempts;
      storeAttempts(attempts);
    });
  }, [store]);

  return <Provider store={store}>{children}</Provider>;
}
