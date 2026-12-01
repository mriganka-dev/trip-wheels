"use client";

import { useEffect, useState } from "react";

interface CountdownProps {
  deadline: string | Date;
  className?: string;
}

function formatRemaining(deadlineMs: number): string {
  const diffMs = deadlineMs - Date.now();
  if (diffMs <= 0) return "Time is up";
  const totalMinutes = Math.ceil(diffMs / 60_000);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (hours > 0) {
    return `${hours} h ${minutes} min left`;
  }
  return `${minutes} min left`;
}

export function Countdown({ deadline, className }: CountdownProps) {
  const deadlineMs =
    typeof deadline === "string" ? new Date(deadline).getTime() : deadline.getTime();
  const [text, setText] = useState(() => formatRemaining(deadlineMs));

  useEffect(() => {
    setText(formatRemaining(deadlineMs));
    const timer = setInterval(() => {
      setText(formatRemaining(deadlineMs));
    }, 30_000);
    return () => clearInterval(timer);
  }, [deadlineMs]);

  return <span className={className}>{text}</span>;
}
