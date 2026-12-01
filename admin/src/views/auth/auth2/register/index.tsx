"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import FullLogo from "src/layouts/full/shared/logo/FullLogo";
import SocialButtons from "../../authforms/social-buttons";
import { registerUser } from "@/lib/api/auth";
import { ApiError } from "@/lib/api/client";
import { OAUTH_AGENT_ERROR_MESSAGES, DEFAULT_OAUTH_AGENT_ERROR } from "@/lib/constants";

const BoxedRegister = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const errorParam = searchParams.get("error");
  const nextParam = searchParams.get("next");

  const [role, setRole] = useState<"agent" | "individual" | "">("");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [oauthError, setOauthError] = useState<string | null>(null);

  useEffect(() => {
    if (errorParam) {
      setOauthError(OAUTH_AGENT_ERROR_MESSAGES[errorParam] ?? DEFAULT_OAUTH_AGENT_ERROR);
      const params = new URLSearchParams(searchParams.toString());
      params.delete("error");
      const qs = params.toString();
      router.replace(qs ? `/register?${qs}` : "/register");
    }
  }, [errorParam, router, searchParams]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!role) {
      setError("Choose Agent or Individual first.");
      return;
    }
    if (!/^(?=.*[A-Za-z])(?=.*\d).{8,}$/.test(password)) {
      setError("Password must be at least 8 characters and include a letter and a number.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setSubmitting(true);
    try {
      await registerUser({
        role,
        fullName: fullName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        password,
      });
      router.push(`/verify-email?email=${encodeURIComponent(email.trim())}`);
    } catch (err) {
      if (err instanceof ApiError && err.statusCode === 429) {
        setError("Too many attempts. Please wait a minute and try again.");
      } else {
        setError(err instanceof Error ? err.message : "Could not create account.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-muted py-8 px-4 flex justify-center items-center">
      <Card className="md:w-112.5 w-full border-none shadow-lg p-6">
        <div className="mx-auto w-fit">
          <FullLogo />
        </div>

        <div className="text-center">
          <h1 className="text-xl font-semibold">Create your partner account</h1>
        </div>

        {oauthError && (
          <Alert variant="destructive">
            <AlertDescription>{oauthError}</AlertDescription>
          </Alert>
        )}

        <div className="grid grid-cols-1 gap-2">
          <label className="flex items-start gap-3 rounded-lg border border-border p-3 cursor-pointer hover:bg-muted/40">
            <input
              type="radio"
              name="ownerType"
              value="agent"
              checked={role === "agent"}
              onChange={() => setRole("agent")}
              className="mt-1"
            />
            <div>
              <p className="text-sm font-medium">Agent</p>
              <p className="text-xs text-muted-foreground">
                I run a rental shop or business with several vehicles.
              </p>
            </div>
          </label>
          <label className="flex items-start gap-3 rounded-lg border border-border p-3 cursor-pointer hover:bg-muted/40">
            <input
              type="radio"
              name="ownerType"
              value="individual"
              checked={role === "individual"}
              onChange={() => setRole("individual")}
              className="mt-1"
            />
            <div>
              <p className="text-sm font-medium">Individual</p>
              <p className="text-xs text-muted-foreground">
                I rent out my own vehicle, up to 2 vehicles.
              </p>
            </div>
          </label>
        </div>

        <SocialButtons mode="register" ownerType={role} nextPath={nextParam} />

        <form onSubmit={handleSubmit} className="space-y-4 w-full">
          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <div className="space-y-1.5">
            <Label htmlFor="fullName" className="text-sm font-normal text-muted-foreground">
              Full name
            </Label>
            <Input
              id="fullName"
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Enter your full name"
              required
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="email" className="text-sm font-normal text-muted-foreground">
              Email
            </Label>
            <Input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              required
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="phone" className="text-sm font-normal text-muted-foreground">
              Mobile number
            </Label>
            <Input
              id="phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Enter your 10-digit mobile number"
              required
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="password" className="text-sm font-normal text-muted-foreground">
              Password
            </Label>
            <Input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 8 characters with letter and number"
              required
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="confirmPassword" className="text-sm font-normal text-muted-foreground">
              Confirm password
            </Label>
            <Input
              id="confirmPassword"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Re-enter your password"
              required
            />
          </div>

          <Button
            type="submit"
            size="lg"
            disabled={submitting}
            className="w-full rounded-lg"
          >
            {submitting ? "Creating account..." : "Create account"}
          </Button>
        </form>

        <div className="flex gap-2 text-sm text-muted-foreground font-medium mt-4 items-center justify-center">
          <p>Already have an account?</p>
          <Link href="/login" className="text-primary/80 hover:text-primary font-medium">
            Sign in
          </Link>
        </div>
      </Card>
    </div>
  );
};

export default BoxedRegister;
