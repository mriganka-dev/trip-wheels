"use client";

import Link from "next/link";
import { APP_NAME, DASHBOARD_NAME } from "@/lib/constants";

export default function Footer() {
  return (
    <div className="flex md:flex-row flex-col items-center justify-between gap-3 text-center">
      <p className="text-sm text-muted-foreground">
        {APP_NAME} {DASHBOARD_NAME}
      </p>
    </div>
  );
}
