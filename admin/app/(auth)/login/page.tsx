"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { GoogleButton } from "@/components/auth/google-button";
import { OAuthErrorMessage } from "@/components/auth/oauth-error-message";
import { loginUser } from "@/lib/api/auth";
import { useAuth } from "@/hooks/use-auth";
import { getSafeRedirect } from "@/lib/safe-redirect";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { refresh } = useAuth();
  const nextPath = getSafeRedirect(searchParams.get("next"));

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isBusy, setIsBusy] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsBusy(true);
    try {
      await loginUser({ identifier: identifier.trim(), password });
      await refresh();
      router.replace(nextPath);
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : "Unable to sign in. Please check your details and try again.";
      setError(msg);
    } finally {
      setIsBusy(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Sign in</CardTitle>
        <CardDescription>Use your partner account.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <OAuthErrorMessage />

        {error && (
          <p className="text-sm text-destructive" role="alert">
            {error}
          </p>
        )}

        <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="login-identifier">Email or phone</Label>
            <Input
              id="login-identifier"
              type="text"
              autoComplete="username"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              required
              disabled={isBusy}
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <Label htmlFor="login-password">Password</Label>
              <Link
                href="/forgot-password"
                className="text-xs text-primary hover:underline"
              >
                Forgot password?
              </Link>
            </div>
            <Input
              id="login-password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              disabled={isBusy}
            />
          </div>

          <Button type="submit" className="w-full" disabled={isBusy}>
            {isBusy ? "Signing in..." : "Sign in"}
          </Button>
        </form>

        <div className="relative flex items-center py-1">
          <div className="flex-grow border-t" />
          <span className="mx-3 text-xs text-muted-foreground">or</span>
          <div className="flex-grow border-t" />
        </div>

        <GoogleButton mode="login" nextPath={nextPath} />

        <p className="text-center text-xs text-muted-foreground">
          If you signed up with Google, use Continue with Google.
        </p>

        <p className="text-center text-sm text-muted-foreground">
          <Link href="/register" className="text-primary hover:underline">
            Create a partner account
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={null}>
      <LoginForm />
    </Suspense>
  );
}
