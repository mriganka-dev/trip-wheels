"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  flexRender,
  getCoreRowModel,
  useReactTable,
  type ColumnDef,
} from "@tanstack/react-table";
import { ArrowDown, ArrowUp, ChevronsUpDown } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { TablePagination } from "./table-pagination";
import { EmptyState, ErrorState } from "./detail-helpers";
import { useUrlState } from "@/hooks/use-url-state";
import { cn } from "@/lib/utils";

export interface DataTableProps<TData> {
  columns: ColumnDef<TData, unknown>[];
  data: TData[];
  totalItems: number;
  isLoading?: boolean;
  isError?: boolean;
  errorMessage?: string;
  onRetry?: () => void;
  emptyTitle?: string;
  emptyDescription?: string;
  getRowId?: (row: TData) => string;
  getRowHref?: (row: TData) => string;
  onRowClick?: (row: TData) => void;
  defaultPageSize?: number;
  sortableColumnIds?: string[];
}

export function DataTable<TData>({
  columns,
  data,
  totalItems,
  isLoading = false,
  isError = false,
  errorMessage,
  onRetry,
  emptyTitle = "No records found",
  emptyDescription = "Try adjusting your filters or check back later.",
  getRowId,
  getRowHref,
  onRowClick,
  defaultPageSize = 20,
  sortableColumnIds = [],
}: DataTableProps<TData>) {
  const router = useRouter();
  const { page, pageSize, sort, setPage, setSort } = useUrlState({
    defaultPageSize,
  });

  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getRowId,
    manualPagination: true,
    manualSorting: true,
    pageCount: Math.max(1, Math.ceil(totalItems / pageSize)),
  });

  const handleSortToggle = (columnId: string) => {
    if (!sortableColumnIds.includes(columnId)) return;
    if (sort === `${columnId}:asc`) {
      setSort(`${columnId}:desc`);
    } else if (sort === `${columnId}:desc`) {
      setSort(null);
    } else {
      setSort(`${columnId}:asc`);
    }
  };

  const handleRowAction = (row: TData) => {
    if (onRowClick) {
      onRowClick(row);
      return;
    }
    if (getRowHref) {
      router.push(getRowHref(row));
    }
  };

  if (isError) {
    return (
      <ErrorState
        message={errorMessage || "Unable to load records from the server."}
        onRetry={onRetry}
      />
    );
  }

  return (
    <div className="space-y-3">
      <div className="rounded-lg border border-border bg-card overflow-x-auto">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header, idx) => {
                  const isSortable = sortableColumnIds.includes(header.id);
                  const isAsc = sort === `${header.id}:asc`;
                  const isDesc = sort === `${header.id}:desc`;
                  const isFirst = idx === 0;

                  return (
                    <TableHead
                      key={header.id}
                      className={cn(
                        "whitespace-nowrap",
                        isFirst &&
                          "sticky left-0 z-10 bg-card shadow-[1px_0_0_0_var(--border)]"
                      )}
                    >
                      {header.isPlaceholder ? null : isSortable ? (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleSortToggle(header.id)}
                          className="-ml-2 h-8 px-2 font-medium cursor-pointer"
                        >
                          {flexRender(
                            header.column.columnDef.header,
                            header.getContext()
                          )}
                          {isAsc ? (
                            <ArrowUp className="ml-1.5 size-3.5" />
                          ) : isDesc ? (
                            <ArrowDown className="ml-1.5 size-3.5" />
                          ) : (
                            <ChevronsUpDown className="ml-1.5 size-3.5 text-muted-foreground" />
                          )}
                        </Button>
                      ) : (
                        flexRender(
                          header.column.columnDef.header,
                          header.getContext()
                        )
                      )}
                    </TableHead>
                  );
                })}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {isLoading ? (
              Array.from({ length: 5 }).map((_, rowIndex) => (
                <TableRow key={`skeleton-${rowIndex}`}>
                  {columns.map((_, colIndex) => (
                    <TableCell
                      key={`skeleton-cell-${rowIndex}-${colIndex}`}
                      className={cn(
                        colIndex === 0 &&
                          "sticky left-0 z-10 bg-card shadow-[1px_0_0_0_var(--border)]"
                      )}
                    >
                      <Skeleton className="h-4 w-full max-w-[140px]" />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : table.getRowModel().rows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={columns.length} className="p-0">
                  <EmptyState
                    title={emptyTitle}
                    description={emptyDescription}
                    className="border-0 rounded-none py-10"
                  />
                </TableCell>
              </TableRow>
            ) : (
              table.getRowModel().rows.map((row) => {
                const clickable = Boolean(onRowClick || getRowHref);
                return (
                  <TableRow
                    key={row.id}
                    onClick={
                      clickable ? () => handleRowAction(row.original) : undefined
                    }
                    className={cn(
                      clickable && "cursor-pointer hover:bg-muted/50"
                    )}
                  >
                    {row.getVisibleCells().map((cell, idx) => (
                      <TableCell
                        key={cell.id}
                        className={cn(
                          "whitespace-nowrap",
                          idx === 0 &&
                            "sticky left-0 z-10 bg-card shadow-[1px_0_0_0_var(--border)]"
                        )}
                      >
                        {flexRender(
                          cell.column.columnDef.cell,
                          cell.getContext()
                        )}
                      </TableCell>
                    ))}
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>

      {!isLoading && totalItems > 0 && (
        <TablePagination
          page={page}
          pageSize={pageSize}
          totalItems={totalItems}
          onPageChange={setPage}
          isLoading={isLoading}
        />
      )}
    </div>
  );
}
