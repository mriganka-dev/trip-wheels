import React from "react";
import { ArrowRight } from "lucide-react";
import clsx from "clsx";

export type ButtonVariant =
  | "primary"
  | "pill"
  | "accent"
  | "secondary"
  | "quiet"
  | "danger";

export type ButtonSize = "sm" | "md" | "lg";

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
  withArrow?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      children,
      className,
      variant = "primary",
      size = "md",
      isLoading = false,
      withArrow = false,
      disabled,
      type = "button",
      ...props
    },
    ref
  ) => {
    const baseClasses =
      "inline-flex items-center justify-center font-medium transition-colors select-none cursor-pointer disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-(--brand) focus-visible:outline-offset-2";

    const variantClasses: Record<ButtonVariant, string> = {
      primary:
        "bg-(--brand) text-white hover:bg-(--brand-dark) active:bg-(--brand-dark) rounded-[14px]",
      pill: "bg-(--brand) text-white hover:bg-(--brand-dark) active:bg-(--brand-dark) rounded-full font-semibold",
      accent:
        "bg-(--accent) text-(--on-accent) hover:brightness-95 active:brightness-90 rounded-[16px] font-semibold",
      secondary:
        "bg-white text-(--ink) border border-(--line) hover:border-(--ink-soft) active:bg-(--surface) rounded-[14px]",
      quiet:
        "bg-transparent text-(--ink) hover:bg-(--surface) active:bg-(--surface) rounded-[12px]",
      danger:
        "bg-white text-(--negative) border border-(--negative) hover:bg-red-50 active:bg-red-100 rounded-[14px]",
    };

    const sizeClasses: Record<ButtonVariant, Record<ButtonSize, string>> = {
      primary: {
        sm: "text-xs px-3.5 py-1.5 min-h-[36px] gap-2",
        md: "text-sm px-5 py-2.5 min-h-[48px] gap-2.5",
        lg: "text-base px-6 py-3.5 min-h-[56px] gap-3",
      },
      pill: {
        sm: "text-xs px-4 py-1.5 min-h-[36px] gap-1.5",
        md: "text-sm px-6 py-2.5 min-h-[44px] gap-2",
        lg: "text-base px-7 py-3 min-h-[48px] gap-2.5",
      },
      accent: {
        sm: "text-sm px-5 py-2.5 min-h-[48px] gap-2",
        md: "text-base px-6 py-3.5 min-h-[56px] gap-3",
        lg: "text-base px-8 py-4 min-h-[64px] gap-4",
      },
      secondary: {
        sm: "text-xs px-3.5 py-1.5 min-h-[36px] gap-2",
        md: "text-sm px-5 py-2.5 min-h-[48px] gap-2.5",
        lg: "text-base px-6 py-3.5 min-h-[56px] gap-3",
      },
      quiet: {
        sm: "text-xs px-2.5 py-1.5 min-h-[32px] gap-1.5",
        md: "text-sm px-3.5 py-2 min-h-[40px] gap-2",
        lg: "text-base px-4 py-2.5 min-h-[48px] gap-2.5",
      },
      danger: {
        sm: "text-xs px-3.5 py-1.5 min-h-[36px] gap-2",
        md: "text-sm px-5 py-2.5 min-h-[48px] gap-2.5",
        lg: "text-base px-6 py-3.5 min-h-[56px] gap-3",
      },
    };

    return (
      <button
        ref={ref}
        type={type}
        disabled={disabled || isLoading}
        className={clsx(
          baseClasses,
          variantClasses[variant],
          sizeClasses[variant][size],
          className
        )}
        {...props}
      >
        {isLoading ? (
          "Please wait..."
        ) : (
          <>
            <span className={withArrow ? "flex-1 text-left" : undefined}>
              {children}
            </span>
            {withArrow && <ArrowRight className="w-5 h-5 shrink-0 ml-auto" />}
          </>
        )}
      </button>
    );
  }
);

Button.displayName = "Button";
