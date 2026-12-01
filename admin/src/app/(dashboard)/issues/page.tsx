"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import BreadcrumbComp from "@/layouts/full/shared/breadcrumb/BreadcrumbComp";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { DataTableShell, type DataTableColumn } from "@/components/shared/data-table-shell";
import { useAuth } from "@/hooks/use-auth";
import { getMyIssues } from "@/lib/api/issues";
import { queryKeys } from "@/lib/query-keys";
import { formatDate } from "@/lib/format";
import type { Issue } from "@/types/issue";

const statusLabels: Record<string, string> = {
  open: "Open",
  under_review: "Under review",
  resolved: "Resolved",
  dismissed: "Dismissed",
};

export default function IssuesPage() {
  const router = useRouter();
  const { isAuthenticated } = useAuth();
  const [tab, setTab] = useState("open");

  const issuesQuery = useQuery({
    queryKey: queryKeys.issues.mine({ limit: 50 }),
    queryFn: () => getMyIssues({ limit: 50 }),
    enabled: isAuthenticated,
    retry: false,
  });

  const allIssues = issuesQuery.data?.items ?? [];
  const filtered = allIssues.filter((i) => {
    if (tab === "open") return i.status === "open" || i.status === "under_review";
    return i.status === "resolved" || i.status === "dismissed";
  });

  const columns: DataTableColumn<Issue>[] = [
    {
      key: "issue",
      header: "Issue",
      cell: (i) => <span className="font-medium capitalize">{i.type.replace(/_/g, " ")}</span>,
    },
    {
      key: "booking",
      header: "Booking",
      cell: (i) => i.booking?.bookingCode || "-",
    },
    {
      key: "raisedBy",
      header: "Raised by",
      cell: (i) => i.raisedBy?.fullName || "-",
    },
    {
      key: "status",
      header: "Status",
      cell: (i) => (
        <Badge variant="secondary">{statusLabels[i.status] ?? i.status}</Badge>
      ),
    },
    {
      key: "date",
      header: "Date",
      cell: (i) => formatDate(i.createdAt),
    },
  ];

  return (
    <div className="flex flex-col gap-5">
      <BreadcrumbComp title="Issues" />

      <Card>
        <CardHeader className="border-b border-border">
          <CardTitle className="text-base">Issues</CardTitle>
        </CardHeader>
        <CardContent className="p-6 flex flex-col gap-4">
          <Tabs value={tab} onValueChange={setTab}>
            <TabsList>
              <TabsTrigger value="open">Open</TabsTrigger>
              <TabsTrigger value="closed">Closed</TabsTrigger>
            </TabsList>
          </Tabs>

          <DataTableShell
            columns={columns}
            data={filtered}
            rowKey={(i) => i._id}
            onRowClick={(i) => router.push(`/issues/${i._id}`)}
            isLoading={issuesQuery.isLoading}
            isError={issuesQuery.isError}
            onRetry={() => issuesQuery.refetch()}
            emptyMessage="No issues in this tab."
          />
        </CardContent>
      </Card>
    </div>
  );
}
