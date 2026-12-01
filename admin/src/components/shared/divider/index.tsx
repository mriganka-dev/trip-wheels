"use client";

import { cn } from "@/lib/utils";

interface DividerProps {
  className?: string;
  noContainer?: boolean;
}

export function Divider({ className }: DividerProps) {
  return (
    <div
      className={cn("w-full border-t border-border", className)}
      aria-hidden="true"
    />
  );
}

export default Divider;
