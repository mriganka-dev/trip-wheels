"use client";

import React from "react";
import * as TabsPrimitive from "@radix-ui/react-tabs";
import clsx from "clsx";

export const Tabs = TabsPrimitive.Root;

export function TabsList({
  className,
  ...props
}: TabsPrimitive.TabsListProps) {
  return (
    <TabsPrimitive.List
      className={clsx(
        "inline-flex items-center gap-1.5 p-1 bg-(--surface) rounded-[14px]",
        className
      )}
      {...props}
    />
  );
}

export function TabsTrigger({
  className,
  ...props
}: TabsPrimitive.TabsTriggerProps) {
  return (
    <TabsPrimitive.Trigger
      className={clsx(
        "inline-flex items-center justify-center h-[48px] px-7 rounded-[12px] text-sm font-medium transition-colors cursor-pointer select-none",
        "text-(--ink-soft) hover:text-(--ink) focus-visible:outline-2 focus-visible:outline-(--brand) focus-visible:outline-offset-2",
        "data-[state=active]:bg-(--ink) data-[state=active]:text-white",
        className
      )}
      {...props}
    />
  );
}

export function TabsContent({
  className,
  ...props
}: TabsPrimitive.TabsContentProps) {
  return (
    <TabsPrimitive.Content
      className={clsx(
        "pt-4 focus-visible:outline-2 focus-visible:outline-(--brand)",
        className
      )}
      {...props}
    />
  );
}
