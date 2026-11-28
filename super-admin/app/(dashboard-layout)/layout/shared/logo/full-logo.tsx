"use client";

import Link from "next/link";
import { APP_NAME } from "@/lib/constants";

export default function FullLogo() {
  return (
    <Link
      href="/"
      className="flex flex-col leading-tight min-w-0"
      aria-label={`${APP_NAME} Super Admin home`}
    >
      <span
        className="text-base font-bold tracking-tight text-foreground truncate"
        style={{ fontFamily: "var(--font-display)" }}
      >
        {APP_NAME}
      </span>
      <span className="text-[11px] font-medium text-muted-foreground truncate group-data-[state=collapsed]:hidden">
        Super Admin
      </span>
    </Link>
  );
}
