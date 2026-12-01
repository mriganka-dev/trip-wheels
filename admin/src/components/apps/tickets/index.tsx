"use client";

import { useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { SearchIcon } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { getMyIssues } from "@/lib/api/issues";
import { queryKeys } from "@/lib/query-keys";
import { formatDate } from "@/lib/format";
import { useAuth } from "@/hooks/use-auth";
import type { IssueStatus } from "@/types/issue";

const statusLabels: Record<IssueStatus, string> = {
  open: "Open",
  under_review: "Under review",
  resolved: "Resolved",
  dismissed: "Dismissed",
};

const TicketsApp = () => {
  const { isAuthenticated } = useAuth();
  const [filter, setFilter] = useState<string>("all");
  const [search, setSearch] = useState("");

  const issuesQuery = useQuery({
    queryKey: queryKeys.issues.mine({ limit: 50 }),
    queryFn: () => getMyIssues({ limit: 50 }),
    enabled: isAuthenticated,
    retry: false,
  });

  const issues = issuesQuery.data?.items ?? [];
  const openCount = issues.filter((i) => i.status === "open").length;
  const reviewCount = issues.filter((i) => i.status === "under_review").length;
  const resolvedCount = issues.filter(
    (i) => i.status === "resolved" || i.status === "dismissed"
  ).length;

  const visibleIssues = issues.filter((issue) => {
    if (filter !== "all" && issue.status !== filter) return false;
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      issue.booking?.bookingCode?.toLowerCase().includes(q) ||
      issue.type?.toLowerCase().includes(q) ||
      issue.description?.toLowerCase().includes(q)
    );
  });

  return (
    <Card className="p-6">
      <div className="grid grid-cols-12 gap-6">
        <div className="lg:col-span-3 md:col-span-6 col-span-12">
          <div
            className="p-8 bg-primary/5 border border-primary/20 text-center rounded-lg cursor-pointer"
            onClick={() => setFilter("all")}
          >
            <h3 className="text-2xl">{issues.length}</h3>
            <h6 className="text-base">Total Issues</h6>
          </div>
        </div>
        <div className="lg:col-span-3 md:col-span-6 col-span-12">
          <div
            className="p-8 bg-chart-4/12 border border-chart-4/20 text-center rounded-lg cursor-pointer"
            onClick={() => setFilter("under_review")}
          >
            <h3 className="text-2xl">{reviewCount}</h3>
            <h6 className="text-base">Under Review</h6>
          </div>
        </div>
        <div className="lg:col-span-3 md:col-span-6 col-span-12">
          <div
            className="p-8 bg-chart-2/12 border border-chart-2/20 text-center rounded-lg cursor-pointer"
            onClick={() => setFilter("open")}
          >
            <h3 className="text-2xl">{openCount}</h3>
            <h6 className="text-base">Open Issues</h6>
          </div>
        </div>
        <div className="lg:col-span-3 md:col-span-6 col-span-12">
          <div
            className="p-8 bg-destructive/12 border border-destructive/20 text-center rounded-lg cursor-pointer"
            onClick={() => setFilter("resolved")}
          >
            <h3 className="text-2xl">{resolvedCount}</h3>
            <h6 className="text-base">Resolved Issues</h6>
          </div>
        </div>
      </div>

      <div className="my-6 flex flex-wrap items-center justify-between gap-4">
        <div className="relative sm:max-w-72 w-full">
          <SearchIcon
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            type="text"
            placeholder="Search by booking code or issue"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
      </div>

      {issuesQuery.isLoading ? (
        <div className="flex flex-col gap-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-12 w-full" />
          ))}
        </div>
      ) : visibleIssues.length === 0 ? (
        <div className="py-10 text-center text-sm text-muted-foreground">
          No issues found.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Booking</TableHead>
                <TableHead>Issue</TableHead>
                <TableHead>Severity</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Date</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {visibleIssues.map((issue) => (
                <TableRow key={issue._id}>
                  <TableCell className="font-medium">
                    <Link
                      href={`/issues/${issue._id}`}
                      className="hover:text-primary"
                    >
                      {issue.booking?.bookingCode || "-"}
                    </Link>
                  </TableCell>
                  <TableCell className="max-w-md truncate">
                    {issue.description}
                  </TableCell>
                  <TableCell className="capitalize">{issue.severity}</TableCell>
                  <TableCell>
                    <Badge variant="secondary">
                      {statusLabels[issue.status] ?? issue.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {formatDate(issue.createdAt)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </Card>
  );
};

export default TicketsApp;
