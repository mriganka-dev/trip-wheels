import React from "react";
import clsx from "clsx";

export type CardProps = React.HTMLAttributes<HTMLDivElement>;

export function Card({ children, className, ...props }: CardProps) {
  return (
    <div
      className={clsx(
        "bg-(--surface) rounded-[24px] p-4 sm:p-6 transition-colors",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}
