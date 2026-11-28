"use client";

import React from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import clsx from "clsx";

export const Dialog = DialogPrimitive.Root;
export const DialogTrigger = DialogPrimitive.Trigger;
export const DialogClose = DialogPrimitive.Close;

export function DialogContent({
  children,
  className,
  title,
  description,
  ...props
}: DialogPrimitive.DialogContentProps & {
  title?: string;
  description?: string;
}) {
  return (
    <DialogPrimitive.Portal>
      {/* Flat dark overlay at 30 percent opacity */}
      <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-black/30 transition-opacity duration-150" />
      <DialogPrimitive.Content
        className={clsx(
          "fixed left-[50%] top-[50%] z-50 w-full max-w-lg translate-x-[-50%] translate-y-[-50%]",
          "rounded-[24px] bg-white p-6 sm:p-8 text-(--ink) shadow-[var(--shadow-panel)]",
          "transition-all duration-150 focus:outline-hidden",
          className
        )}
        {...props}
      >
        <div className="flex items-start justify-between gap-4 mb-4">
          <div>
            {title && (
              <DialogPrimitive.Title className="text-xl font-bold tracking-tight text-(--ink)">
                {title}
              </DialogPrimitive.Title>
            )}
            {description && (
              <DialogPrimitive.Description className="text-sm text-(--ink-soft) mt-1">
                {description}
              </DialogPrimitive.Description>
            )}
          </div>
          <DialogPrimitive.Close
            className="rounded-[12px] p-2 text-(--ink-soft) hover:text-(--ink) hover:bg-(--surface) focus-visible:outline-2 focus-visible:outline-(--brand)"
            aria-label="Close dialog"
          >
            <X className="w-5 h-5" />
          </DialogPrimitive.Close>
        </div>
        {children}
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  );
}
