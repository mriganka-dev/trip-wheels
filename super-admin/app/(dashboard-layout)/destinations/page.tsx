import type { Metadata } from "next";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Destinations",
};

export default function Page() {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold tracking-tight">Destinations</h1>
      </div>
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Destinations</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            This page is built in a later step.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}