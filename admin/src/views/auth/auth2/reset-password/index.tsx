"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Alert, AlertDescription } from "@/components/ui/alert";
import FullLogo from "src/layouts/full/shared/logo/FullLogo";
import { resetPassword } from "@/lib/api/auth";
import { ApiError } from "@/lib/api/client";

const BoxedResetPwd = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState(searchParams.get("email") || "");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!/^(?=.*[A-Za-z])(?=.*\d).{8,}$/.test(newPassword)) {
      setError("Password must be at least 8 characters and include a letter and a number.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setSubmitting(true);
    try {
      await resetPassword({
        email: email.trim(),
        otp: otp.trim(),
        newPassword,
      });
      router.push("/login");
    } catch (err) {
      if (err instanceof ApiError && err.statusCode === 429) {
        setError("Too many attempts. Please wait a minute and try again.");
      } else {
        setError(err instanceof Error ? err.message : "Could not reset password.");
      }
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
          <h1 className="text-xl font-semibold">Reset your password</h1>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 w-full">
          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {!searchParams.get("email") && (
            <div className="space-y-1.5">
              <Label htmlFor="email" className="text-sm font-normal text-muted-foreground">
                Email
              </Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                required
              />
            </div>
          )}

          <div className="space-y-1.5">
            <Label htmlFor="code" className="text-sm font-normal text-muted-foreground">
              Code
            </Label>
            <Input
              id="code"
              type="text"
              inputMode="numeric"
              maxLength={6}
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              placeholder="Enter 6-digit code"
              required
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="newPassword" className="text-sm font-normal text-muted-foreground">
              New password
            </Label>
            <Input
              id="newPassword"
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="At least 8 characters with letter and number"
              required
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="confirmPassword" className="text-sm font-normal text-muted-foreground">
              Confirm new password
            </Label>
            <Input
              id="confirmPassword"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Re-enter your new password"
              required
            />
          </div>

          <Button type="submit" disabled={submitting} className="w-full rounded-lg">
            {submitting ? "Resetting..." : "Reset password"}
          </Button>
        </form>

        <Button
          className="w-full"
          variant="outline"
          nativeButton={false} render={<Link href="/login" />}
        >
          Back to Sign in
        </Button>
      </Card>
    </div>
  );
};

export default BoxedResetPwd;
