import React from "react";
import clsx from "clsx";

export type PanelProps = React.HTMLAttributes<HTMLDivElement>;

export function Panel({ children, className, ...props }: PanelProps) {
  return (
    <div
      className={clsx(
        "bg-white rounded-[24px] shadow-[var(--shadow-panel)] transition-shadow",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}
