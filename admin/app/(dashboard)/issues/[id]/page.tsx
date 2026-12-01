"use client";

import { use, useState } from "react";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { StatusBadge } from "@/components/shared/status-badge";
import { getIssue, respondToIssue } from "@/lib/api/issues";
import { queryKeys } from "@/lib/query-keys";
import { toast } from "sonner";

export default function IssueDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const queryClient = useQueryClient();
  const [reply, setReply] = useState("");

  const issueQuery = useQuery({
    queryKey: queryKeys.issues.detail(id),
    queryFn: () => getIssue(id),
  });

  const replyMutation = useMutation({
    mutationFn: () => respondToIssue(id, { message: reply.trim() }),
    onSuccess: () => {
      toast.success("Response sent.");
      setReply("");
      void queryClient.invalidateQueries({ queryKey: queryKeys.issues.detail(id) });
    },
    onError: (e: unknown) =>
      toast.error(e instanceof Error ? e.message : "Could not send response."),
  });

  if (issueQuery.isLoading) {
    return <Skeleton className="h-64 w-full" />;
  }

  const issue = issueQuery.data;
  if (!issue) {
    return <p className="text-sm text-muted-foreground">Issue not found.</p>;
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-semibold">{issue.title}</h1>
          <StatusBadge label={issue.status} />
        </div>
        <Button variant="outline" size="sm" render={<Link href="/issues" />}>
          Back
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          <p>{issue.description}</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Respond</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <Textarea
            value={reply}
            onChange={(e) => setReply(e.target.value)}
            placeholder="Write your response..."
            rows={3}
          />
          <Button
            disabled={!reply.trim() || replyMutation.isPending}
            onClick={() => replyMutation.mutate()}
          >
            Send response
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
