import React from "react";
import clsx from "clsx";

export type BadgeTone = "neutral" | "positive" | "negative" | "warning";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  tone?: BadgeTone;
}

export function Badge({
  children,
  className,
  tone = "neutral",
  ...props
}: BadgeProps) {
  const toneClasses: Record<BadgeTone, string> = {
    neutral: "bg-(--surface) text-(--ink)",
    positive: "bg-(--brand-tint) text-(--brand-dark)",
    warning: "bg-amber-50 text-(--warning)",
    negative: "bg-red-50 text-(--negative)",
  };

  return (
    <span
      className={clsx(
        "inline-flex items-center justify-center h-[28px] px-3.5 rounded-full text-xs font-semibold select-none",
        toneClasses[tone],
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
}
