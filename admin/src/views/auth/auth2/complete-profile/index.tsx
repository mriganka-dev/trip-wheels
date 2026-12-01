"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Alert, AlertDescription } from "@/components/ui/alert";
import FullLogo from "src/layouts/full/shared/logo/FullLogo";
import { completeProfile } from "@/lib/api/auth";
import { useAuth } from "@/hooks/use-auth";

const CompleteProfileView = () => {
  const router = useRouter();
  const { user, isLoading, refetchUser } = useAuth();
  const [phone, setPhone] = useState("");
  const [fullName, setFullName] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (user?.fullName && !fullName) {
      setFullName(user.fullName);
    }
  }, [user?.fullName, fullName]);

  useEffect(() => {
    if (!isLoading && !user) {
      router.replace("/login?next=%2Fcomplete-profile");
    } else if (!isLoading && user && user.profileComplete !== false) {
      router.replace("/");
    }
  }, [isLoading, user, router]);

  const ownerTypeLabel =
    user?.role === "agent"
      ? "Agent"
      : user?.role === "individual"
        ? "Individual"
        : "";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!phone.trim()) {
      setError("Please enter your mobile number.");
      return;
    }

    setSubmitting(true);
    try {
      await completeProfile({
        phone: phone.trim(),
        fullName: fullName.trim() || undefined,
      });
      await refetchUser();
      router.push("/verification");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save your profile.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative overflow-hidden min-h-screen bg-muted flex justify-center items-center px-4 py-8">
      <Card className="md:w-112.5 w-full border-none shadow-lg p-6">
        <div className="mx-auto w-fit">
          <FullLogo />
        </div>

        <div className="text-center">
          <h1 className="text-xl font-semibold">Complete your profile</h1>
          <p className="text-sm text-muted-foreground mt-1">
            We call this number to verify your account and customers see it after you accept a booking.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 w-full">
          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <div className="space-y-1.5">
            <Label htmlFor="phone" className="text-sm font-normal text-muted-foreground">
              Mobile number
            </Label>
            <Input
              id="phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Enter your 10-digit mobile number"
              required
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="fullName" className="text-sm font-normal text-muted-foreground">
              Full name
            </Label>
            <Input
              id="fullName"
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Enter your full name"
              required
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="ownerType" className="text-sm font-normal text-muted-foreground">
              Owner type
            </Label>
            <Input
              id="ownerType"
              type="text"
              value={ownerTypeLabel}
              readOnly
              disabled
            />
          </div>

          <Button type="submit" disabled={submitting} className="w-full rounded-lg">
            {submitting ? "Saving..." : "Save and continue"}
          </Button>
        </form>
      </Card>
    </div>
  );
};

export default CompleteProfileView;
