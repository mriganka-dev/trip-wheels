"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Alert, AlertDescription } from "@/components/ui/alert";
import FullLogo from "src/layouts/full/shared/logo/FullLogo";
import SocialButtons from "../../authforms/social-buttons";
import { useAuth } from "@/hooks/use-auth";
import { getSafeRedirectUrl } from "@/lib/safe-redirect";
import { OAUTH_AGENT_ERROR_MESSAGES, DEFAULT_OAUTH_AGENT_ERROR } from "@/lib/constants";
import { ApiError } from "@/lib/api/client";

const BoxedLogin = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { login, isLoggingIn } = useAuth();

  const nextParam = searchParams.get("next");
  const errorParam = searchParams.get("error");

  const [emailOrPhone, setEmailOrPhone] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [oauthError, setOauthError] = useState<string | null>(null);

  useEffect(() => {
    if (errorParam) {
      setOauthError(OAUTH_AGENT_ERROR_MESSAGES[errorParam] ?? DEFAULT_OAUTH_AGENT_ERROR);
      const params = new URLSearchParams(searchParams.toString());
      params.delete("error");
      const qs = params.toString();
      router.replace(qs ? `/login?${qs}` : "/login");
    }
  }, [errorParam, router, searchParams]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!emailOrPhone.trim() || !password) {
      setError("Please enter your email or phone and password.");
      return;
    }

    try {
      await login({ emailOrPhone: emailOrPhone.trim(), password });
      router.push(getSafeRedirectUrl(nextParam));
      router.refresh();
    } catch (err) {
      if (err instanceof ApiError && err.statusCode === 429) {
        setError("Too many sign-in attempts. Please wait a minute and try again.");
      } else {
        setError(err instanceof Error ? err.message : "Could not sign in. Please try again.");
      }
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-accent px-4 py-8">
      <Card className="w-full max-w-md border-none shadow-lg p-6">
        <div className="mx-auto w-fit">
          <FullLogo />
        </div>

        <div className="text-center">
          <h1 className="text-xl font-semibold">Sign in</h1>
          <p className="text-sm text-muted-foreground">Use your partner account.</p>
        </div>

        {oauthError && (
          <Alert variant="destructive">
            <AlertDescription>{oauthError}</AlertDescription>
          </Alert>
        )}

        <SocialButtons mode="login" nextPath={nextParam} />

        <p className="text-xs text-center text-muted-foreground -mt-2">
          If you signed up with Google, use Continue with Google.
        </p>

        <form onSubmit={handleSubmit} className="space-y-6 w-full">
          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label
                htmlFor="emailOrPhone"
                className="text-sm font-normal text-muted-foreground"
              >
                Email or phone
              </Label>
              <Input
                id="emailOrPhone"
                type="text"
                value={emailOrPhone}
                onChange={(e) => setEmailOrPhone(e.target.value)}
                placeholder="Enter email or phone"
                autoComplete="username"
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label
                htmlFor="password"
                className="text-sm font-normal text-muted-foreground"
              >
                Password
              </Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                autoComplete="current-password"
                required
              />
            </div>
            <div className="flex items-center justify-between text-sm flex-wrap gap-4">
              <div className="flex items-center space-x-3">
                <Checkbox id="remember" className="cursor-pointer" />
                <Label
                  htmlFor="remember"
                  className="text-muted-foreground font-normal cursor-pointer leading-0"
                >
                  Remember this device
                </Label>
              </div>
              <Link
                href="/forgot-password"
                className="text-sm font-medium hover:underline underline-offset-4 transition-all"
              >
                Forgot password?
              </Link>
            </div>
          </div>

          <Button
            type="submit"
            size="lg"
            disabled={isLoggingIn}
            className="w-full rounded-lg"
          >
            {isLoggingIn ? "Signing in..." : "Sign in"}
          </Button>
        </form>

        <div className="flex gap-2 text-sm font-medium mt-4 items-center justify-center">
          <p className="text-muted-foreground">New to Trip Wheels?</p>
          <Link
            href="/register"
            className="text-primary/80 hover:text-primary text-sm font-medium"
          >
            Create a partner account
          </Link>
        </div>
      </Card>
    </div>
  );
};

export default BoxedLogin;
