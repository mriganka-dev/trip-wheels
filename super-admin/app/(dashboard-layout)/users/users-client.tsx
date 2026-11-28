"use client";

import * as React from "react";
import { useQuery } from "@tanstack/react-query";
import type { ColumnDef } from "@tanstack/react-table";
import { DataTable } from "@/components/common/data-table";
import { FilterBar } from "@/components/common/filter-bar";
import { StatusBadge } from "@/components/common/status-badge";
import { PhoneLink } from "@/components/common/detail-helpers";
import { useUrlState } from "@/hooks/use-url-state";
import { getAdminUsers } from "@/lib/api/users";
import { ACCOUNT_STATUS_META, ROLE_LABELS } from "@/lib/constants";
import { formatDateOnly, formatDateTime } from "@/lib/format";
import { queryKeys } from "@/lib/query-keys";
import type { AdminUserItem } from "@/types/users";

export function UsersClient() {
  const { page, pageSize, getParam } = useUrlState({ defaultPageSize: 20 });

  const roleParam = getParam("role") || "all";
  const statusParam = getParam("accountStatus") || "all";
  const searchParam = getParam("search");

  const usersQuery = useQuery({
    queryKey: queryKeys.users.list({
      page,
      limit: pageSize,
      role: roleParam,
      accountStatus: statusParam,
      search: searchParam,
    }),
    queryFn: () =>
      getAdminUsers({
        page,
        limit: pageSize,
        role: roleParam,
        accountStatus: statusParam,
        search: searchParam || undefined,
      }),
  });

  const columns: ColumnDef<AdminUserItem, unknown>[] = [
    {
      id: "name",
      header: "Name",
      cell: ({ row }) => (
        <span className="font-medium text-sm">{row.original.fullName}</span>
      ),
    },
    {
      id: "role",
      header: "Role",
      cell: ({ row }) => (
        <span className="text-xs font-medium">
          {ROLE_LABELS[row.original.role] || row.original.role}
        </span>
      ),
    },
    {
      id: "email",
      header: "Email",
      cell: ({ row }) => (
        <span className="text-xs text-muted-foreground">
          {row.original.email}
        </span>
      ),
    },
    {
      id: "phone",
      header: "Phone",
      cell: ({ row }) => <PhoneLink phone={row.original.phone} className="text-xs" />,
    },
    {
      id: "phoneConfirmed",
      header: "Phone confirmed",
      cell: ({ row }) => (
        <span className="text-xs">
          {row.original.phoneConfirmedByAdmin ? "Yes" : "No"}
        </span>
      ),
    },
    {
      id: "status",
      header: "Account status",
      cell: ({ row }) => (
        <StatusBadge domain="account" status={row.original.accountStatus} />
      ),
    },
    {
      id: "createdAt",
      header: "Created",
      cell: ({ row }) => (
        <span className="text-xs text-muted-foreground">
          {formatDateOnly(row.original.createdAt)}
        </span>
      ),
    },
    {
      id: "lastLoginAt",
      header: "Last sign in",
      cell: ({ row }) => (
        <span className="text-xs text-muted-foreground">
          {row.original.lastLoginAt
            ? formatDateTime(row.original.lastLoginAt)
            : "Never"}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Users</h1>
        <p className="text-sm text-muted-foreground">
          View customers, owners, and administrators across the platform.
        </p>
      </div>

      <FilterBar
        searchPlaceholder="Search by name, email or phone"
        selects={[
          {
            key: "role",
            label: "All roles",
            options: Object.entries(ROLE_LABELS).map(([value, label]) => ({
              label,
              value,
            })),
          },
          {
            key: "accountStatus",
            label: "All account statuses",
            options: Object.entries(ACCOUNT_STATUS_META).map(
              ([value, meta]) => ({
                label: meta.label,
                value,
              })
            ),
          },
        ]}
      />

      <DataTable
        columns={columns}
        data={usersQuery.data?.items || []}
        totalItems={usersQuery.data?.totalItems || 0}
        isLoading={usersQuery.isLoading}
        isError={usersQuery.isError}
        onRetry={() => void usersQuery.refetch()}
        getRowHref={(u) => `/users/${u._id}`}
        emptyTitle="No users found"
        emptyDescription="No accounts match the current filters."
      />
    </div>
  );
}
