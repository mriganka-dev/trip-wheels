"use client";

import React from "react";
import { Button } from "@/components/ui/button";
import { getSafeRedirectUrl } from "@/lib/safe-redirect";

interface SocialButtonsProps {
  mode?: "login" | "register";
  ownerType?: "agent" | "individual" | "";
  nextPath?: string | null;
}

const SocialButtons: React.FC<SocialButtonsProps> = ({
  mode = "login",
  ownerType = "",
  nextPath,
}) => {
  const safeNext = getSafeRedirectUrl(nextPath);
  const isRegister = mode === "register";
  const isDisabled = isRegister && !ownerType;

  const href = isRegister
    ? `/api/v1/auth/google?app=agent&mode=register&type=${encodeURIComponent(ownerType)}&next=${encodeURIComponent(safeNext)}`
    : `/api/v1/auth/google?app=agent&mode=login&next=${encodeURIComponent(safeNext)}`;

  return (
    <>
      <div className="flex flex-col items-center justify-center gap-2 w-full">
        {isDisabled ? (
          <Button
            type="button"
            variant="outline"
            disabled
            className="h-9 shadow-xs flex-1 gap-2 px-5! py-2! rounded-lg text-sm font-medium dark:bg-background w-full"
          >
            <img
              src="/images/google-g.svg"
              alt="Google"
              width={16}
              height={16}
              className="w-4 h-4"
            />
            Continue with Google
          </Button>
        ) : (
          <Button
            variant="outline"
            nativeButton={false} render={<a href={href} />}
            className="h-9 shadow-xs flex-1 gap-2 px-5! py-2! rounded-lg text-sm font-medium dark:bg-background hover:cursor-pointer w-full"
          >
            <img
              src="/images/google-g.svg"
              alt="Google"
              width={16}
              height={16}
              className="w-4 h-4"
            />
            Continue with Google
          </Button>
        )}

        {isDisabled && (
          <p className="text-xs text-muted-foreground">
            Choose Agent or Individual first.
          </p>
        )}
      </div>

      <div className="w-full flex items-center gap-3 text-sm font-normal text-muted-foreground before:content-[''] before:h-px before:flex-1 before:bg-border after:content-[''] after:h-px after:flex-1 after:bg-border">
        or
      </div>
    </>
  );
};

export default SocialButtons;
