import React from "react";
import Link from "next/link";
import { APP_NAME } from "@/lib/constants";
import clsx from "clsx";

export interface WordmarkProps {
  variant?: "solid" | "hero";
  className?: string;
  href?: string;
}

export function Wordmark({
  variant = "solid",
  className,
  href = "/",
}: WordmarkProps) {
  const isHero = variant === "hero";

  const content = (
    <div className={clsx("inline-flex items-center gap-2.5 select-none", className)}>
      {/* Brand mark */}
      <svg
        width="32"
        height="32"
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0"
        aria-hidden="true"
      >
        <rect
          width="32"
          height="32"
          rx="8"
          fill={isHero ? "#FFFFFF" : "#1650E0"}
        />
        <circle
          cx="16"
          cy="16"
          r="9"
          stroke={isHero ? "#1650E0" : "#FFFFFF"}
          strokeWidth="2.5"
        />
        <circle
          cx="16"
          cy="16"
          r="4"
          fill={isHero ? "#1650E0" : "#FFFFFF"}
        />
        <path
          d="M16 7V11M16 21V25M7 16H11M21 16H25"
          stroke={isHero ? "#1650E0" : "#FFFFFF"}
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>

      {/* Wordmark text */}
      <span
        className={clsx(
          "font-bold text-xl tracking-tight leading-none",
          isHero ? "text-white" : "text-(--ink)"
        )}
      >
        {APP_NAME}
      </span>
    </div>
  );

  if (href) {
    return (
      <Link
        href={href}
        className="inline-flex items-center transition-opacity hover:opacity-90"
        aria-label={`${APP_NAME} Home`}
      >
        {content}
      </Link>
    );
  }

  return content;
}
