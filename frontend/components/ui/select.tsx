import React from "react";
import clsx from "clsx";

export interface SelectProps
  extends React.SelectHTMLAttributes<HTMLSelectElement> {
  hasError?: boolean;
}

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  ({ className, hasError = false, disabled, children, ...props }, ref) => {
    return (
      <select
        ref={ref}
        disabled={disabled}
        className={clsx(
          "w-full h-[52px] rounded-[12px] border bg-white px-4 text-base sm:text-sm text-(--ink)",
          "transition-colors disabled:cursor-not-allowed disabled:bg-(--surface) disabled:opacity-70",
          "focus:outline-none focus:ring-2 focus:ring-(--brand) focus:border-transparent",
          hasError ? "border-(--negative)" : "border-(--line)",
          className
        )}
        {...props}
      >
        {children}
      </select>
    );
  }
);

Select.displayName = "Select";
