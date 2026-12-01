"use client";

import Link from "next/link";
import { APP_NAME, DASHBOARD_NAME } from "@/lib/constants";

export default function Footer() {
  return (
    <div className="flex md:flex-row flex-col items-center justify-between gap-3 text-center">
      <p className="text-sm text-muted-foreground">
        {APP_NAME} {DASHBOARD_NAME}
      </p>

      <div className="flex gap-4">
        <Link
          href="https://shadcndashboard.dev/"
          target="_blank"
          rel="noreferrer"
          className="text-sm hover:text-primary text-muted-foreground"
        >
          Shadcn Dashboard
        </Link>
      </div>
    </div>
  );
}
