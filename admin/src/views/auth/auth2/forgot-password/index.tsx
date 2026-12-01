"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Alert, AlertDescription } from "@/components/ui/alert";
import FullLogo from "src/layouts/full/shared/logo/FullLogo";
import { forgotPassword } from "@/lib/api/auth";
import { ApiError } from "@/lib/api/client";

const BoxedForgotpwd = () => {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!email.trim()) {
      setError("Please enter your email address.");
      return;
    }

    setSubmitting(true);
    try {
      await forgotPassword({ email: email.trim() });
      router.push(`/reset-password?email=${encodeURIComponent(email.trim())}`);
    } catch (err) {
      if (err instanceof ApiError && err.statusCode === 429) {
        setError("Too many requests. Please wait a minute and try again.");
      } else {
        setError(err instanceof Error ? err.message : "Could not send reset code.");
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
          <p className="text-sm font-normal text-muted-foreground mt-1">
            Enter the email address for your partner account and we will send you a 6-digit code.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6 w-full">
          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label
                htmlFor="email"
                className="text-sm font-normal text-muted-foreground"
              >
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
          </div>

          <Button type="submit" disabled={submitting} className="w-full rounded-lg">
            {submitting ? "Sending..." : "Send code"}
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

export default BoxedForgotpwd;
