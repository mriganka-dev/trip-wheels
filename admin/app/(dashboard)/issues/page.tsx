"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { StatusBadge } from "@/components/shared/status-badge";
import { getIssues } from "@/lib/api/issues";
import { queryKeys } from "@/lib/query-keys";

export default function IssuesPage() {
  const issuesQuery = useQuery({
    queryKey: queryKeys.issues.list({}),
    queryFn: () => getIssues({ limit: 50 }),
  });

  if (issuesQuery.isLoading) {
    return <Skeleton className="h-64 w-full" />;
  }

  const issues = issuesQuery.data?.items ?? [];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Issues</h1>

      {issues.length === 0 ? (
        <div className="rounded-md border p-8 text-center text-sm text-muted-foreground">
          No issues reported.
        </div>
      ) : (
        <div className="space-y-3">
          {issues.map((issue) => (
            <Link key={issue._id} href={`/issues/${issue._id}`}>
              <Card className="hover:border-primary/40 transition-colors">
                <CardContent className="flex items-center justify-between gap-3 py-4">
                  <div>
                    <p className="text-sm font-medium">{issue.title}</p>
                    <p className="text-xs text-muted-foreground">
                      {issue.category}
                    </p>
                  </div>
                  <StatusBadge label={issue.status} />
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
