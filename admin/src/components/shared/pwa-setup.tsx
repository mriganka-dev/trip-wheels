"use client";

import { useEffect, useState } from "react";
import { Download, X } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  dismissInstallPrompt,
  isInstallPromptDismissed,
  isIosSafari,
  isStandalone,
} from "@/lib/pwa";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export function PwaSetup() {
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [showIosHint, setShowIosHint] = useState(false);
  const [dismissed, setDismissed] = useState(true);
  const [networkBanner, setNetworkBanner] = useState<"offline" | "online" | null>(null);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;

    const handleOffline = () => {
      if (timer) clearTimeout(timer);
      setNetworkBanner("offline");
    };

    const handleOnline = () => {
      setNetworkBanner("online");
      timer = setTimeout(() => setNetworkBanner(null), 3000);
    };

    if (!navigator.onLine) {
      setNetworkBanner("offline");
    }

    window.addEventListener("offline", handleOffline);
    window.addEventListener("online", handleOnline);
    return () => {
      if (timer) clearTimeout(timer);
      window.removeEventListener("offline", handleOffline);
      window.removeEventListener("online", handleOnline);
    };
  }, []);

  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }

    if (isStandalone() || isInstallPromptDismissed()) {
      setDismissed(true);
      return;
    }

    setDismissed(false);

    if (isIosSafari()) {
      setShowIosHint(true);
    }

    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
    };
  }, []);

  if (dismissed || (!deferredPrompt && !showIosHint)) {
    return null;
  }

  const handleInstall = async () => {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    const choice = await deferredPrompt.userChoice;
    if (choice.outcome === "accepted") {
      setDismissed(true);
    }
    setDeferredPrompt(null);
  };

  const handleDismiss = () => {
    dismissInstallPrompt(14);
    setDismissed(true);
  };

  const showInstallCard = !dismissed && (Boolean(deferredPrompt) || showIosHint);

  return (
    <>
      {showInstallCard && (
        <Card className="mb-4 border border-border">
      <CardContent className="p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-col gap-0.5">
          <p className="text-sm font-semibold">Install the partner app</p>
          <p className="text-xs text-muted-foreground">
            {showIosHint
              ? "Tap Share, then Add to Home Screen."
              : "Open Trip Wheels Partner from your home screen and get request alerts."}
          </p>
        </div>

        <div className="flex items-center gap-2">
          {deferredPrompt && (
            <Button type="button" size="sm" onClick={handleInstall} className="gap-1.5">
              <Download className="h-3.5 w-3.5" />
              Install
            </Button>
          )}
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={handleDismiss}
            className="gap-1"
          >
            <X className="h-3.5 w-3.5" />
            Not now
          </Button>
        </div>
      </CardContent>
    </Card>
      )}

      {networkBanner && (
        <div
          role="status"
          aria-live="polite"
          className={
            networkBanner === "offline"
              ? "fixed bottom-0 inset-x-0 z-50 bg-zinc-900 text-zinc-100 text-xs font-medium py-1.5 text-center border-t border-zinc-800"
              : "fixed bottom-0 inset-x-0 z-50 bg-emerald-600 text-white text-xs font-medium py-1.5 text-center"
          }
        >
          {networkBanner === "offline" ? "No Internet connection" : "Back Online"}
        </div>
      )}
    </>
  );
}
