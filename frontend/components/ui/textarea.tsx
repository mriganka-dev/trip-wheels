import React from "react";
import clsx from "clsx";

export interface TextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  hasError?: boolean;
}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, hasError = false, disabled, ...props }, ref) => {
    return (
      <textarea
        ref={ref}
        disabled={disabled}
        className={clsx(
          "w-full rounded-[12px] border bg-white p-3.5 text-base sm:text-sm text-(--ink) placeholder:text-(--ink-soft)",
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

Textarea.displayName = "Textarea";
