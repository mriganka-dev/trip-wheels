"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { AlertCircle, ArrowLeft, CheckCircle2, Eye, EyeOff } from "lucide-react";
import { AuthShell } from "@/components/auth/auth-shell";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import { resendOtp, resetPassword } from "@/lib/api/auth";
import { getAuthErrorMessage } from "@/lib/auth-redirect";

const resetSchema = z.object({
  email: z.string().trim().email("Enter a valid email address"),
  otp: z
    .string()
    .trim()
    .regex(/^\d{6}$/, "Enter the 6-digit verification code"),
  newPassword: z
    .string()
    .regex(
      /^(?=.*[A-Za-z])(?=.*\d).{8,}$/,
      "Password must be at least 8 characters and include a letter and a number"
    ),
});

type ResetValues = z.infer<typeof resetSchema>;

export function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialEmail = searchParams.get("email") || "";

  const [showPassword, setShowPassword] = React.useState(false);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [isResending, setIsResending] = React.useState(false);
  const [countdown, setCountdown] = React.useState(initialEmail ? 60 : 0);
  const [serverError, setServerError] = React.useState<string | null>(null);
  const [statusMessage, setStatusMessage] = React.useState<string | null>(
    initialEmail ? "A 6-digit code was sent to your email." : null
  );

  const {
    register,
    setValue,
    watch,
    handleSubmit,
    formState: { errors },
  } = useForm<ResetValues>({
    resolver: zodResolver(resetSchema),
    defaultValues: {
      email: initialEmail,
      otp: "",
      newPassword: "",
    },
  });

  const otpValue = watch("otp");
  const emailValue = watch("email");

  React.useEffect(() => {
    if (countdown <= 0) return;
    const timer = setInterval(() => {
      setCountdown((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [countdown]);

  const handleResend = async () => {
    const trimmedEmail = emailValue.trim();
    if (!trimmedEmail) {
      setServerError("Enter your email address first to resend the code.");
      return;
    }
    setServerError(null);
    setStatusMessage(null);
    setIsResending(true);
    try {
      await resendOtp({ email: trimmedEmail, purpose: "reset_password" });
      setCountdown(60);
      setStatusMessage("A new 6-digit code has been sent.");
    } catch (err: unknown) {
      setServerError(
        getAuthErrorMessage(err, "Unable to resend code. Please wait and try again.")
      );
    } finally {
      setIsResending(false);
    }
  };

  const onSubmit = async (values: ResetValues) => {
    setServerError(null);
    setStatusMessage(null);
    setIsSubmitting(true);
    try {
      await resetPassword(values);
      router.replace("/login");
    } catch (err: unknown) {
      setServerError(
        getAuthErrorMessage(
          err,
          "Invalid or expired code. Please check the code and try again."
        )
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthShell
      title="Reset your password"
      description="Enter the 6-digit code from your email and choose a new password."
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {statusMessage && !serverError && (
          <Alert className="py-2.5">
            <CheckCircle2 className="size-4" />
            <AlertDescription className="text-xs">{statusMessage}</AlertDescription>
          </Alert>
        )}

        {serverError && (
          <Alert variant="destructive" className="py-2.5">
            <AlertCircle className="size-4" />
            <AlertDescription className="text-xs">{serverError}</AlertDescription>
          </Alert>
        )}

        <div className="space-y-1.5">
          <Label htmlFor="reset-email">Email address</Label>
          <Input
            id="reset-email"
            type="email"
            autoComplete="email"
            placeholder="Enter your email address"
            disabled={isSubmitting}
            {...register("email")}
          />
          {errors.email && (
            <p className="text-xs text-destructive">{errors.email.message}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <Label htmlFor="reset-otp">6-digit code</Label>
            <button
              type="button"
              disabled={countdown > 0 || isResending}
              onClick={handleResend}
              className="text-xs font-medium text-primary hover:underline disabled:text-muted-foreground disabled:no-underline cursor-pointer disabled:cursor-not-allowed"
            >
              {countdown > 0 ? `Resend in ${countdown}s` : "Resend code"}
            </button>
          </div>

          <InputOTP
            id="reset-otp"
            maxLength={6}
            value={otpValue}
            onChange={(val) => setValue("otp", val, { shouldValidate: true })}
            disabled={isSubmitting}
            containerClassName="justify-center"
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

          {errors.otp && (
            <p className="text-xs text-destructive">{errors.otp.message}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="newPassword">New password</Label>
          <div className="relative">
            <Input
              id="newPassword"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              placeholder="At least 8 characters with a letter and number"
              disabled={isSubmitting}
              className="pr-9"
              {...register("newPassword")}
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
            >
              {showPassword ? (
                <EyeOff className="size-4" />
              ) : (
                <Eye className="size-4" />
              )}
            </button>
          </div>
          {errors.newPassword && (
            <p className="text-xs text-destructive">
              {errors.newPassword.message}
            </p>
          )}
        </div>

        <Button
          type="submit"
          isLoading={isSubmitting}
          className="w-full cursor-pointer"
        >
          Update password
        </Button>

        <div className="text-center pt-1">
          <Link
            href="/login"
            className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="size-3.5" />
            Back to sign in
          </Link>
        </div>
      </form>
    </AuthShell>
  );
}
