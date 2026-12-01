"use client";

import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { DetailRow } from "@/components/shared/detail-row";
import { useAuth } from "@/hooks/use-auth";

export default function ProfilePage() {
  const { user, logout } = useAuth();

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Profile</h1>
        <Button variant="outline" size="sm" onClick={() => void logout()}>
          Sign out
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Account</CardTitle>
        </CardHeader>
        <CardContent>
          <DetailRow label="Name" value={user?.name ?? "-"} />
          <DetailRow label="Email" value={user?.email ?? "-"} />
          <DetailRow label="Phone" value={user?.phone ?? "-"} />
          <DetailRow
            label="Owner type"
            value={user?.role === "agent" ? "Agent" : "Individual"}
          />
        </CardContent>
      </Card>

      <Button variant="outline" render={<Link href="/verification/profile" />}>
        Edit business or pickup details
      </Button>
    </div>
  );
}
