"use client";

import * as React from "react";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AlertCircle, ArrowLeft, ShieldAlert } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/ui/toast";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { ConfirmDialog } from "@/components/common/confirm-dialog";
import {
  DetailCard,
  DetailRow,
  ErrorState,
  LoadingCard,
  PhoneLink,
} from "@/components/common/detail-helpers";
import { DocumentViewer } from "@/components/common/document-viewer";
import { ReviewLayout } from "@/components/common/review-layout";
import { StatusBadge } from "@/components/common/status-badge";
import { usePageTitle } from "@/hooks/use-page-title";
import { getIssueById, resolveAdminIssue } from "@/lib/api/issues";
import { ISSUE_TYPE_LABELS } from "@/lib/constants";
import { formatDateTime, formatWaitingFor } from "@/lib/format";
import { queryKeys } from "@/lib/query-keys";
import type { IssueResolutionOutcome } from "@/types/issues";

export function IssueDetailClient({ issueId }: { issueId: string }) {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const [selectedEvidenceIndex, setSelectedEvidenceIndex] = React.useState(0);
  const [underReviewOpen, setUnderReviewOpen] = React.useState(false);
  const [dismissOpen, setDismissOpen] = React.useState(false);
  const [resolveOpen, setResolveOpen] = React.useState(false);

  const [outcome, setOutcome] =
    React.useState<IssueResolutionOutcome>("upheld");
  const [adminNote, setAdminNote] = React.useState("");
  const [penaltyApplied, setPenaltyApplied] = React.useState(false);
  const [suspendVehicle, setSuspendVehicle] = React.useState(false);
  const [suspendPublisher, setSuspendPublisher] = React.useState(false);
  const [suspendCustomer, setSuspendCustomer] = React.useState(false);
  const [resolveError, setResolveError] = React.useState<string | null>(null);

  const detailQuery = useQuery({
    queryKey: queryKeys.issues.detail(issueId),
    queryFn: () => getIssueById(issueId),
  });

  const issue = detailQuery.data;
  usePageTitle(
    issue
      ? `Issue details: ${ISSUE_TYPE_LABELS[issue.type] || issue.type}`
      : "Issue details"
  );

  const mutation = useMutation({
    mutationFn: (payload: Parameters<typeof resolveAdminIssue>[1]) =>
      resolveAdminIssue(issueId, payload),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: queryKeys.issues.detail(issueId),
      });
      await queryClient.invalidateQueries({ queryKey: queryKeys.issues.all });
      await queryClient.invalidateQueries({
        queryKey: queryKeys.dashboard.overview,
      });
      setResolveOpen(false);
      showToast("Issue updated.", "brand");
    },
    onError: (err: unknown) => {
      setResolveError(
        err instanceof Error ? err.message : "Failed to update issue."
      );
    },
  });

  if (detailQuery.isLoading) {
    return (
      <div className="space-y-4">
        <LoadingCard rows={4} />
        <LoadingCard rows={6} />
      </div>
    );
  }

  if (detailQuery.isError || !issue) {
    return (
      <ErrorState
        message="Unable to load issue details."
        onRetry={() => void detailQuery.refetch()}
      />
    );
  }

  const canResolve =
    (issue.status === "open" || issue.status === "under_review") &&
    Boolean(issue.booking && issue.raisedBy && issue.raisedAgainst);

  const evidence = issue.evidence || [];
  const activeEvidence =
    evidence[selectedEvidenceIndex] || evidence[0] || null;

  const handleConfirmResolve = () => {
    const trimmed = adminNote.trim();
    if (trimmed.length < 5) {
      setResolveError(
        "Please enter an admin note of at least 5 characters (both parties will see it)."
      );
      return;
    }
    setResolveError(null);
    mutation.mutate({
      status: "resolved",
      outcome,
      adminNote: trimmed,
      penaltyApplied,
      suspendVehicle,
      suspendPublisher,
      suspendCustomer,
    });
  };

  const headerNode = (
    <div className="space-y-1">
      <Link
        href="/issues"
        className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-3.5" />
        Back to issues
      </Link>
      <div className="flex flex-wrap items-center gap-2.5">
        <h1 className="text-2xl font-bold tracking-tight">
          {ISSUE_TYPE_LABELS[issue.type] || issue.type}
        </h1>
        <StatusBadge domain="severity" status={issue.severity} />
        <StatusBadge domain="issue" status={issue.status} />
      </div>
      <p className="text-xs text-muted-foreground">
        Raised {formatWaitingFor(issue.createdAt)} ago by{" "}
        {issue.raisedBy?.fullName || "Unknown"}
      </p>
    </div>
  );

  const factsColumn = (
    <>
      <DetailCard title="Issue">
        <DetailRow
          label="Type"
          value={ISSUE_TYPE_LABELS[issue.type] || issue.type}
        />
        <DetailRow
          label="Severity"
          value={<StatusBadge domain="severity" status={issue.severity} />}
        />
        <DetailRow
          label="Raised by"
          value={
            <div className="space-y-0.5">
              <Link
                href={`/users/${issue.raisedBy._id}`}
                className="text-primary hover:underline font-medium"
              >
                {issue.raisedBy.fullName}
              </Link>
              <div>
                <PhoneLink phone={issue.raisedBy.phone} className="text-xs" />
              </div>
            </div>
          }
        />
        <DetailRow
          label="Raised against"
          value={
            <div className="space-y-0.5">
              <Link
                href={`/users/${issue.raisedAgainst._id}`}
                className="text-primary hover:underline font-medium"
              >
                {issue.raisedAgainst.fullName}
              </Link>
              <div>
                <PhoneLink
                  phone={issue.raisedAgainst.phone}
                  className="text-xs"
                />
              </div>
            </div>
          }
        />
        <DetailRow label="Created" value={formatDateTime(issue.createdAt)} />
        <div className="pt-3 space-y-1">
          <span className="text-xs font-medium text-muted-foreground">
            Description
          </span>
          <p className="text-sm text-foreground whitespace-pre-wrap">
            {issue.description}
          </p>
        </div>
      </DetailCard>

      <DetailCard title="Other side's response">
        {issue.response?.text ? (
          <div className="space-y-1.5">
            <p className="text-sm text-foreground whitespace-pre-wrap">
              {issue.response.text}
            </p>
            {issue.response.at && (
              <p className="text-xs text-muted-foreground">
                Responded {formatDateTime(issue.response.at)}
              </p>
            )}
          </div>
        ) : (
          <p className="text-xs text-muted-foreground">
            No response yet (waiting {formatWaitingFor(issue.createdAt)}).
          </p>
        )}
      </DetailCard>

      <DetailCard
        title="Booking context"
        action={
          <Link
            href={`/bookings/${issue.booking._id}`}
            className="text-xs font-medium text-primary hover:underline"
          >
            Open booking
          </Link>
        }
      >
        <DetailRow
          label="Booking code"
          value={<span className="font-mono">{issue.booking.bookingCode}</span>}
        />
        <DetailRow
          label="Status"
          value={<StatusBadge domain="booking" status={issue.booking.status} />}
        />
        <DetailRow
          label="Dates"
          value={`${formatDateTime(issue.booking.startAt)} to ${formatDateTime(
            issue.booking.endAt
          )}`}
        />
        <DetailRow
          label="Confirmed registration"
          value={
            <span className="font-mono">
              {issue.booking.vehicleConfirmation?.registrationNumber ||
                "Not recorded"}
            </span>
          }
        />
        <DetailRow
          label="Confirmation status"
          value={
            issue.booking.vehicleConfirmation?.missedAt
              ? "Missed"
              : issue.booking.vehicleConfirmation?.confirmedAt
                ? "Confirmed on time"
                : "Not confirmed"
          }
        />
        <DetailRow
          label="Unavailability disclosed"
          value={
            issue.booking.unavailability?.reportedAt
              ? issue.booking.unavailability.lateDisclosure
                ? "Late disclosure"
                : "Disclosed on time"
              : "None"
          }
        />
        <DetailRow
          label="Handover"
          value={
            issue.booking.handover?.pickedUpAt
              ? `Picked up ${formatDateTime(issue.booking.handover.pickedUpAt)}`
              : issue.booking.handover?.declined?.at
                ? "Declined"
                : "Not picked up"
          }
        />
      </DetailCard>

      <DetailCard title="Party reliability & history">
        <DetailRow
          label={`${issue.raisedBy.fullName} score`}
          value={issue.raisedBy.reliability?.score ?? "N/A"}
        />
        <DetailRow
          label={`${issue.raisedBy.fullName} earlier issues upheld`}
          value={issue.raisedBy.reliability?.issuesUpheld ?? 0}
        />
        <DetailRow
          label={`${issue.raisedAgainst.fullName} score`}
          value={issue.raisedAgainst.reliability?.score ?? "N/A"}
        />
        <DetailRow
          label={`${issue.raisedAgainst.fullName} earlier issues upheld`}
          value={issue.raisedAgainst.reliability?.issuesUpheld ?? 0}
        />
      </DetailCard>

      <DetailCard title="Timeline">
        {issue.timeline.length === 0 ? (
          <p className="text-xs text-muted-foreground">No timeline entries.</p>
        ) : (
          <div className="divide-y divide-border">
            {issue.timeline.map((entry, idx) => (
              <div key={`tl-${idx}`} className="py-2 text-xs space-y-0.5">
                <div className="flex items-center justify-between">
                  <span className="font-medium">
                    {typeof entry.by === "object"
                      ? entry.by.fullName || "System"
                      : "System"}
                  </span>
                  <span className="text-muted-foreground">
                    {formatDateTime(entry.at)}
                  </span>
                </div>
                <p className="text-muted-foreground">{entry.note}</p>
              </div>
            ))}
          </div>
        )}
      </DetailCard>
    </>
  );

  const evidenceColumn = (
    <DetailCard title={`Evidence (${evidence.length})`}>
      {evidence.length === 0 ? (
        <p className="text-xs text-muted-foreground">No evidence uploaded.</p>
      ) : (
        <div className="space-y-3">
          <div className="flex flex-wrap gap-1.5">
            {evidence.map((ev, idx) => (
              <Button
                key={ev.publicId || idx}
                type="button"
                variant={idx === selectedEvidenceIndex ? "default" : "outline"}
                size="xs"
                onClick={() => setSelectedEvidenceIndex(idx)}
                className="cursor-pointer"
              >
                Item {idx + 1}
              </Button>
            ))}
          </div>
          {activeEvidence && (
            <DocumentViewer
              url={activeEvidence.url}
              title={`Evidence ${selectedEvidenceIndex + 1} of ${evidence.length}`}
              onRefreshLink={() => void detailQuery.refetch()}
              isRefreshing={detailQuery.isFetching}
            />
          )}
        </div>
      )}
    </DetailCard>
  );

  const actionsNode = (
    <>
      {issue.status === "open" && (
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => setUnderReviewOpen(true)}
          className="cursor-pointer"
        >
          Move to under review
        </Button>
      )}
      {(issue.status === "open" || issue.status === "under_review") && (
        <>
          <Button
            type="button"
            variant="destructive"
            size="sm"
            onClick={() => setDismissOpen(true)}
            className="cursor-pointer"
          >
            Dismiss
          </Button>
          <Button
            type="button"
            size="sm"
            disabled={!canResolve}
            onClick={() => {
              setResolveError(null);
              setResolveOpen(true);
            }}
            className="cursor-pointer"
          >
            Resolve
          </Button>
        </>
      )}
    </>
  );

  return (
    <>
      <ReviewLayout
        header={headerNode}
        factsColumn={factsColumn}
        evidenceColumn={evidenceColumn}
        actionSummary={`Issue status: ${issue.status.replace(/_/g, " ")}`}
        actions={actionsNode}
      />

      <ConfirmDialog
        open={underReviewOpen}
        onOpenChange={setUnderReviewOpen}
        title="Move to under review"
        targetName={ISSUE_TYPE_LABELS[issue.type] || issue.type}
        consequence="Marks this issue as actively under investigation."
        confirmLabel="Move to under review"
        onConfirm={async (note) => {
          await mutation.mutateAsync({
            status: "under_review",
            outcome: "dismissed",
            adminNote: note || "Moved to under review.",
          });
        }}
      />

      <ConfirmDialog
        open={dismissOpen}
        onOpenChange={setDismissOpen}
        title="Dismiss issue"
        targetName={ISSUE_TYPE_LABELS[issue.type] || issue.type}
        consequence="Closes this issue as dismissed without penalties."
        actionType="reject"
        requireNote
        confirmLabel="Dismiss"
        onConfirm={async (note) => {
          await mutation.mutateAsync({
            status: "dismissed",
            outcome: "dismissed",
            adminNote: note,
          });
        }}
      />

      <AlertDialog open={resolveOpen} onOpenChange={setResolveOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Resolve issue</AlertDialogTitle>
            <AlertDialogDescription>
              Record the final resolution outcome and any account actions.
            </AlertDialogDescription>
          </AlertDialogHeader>

          <div className="space-y-3 py-1">
            <div className="space-y-1.5">
              <Label htmlFor="resolve-outcome">Outcome</Label>
              <Select
                id="resolve-outcome"
                value={outcome}
                onChange={(e: React.ChangeEvent<HTMLSelectElement>) =>
                  setOutcome(e.target.value as IssueResolutionOutcome)
                }
                options={[
                  { label: "Upheld", value: "upheld" },
                  { label: "Partially upheld", value: "partially_upheld" },
                  { label: "Dismissed", value: "dismissed" },
                ]}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="resolve-note">
                Admin note (required, visible to both parties)
              </Label>
              <Textarea
                id="resolve-note"
                rows={3}
                value={adminNote}
                onChange={(e) => setAdminNote(e.target.value)}
                placeholder="Explain the decision clearly..."
              />
            </div>

            <div className="space-y-2 rounded-md border border-border p-3 text-xs">
              <label className="flex items-start gap-2 cursor-pointer">
                <Checkbox
                  checked={penaltyApplied}
                  onCheckedChange={(v) => setPenaltyApplied(Boolean(v))}
                />
                <span>
                  Apply reliability penalty (lowers reliability score of the
                  responsible party)
                </span>
              </label>
              <label className="flex items-start gap-2 cursor-pointer">
                <Checkbox
                  checked={suspendVehicle}
                  onCheckedChange={(v) => setSuspendVehicle(Boolean(v))}
                />
                <span>
                  Suspend vehicle (hides the vehicle from customers)
                </span>
              </label>
              <label className="flex items-start gap-2 cursor-pointer">
                <Checkbox
                  checked={suspendPublisher}
                  onCheckedChange={(v) => setSuspendPublisher(Boolean(v))}
                />
                <span>
                  Suspend owner account (blocks owner login and listings)
                </span>
              </label>
              <label className="flex items-start gap-2 cursor-pointer">
                <Checkbox
                  checked={suspendCustomer}
                  onCheckedChange={(v) => setSuspendCustomer(Boolean(v))}
                />
                <span>
                  Suspend customer account (blocks customer bookings)
                </span>
              </label>
            </div>

            <div className="flex items-center gap-2 rounded-md border border-border bg-muted/50 px-3 py-2 text-xs text-muted-foreground">
              <ShieldAlert className="size-3.5 shrink-0" />
              <span>This action is recorded in the audit log.</span>
            </div>

            {resolveError && (
              <Alert variant="destructive" className="py-2">
                <AlertCircle className="size-4" />
                <AlertDescription className="text-xs">
                  {resolveError}
                </AlertDescription>
              </Alert>
            )}
          </div>

          <AlertDialogFooter>
            <AlertDialogCancel disabled={mutation.isPending}>
              Cancel
            </AlertDialogCancel>
            <Button
              isLoading={mutation.isPending}
              onClick={handleConfirmResolve}
              className="cursor-pointer"
            >
              Confirm resolution
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
