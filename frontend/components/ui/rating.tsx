import React from "react";
import { Star } from "lucide-react";
import clsx from "clsx";

export interface RatingProps {
  score: number;
  max?: number;
  count?: number;
  size?: "sm" | "md";
  className?: string;
  showScore?: boolean;
}

export function Rating({
  score,
  max = 5,
  count,
  size = "md",
  className,
  showScore = true,
}: RatingProps) {
  const roundedScore = Math.round(score * 10) / 10;
  const starSize = size === "sm" ? "w-4 h-4" : "w-5 h-5";

  return (
    <div
      aria-label={`Rating: ${roundedScore} out of ${max} stars`}
      className={clsx("inline-flex items-center gap-1.5 select-none", className)}
    >
      <div className="flex items-center gap-0.5">
        {Array.from({ length: max }).map((_, index) => {
          const isFilled = index + 1 <= Math.round(score);
          return (
            <Star
              key={index}
              className={clsx(
                starSize,
                isFilled
                  ? "fill-(--accent) text-(--accent)"
                  : "fill-transparent text-(--line)"
              )}
            />
          );
        })}
      </div>
      {showScore && (
        <span
          className={clsx(
            "font-semibold text-(--ink)",
            size === "sm" ? "text-xs" : "text-sm"
          )}
        >
          {roundedScore.toFixed(1)}
        </span>
      )}
      {typeof count === "number" && (
        <span className="text-xs text-(--ink-soft)">({count})</span>
      )}
    </div>
  );
}
