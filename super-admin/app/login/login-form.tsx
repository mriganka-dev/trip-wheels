"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { AlertCircle, Eye, EyeOff } from "lucide-react";
import { AuthShell } from "@/components/auth/auth-shell";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/hooks/use-auth";
import { getAuthErrorMessage, getSafeNextUrl } from "@/lib/auth-redirect";

const loginSchema = z.object({
  emailOrPhone: z
    .string()
    .trim()
    .min(3, "Enter your email address or phone number"),
  password: z.string().min(1, "Enter your password"),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextUrl = getSafeNextUrl(searchParams.get("next"));
  const reason = searchParams.get("reason");

  const { login, isLoggingIn } = useAuth();
  const [showPassword, setShowPassword] = React.useState(false);
  const [serverError, setServerError] = React.useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      emailOrPhone: "",
      password: "",
    },
  });

  const onSubmit = async (values: LoginFormValues) => {
    setServerError(null);
    try {
      await login(values);
      router.replace(nextUrl);
      router.refresh();
    } catch (err: unknown) {
      setServerError(
        getAuthErrorMessage(err, "Unable to sign in. Check your credentials.")
      );
    }
  };

  return (
    <AuthShell
      title="Sign in"
      description="Sign in with your Trip Wheels administrator account."
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {reason === "idle" && !serverError && (
          <Alert className="py-2.5">
            <AlertCircle className="size-4" />
            <AlertDescription className="text-xs">
              You were signed out after 30 minutes of inactivity.
            </AlertDescription>
          </Alert>
        )}

        {serverError && (
          <Alert variant="destructive" className="py-2.5">
            <AlertCircle className="size-4" />
            <AlertDescription className="text-xs">{serverError}</AlertDescription>
          </Alert>
        )}

        <div className="space-y-1.5">
          <Label htmlFor="emailOrPhone">Email or phone</Label>
          <Input
            id="emailOrPhone"
            type="text"
            autoComplete="username"
            placeholder="Enter your email or phone number"
            disabled={isLoggingIn}
            {...register("emailOrPhone")}
          />
          {errors.emailOrPhone && (
            <p className="text-xs text-destructive">
              {errors.emailOrPhone.message}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <Label htmlFor="password">Password</Label>
            <Link
              href="/forgot-password"
              className="text-xs font-medium text-primary hover:underline"
            >
              Forgot password?
            </Link>
          </div>
          <div className="relative">
            <Input
              id="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              placeholder="Enter your password"
              disabled={isLoggingIn}
              className="pr-9"
              {...register("password")}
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
          {errors.password && (
            <p className="text-xs text-destructive">{errors.password.message}</p>
          )}
        </div>

        <Button
          type="submit"
          isLoading={isLoggingIn}
          className="w-full cursor-pointer"
        >
          Sign in
        </Button>

        <p className="text-center text-xs text-muted-foreground pt-1">
          Accounts are created by the platform team.
        </p>
      </form>
    </AuthShell>
  );
}
