"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { resendOtp, verifyEmail } from "@/lib/api/auth";
import { useAuth } from "@/hooks/use-auth";

function VerifyEmailForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, refresh } = useAuth();
  const email = searchParams.get("email") || user?.email || "";

  const [otp, setOtp] = useState("");
  const [countdown, setCountdown] = useState(60);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [isBusy, setIsBusy] = useState(false);

  useEffect(() => {
    if (countdown <= 0) return;
    const t = setTimeout(() => setCountdown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [countdown]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (otp.length !== 6) {
      setError("Enter the 6-digit code.");
      return;
    }
    setError(null);
    setInfo(null);
    setIsBusy(true);
    try {
      await verifyEmail({ email, otp });
      await refresh();
      router.replace("/verification");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Invalid or expired code.");
    } finally {
      setIsBusy(false);
    }
  };

  const handleResend = async () => {
    if (countdown > 0 || !email) return;
    setError(null);
    setInfo(null);
    try {
      await resendOtp({ email });
      setCountdown(60);
      setInfo("A new code has been sent.");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Could not resend code.");
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Verify your email</CardTitle>
        <CardDescription>
          Enter the 6-digit code sent to {email || "your email"}.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {error && (
          <p className="text-sm text-destructive" role="alert">
            {error}
          </p>
        )}
        {info && <p className="text-sm text-primary">{info}</p>}

        <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
          <div className="flex justify-center">
            <InputOTP
              maxLength={6}
              value={otp}
              onChange={(val) => setOtp(val.replace(/\D/g, ""))}
              disabled={isBusy}
            >
              <InputOTPGroup>
                <InputOTPSlot index={0} />
                <InputOTPSlot index={1} />
                <InputOTPSlot index={2} />
                <InputOTPSlot index={3} />
                <InputOTPSlot index={4} />
                <InputOTPSlot index={5} />
              </InputOTPGroup>
            </InputOTP>
          </div>

          <Button type="submit" className="w-full" disabled={isBusy || otp.length !== 6}>
            {isBusy ? "Verifying..." : "Verify email"}
          </Button>
        </form>

        <div className="text-center">
          {countdown > 0 ? (
            <p className="text-xs text-muted-foreground">
              Resend in {countdown} s
            </p>
          ) : (
            <Button
              type="button"
              variant="link"
              size="sm"
              onClick={() => void handleResend()}
            >
              Resend code
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={null}>
      <VerifyEmailForm />
    </Suspense>
  );
}
