"use client";

import { useState } from "react";
import Link from "next/link";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { CheckCircle2, Circle, ArrowRight, AlertCircle } from "lucide-react";
import BreadcrumbComp from "@/layouts/full/shared/breadcrumb/BreadcrumbComp";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { StatusBadge } from "@/components/shared/status-badge";
import { useAuth } from "@/hooks/use-auth";
import { getOwnDocuments, submitVerification } from "@/lib/api/publisher";
import { queryKeys } from "@/lib/query-keys";
import { formatDate } from "@/lib/format";

export default function VerificationPage() {
  const queryClient = useQueryClient();
  const { user, profile, verificationStatus, refetchProfile } = useAuth();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const docsQuery = useQuery({
    queryKey: queryKeys.publisher.documents,
    queryFn: getOwnDocuments,
    enabled: Boolean(user),
    retry: false,
  });

  const docs = docsQuery.data ?? [];
  const isAgent = user?.role === "agent";
  const isLocked = verificationStatus === "pending";

  const emailDone = Boolean(user?.isEmailVerified);
  const detailsDone = isAgent
    ? Boolean(
        profile?.businessName &&
          profile?.businessAddress &&
          profile?.agentPickup?.address &&
          profile?.agentPickup?.location?.coordinates?.length === 2
      )
    : Boolean(profile?.individualArea?.city && profile?.individualArea?.area);

  const hasOwnerId = docs.some((d) =>
    isAgent
      ? d.type === "aadhar" || d.type === "pan"
      : d.type === "aadhar" || d.type === "driving_license"
  );
  const selfieDone = !isAgent ? Boolean(profile?.selfieWithId?.url) : true;
  const submittedDone =
    verificationStatus === "pending" || verificationStatus === "approved";

  const missingItems: string[] = [];
  if (!emailDone) missingItems.push("Email verified");
  if (!detailsDone) missingItems.push("Details completed");
  if (!hasOwnerId) missingItems.push("Documents uploaded");

  const canSubmit =
    missingItems.length === 0 &&
    verificationStatus !== "pending" &&
    verificationStatus !== "approved";

  const handleSubmitForReview = async () => {
    setError(null);
    setSubmitting(true);
    try {
      await submitVerification();
      await queryClient.invalidateQueries({ queryKey: queryKeys.publisher.profile });
      await refetchProfile();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not submit for review.");
    } finally {
      setSubmitting(false);
    }
  };

  const checklist = [
    {
      label: "Email verified",
      done: emailDone,
      href: "/verify-email",
      show: true,
    },
    {
      label: "Details completed",
      done: detailsDone,
      href: "/verification/profile",
      show: true,
    },
    {
      label: "Documents uploaded",
      done: hasOwnerId,
      href: "/verification/documents",
      show: true,
    },
    {
      label: "Selfie with ID uploaded",
      done: selfieDone,
      href: "/verification/documents",
      show: !isAgent,
    },
    {
      label: "Submitted for review",
      done: submittedDone,
      href: null,
      show: true,
    },
    {
      label: "Verification call",
      note: "Our team will call you on your registered number to confirm it. Approval needs this call.",
      done: verificationStatus === "approved",
      href: null,
      show: true,
    },
    {
      label: "App installed and notifications on",
      done: false,
      href: "/notifications",
      show: true,
    },
  ].filter((item) => item.show);

  return (
    <div className="flex flex-col gap-5">
      <BreadcrumbComp title="Verification" />

      {(verificationStatus === "rejected" ||
        verificationStatus === "reverification_required") && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Action needed</AlertTitle>
          <AlertDescription>
            {profile?.rejectionReason ||
              "Your verification needs updates. Review your details and documents, then submit again."}
          </AlertDescription>
        </Alert>
      )}

      <Card>
        <CardHeader className="border-b border-border flex flex-row items-center justify-between gap-4">
          <CardTitle className="text-base">Verification status</CardTitle>
          <StatusBadge kind="verification" status={verificationStatus} />
        </CardHeader>
        <CardContent className="p-6 flex flex-col gap-4">
          {verificationStatus === "approved" && (
            <p className="text-sm text-muted-foreground">
              Your partner account is approved. You can add vehicles and accept bookings.
            </p>
          )}
          {verificationStatus === "pending" && (
            <p className="text-sm text-muted-foreground">
              {profile?.submittedAt
                ? `Submitted on ${formatDate(profile.submittedAt)}. `
                : ""}
              We will contact you by phone and notify you here.
            </p>
          )}
          {verificationStatus === "not_submitted" && (
            <p className="text-sm text-muted-foreground">
              Complete your details and upload your documents, then submit for review.
            </p>
          )}

          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <div className="flex flex-wrap items-center gap-3">
            {!isLocked && verificationStatus !== "approved" && (
              <Button
                type="button"
                onClick={handleSubmitForReview}
                disabled={!canSubmit || submitting}
              >
                {submitting ? "Submitting..." : "Submit for review"}
              </Button>
            )}
            <Button
              variant="outline"
              nativeButton={false}
              render={<Link href="/verification/profile" />}
            >
              Edit details
            </Button>
            <Button
              variant="outline"
              nativeButton={false}
              render={<Link href="/verification/documents" />}
            >
              Documents
            </Button>
          </div>

          {!canSubmit &&
            verificationStatus !== "pending" &&
            verificationStatus !== "approved" &&
            missingItems.length > 0 && (
              <p className="text-xs text-muted-foreground">
                Still needed before submission: {missingItems.join(", ")}.
              </p>
            )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="border-b border-border">
          <CardTitle className="text-base">Checklist</CardTitle>
        </CardHeader>
        <CardContent className="divide-y divide-border p-0">
          {checklist.map((item) => (
            <div
              key={item.label}
              className="flex items-center justify-between gap-4 px-6 py-4"
            >
              <div className="flex items-start gap-3">
                {item.done ? (
                  <CheckCircle2 className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                ) : (
                  <Circle className="h-5 w-5 text-muted-foreground shrink-0 mt-0.5" />
                )}
                <div>
                  <p className="text-sm font-medium text-foreground">{item.label}</p>
                  {item.note && (
                    <p className="text-xs text-muted-foreground mt-0.5">{item.note}</p>
                  )}
                </div>
              </div>

              {item.href && !isLocked && (
                <Button
                  variant="ghost"
                  size="sm"
                  nativeButton={false}
                  render={<Link href={item.href} />}
                  className="gap-1 shrink-0"
                >
                  Open
                  <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              )}
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
