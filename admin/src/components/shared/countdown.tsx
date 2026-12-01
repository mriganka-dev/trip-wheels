"use client";

import { useEffect, useState } from "react";
import { formatCountdown } from "@/lib/format";
import { cn } from "@/lib/utils";

export interface CountdownProps {
  deadline: string | Date;
  className?: string;
}

export function Countdown({ deadline, className }: CountdownProps) {
  const [text, setText] = useState(() => formatCountdown(deadline));

  useEffect(() => {
    setText(formatCountdown(deadline));
    const interval = setInterval(() => {
      setText(formatCountdown(deadline));
    }, 30_000);
    return () => clearInterval(interval);
  }, [deadline]);

  return (
    <span className={cn("tabular-nums text-sm", className)}>{text}</span>
  );
}
