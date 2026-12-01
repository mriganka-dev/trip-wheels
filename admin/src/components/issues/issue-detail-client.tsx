"use client";

import { useState } from "react";
import Link from "next/link";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import BreadcrumbComp from "@/layouts/full/shared/breadcrumb/BreadcrumbComp";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Skeleton } from "@/components/ui/skeleton";
import { DetailRow } from "@/components/shared/detail-row";
import { useAuth } from "@/hooks/use-auth";
import { getIssue, respondToIssue } from "@/lib/api/issues";
import { queryKeys } from "@/lib/query-keys";
import { formatDateTime } from "@/lib/format";

export function IssueDetailClient({ issueId }: { issueId: string }) {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const [responseText, setResponseText] = useState("");
  const [sending, setSending] = useState(false);

  const issueQuery = useQuery({
    queryKey: queryKeys.issues.detail(issueId),
    queryFn: () => getIssue(issueId),
    retry: false,
  });

  if (issueQuery.isLoading) {
    return (
      <div className="flex flex-col gap-4">
        <Skeleton className="h-14 w-full" />
        <Skeleton className="h-48 w-full" />
      </div>
    );
  }

  const issue = issueQuery.data;
  if (issueQuery.isError || !issue) {
    return (
      <Alert variant="destructive">
        <AlertDescription>Could not load issue details.</AlertDescription>
      </Alert>
    );
  }

  const canRespond =
    (issue.status === "open" || issue.status === "under_review") &&
    issue.against?._id === user?._id;

  const handleRespond = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!responseText.trim()) return;
    setSending(true);
    try {
      await respondToIssue(issue._id, responseText.trim());
      setResponseText("");
      await queryClient.invalidateQueries({
        queryKey: queryKeys.issues.detail(issueId),
      });
      toast.success("Response sent.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not send response.");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="flex flex-col gap-5">
      <BreadcrumbComp title="Issue details" />

      <Card>
        <CardHeader className="border-b border-border flex flex-row items-center justify-between gap-3">
          <div>
            <CardTitle className="text-base capitalize">
              {issue.type.replace(/_/g, " ")}
            </CardTitle>
            <p className="text-xs text-muted-foreground mt-1">
              Booking {issue.booking?.bookingCode || "-"}
            </p>
          </div>
          <Badge variant="secondary" className="capitalize">
            {issue.status.replace(/_/g, " ")}
          </Badge>
        </CardHeader>

        <CardContent className="p-6 flex flex-col gap-4">
          <DetailRow label="Raised by" value={issue.raisedBy?.fullName || "-"} />
          <DetailRow label="Severity" value={<span className="capitalize">{issue.severity}</span>} />
          <DetailRow label="Reported" value={formatDateTime(issue.createdAt)} />

          <div className="pt-2">
            <h3 className="text-sm font-semibold mb-1">Description</h3>
            <p className="text-sm text-muted-foreground">{issue.description}</p>
          </div>

          {issue.evidence && issue.evidence.length > 0 && (
            <div>
              <h3 className="text-sm font-semibold mb-2">Evidence</h3>
              <div className="flex flex-wrap gap-3">
                {issue.evidence.map((ev, idx) => (
                  <a
                    key={idx}
                    href={ev.url}
                    target="_blank"
                    rel="noreferrer"
                    className="block rounded-lg border border-border overflow-hidden"
                  >
                    <img
                      src={ev.url}
                      alt={`Evidence ${idx + 1}`}
                      className="h-24 w-24 object-cover"
                    />
                  </a>
                ))}
              </div>
            </div>
          )}

          {issue.resolution?.outcome && (
            <Alert>
              <AlertDescription>
                Resolution: {issue.resolution.outcome}
                {issue.resolution.adminNote ? ` - ${issue.resolution.adminNote}` : ""}
              </AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>

      {canRespond && (
        <Card>
          <CardHeader className="border-b border-border">
            <CardTitle className="text-base">Respond</CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <form onSubmit={handleRespond} className="flex flex-col gap-3 max-w-xl">
              <Textarea
                rows={4}
                maxLength={1000}
                value={responseText}
                onChange={(e) => setResponseText(e.target.value)}
                placeholder="Write your response"
                required
              />
              <div>
                <Button type="submit" disabled={sending}>
                  {sending ? "Sending..." : "Send response"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader className="border-b border-border flex flex-row items-center justify-between">
          <CardTitle className="text-base">Timeline</CardTitle>
          <Button
            variant="outline"
            size="sm"
            nativeButton={false}
            render={<Link href="/issues" />}
          >
            Back to issues
          </Button>
        </CardHeader>
        <CardContent className="p-6 divide-y divide-border">
          {(issue.timeline ?? []).map((t, idx) => (
            <div key={idx} className="py-2.5 flex items-center justify-between gap-3 text-sm">
              <div>
                <span className="font-medium capitalize">{t.status.replace(/_/g, " ")}</span>
                {t.note && <p className="text-xs text-muted-foreground">{t.note}</p>}
              </div>
              <span className="text-xs text-muted-foreground">
                {formatDateTime(t.at)}
              </span>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
