"use client";

import Link from "next/link";
import { Car } from "lucide-react";
import { APP_NAME } from "@/lib/constants";

const FullLogo = () => {
  return (
    <Link
      href="/"
      className="flex items-center gap-2.5 text-foreground whitespace-nowrap overflow-hidden"
    >
      <span className="h-8 w-8 rounded-lg bg-primary text-primary-foreground flex items-center justify-center shrink-0">
        <Car className="h-4 w-4" />
      </span>
      <span className="flex flex-col leading-tight group-data-[state=collapsed]:hidden">
        <span className="font-semibold text-sm tracking-tight">{APP_NAME}</span>
        <span className="text-[11px] text-muted-foreground">Partner</span>
      </span>
    </Link>
  );
};

export default FullLogo;
