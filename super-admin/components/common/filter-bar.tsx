"use client";

import * as React from "react";
import { format } from "date-fns";
import type { DateRange } from "react-day-picker";
import { Calendar as CalendarIcon, ChevronDown, Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { useUrlState } from "@/hooks/use-url-state";
import { cn } from "@/lib/utils";

export interface FilterOption {
  label: string;
  value: string;
}

export interface SelectFilterConfig {
  key: string;
  label: string;
  options: FilterOption[];
}

export interface MultiSelectFilterConfig {
  key: string;
  label: string;
  options: FilterOption[];
}

export interface FilterBarProps {
  searchKey?: string;
  searchPlaceholder?: string;
  selects?: SelectFilterConfig[];
  multiSelects?: MultiSelectFilterConfig[];
  dateRange?: {
    fromKey?: string;
    toKey?: string;
    label?: string;
  };
  className?: string;
}

export function FilterBar({
  searchKey = "search",
  searchPlaceholder = "Search...",
  selects = [],
  multiSelects = [],
  dateRange,
  className,
}: FilterBarProps) {
  const { getParam, getArrayParam, updateParams, clearAll } = useUrlState();

  const urlSearch = getParam(searchKey);
  const [searchInput, setSearchInput] = React.useState(urlSearch);
  const [prevUrlSearch, setPrevUrlSearch] = React.useState(urlSearch);

  if (prevUrlSearch !== urlSearch) {
    setPrevUrlSearch(urlSearch);
    setSearchInput(urlSearch);
  }

  React.useEffect(() => {
    const timer = setTimeout(() => {
      if (searchInput !== urlSearch) {
        updateParams({ [searchKey]: searchInput || null });
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput, searchKey, updateParams, urlSearch]);

  const fromKey = dateRange?.fromKey || "from";
  const toKey = dateRange?.toKey || "to";
  const fromParam = dateRange ? getParam(fromKey) : "";
  const toParam = dateRange ? getParam(toKey) : "";

  const selectedRange: DateRange | undefined = React.useMemo(() => {
    if (!fromParam && !toParam) return undefined;
    return {
      from: fromParam ? new Date(fromParam) : undefined,
      to: toParam ? new Date(toParam) : undefined,
    };
  }, [fromParam, toParam]);

  const hasActiveFilters = React.useMemo(() => {
    if (urlSearch) return true;
    for (const s of selects) {
      if (getParam(s.key)) return true;
    }
    for (const m of multiSelects) {
      if (getArrayParam(m.key).length > 0) return true;
    }
    if (fromParam || toParam) return true;
    return false;
  }, [
    fromParam,
    getArrayParam,
    getParam,
    multiSelects,
    selects,
    toParam,
    urlSearch,
  ]);

  return (
    <div
      className={cn(
        "flex flex-wrap items-center gap-2.5 rounded-lg border border-border bg-card p-3",
        className
      )}
    >
      <div className="relative flex-1 min-w-[200px]">
        <Search className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
        <Input
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          placeholder={searchPlaceholder}
          className="pl-8 h-8"
        />
      </div>

      {selects.map((filter) => (
        <div key={filter.key} className="w-full sm:w-44">
          <Select
            aria-label={filter.label}
            value={getParam(filter.key)}
            onChange={(e: React.ChangeEvent<HTMLSelectElement>) =>
              updateParams({ [filter.key]: e.target.value || null })
            }
            options={[
              { label: filter.label, value: "" },
              ...filter.options,
            ]}
          />
        </div>
      ))}

      {multiSelects.map((filter) => {
        const selected = getArrayParam(filter.key);
        return (
          <Popover key={filter.key}>
            <PopoverTrigger
              render={
                <Button
                  variant="outline"
                  size="sm"
                  className="h-8 justify-between gap-2 cursor-pointer"
                />
              }
            >
              <span>
                {filter.label}
                {selected.length > 0 ? ` (${selected.length})` : ""}
              </span>
              <ChevronDown className="size-3.5 text-muted-foreground" />
            </PopoverTrigger>
            <PopoverContent align="start" className="w-56 p-2">
              <div className="space-y-1 max-h-60 overflow-y-auto">
                {filter.options.map((opt) => {
                  const checked = selected.includes(opt.value);
                  return (
                    <label
                      key={opt.value}
                      className="flex items-center gap-2 px-2 py-1.5 rounded-md hover:bg-muted cursor-pointer text-xs"
                    >
                      <Checkbox
                        checked={checked}
                        onCheckedChange={(isChecked) => {
                          const next = isChecked
                            ? [...selected, opt.value]
                            : selected.filter((v) => v !== opt.value);
                          updateParams({ [filter.key]: next });
                        }}
                      />
                      <span>{opt.label}</span>
                    </label>
                  );
                })}
              </div>
            </PopoverContent>
          </Popover>
        );
      })}

      {dateRange && (
        <Popover>
          <PopoverTrigger
            render={
              <Button
                variant="outline"
                size="sm"
                className="h-8 gap-2 cursor-pointer"
              />
            }
          >
            <CalendarIcon className="size-3.5 text-muted-foreground" />
            <span>
              {selectedRange?.from
                ? selectedRange.to
                  ? `${format(selectedRange.from, "dd MMM")} - ${format(
                      selectedRange.to,
                      "dd MMM"
                    )}`
                  : format(selectedRange.from, "dd MMM yyyy")
                : dateRange.label || "Date range"}
            </span>
          </PopoverTrigger>
          <PopoverContent align="end" className="w-auto p-0">
            <Calendar
              mode="range"
              selected={selectedRange}
              onSelect={(range) => {
                updateParams({
                  [fromKey]: range?.from ? range.from.toISOString() : null,
                  [toKey]: range?.to ? range.to.toISOString() : null,
                });
              }}
              numberOfMonths={1}
            />
          </PopoverContent>
        </Popover>
      )}

      {hasActiveFilters && (
        <Button
          variant="ghost"
          size="sm"
          onClick={() => clearAll()}
          className="h-8 text-xs text-muted-foreground hover:text-foreground cursor-pointer"
        >
          <X className="size-3.5 mr-1" />
          Clear filters
        </Button>
      )}
    </div>
  );
}
