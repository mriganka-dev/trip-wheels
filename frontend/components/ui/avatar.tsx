"use client";

import React, { useState } from "react";
import Image from "next/image";
import clsx from "clsx";

export interface AvatarProps {
  name: string;
  src?: string | null;
  size?: "sm" | "md" | "lg";
  className?: string;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) {
    return "?";
  }
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function Avatar({
  name,
  src,
  size = "md",
  className,
}: AvatarProps) {
  const [imageError, setImageError] = useState(false);

  const sizeMap = {
    sm: { dimension: 32, class: "w-8 h-8 text-xs" },
    md: { dimension: 40, class: "w-10 h-10 text-sm" },
    lg: { dimension: 48, class: "w-12 h-12 text-base" },
  }[size];

  if (src && !imageError) {
    return (
      <div
        className={clsx(
          "relative overflow-hidden rounded-full bg-(--surface)",
          sizeMap.class,
          className
        )}
      >
        <Image
          src={src}
          alt={name}
          width={sizeMap.dimension}
          height={sizeMap.dimension}
          className="h-full w-full object-cover"
          unoptimized
          onError={() => setImageError(true)}
        />
      </div>
    );
  }

  return (
    <div
      aria-label={name}
      className={clsx(
        "inline-flex items-center justify-center rounded-full bg-(--surface) font-semibold text-(--ink) select-none",
        sizeMap.class,
        className
      )}
    >
      {getInitials(name)}
    </div>
  );
}
