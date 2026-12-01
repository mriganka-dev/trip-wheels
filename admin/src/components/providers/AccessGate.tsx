"use client";

import { useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ShieldAlert, Lock } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/hooks/use-auth";
import { checkAccess } from "@/lib/access-rules";
import { env } from "@/lib/env";

function getSafeEnv(getter: () => string, fallback: string): string {
  try {
    return getter();
  } catch {
    return fallback;
  }
}

export function AccessGate({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, profile, isLoading, logout, isLoggingOut } = useAuth();

  const decision = isLoading ? null : checkAccess(pathname, user, profile);

  useEffect(() => {
    if (decision?.status === "redirect") {
      router.replace(decision.to);
    }
  }, [decision, router]);

  if (isLoading || !decision || decision.status === "redirect") {
    return (
      <div className="flex flex-col gap-4 p-4">
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-48 w-full" />
      </div>
    );
  }

  if (decision.status === "blocked") {
    if (decision.reason === "role_mismatch") {
      return (
        <div className="min-h-[60vh] flex items-center justify-center p-4">
          <Card className="max-w-md w-full">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ShieldAlert className="h-5 w-5 text-destructive" />
                Partner account required
              </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-4 text-sm text-muted-foreground">
              <p>
                This is the partner dashboard for agents and owners. Travelers book on{" "}
                <a
                  href={getSafeEnv(() => env.customerSiteUrl, "/")}
                  target="_blank"
                  rel="noreferrer"
                  className="text-primary hover:underline"
                >
                  Trip Wheels
                </a>
                .
              </p>
              <Button
                variant="outline"
                disabled={isLoggingOut}
                onClick={() => logout().catch(() => {})}
              >
                Sign out
              </Button>
            </CardContent>
          </Card>
        </div>
      );
    }

    if (decision.reason === "suspended") {
      return (
        <div className="min-h-[60vh] flex items-center justify-center p-4">
          <Card className="max-w-md w-full">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ShieldAlert className="h-5 w-5 text-destructive" />
                Account suspended
              </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-4 text-sm text-muted-foreground">
              <p>
                Your partner account is currently suspended. Contact support at{" "}
                <a
                  href={`mailto:${getSafeEnv(() => env.supportEmail, "")}`}
                  className="text-primary hover:underline"
                >
                  {getSafeEnv(() => env.supportEmail, "support")}
                </a>
                .
              </p>
              <Button
                variant="outline"
                disabled={isLoggingOut}
                onClick={() => logout().catch(() => {})}
              >
                Sign out
              </Button>
            </CardContent>
          </Card>
        </div>
      );
    }

    if (decision.reason === "verification_required") {
      return (
        <div className="min-h-[60vh] flex items-center justify-center p-4">
          <Card className="max-w-md w-full">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Lock className="h-5 w-5 text-warning" />
                Verification required
              </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-4 text-sm text-muted-foreground">
              <p>
                Complete your partner verification before opening Vehicles, Bookings, or Schedule.
              </p>
              <Button nativeButton={false} render={<Link href="/verification" />}>
                Go to Verification
              </Button>
            </CardContent>
          </Card>
        </div>
      );
    }
  }

  return <>{children}</>;
}
