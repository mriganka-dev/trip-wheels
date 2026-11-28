"use client";

import React, { useEffect } from "react";
import { X } from "lucide-react";
import clsx from "clsx";

export interface BottomSheetProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  description?: string;
  children: React.ReactNode;
  className?: string;
}

export function BottomSheet({
  isOpen,
  onClose,
  title,
  description,
  children,
  className,
}: BottomSheetProps) {
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center md:items-center">
      {/* Flat dark backdrop */}
      <div
        className="fixed inset-0 bg-black/30 transition-opacity duration-200"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Sheet content */}
      <div
        role="dialog"
        aria-modal="true"
        className={clsx(
          "relative z-50 w-full max-w-lg bg-white p-6 shadow-[var(--shadow-panel)]",
          "rounded-t-[24px] md:rounded-[24px]",
          "max-h-[90vh] overflow-y-auto",
          "transition-transform duration-200 ease-out",
          className
        )}
      >
        <div className="flex items-start justify-between gap-4 mb-4">
          <div>
            {title && (
              <h2 className="text-xl font-bold tracking-tight text-(--ink)">
                {title}
              </h2>
            )}
            {description && (
              <p className="text-sm text-(--ink-soft) mt-1">{description}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-[12px] p-2 text-(--ink-soft) hover:text-(--ink) hover:bg-(--surface) focus-visible:outline-2 focus-visible:outline-(--brand)"
            aria-label="Close sheet"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
