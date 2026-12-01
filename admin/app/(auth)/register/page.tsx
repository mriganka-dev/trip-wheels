"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { GoogleButton } from "@/components/auth/google-button";
import { OAuthErrorMessage } from "@/components/auth/oauth-error-message";
import { registerUser } from "@/lib/api/auth";
import { getSafeRedirect } from "@/lib/safe-redirect";

function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = getSafeRedirect(searchParams.get("next"));

  const [ownerType, setOwnerType] = useState<"agent" | "individual" | "">("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isBusy, setIsBusy] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!ownerType) {
      setError("Choose Agent or Individual first.");
      return;
    }
    if (password.length < 8 || !/[a-zA-Z]/.test(password) || !/\d/.test(password)) {
      setError("Password must be at least 8 characters with a letter and a number.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setIsBusy(true);
    try {
      await registerUser({
        role: ownerType,
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        password,
      });
      router.replace(`/verify-email?email=${encodeURIComponent(email.trim())}`);
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Unable to create account."
      );
    } finally {
      setIsBusy(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Create your partner account</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <OAuthErrorMessage />

        {error && (
          <p className="text-sm text-destructive" role="alert">
            {error}
          </p>
        )}

        <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
          <RadioGroup
            value={ownerType}
            onValueChange={(val) => setOwnerType(val as "agent" | "individual")}
            className="space-y-2"
          >
            <label
              htmlFor="role-agent"
              className="flex items-start gap-3 rounded-md border p-3 cursor-pointer"
            >
              <RadioGroupItem value="agent" id="role-agent" className="mt-0.5" />
              <div>
                <div className="text-sm font-medium">Agent</div>
                <div className="text-xs text-muted-foreground">
                  I run a rental shop or business with several vehicles.
                </div>
              </div>
            </label>
            <label
              htmlFor="role-individual"
              className="flex items-start gap-3 rounded-md border p-3 cursor-pointer"
            >
              <RadioGroupItem
                value="individual"
                id="role-individual"
                className="mt-0.5"
              />
              <div>
                <div className="text-sm font-medium">Individual</div>
                <div className="text-xs text-muted-foreground">
                  I rent out my own vehicle, up to 2 vehicles.
                </div>
              </div>
            </label>
          </RadioGroup>

          <div className="space-y-1.5">
            <Label htmlFor="reg-name">Full name</Label>
            <Input
              id="reg-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              disabled={isBusy}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="reg-email">Email</Label>
            <Input
              id="reg-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              disabled={isBusy}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="reg-phone">Mobile number</Label>
            <Input
              id="reg-phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              required
              disabled={isBusy}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="reg-password">Password</Label>
            <Input
              id="reg-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              disabled={isBusy}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="reg-confirm">Confirm password</Label>
            <Input
              id="reg-confirm"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              disabled={isBusy}
            />
          </div>

          <Button type="submit" className="w-full" disabled={isBusy}>
            {isBusy ? "Creating account..." : "Create account"}
          </Button>
        </form>

        <div className="relative flex items-center py-1">
          <div className="flex-grow border-t" />
          <span className="mx-3 text-xs text-muted-foreground">or</span>
          <div className="flex-grow border-t" />
        </div>

        <div className="space-y-1.5">
          <GoogleButton
            mode="register"
            ownerType={ownerType || undefined}
            nextPath={nextPath}
            disabled={!ownerType}
          />
          {!ownerType && (
            <p className="text-center text-xs text-muted-foreground">
              Choose Agent or Individual first.
            </p>
          )}
        </div>

        <p className="text-center text-sm text-muted-foreground">
          Already have an account?{" "}
          <Link href="/login" className="text-primary hover:underline">
            Sign in
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={null}>
      <RegisterForm />
    </Suspense>
  );
}
