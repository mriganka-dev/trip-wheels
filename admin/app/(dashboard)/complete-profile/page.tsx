"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { completeProfile } from "@/lib/api/auth";
import { useAuth } from "@/hooks/use-auth";

export default function CompleteProfilePage() {
  const router = useRouter();
  const { user, refresh } = useAuth();
  const [phone, setPhone] = useState("");
  const [name, setName] = useState(user?.name ?? "");
  const [error, setError] = useState<string | null>(null);
  const [isBusy, setIsBusy] = useState(false);

  useEffect(() => {
    if (user?.name && !name) {
      setName(user.name);
    }
  }, [user?.name, name]);

  const ownerTypeLabel =
    user?.role === "agent" ? "Agent" : "Individual";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsBusy(true);
    try {
      await completeProfile({ phone: phone.trim(), name: name.trim() });
      await refresh();
      router.replace("/verification");
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Could not save your profile."
      );
    } finally {
      setIsBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-md py-8">
      <Card>
        <CardHeader>
          <CardTitle>Complete your profile</CardTitle>
          <CardDescription>
            We call this number to verify your account and customers see it after
            you accept a booking.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {error && (
            <p className="text-sm text-destructive" role="alert">
              {error}
            </p>
          )}

          <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="cp-phone">Mobile number</Label>
              <Input
                id="cp-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
                disabled={isBusy}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="cp-name">Full name</Label>
              <Input
                id="cp-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                disabled={isBusy}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="cp-type">Owner type</Label>
              <Input id="cp-type" value={ownerTypeLabel} disabled readOnly />
            </div>

            <Button type="submit" className="w-full" disabled={isBusy}>
              {isBusy ? "Saving..." : "Save and continue"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
