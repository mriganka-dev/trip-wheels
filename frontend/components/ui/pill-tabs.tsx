"use client";

import React from "react";
import clsx from "clsx";

export interface PillTabItem<T extends string = string> {
  id: T;
  label: string;
}

export interface PillTabsProps<T extends string = string> {
  tabs: PillTabItem<T>[];
  activeTab: T;
  onChange: (tabId: T) => void;
  className?: string;
}

export function PillTabs<T extends string = string>({
  tabs,
  activeTab,
  onChange,
  className,
}: PillTabsProps<T>) {
  return (
    <div
      role="tablist"
      aria-label="Filter tabs"
      className={clsx(
        "inline-flex items-center gap-1.5 p-1 bg-(--surface) rounded-[14px]",
        className
      )}
    >
      {tabs.map((tab) => {
        const isActive = tab.id === activeTab;
        return (
          <button
            key={tab.id}
            role="tab"
            type="button"
            aria-selected={isActive}
            onClick={() => onChange(tab.id)}
            className={clsx(
              "h-[48px] px-7 rounded-[12px] text-sm font-medium transition-colors select-none cursor-pointer focus-visible:outline-2 focus-visible:outline-(--brand) focus-visible:outline-offset-2",
              isActive
                ? "bg-(--ink) text-white"
                : "bg-transparent text-(--ink-soft) hover:text-(--ink)"
            )}
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}
