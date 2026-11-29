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

export interface RatingInputProps {
  value: number;
  onChange: (rating: number) => void;
  hoverValue?: number | null;
  onHoverChange?: (rating: number | null) => void;
  max?: number;
  labels?: Record<number, string>;
  className?: string;
}

export function RatingInput({
  value,
  onChange,
  hoverValue,
  onHoverChange,
  max = 5,
  labels,
  className,
}: RatingInputProps) {
  const activeRating = hoverValue !== null && hoverValue !== undefined ? hoverValue : value;

  return (
    <div className={clsx("flex items-center gap-3", className)}>
      <fieldset className="flex items-center gap-1.5" role="radiogroup" aria-label="Star rating">
        {Array.from({ length: max }).map((_, index) => {
          const starNumber = index + 1;
          const isFilled = starNumber <= activeRating;
          const label = labels?.[starNumber] || `${starNumber} star${starNumber > 1 ? "s" : ""}`;

          return (
            <label
              key={starNumber}
              className="cursor-pointer p-1 rounded-[10px] hover:bg-(--surface-dark)/50 focus-within:ring-2 focus-within:ring-(--brand) transition-colors"
              onMouseEnter={() => onHoverChange?.(starNumber)}
              onMouseLeave={() => onHoverChange?.(null)}
            >
              <input
                type="radio"
                name="rating"
                value={starNumber}
                checked={value === starNumber}
                onChange={() => onChange(starNumber)}
                className="sr-only"
                aria-label={label}
              />
              <Star
                className={clsx(
                  "h-8 w-8 transition-colors",
                  isFilled
                    ? "fill-(--accent) text-(--accent)"
                    : "fill-transparent text-(--line)"
                )}
                aria-hidden="true"
              />
            </label>
          );
        })}
      </fieldset>
      {labels && labels[activeRating] && (
        <span className="text-sm font-bold text-(--ink)">
          {labels[activeRating]}
        </span>
      )}
    </div>
  );
}
