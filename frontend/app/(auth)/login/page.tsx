"use client";

import React, { useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { loginFormSchema, type LoginFormData } from "@/lib/validations/auth";
import { ApiError } from "@/lib/api/client";
import { getSafeRedirectUrl } from "@/lib/safe-redirect";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field } from "@/components/ui/field";
import { GoogleButton } from "@/components/auth/google-button";
import { OAuthErrorMessage } from "@/components/auth/oauth-error-message";
import { useAuth } from "@/hooks/use-auth";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextParam = searchParams.get("next");
  const verifiedParam = searchParams.get("verified");

  const { login } = useAuth();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginFormSchema),
    defaultValues: {
      emailOrPhone: "",
      password: "",
    },
  });

  const onSubmit = async (data: LoginFormData) => {
    setServerError(null);
    try {
      const response = await login(data);

      if (response.user.role !== "customer") {
        router.push("/non-customer");
        return;
      }

      const redirectTarget = getSafeRedirectUrl(nextParam);
      router.push(redirectTarget);
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.statusCode === 429) {
          setServerError("Too many failed attempts. Please wait a few minutes before trying again.");
        } else if (err.statusCode === 403 && err.message.toLowerCase().includes("suspended")) {
          setServerError(err.message);
        } else {
          setServerError(err.message || "Invalid credentials. Please verify your email or phone and password.");
        }
      } else {
        setServerError("Network error. Please check your connection and try again.");
      }
    }
  };

  return (
    <div className="rounded-[24px] bg-white p-6 sm:p-10 shadow-[var(--shadow-panel)]">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-(--ink)">
          Sign in
        </h1>
        <p className="mt-2 text-sm text-(--ink-soft)">
          Access your bookings, saved vehicles, and trip alerts.
        </p>
      </div>

      {verifiedParam && (
        <div
          role="status"
          className="mb-6 rounded-[12px] bg-(--brand-tint) p-3.5 text-xs font-medium text-(--brand-dark)"
        >
          Your email has been verified. You can now sign in to your account.
        </div>
      )}

      <OAuthErrorMessage />

      {serverError && (
        <div
          role="alert"
          className="mb-6 rounded-[12px] bg-red-50 p-3.5 text-xs font-medium text-(--negative)"
        >
          {serverError}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <Field
          label="Email or mobile number"
          htmlFor="emailOrPhone"
          required
          error={errors.emailOrPhone?.message}
        >
          <Input
            id="emailOrPhone"
            autoComplete="username"
            placeholder="rohan@example.com or 9876543210"
            hasError={Boolean(errors.emailOrPhone)}
            {...register("emailOrPhone")}
          />
        </Field>

        <Field
          label="Password"
          htmlFor="password"
          required
          error={errors.password?.message}
        >
          <Input
            id="password"
            type="password"
            autoComplete="current-password"
            hasError={Boolean(errors.password)}
            {...register("password")}
          />
        </Field>

        <div className="flex items-center justify-end">
          <Link
            href="/forgot-password"
            className="text-xs font-semibold text-(--brand) hover:text-(--brand-dark)"
          >
            Forgot your password?
          </Link>
        </div>

        <div className="pt-2">
          <Button
            type="submit"
            variant="primary"
            className="w-full"
            isLoading={isSubmitting}
            withArrow
          >
            Sign in
          </Button>
        </div>
      </form>

      <div className="relative my-6 text-center text-xs text-(--ink-soft)">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-(--line)" />
        </div>
        <span className="relative bg-white px-3 text-(--ink-soft)">or</span>
      </div>

      <GoogleButton mode="login" next={nextParam} />

      <p className="mt-3 text-center text-xs text-(--ink-soft)">
        If you signed up with Google, use Continue with Google.
      </p>

      <div className="mt-8 border-t border-(--line) pt-5 text-center text-xs text-(--ink-soft)">
        Do not have an account?{" "}
        <Link
          href={nextParam ? `/register?next=${encodeURIComponent(nextParam)}` : "/register"}
          className="font-semibold text-(--brand) hover:text-(--brand-dark)"
        >
          Create your account
        </Link>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="rounded-[24px] bg-white p-8 text-center text-xs text-(--ink-soft) shadow-[var(--shadow-panel)]">
          Loading sign in form...
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
