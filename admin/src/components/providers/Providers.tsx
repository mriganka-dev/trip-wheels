"use client";

import { useEffect, useState } from "react";
import { ThemeProvider } from "@/context/shadcntheme/ThemeContext";
import Spinner from "@/views/spinner/Spinner";

let mswStartPromise: Promise<unknown> | null = null;

function ensureMswStarted() {
  if (!mswStartPromise) {
    mswStartPromise = import("@/api/mocks/browser").then(({ worker }) =>
      worker.start({
        onUnhandledRequest: "bypass",
      })
    );
  }
  return mswStartPromise;
}

export function Providers({ children }: { children: React.ReactNode }) {
  const [mswReady, setMswReady] = useState(false);

  useEffect(() => {
    let active = true;
    ensureMswStarted().then(() => {
      if (active) {
        setMswReady(true);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  return (
    <ThemeProvider defaultTheme="system" storageKey="vite-ui-theme">
      {mswReady ? children : <Spinner />}
    </ThemeProvider>
  );
}
