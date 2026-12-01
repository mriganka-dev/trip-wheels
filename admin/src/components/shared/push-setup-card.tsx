"use client";

import { useState } from "react";
import { BellRing } from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  confirmTestNotification,
  getPushPermissionState,
  sendTestNotification,
  subscribeToPush,
} from "@/lib/push";
import { isIosSafari, isStandalone } from "@/lib/pwa";

export function PushSetupCard() {
  const [permission, setPermission] = useState(getPushPermissionState);
  const [busy, setBusy] = useState(false);
  const [testSent, setTestSent] = useState(false);

  const stateLabel =
    permission === "granted"
      ? "On"
      : permission === "denied"
        ? "Blocked in settings"
        : permission === "unsupported"
          ? "Not supported on this device"
          : "Off";

  const handleTurnOn = async () => {
    setBusy(true);
    try {
      await subscribeToPush();
      setPermission(getPushPermissionState());
      toast.success("Notifications turned on.");
    } catch (err) {
      setPermission(getPushPermissionState());
      toast.error(
        err instanceof Error ? err.message : "Could not turn on notifications."
      );
    } finally {
      setBusy(false);
    }
  };

  const handleSendTest = async () => {
    setBusy(true);
    try {
      await sendTestNotification();
      setTestSent(true);
      toast.success("Test notification sent.");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not send test notification."
      );
    } finally {
      setBusy(false);
    }
  };

  const handleConfirmTest = async () => {
    setBusy(true);
    try {
      await confirmTestNotification();
      toast.success("Test notification confirmed.");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not confirm test notification."
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card>
      <CardHeader className="border-b border-border flex flex-row items-center justify-between gap-3">
        <CardTitle className="text-base flex items-center gap-2">
          <BellRing className="h-4 w-4" />
          Push notifications
        </CardTitle>
        <Badge variant={permission === "granted" ? "default" : "secondary"}>
          {stateLabel}
        </Badge>
      </CardHeader>
      <CardContent className="p-6 flex flex-col gap-4">
        <p className="text-sm text-muted-foreground">
          We will alert you when a customer sends a request, when you need to confirm a vehicle, and when something changes on a trip.
        </p>

        {permission === "denied" && (
          <Alert variant="destructive">
            <AlertDescription>
              Notifications are blocked in your browser or phone settings. Allow notifications for this site in your browser settings and reload.
            </AlertDescription>
          </Alert>
        )}

        {isIosSafari() && !isStandalone() && (
          <Alert>
            <AlertDescription>
              On iPhone, push notifications work only after the site is added to the Home Screen.
            </AlertDescription>
          </Alert>
        )}

        <div className="flex flex-wrap items-center gap-2">
          {permission !== "granted" && permission !== "unsupported" && (
            <Button type="button" disabled={busy} onClick={handleTurnOn}>
              Turn on notifications
            </Button>
          )}

          {permission === "granted" && (
            <>
              <Button
                type="button"
                variant="outline"
                disabled={busy}
                onClick={handleSendTest}
              >
                Send a test notification
              </Button>
              {testSent && (
                <Button type="button" disabled={busy} onClick={handleConfirmTest}>
                  I received it
                </Button>
              )}
            </>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
