"use client";

import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CheckCircle2, Circle } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { StatusBadge } from "@/components/shared/status-badge";
import { useAuth } from "@/hooks/use-auth";
import { getOwnDocuments, getOwnProfile, submitVerification } from "@/lib/api/publisher";
import { queryKeys } from "@/lib/query-keys";
import { toast } from "sonner";

const STATUS_LABELS: Record<string, { label: string; tone: "primary" | "neutral" | "warning" | "destructive"; explanation: string }> = {
  not_submitted: {
    label: "Not submitted",
    tone: "neutral",
    explanation: "Complete your details and documents, then submit for review.",
  },
  pending: {
    label: "In review",
    tone: "warning",
    explanation: "We will contact you by phone and notify you here.",
  },
  approved: {
    label: "Approved",
    tone: "primary",
    explanation: "Your account is verified and ready to accept bookings.",
  },
  rejected: {
    label: "Rejected",
    tone: "destructive",
    explanation: "Please review the reason below, update your details or documents, and resubmit.",
  },
  reverification_required: {
    label: "New documents needed",
    tone: "warning",
    explanation: "Please update the requested documents and resubmit for review.",
  },
};

export default function VerificationPage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const profileQuery = useQuery({
    queryKey: queryKeys.publisher.profile,
    queryFn: getOwnProfile,
  });

  const docsQuery = useQuery({
    queryKey: queryKeys.publisher.documents,
    queryFn: getOwnDocuments,
  });

  const submitMutation = useMutation({
    mutationFn: submitVerification,
    onSuccess: () => {
      toast.success("Submitted for review.");
      void queryClient.invalidateQueries({ queryKey: queryKeys.publisher.profile });
    },
    onError: (err: unknown) => {
      toast.error(err instanceof Error ? err.message : "Could not submit for review.");
    },
  });

  if (profileQuery.isLoading || docsQuery.isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-40 w-full" />
      </div>
    );
  }

  const profile = profileQuery.data;
  const docs = docsQuery.data ?? [];
  const status = profile?.verificationStatus ?? "not_submitted";
  const statusInfo = STATUS_LABELS[status] ?? STATUS_LABELS.not_submitted;
  const isIndividual = user?.role === "individual";

  const emailDone = Boolean(user?.isEmailVerified);
  const detailsDone = Boolean(
    profile?.destination &&
      (isIndividual
        ? profile?.individualArea?.city && profile?.individualArea?.area
        : profile?.businessName &&
          profile?.businessAddress &&
          profile?.agentPickup?.location?.coordinates?.length === 2)
  );
  const docsDone = docs.length > 0;
  const selfieDone = !isIndividual || Boolean(profile?.selfieWithId?.url);
  const submittedDone = status !== "not_submitted";
  const callDone = Boolean(profile?.verificationCall);

  const checklist = [
    { label: "Email verified", done: emailDone, href: "/verify-email" },
    { label: "Details completed", done: detailsDone, href: "/verification/profile" },
    { label: "Documents uploaded", done: docsDone, href: "/verification/documents" },
    ...(isIndividual
      ? [{ label: "Selfie with ID uploaded", done: selfieDone, href: "/verification/documents" }]
      : []),
    { label: "Submitted for review", done: submittedDone },
    {
      label: "Verification call",
      done: callDone,
      hint: "Our team will call you on your registered number to confirm it. Approval needs this call.",
    },
  ];

  const canSubmit =
    (status === "not_submitted" || status === "rejected" || status === "reverification_required") &&
    emailDone &&
    detailsDone &&
    docsDone &&
    selfieDone;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl font-semibold">Verification</h1>
        <StatusBadge label={statusInfo.label} tone={statusInfo.tone} />
      </div>

      <p className="text-sm text-muted-foreground">{statusInfo.explanation}</p>

      {(status === "rejected" || status === "reverification_required") &&
        profile?.rejectionReason && (
          <Alert variant="destructive">
            <AlertTitle>Action needed</AlertTitle>
            <AlertDescription>{profile.rejectionReason}</AlertDescription>
          </Alert>
        )}

      <Card>
        <CardHeader>
          <CardTitle>Checklist</CardTitle>
          <CardDescription>
            Complete each step below before submitting your account for review.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {checklist.map((item) => (
            <div
              key={item.label}
              className="flex items-start justify-between gap-3 border-b pb-3 last:border-b-0 last:pb-0"
            >
              <div className="flex items-start gap-2.5">
                {item.done ? (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 text-primary shrink-0" />
                ) : (
                  <Circle className="mt-0.5 h-4 w-4 text-muted-foreground shrink-0" />
                )}
                <div>
                  <p className="text-sm font-medium">{item.label}</p>
                  {item.hint && (
                    <p className="text-xs text-muted-foreground">{item.hint}</p>
                  )}
                </div>
              </div>
              {item.href && !item.done && status !== "pending" && (
                <Button variant="outline" size="sm" render={<Link href={item.href} />}>
                  Complete
                </Button>
              )}
            </div>
          ))}
        </CardContent>
      </Card>

      {status !== "approved" && status !== "pending" && (
        <div className="flex items-center justify-end">
          <Button
            disabled={!canSubmit || submitMutation.isPending}
            onClick={() => submitMutation.mutate()}
          >
            {submitMutation.isPending ? "Submitting..." : "Submit for review"}
          </Button>
        </div>
      )}
    </div>
  );
}
