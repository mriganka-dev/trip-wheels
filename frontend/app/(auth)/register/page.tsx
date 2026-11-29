"use client";

import React, { useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { registerFormSchema, type RegisterFormData } from "@/lib/validations/auth";
import { registerUser } from "@/lib/api/auth";
import { ApiError } from "@/lib/api/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field } from "@/components/ui/field";
import { GoogleButton } from "@/components/auth/google-button";
import { OAuthErrorMessage } from "@/components/auth/oauth-error-message";

function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextParam = searchParams.get("next");
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerFormSchema),
    defaultValues: {
      fullName: "",
      email: "",
      phone: "",
      password: "",
      confirmPassword: "",
    },
  });

  const onSubmit = async (data: RegisterFormData) => {
    setServerError(null);
    try {
      const cleanPhone = data.phone.replace(/\D/g, "");
      const formattedPhone = cleanPhone.startsWith("91") ? cleanPhone : `91${cleanPhone}`;

      await registerUser({
        fullName: data.fullName,
        email: data.email,
        phone: formattedPhone,
        password: data.password,
      });

      router.push(`/verify-email?email=${encodeURIComponent(data.email)}`);
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.statusCode === 429) {
          setServerError("Too many attempts. Please wait a short while and try again.");
        } else {
          setServerError(err.message || "Failed to create account. Please check your details.");
        }
      } else {
        setServerError("A network error occurred. Please try again.");
      }
    }
  };

  return (
    <div className="rounded-[24px] bg-white p-6 sm:p-10 shadow-[var(--shadow-panel)]">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-(--ink)">
          Create your account
        </h1>
        <p className="mt-2 text-sm text-(--ink-soft)">
          Sign up to search and request bikes and cars directly from local rental shops and verified individual owners.
        </p>
      </div>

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
          label="Full name"
          htmlFor="fullName"
          required
          error={errors.fullName?.message}
        >
          <Input
            id="fullName"
            autoComplete="name"
            placeholder="Rohan Sharma"
            hasError={Boolean(errors.fullName)}
            {...register("fullName")}
          />
        </Field>

        <Field
          label="Email address"
          htmlFor="email"
          required
          error={errors.email?.message}
        >
          <Input
            id="email"
            type="email"
            autoComplete="email"
            placeholder="rohan@example.com"
            hasError={Boolean(errors.email)}
            {...register("email")}
          />
        </Field>

        <Field
          label="Mobile number"
          htmlFor="phone"
          required
          hint="10-digit Indian number without country code"
          error={errors.phone?.message}
        >
          <div className="relative flex items-center">
            <span className="absolute left-4 text-sm text-(--ink-soft) select-none font-medium">
              +91
            </span>
            <Input
              id="phone"
              type="tel"
              autoComplete="tel-national"
              placeholder="9876543210"
              className="pl-14"
              hasError={Boolean(errors.phone)}
              {...register("phone")}
            />
          </div>
        </Field>

        <Field
          label="Password"
          htmlFor="password"
          required
          hint="At least 8 characters with at least one letter and one number"
          error={errors.password?.message}
        >
          <Input
            id="password"
            type="password"
            autoComplete="new-password"
            hasError={Boolean(errors.password)}
            {...register("password")}
          />
        </Field>

        <Field
          label="Confirm password"
          htmlFor="confirmPassword"
          required
          error={errors.confirmPassword?.message}
        >
          <Input
            id="confirmPassword"
            type="password"
            autoComplete="new-password"
            hasError={Boolean(errors.confirmPassword)}
            {...register("confirmPassword")}
          />
        </Field>

        <div className="pt-2">
          <Button
            type="submit"
            variant="primary"
            className="w-full"
            isLoading={isSubmitting}
            withArrow
          >
            Create account
          </Button>
        </div>
      </form>

      <div className="relative my-6 text-center text-xs text-(--ink-soft)">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-(--line)" />
        </div>
        <span className="relative bg-white px-3 text-(--ink-soft)">or</span>
      </div>

      <GoogleButton mode="register" next={nextParam} />

      <p className="mt-3 text-center text-xs text-(--ink-soft)">
        If you signed up with Google, use Continue with Google.
      </p>

      <div className="mt-8 border-t border-(--line) pt-5 text-center text-xs text-(--ink-soft)">
        Already have an account?{" "}
        <Link
          href={nextParam ? `/login?next=${encodeURIComponent(nextParam)}` : "/login"}
          className="font-semibold text-(--brand) hover:text-(--brand-dark)"
        >
          Sign in
        </Link>
      </div>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense
      fallback={
        <div className="rounded-[24px] bg-white p-8 text-center text-xs text-(--ink-soft) shadow-[var(--shadow-panel)]">
          Loading registration form...
        </div>
      }
    >
      <RegisterForm />
    </Suspense>
  );
}
