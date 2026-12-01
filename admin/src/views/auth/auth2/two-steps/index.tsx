"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Card } from "@/components/ui/card";
import FullLogo from "src/layouts/full/shared/logo/FullLogo";
import { Field, FieldGroup } from "@/components/ui/field";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { resendOtp, verifyEmail } from "@/lib/api/auth";
import { ApiError } from "@/lib/api/client";
import { useAuth } from "@/hooks/use-auth";

const BoxedTwoStep = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, refetchUser } = useAuth();

  const email = searchParams.get("email") || user?.email || "";
  const [otp, setOtp] = useState("");
  const [countdown, setCountdown] = useState(60);
  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    if (countdown <= 0) return;
    const timer = setTimeout(() => setCountdown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [countdown]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);

    if (!email) {
      setError("Email address is missing. Please sign in again.");
      return;
    }
    if (otp.length !== 6) {
      setError("Enter the 6-digit code sent to your email.");
      return;
    }

    setSubmitting(true);
    try {
      await verifyEmail({ email, otp });
      await refetchUser();
      router.push("/");
      router.refresh();
    } catch (err) {
      if (err instanceof ApiError && err.statusCode === 429) {
        setError("Too many attempts. Please wait a minute and try again.");
      } else {
        setError(err instanceof Error ? err.message : "Invalid or expired code.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleResend = async () => {
    if (!email || countdown > 0 || resending) return;
    setError(null);
    setNotice(null);
    setResending(true);
    try {
      await resendOtp({ email });
      setCountdown(60);
      setNotice("A new 6-digit code has been sent.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not resend code.");
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="relative overflow-hidden min-h-screen bg-muted flex justify-center items-center px-4 py-8">
      <Card className="md:w-112.5 w-full border-none p-6">
        <div className="mx-auto w-fit">
          <FullLogo />
        </div>

        <div className="text-center flex flex-col gap-2">
          <h1 className="text-xl font-semibold">Verify your email</h1>
          <p className="text-sm font-normal text-muted-foreground">
            Enter the 6-digit code sent to{" "}
            <span className="font-medium text-foreground">{email || "your email"}</span>.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6 w-full">
          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
          {notice && (
            <Alert>
              <AlertDescription>{notice}</AlertDescription>
            </Alert>
          )}

          <FieldGroup className="gap-6">
            <div className="flex flex-col gap-6 sm:gap-8">
              <InputOTP
                maxLength={6}
                id="otp"
                value={otp}
                onChange={setOtp}
                required
              >
                <InputOTPGroup className="gap-1 *:data-[slot=input-otp-slot]:rounded-lg *:data-[slot=input-otp-slot]:flex-1 *:data-[slot=input-otp-slot]:size-9 w-full">
                  <InputOTPSlot index={0} />
                  <InputOTPSlot index={1} />
                  <InputOTPSlot index={2} />
                  <InputOTPSlot index={3} />
                  <InputOTPSlot index={4} />
                  <InputOTPSlot index={5} />
                </InputOTPGroup>
              </InputOTP>

              <Field className="gap-4">
                <Button
                  type="submit"
                  size="lg"
                  disabled={submitting}
                  className="rounded-lg"
                >
                  {submitting ? "Verifying..." : "Verify email"}
                </Button>
              </Field>
            </div>
          </FieldGroup>
        </form>

        <div className="flex gap-2 text-sm text-muted-foreground font-medium mt-4 items-center justify-center">
          <p>Did not get the code?</p>
          {countdown > 0 ? (
            <span>Resend in {countdown} s</span>
          ) : (
            <button
              type="button"
              onClick={handleResend}
              disabled={resending}
              className="text-primary text-sm font-medium hover:underline cursor-pointer"
            >
              {resending ? "Sending..." : "Resend code"}
            </button>
          )}
        </div>

        <div className="text-center mt-2">
          <Link href="/login" className="text-xs text-muted-foreground hover:text-primary">
            Back to Sign in
          </Link>
        </div>
      </Card>
    </div>
  );
};

export default BoxedTwoStep;
