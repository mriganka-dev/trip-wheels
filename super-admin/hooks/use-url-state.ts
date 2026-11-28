"use client";

import { useCallback, useMemo } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

export interface UrlStateOptions {
  defaultPageSize?: number;
  defaultSort?: string;
}

export function useUrlState(options: UrlStateOptions = {}) {
  const { defaultPageSize = 20, defaultSort = "" } = options;
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const page = useMemo(() => {
    const raw = Number(searchParams.get("page"));
    return Number.isFinite(raw) && raw >= 1 ? Math.floor(raw) : 1;
  }, [searchParams]);

  const pageSize = useMemo(() => {
    const raw = Number(searchParams.get("limit"));
    return Number.isFinite(raw) && raw >= 1 && raw <= 100
      ? Math.floor(raw)
      : defaultPageSize;
  }, [searchParams, defaultPageSize]);

  const sort = searchParams.get("sort") || defaultSort;

  const getParam = useCallback(
    (key: string): string => {
      return searchParams.get(key) || "";
    },
    [searchParams]
  );

  const getArrayParam = useCallback(
    (key: string): string[] => {
      const val = searchParams.get(key);
      if (!val) return [];
      return val
        .split(",")
        .map((v) => v.trim())
        .filter(Boolean);
    },
    [searchParams]
  );

  const updateParams = useCallback(
    (
      updates: Record<string, string | string[] | number | null | undefined>,
      resetPage = true
    ) => {
      const next = new URLSearchParams(searchParams.toString());

      for (const [key, value] of Object.entries(updates)) {
        if (value === null || value === undefined || value === "") {
          next.delete(key);
        } else if (Array.isArray(value)) {
          if (value.length === 0) {
            next.delete(key);
          } else {
            next.set(key, value.join(","));
          }
        } else {
          next.set(key, String(value));
        }
      }

      if (resetPage && !("page" in updates)) {
        next.delete("page");
      }

      const qs = next.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [pathname, router, searchParams]
  );

  const setPage = useCallback(
    (nextPage: number) => {
      updateParams({ page: nextPage <= 1 ? null : nextPage }, false);
    },
    [updateParams]
  );

  const setPageSize = useCallback(
    (nextSize: number) => {
      updateParams(
        { limit: nextSize === defaultPageSize ? null : nextSize, page: null },
        false
      );
    },
    [defaultPageSize, updateParams]
  );

  const setSort = useCallback(
    (nextSort: string | null) => {
      updateParams({ sort: nextSort || null }, true);
    },
    [updateParams]
  );

  const clearAll = useCallback(
    (keysToKeep: string[] = []) => {
      const next = new URLSearchParams();
      for (const k of keysToKeep) {
        const v = searchParams.get(k);
        if (v) next.set(k, v);
      }
      const qs = next.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [pathname, router, searchParams]
  );

  return {
    searchParams,
    page,
    pageSize,
    sort,
    getParam,
    getArrayParam,
    updateParams,
    setPage,
    setPageSize,
    setSort,
    clearAll,
  };
}
