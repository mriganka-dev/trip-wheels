"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Alert, AlertDescription } from "@/components/ui/alert";

const OAUTH_ERROR_MESSAGES: Record<string, string> = {
  google_cancelled:
    "Google sign-in was cancelled. You can try again or use your email and password.",
  google_failed: "We could not sign you in with Google. Please try again.",
  google_email_unverified:
    "The email on that Google account is not verified, so it cannot be used here.",
  account_suspended: "This account is suspended. Please contact support.",
  wrong_app:
    "This email belongs to a traveler account, so it cannot sign in here. Use a different email for your partner account.",
  no_account:
    "There is no partner account for this Google account yet. Choose Agent or Individual and create one.",
  google_unavailable:
    "Google sign-in is not available right now. Use your email and password.",
};

export function OAuthErrorMessage() {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    const code = searchParams.get("error");
    if (!code) return;
    setMessage(
      OAUTH_ERROR_MESSAGES[code] ??
        "We could not sign you in with Google. Please try again."
    );
    const params = new URLSearchParams(searchParams.toString());
    params.delete("error");
    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
  }, [pathname, router, searchParams]);

  if (!message) return null;

  return (
    <Alert variant="destructive">
      <AlertDescription>{message}</AlertDescription>
    </Alert>
  );
}
