"use client";

import { Button } from "@/components/ui/button";

interface GoogleButtonProps {
  mode: "login" | "register";
  ownerType?: "agent" | "individual";
  nextPath?: string;
  disabled?: boolean;
}

export function GoogleButton({
  mode,
  ownerType,
  nextPath = "/",
  disabled = false,
}: GoogleButtonProps) {
  const params = new URLSearchParams({
    app: "agent",
    mode,
    next: nextPath,
  });
  if (mode === "register" && ownerType) {
    params.set("type", ownerType);
  }
  const href = `/api/v1/auth/google?${params.toString()}`;

  if (disabled) {
    return (
      <Button type="button" variant="outline" className="w-full" disabled>
        <img
          src="/images/google-g.svg"
          alt=""
          className="mr-2 h-4 w-4"
          aria-hidden="true"
        />
        Continue with Google
      </Button>
    );
  }

  return (
    <Button variant="outline" className="w-full" render={<a href={href} />}>
      <img
        src="/images/google-g.svg"
        alt=""
        className="mr-2 h-4 w-4"
        aria-hidden="true"
      />
      Continue with Google
    </Button>
  );
}
