"use client";

import * as React from "react";
import { AlertCircle, Download, ShieldAlert } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { downloadResourceCsv } from "@/lib/api/users";

const EXPORT_RESOURCES = [
  {
    key: "users",
    title: "Users",
    description:
      "Customer, owner, and administrator accounts with role, verification, and account status.",
  },
  {
    key: "vehicles",
    title: "Vehicles",
    description:
      "All vehicle listings with registration, destination, pricing, and moderation status.",
  },
  {
    key: "bookings",
    title: "Bookings",
    description:
      "Booking records with dates, status, customer, owner, and vehicle references.",
  },
  {
    key: "issues",
    title: "Issues",
    description:
      "Dispute records with type, severity, status, and resolution outcomes.",
  },
] as const;

export function ExportsClient() {
  const [busyKey, setBusyKey] = React.useState<string | null>(null);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);

  const handleDownload = async (resource: string) => {
    setErrorMsg(null);
    setBusyKey(resource);
    try {
      const blob = await downloadResourceCsv(resource);
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `${resource}-${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(url);
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error ? err.message : `Failed to export ${resource}.`
      );
    } finally {
      setBusyKey(null);
    }
  };

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Exports</h1>
        <p className="text-sm text-muted-foreground">
          Download CSV snapshots of platform records.
        </p>
      </div>

      <Alert className="py-3">
        <ShieldAlert className="size-4" />
        <AlertDescription className="text-xs">
          Exports contain personal data. Keep the files private, do not share
          them, and delete them when you are done. Every export is recorded in
          the audit log.
        </AlertDescription>
      </Alert>

      {errorMsg && (
        <Alert variant="destructive" className="py-2.5">
          <AlertCircle className="size-4" />
          <AlertDescription className="text-xs">{errorMsg}</AlertDescription>
        </Alert>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {EXPORT_RESOURCES.map((res) => (
          <Card key={res.key} className="flex flex-col justify-between">
            <CardHeader>
              <CardTitle className="text-base">{res.title}</CardTitle>
              <CardDescription className="text-xs">
                {res.description}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button
                type="button"
                variant="outline"
                size="sm"
                isLoading={busyKey === res.key}
                disabled={busyKey !== null && busyKey !== res.key}
                onClick={() => void handleDownload(res.key)}
                className="cursor-pointer"
              >
                <Download className="size-3.5 mr-1.5" />
                Download CSV
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
