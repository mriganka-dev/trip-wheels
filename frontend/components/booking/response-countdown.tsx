"use client";

import React, { useEffect, useState } from "react";
import { formatTime } from "@/lib/format";
import { Clock } from "lucide-react";

interface ResponseCountdownProps {
  deadline: string;
}

interface TimeRemaining {
  totalSeconds: number;
  hours: number;
  minutes: number;
  seconds: number;
  isExpired: boolean;
}

function calculateRemaining(deadlineStr: string): TimeRemaining {
  const deadlineDate = new Date(deadlineStr);
  const now = new Date();
  const diffMs = deadlineDate.getTime() - now.getTime();

  if (diffMs <= 0) {
    return {
      totalSeconds: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      isExpired: true,
    };
  }

  const totalSeconds = Math.floor(diffMs / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return {
    totalSeconds,
    hours,
    minutes,
    seconds,
    isExpired: false,
  };
}

export function ResponseCountdown({ deadline }: ResponseCountdownProps) {
  const [remaining, setRemaining] = useState<TimeRemaining>(() =>
    calculateRemaining(deadline)
  );

  useEffect(() => {
    const timer = setInterval(() => {
      setRemaining(calculateRemaining(deadline));
    }, 1000);

    return () => clearInterval(timer);
  }, [deadline]);

  const formattedTime = formatTime(deadline);

  return (
    <div className="rounded-[24px] bg-(--surface) p-6 sm:p-8 border-0 shadow-none">
      <div className="flex items-start gap-4">
        <div className="rounded-full bg-white p-3 text-(--brand) shrink-0 shadow-2xs">
          <Clock className="h-6 w-6" />
        </div>

        <div className="flex-1">
          <h3 className="text-lg font-bold text-(--ink)">
            The owner has until {formattedTime} to reply
          </h3>
          <p className="mt-1 text-xs text-(--ink-soft) leading-relaxed">
            Owners are asked to respond within the deadline. If the owner does not reply before the deadline, your request will expire and no charges will apply.
          </p>

          <div className="mt-4 inline-flex items-center gap-2.5 rounded-[12px] bg-white px-4 py-2.5 shadow-2xs">
            <span className="text-xs font-bold uppercase tracking-wider text-(--ink-soft)">
              Time remaining:
            </span>
            {remaining.isExpired ? (
              <span className="text-sm font-bold text-red-600">
                Deadline passed (awaiting expiration)
              </span>
            ) : (
              <span className="font-mono text-sm font-bold text-(--ink)" aria-live="polite">
                {remaining.hours > 0 ? `${remaining.hours}h ` : ""}
                {remaining.minutes}m {remaining.seconds.toString().padStart(2, "0")}s
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
