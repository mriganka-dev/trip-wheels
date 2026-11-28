"use client";

import * as React from "react";
import { usePathname, useRouter } from "next/navigation";
import { LogOut, ShieldAlert } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { useIdleTimeout } from "@/hooks/use-idle-timeout";
import { logoutUser } from "@/lib/api/auth";
import { getSafeNextUrl } from "@/lib/auth-redirect";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

export function SessionGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, isLoading, isAuthenticated, isAdmin, logout, isLoggingOut } =
    useAuth();

  const handleIdleSignOut = React.useCallback(async () => {
    try {
      await logoutUser();
    } catch {
      // Ignore network error during idle sign-out
    }
    router.replace("/login?reason=idle");
  }, [router]);

  const { isWarningOpen, staySignedIn } = useIdleTimeout({
    onSignOut: handleIdleSignOut,
    isPaused: !isAuthenticated || !isAdmin,
  });

  React.useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      const nextTarget = getSafeNextUrl(pathname);
      const loginUrl =
        nextTarget === "/"
          ? "/login"
          : `/login?next=${encodeURIComponent(nextTarget)}`;
      router.replace(loginUrl);
    }
  }, [isAuthenticated, isLoading, pathname, router]);

  if (isLoading || !isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-6">
        <div className="w-full max-w-md space-y-4">
          <Skeleton className="h-6 w-48 mx-auto" />
          <Skeleton className="h-32 w-full rounded-lg" />
        </div>
      </div>
    );
  }

  if (!isAdmin || user?.accountStatus === "suspended") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-accent px-4">
        <Card className="w-full max-w-md border-border">
          <CardHeader className="text-center space-y-2">
            <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-destructive/10 text-destructive">
              <ShieldAlert className="size-5" />
            </div>
            <CardTitle className="text-lg">Access restricted</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-center">
            <p className="text-sm text-muted-foreground">
              {user?.accountStatus === "suspended"
                ? "Your account has been suspended. Contact a platform administrator."
                : "This console is for the Trip Wheels team."}
            </p>
            <Button
              variant="outline"
              onClick={() => void logout()}
              isLoading={isLoggingOut}
              className="w-full cursor-pointer"
            >
              <LogOut className="size-4 mr-2" />
              Sign out
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <>
      {children}
      <AlertDialog open={isWarningOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Session expiring soon</AlertDialogTitle>
            <AlertDialogDescription>
              You have been inactive for 29 minutes. For security, you will be
              signed out in 1 minute unless you choose to stay signed in.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <Button
              variant="outline"
              onClick={() => void handleIdleSignOut()}
              className="cursor-pointer"
            >
              Sign out
            </Button>
            <AlertDialogAction onClick={staySignedIn} className="cursor-pointer">
              Stay signed in
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
