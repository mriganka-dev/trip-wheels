"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  FileCheck,
  PhoneCall,
  X,
} from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/components/ui/toast";
import { ConfirmDialog } from "@/components/common/confirm-dialog";
import {
  DetailCard,
  DetailRow,
  ErrorState,
  LoadingCard,
  PhoneLink,
} from "@/components/common/detail-helpers";
import { DocumentViewer } from "@/components/common/document-viewer";
import { MapView } from "@/components/common/map-view";
import { ReviewLayout } from "@/components/common/review-layout";
import { StatusBadge } from "@/components/common/status-badge";
import { usePageTitle } from "@/hooks/use-page-title";
import {
  approveVerification,
  confirmUserPhone,
  getVerificationById,
  getVerifications,
  recordVerificationCall,
  rejectVerification,
  requestReverification,
  reviewDocument,
  suspendUser,
  unsuspendUser,
} from "@/lib/api/verifications";
import { getAdminVehicles } from "@/lib/api/vehicles";
import { formatDateTime, formatWaitingFor } from "@/lib/format";
import { queryKeys } from "@/lib/query-keys";
import { computeVerificationApprovalConditions } from "@/lib/verification-conditions";
import type { VerificationDocumentItem } from "@/types/verifications";

type DecisionModal =
  | { type: "call" }
  | { type: "confirm_phone" }
  | { type: "approve" }
  | { type: "reject" }
  | { type: "reverification" }
  | { type: "suspend" }
  | { type: "unsuspend" }
  | { type: "doc_approve"; doc: VerificationDocumentItem }
  | { type: "doc_reject"; doc: VerificationDocumentItem }
  | null;

const REVIEWER_AID_ITEMS = [
  "Identity document matches account name and photo",
  "Document number is legible and unobstructed",
  "Selfie or pickup location appears authentic",
];

export function VerificationReviewClient({
  publisherId,
}: {
  publisherId: string;
}) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const [selectedDocId, setSelectedDocId] = React.useState<string | null>(null);
  const [modal, setModal] = React.useState<DecisionModal>(null);
  const [decided, setDecided] = React.useState(false);
  const [checklist, setChecklist] = React.useState<Record<number, boolean>>({});

  const detailQuery = useQuery({
    queryKey: queryKeys.verifications.detail(publisherId),
    queryFn: () => getVerificationById(publisherId),
  });

  const profile = detailQuery.data;
  const userId = profile?.user?._id;
  const ownerDisplayName =
    profile?.publisherType === "agent" && profile?.businessName
      ? profile.businessName
      : profile?.user?.fullName;

  usePageTitle(
    ownerDisplayName
      ? `Verification review: ${ownerDisplayName}`
      : "Verification review"
  );

  const vehiclesQuery = useQuery({
    queryKey: queryKeys.vehicles.list({ publisher: userId, limit: 20 }),
    queryFn: () => getAdminVehicles({ publisher: userId, limit: 20 }),
    enabled: Boolean(userId),
  });

  const nextQueueQuery = useQuery({
    queryKey: queryKeys.verifications.list({ status: "pending", limit: 5 }),
    queryFn: () => getVerifications({ status: "pending", limit: 5 }),
    enabled: decided,
  });

  const invalidateAfterAction = async () => {
    await queryClient.invalidateQueries({
      queryKey: queryKeys.verifications.detail(publisherId),
    });
    await queryClient.invalidateQueries({
      queryKey: queryKeys.verifications.all,
    });
    await queryClient.invalidateQueries({
      queryKey: queryKeys.dashboard.overview,
    });
  };

  const actionMutation = useMutation({
    mutationFn: async ({
      kind,
      note,
      docId,
    }: {
      kind: NonNullable<DecisionModal>["type"];
      note: string;
      docId?: string;
    }) => {
      if (!profile) throw new Error("Profile not loaded");
      switch (kind) {
        case "call":
          return recordVerificationCall(publisherId, { notes: note });
        case "confirm_phone":
          return confirmUserPhone(profile.user._id);
        case "approve":
          return approveVerification(publisherId);
        case "reject":
          return rejectVerification(publisherId, { reason: note });
        case "reverification":
          return requestReverification(publisherId, { reason: note });
        case "suspend":
          return suspendUser(profile.user._id, { reason: note });
        case "unsuspend":
          return unsuspendUser(profile.user._id);
        case "doc_approve":
          if (!docId) throw new Error("Missing document ID");
          return reviewDocument(publisherId, docId, {
            status: "approved",
            remarks: note,
          });
        case "doc_reject":
          if (!docId) throw new Error("Missing document ID");
          return reviewDocument(publisherId, docId, {
            status: "rejected",
            remarks: note,
          });
      }
    },
    onSuccess: async (_data, variables) => {
      await invalidateAfterAction();
      showToast("Verification record updated.", "brand");
      if (
        variables.kind === "approve" ||
        variables.kind === "reject" ||
        variables.kind === "reverification"
      ) {
        setDecided(true);
      }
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

  if (detailQuery.isError || !profile) {
    return (
      <ErrorState
        message="Unable to load verification details."
        onRetry={() => void detailQuery.refetch()}
      />
    );
  }

  const conditions = computeVerificationApprovalConditions(profile);
  const docs = profile.documents || [];
  const activeDoc =
    docs.find((d) => d._id === selectedDocId) || docs[0] || null;
  const isIndividual = profile.publisherType === "individual";
  const isSuspended = profile.user.accountStatus === "suspended";

  const nextOwner = (nextQueueQuery.data?.items || []).find(
    (item) => (item.user?._id || item._id) !== publisherId
  );

  const pickupCoords = !isIndividual
    ? profile.agentPickup?.location?.coordinates
    : profile.individualArea?.approxLocation?.coordinates;

  const hasCoords =
    Array.isArray(pickupCoords) &&
    pickupCoords.length === 2 &&
    typeof pickupCoords[0] === "number" &&
    typeof pickupCoords[1] === "number";

  const destinationName =
    profile.destination && typeof profile.destination === "object"
      ? profile.destination.name
      : "Not set";

  const headerNode = (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1">
          <Link
            href="/verifications"
            className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="size-3.5" />
            Back to verification queue
          </Link>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-bold tracking-tight">
              {ownerDisplayName || "Owner"}
            </h1>
            <Badge variant="secondary" className="capitalize">
              {profile.publisherType}
            </Badge>
            <StatusBadge
              domain="verification"
              status={profile.verificationStatus}
            />
          </div>
          <p className="text-xs text-muted-foreground">
            Waiting {formatWaitingFor(profile.submittedAt || profile.user.createdAt)}
          </p>
        </div>

        {decided && nextOwner && (
          <Button
            variant="outline"
            size="sm"
            onClick={() =>
              router.push(
                `/verifications/${nextOwner.user?._id || nextOwner._id}`
              )
            }
            className="cursor-pointer"
          >
            Next owner in queue
            <ArrowRight className="size-3.5 ml-1.5" />
          </Button>
        )}
      </div>
    </div>
  );

  const factsColumn = (
    <>
      {profile.flags && profile.flags.length > 0 && (
        <div className="space-y-2">
          {profile.flags.map((flag, idx) => (
            <Alert
              key={flag._id || `flag-${idx}`}
              variant="destructive"
              className="py-3"
            >
              <AlertTriangle className="size-4" />
              <AlertTitle className="text-xs font-semibold uppercase">
                Flag: {flag.type.replace(/_/g, " ")}
              </AlertTitle>
              <AlertDescription className="text-xs space-y-1">
                {flag.note && <p>{flag.note}</p>}
                <p className="text-muted-foreground">
                  Flagged {formatDateTime(flag.createdAt)}
                </p>
              </AlertDescription>
            </Alert>
          ))}
        </div>
      )}

      <DetailCard title="Account">
        <DetailRow label="Full name" value={profile.user.fullName} />
        <DetailRow
          label="Email"
          value={`${profile.user.email} (${
            profile.user.isEmailVerified ? "Verified" : "Not verified"
          })`}
        />
        <DetailRow
          label="Phone"
          value={<PhoneLink phone={profile.user.phone} />}
        />
        <DetailRow
          label="Phone confirmed"
          value={profile.user.phoneConfirmedByAdmin ? "Yes" : "No"}
        />
        <DetailRow
          label="Account status"
          value={
            <StatusBadge
              domain="account"
              status={profile.user.accountStatus}
            />
          }
        />
        <DetailRow
          label="Signed up"
          value={formatDateTime(profile.user.createdAt)}
        />
      </DetailCard>

      <DetailCard title="Owner details">
        {!isIndividual ? (
          <>
            <DetailRow
              label="Business name"
              value={profile.businessName || "Not provided"}
            />
            <DetailRow
              label="Business address"
              value={profile.businessAddress || "Not provided"}
            />
            <DetailRow
              label="GST number"
              value={profile.gstNumber || "Not provided"}
            />
            <DetailRow label="Destination" value={destinationName} />
            <DetailRow
              label="Pickup address"
              value={profile.agentPickup?.address || "Not provided"}
            />
            {profile.agentPickup?.landmark && (
              <DetailRow
                label="Landmark"
                value={profile.agentPickup.landmark}
              />
            )}
          </>
        ) : (
          <>
            <DetailRow
              label="City"
              value={profile.individualArea?.city || "Not provided"}
            />
            <DetailRow
              label="Area"
              value={profile.individualArea?.area || "Not provided"}
            />
            <DetailRow label="Destination" value={destinationName} />
          </>
        )}

        {hasCoords && pickupCoords && (
          <div className="pt-3">
            <MapView
              latitude={pickupCoords[1]}
              longitude={pickupCoords[0]}
              label={ownerDisplayName}
            />
          </div>
        )}
      </DetailCard>

      {isIndividual && profile.selfieWithId?.url && (
        <DetailCard title="Selfie with ID">
          <DocumentViewer
            url={profile.selfieWithId.url}
            title="Selfie with ID"
            onRefreshLink={() => void detailQuery.refetch()}
          />
        </DetailCard>
      )}

      {profile.reliability && (
        <DetailCard title="Reliability">
          <DetailRow label="Score" value={profile.reliability.score} />
          <DetailRow
            label="Requests received"
            value={profile.reliability.requestsReceived}
          />
          <DetailRow label="Accepted" value={profile.reliability.accepted} />
          <DetailRow label="Completed" value={profile.reliability.completed} />
          <DetailRow label="Rejected" value={profile.reliability.rejected} />
          <DetailRow label="Expired" value={profile.reliability.expired} />
          <DetailRow label="No shows" value={profile.reliability.noShows} />
          <DetailRow
            label="Issues upheld"
            value={profile.reliability.issuesUpheld}
          />
        </DetailCard>
      )}

      {profile.rejectionReason && (
        <DetailCard title="Previous rejection reason">
          <p className="text-sm text-destructive">{profile.rejectionReason}</p>
        </DetailCard>
      )}

      <DetailCard title="Vehicles">
        {vehiclesQuery.isLoading ? (
          <p className="text-xs text-muted-foreground">Loading vehicles...</p>
        ) : (vehiclesQuery.data?.items || []).length === 0 ? (
          <p className="text-xs text-muted-foreground">
            No vehicles listed yet.
          </p>
        ) : (
          <div className="divide-y divide-border">
            {(vehiclesQuery.data?.items || []).map((v) => (
              <Link
                key={v._id}
                href={`/vehicles/${v._id}`}
                className="flex items-center justify-between py-2.5 text-sm hover:text-primary"
              >
                <span className="font-medium">
                  {v.brand} {v.model}
                </span>
                <StatusBadge domain="vehicle" status={v.status} />
              </Link>
            ))}
          </div>
        )}
      </DetailCard>
    </>
  );

  const evidenceColumn = (
    <>
      <DetailCard title="Approval conditions">
        <div className="space-y-2.5 text-sm">
          <div className="flex items-center justify-between">
            <span>Required documents approved</span>
            {conditions.requiredDocsApproved ? (
              <span className="inline-flex items-center gap-1 text-primary font-medium text-xs">
                <Check className="size-4" /> Met
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-destructive font-medium text-xs">
                <X className="size-4" /> Pending
              </span>
            )}
          </div>
          <div className="flex items-center justify-between">
            <span>Verification call recorded</span>
            {conditions.callDone ? (
              <span className="inline-flex items-center gap-1 text-primary font-medium text-xs">
                <Check className="size-4" /> Met
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-destructive font-medium text-xs">
                <X className="size-4" /> Pending
              </span>
            )}
          </div>
          <div className="flex items-center justify-between">
            <span>Phone confirmed by admin</span>
            {conditions.phoneConfirmed ? (
              <span className="inline-flex items-center gap-1 text-primary font-medium text-xs">
                <Check className="size-4" /> Met
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-destructive font-medium text-xs">
                <X className="size-4" /> Pending
              </span>
            )}
          </div>
        </div>
      </DetailCard>

      <DetailCard title="Documents">
        {docs.length === 0 ? (
          <p className="text-xs text-muted-foreground">
            No documents uploaded yet.
          </p>
        ) : (
          <div className="space-y-4">
            <div className="divide-y divide-border rounded-md border border-border">
              {docs.map((doc) => {
                const isSelected = activeDoc?._id === doc._id;
                return (
                  <div
                    key={doc._id}
                    onClick={() => setSelectedDocId(doc._id)}
                    className={`p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 cursor-pointer ${
                      isSelected ? "bg-muted/50" : "hover:bg-muted/30"
                    }`}
                  >
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium uppercase">
                          {doc.type.replace(/_/g, " ")}
                        </span>
                        <StatusBadge domain="document" status={doc.status} />
                      </div>
                      <p className="text-xs text-muted-foreground">
                        Number: {doc.documentNumberMasked}
                        {doc.uploadedAt
                          ? ` | Uploaded ${formatDateTime(doc.uploadedAt)}`
                          : ""}
                      </p>
                      {doc.remarks && (
                        <p className="text-xs text-muted-foreground">
                          Remarks: {doc.remarks}
                        </p>
                      )}
                    </div>

                    <div
                      className="flex items-center gap-1.5 shrink-0"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <Button
                        type="button"
                        variant="outline"
                        size="xs"
                        onClick={() => setModal({ type: "doc_approve", doc })}
                        className="cursor-pointer"
                      >
                        Approve
                      </Button>
                      <Button
                        type="button"
                        variant="destructive"
                        size="xs"
                        onClick={() => setModal({ type: "doc_reject", doc })}
                        className="cursor-pointer"
                      >
                        Reject
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>

            {activeDoc && (
              <DocumentViewer
                url={activeDoc.file?.url}
                title={activeDoc.type.replace(/_/g, " ").toUpperCase()}
                onRefreshLink={() => void detailQuery.refetch()}
                isRefreshing={detailQuery.isFetching}
              />
            )}
          </div>
        )}
      </DetailCard>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">
            Reviewer checklist (local visual aid)
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {REVIEWER_AID_ITEMS.map((item, idx) => (
            <label
              key={item}
              className="flex items-center gap-2.5 text-xs cursor-pointer"
            >
              <Checkbox
                checked={Boolean(checklist[idx])}
                onCheckedChange={(checked) =>
                  setChecklist((prev) => ({ ...prev, [idx]: Boolean(checked) }))
                }
              />
              <span>{item}</span>
            </label>
          ))}
        </CardContent>
      </Card>
    </>
  );

  const actionsNode = (
    <>
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => setModal({ type: "call" })}
        className="cursor-pointer"
      >
        <PhoneCall className="size-3.5 mr-1.5" />
        Record verification call
      </Button>

      {!profile.user.phoneConfirmedByAdmin && (
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => setModal({ type: "confirm_phone" })}
          className="cursor-pointer"
        >
          Confirm phone
        </Button>
      )}

      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => setModal({ type: "reverification" })}
        className="cursor-pointer"
      >
        Ask for new documents
      </Button>

      <Button
        type="button"
        variant="destructive"
        size="sm"
        onClick={() => setModal({ type: "reject" })}
        className="cursor-pointer"
      >
        Reject
      </Button>

      {isSuspended ? (
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => setModal({ type: "unsuspend" })}
          className="cursor-pointer"
        >
          Unsuspend account
        </Button>
      ) : (
        <Button
          type="button"
          variant="destructive"
          size="sm"
          onClick={() => setModal({ type: "suspend" })}
          className="cursor-pointer"
        >
          Suspend
        </Button>
      )}

      <Button
        type="button"
        size="sm"
        disabled={!conditions.allMet}
        onClick={() => setModal({ type: "approve" })}
        className="cursor-pointer"
      >
        <FileCheck className="size-3.5 mr-1.5" />
        Approve
      </Button>
    </>
  );

  return (
    <>
      <ReviewLayout
        header={headerNode}
        factsColumn={factsColumn}
        evidenceColumn={evidenceColumn}
        actionSummary={
          conditions.allMet
            ? "All approval conditions met."
            : "Complete required documents, call, and phone confirmation to approve."
        }
        actions={actionsNode}
      />

      {modal && (
        <ConfirmDialog
          open={Boolean(modal)}
          onOpenChange={(open) => {
            if (!open) setModal(null);
          }}
          targetName={ownerDisplayName || "Owner"}
          title={
            modal.type === "call"
              ? "Record verification call"
              : modal.type === "confirm_phone"
                ? "Confirm phone number"
                : modal.type === "approve"
                  ? "Approve verification"
                  : modal.type === "reject"
                    ? "Reject verification"
                    : modal.type === "reverification"
                      ? "Request new documents"
                      : modal.type === "suspend"
                        ? "Suspend owner account"
                        : modal.type === "unsuspend"
                          ? "Unsuspend owner account"
                          : modal.type === "doc_approve"
                            ? "Approve document"
                            : "Reject document"
          }
          consequence={
            modal.type === "call"
              ? "Marks the verification call as completed."
              : modal.type === "confirm_phone"
                ? "Marks the phone number as verified by an administrator."
                : modal.type === "approve"
                  ? "Grants verified status so this owner can publish vehicles."
                  : modal.type === "reject"
                    ? "Rejects verification. The owner will see this reason."
                    : modal.type === "reverification"
                      ? "Requests new documents. The owner will see this message."
                      : modal.type === "suspend"
                        ? "Suspends the account and hides active listings."
                        : modal.type === "unsuspend"
                          ? "Restores account access."
                          : modal.type === "doc_approve"
                            ? `Approves ${modal.doc.type.replace(/_/g, " ")}.`
                            : `Rejects ${modal.doc.type.replace(/_/g, " ")}.`
          }
          actionType={
            modal.type === "reject" ||
            modal.type === "suspend" ||
            modal.type === "doc_reject"
              ? "reject"
              : "approve"
          }
          requireNote={
            modal.type === "reject" ||
            modal.type === "reverification" ||
            modal.type === "suspend" ||
            modal.type === "doc_reject"
          }
          minNoteLength={3}
          confirmLabel={
            modal.type === "reject" || modal.type === "doc_reject"
              ? "Reject"
              : modal.type === "suspend"
                ? "Suspend"
                : "Confirm"
          }
          onConfirm={async (note) => {
            await actionMutation.mutateAsync({
              kind: modal.type,
              note,
              docId:
                modal.type === "doc_approve" || modal.type === "doc_reject"
                  ? modal.doc._id
                  : undefined,
            });
          }}
        />
      )}
    </>
  );
}
