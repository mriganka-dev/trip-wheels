"use client";

import { WifiOff } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function OfflinePage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-muted px-4">
      <Card className="max-w-md w-full p-6 text-center">
        <CardContent className="p-0 flex flex-col items-center gap-4">
          <WifiOff className="h-10 w-10 text-muted-foreground" />
          <h1 className="text-2xl font-semibold">You are offline</h1>
          <p className="text-sm text-muted-foreground">
            Check your connection and try again. Requests cannot be answered while offline.
          </p>
          <Button type="button" onClick={() => window.location.reload()}>
            Try again
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
