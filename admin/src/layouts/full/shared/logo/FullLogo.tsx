"use client";

import Link from "next/link";
import { APP_NAME } from "@/lib/constants";

const FullLogo = () => {
  return (
    <Link
      href="/"
      className="flex items-center gap-2 font-semibold text-base tracking-tight text-foreground whitespace-nowrap overflow-hidden"
    >
      <span className="truncate">{APP_NAME}</span>
    </Link>
  );
};

export default FullLogo;
