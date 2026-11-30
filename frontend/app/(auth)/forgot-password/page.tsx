"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  forgotPasswordFormSchema,
  type ForgotPasswordFormData,
} from "@/lib/validations/auth";
import { forgotPassword } from "@/lib/api/auth";
import { ApiError } from "@/lib/api/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field } from "@/components/ui/field";

export default function ForgotPasswordPage() {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordFormData>({
    resolver: zodResolver(forgotPasswordFormSchema),
    defaultValues: {
      email: "",
    },
  });

  const onSubmit = async (data: ForgotPasswordFormData) => {
    setServerError(null);
    try {
      await forgotPassword(data);
      router.push(`/reset-password?email=${encodeURIComponent(data.email)}`);
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.statusCode === 429) {
          setServerError("Too many password reset requests. Please wait before trying again.");
        } else {
          setServerError(err.message || "Failed to process request. Please try again.");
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
          Reset your password
        </h1>
        <p className="mt-2 text-sm text-(--ink-soft)">
          Enter your registered email address to receive a 6-digit recovery code.
        </p>
      </div>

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
          label="Registered email address"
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

        <div className="pt-2">
          <Button
            type="submit"
            variant="primary"
            className="w-full"
            isLoading={isSubmitting}
            withArrow
          >
            Send recovery code
          </Button>
        </div>
      </form>

      <div className="mt-8 border-t border-(--line) pt-5 text-center text-xs text-(--ink-soft)">
        Remember your password?{" "}
        <Link
          href="/login"
          className="font-semibold text-(--brand) hover:text-(--brand-dark)"
        >
          Return to sign in
        </Link>
      </div>
    </div>
  );
}
