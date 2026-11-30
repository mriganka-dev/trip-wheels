import React from "react";
import clsx from "clsx";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  hasError?: boolean;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, hasError = false, disabled, ...props }, ref) => {
    return (
      <input
        ref={ref}
        disabled={disabled}
        className={clsx(
          "w-full h-[52px] rounded-[12px] border bg-white px-4 text-base sm:text-sm text-(--ink) placeholder:text-(--ink-soft)",
          "transition-colors disabled:cursor-not-allowed disabled:bg-(--surface) disabled:opacity-70",
          "focus:outline-none focus:ring-2 focus:ring-(--brand) focus:border-transparent",
          hasError ? "border-(--negative)" : "border-(--line)",
          className
        )}
        {...props}
      />
    );
  }
);

Input.displayName = "Input";
