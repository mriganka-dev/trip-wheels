"use client";

import * as React from "react";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { ConfirmDialog } from "@/components/common/confirm-dialog";
import {
  DetailCard,
  DetailRow,
  ErrorState,
  LoadingCard,
  PhoneLink,
} from "@/components/common/detail-helpers";
import { StatusBadge } from "@/components/common/status-badge";
import { StickyActionBar } from "@/components/common/sticky-action-bar";
import { useAuth } from "@/hooks/use-auth";
import { usePageTitle } from "@/hooks/use-page-title";
import {
  confirmUserPhone,
  getAdminUserDetail,
  suspendUser,
  unsuspendUser,
} from "@/lib/api/users";
import { ROLE_LABELS } from "@/lib/constants";
import { formatDateTime } from "@/lib/format";
import { queryKeys } from "@/lib/query-keys";

type UserModalType = "confirm_phone" | "suspend" | "unsuspend" | null;

export function UserDetailClient({ userId }: { userId: string }) {
  const queryClient = useQueryClient();
  const { user: currentUser } = useAuth();
  const { showToast } = useToast();
  const [modal, setModal] = React.useState<UserModalType>(null);

  const detailQuery = useQuery({
    queryKey: queryKeys.users.detail(userId),
    queryFn: () => getAdminUserDetail(userId),
  });

  const detail = detailQuery.data;
  const targetUser = detail?.user;

  usePageTitle(
    targetUser ? `User details: ${targetUser.fullName}` : "User details"
  );

  const actionMutation = useMutation({
    mutationFn: async ({
      kind,
      note,
    }: {
      kind: NonNullable<UserModalType>;
      note: string;
    }) => {
      switch (kind) {
        case "confirm_phone":
          return confirmUserPhone(userId);
        case "suspend":
          return suspendUser(userId, { reason: note });
        case "unsuspend":
          return unsuspendUser(userId);
      }
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: queryKeys.users.detail(userId),
      });
      await queryClient.invalidateQueries({ queryKey: queryKeys.users.all });
      showToast("User account updated.", "brand");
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

  if (detailQuery.isError || !detail || !targetUser) {
    return (
      <ErrorState
        message="Unable to load user details."
        onRetry={() => void detailQuery.refetch()}
      />
    );
  }

  const isPublisher =
    targetUser.role === "agent" || targetUser.role === "individual";
  const isAdminAccount = targetUser.role === "admin";
  const isSelf = currentUser?._id === targetUser._id;
  const canAct = !isAdminAccount && !isSelf;
  const isSuspended = targetUser.accountStatus === "suspended";

  return (
    <div className="space-y-4">
      <div className="space-y-1">
        <Link
          href="/users"
          className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-3.5" />
          Back to users
        </Link>
        <div className="flex flex-wrap items-center gap-2.5">
          <h1 className="text-2xl font-bold tracking-tight">
            {targetUser.fullName}
          </h1>
          <Badge variant="secondary">
            {ROLE_LABELS[targetUser.role] || targetUser.role}
          </Badge>
          <StatusBadge domain="account" status={targetUser.accountStatus} />
        </div>
        <p className="text-xs text-muted-foreground">
          Joined {formatDateTime(targetUser.createdAt)}
          {targetUser.lastLoginAt
            ? ` | Last sign in ${formatDateTime(targetUser.lastLoginAt)}`
            : ""}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
        <DetailCard title="Account">
          <DetailRow label="Full name" value={targetUser.fullName} />
          <DetailRow
            label="Email"
            value={`${targetUser.email} (${
              targetUser.isEmailVerified ? "Verified" : "Not verified"
            })`}
          />
          <DetailRow
            label="Phone"
            value={<PhoneLink phone={targetUser.phone} />}
          />
          <DetailRow
            label="Phone confirmed"
            value={targetUser.phoneConfirmedByAdmin ? "Yes" : "No"}
          />
          <DetailRow
            label="Role"
            value={ROLE_LABELS[targetUser.role] || targetUser.role}
          />
          <DetailRow
            label="Account status"
            value={
              <StatusBadge
                domain="account"
                status={targetUser.accountStatus}
              />
            }
          />
          {targetUser.suspendedReason && (
            <DetailRow
              label="Suspension reason"
              value={
                <span className="text-destructive">
                  {targetUser.suspendedReason}
                </span>
              }
            />
          )}
        </DetailCard>

        {targetUser.role === "customer" && targetUser.reliability && (
          <DetailCard title="Customer reliability">
            <DetailRow label="Score" value={targetUser.reliability.score} />
            <DetailRow
              label="Completed bookings"
              value={targetUser.reliability.completedBookings}
            />
            <DetailRow
              label="Cancellations"
              value={targetUser.reliability.cancellations}
            />
            <DetailRow label="No shows" value={targetUser.reliability.noShows} />
            <DetailRow
              label="Issues upheld"
              value={targetUser.reliability.issuesUpheld}
            />
          </DetailCard>
        )}

        {isPublisher && detail.profile && (
          <DetailCard
            title="Owner profile"
            action={
              <Link
                href={`/verifications/${targetUser._id}`}
                className="text-xs font-medium text-primary hover:underline"
              >
                Open verification review
              </Link>
            }
          >
            <DetailRow
              label="Verification status"
              value={
                <StatusBadge
                  domain="verification"
                  status={detail.profile.verificationStatus}
                />
              }
            />
            {detail.profile.publisherType === "agent" && (
              <>
                <DetailRow
                  label="Business name"
                  value={detail.profile.businessName || "Not provided"}
                />
                <DetailRow
                  label="GST number"
                  value={detail.profile.gstNumber || "Not provided"}
                />
              </>
            )}
            {detail.profile.reliability && (
              <>
                <DetailRow
                  label="Reliability score"
                  value={detail.profile.reliability.score}
                />
                <DetailRow
                  label="Completed trips"
                  value={detail.profile.reliability.completed ?? 0}
                />
                <DetailRow
                  label="Issues upheld"
                  value={detail.profile.reliability.issuesUpheld ?? 0}
                />
              </>
            )}
          </DetailCard>
        )}

        {isPublisher && detail.vehicles && (
          <DetailCard title={`Vehicles (${detail.vehicles.length})`}>
            {detail.vehicles.length === 0 ? (
              <p className="text-xs text-muted-foreground">
                No vehicles listed.
              </p>
            ) : (
              <div className="divide-y divide-border">
                {detail.vehicles.map((v) => (
                  <Link
                    key={v._id}
                    href={`/vehicles/${v._id}`}
                    className="flex items-center justify-between py-2.5 text-sm hover:text-primary"
                  >
                    <div>
                      <span className="font-medium">
                        {v.brand} {v.model}
                      </span>
                      <span className="ml-2 font-mono text-xs text-muted-foreground">
                        {v.registrationNumber}
                      </span>
                    </div>
                    <StatusBadge domain="vehicle" status={v.status} />
                  </Link>
                ))}
              </div>
            )}
          </DetailCard>
        )}
      </div>

      {canAct && (
        <StickyActionBar
          summary={`Account status: ${targetUser.accountStatus}`}
        >
          {!targetUser.phoneConfirmedByAdmin && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setModal("confirm_phone")}
              className="cursor-pointer"
            >
              Confirm phone
            </Button>
          )}
          {isSuspended ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setModal("unsuspend")}
              className="cursor-pointer"
            >
              Unsuspend account
            </Button>
          ) : (
            <Button
              type="button"
              variant="destructive"
              size="sm"
              onClick={() => setModal("suspend")}
              className="cursor-pointer"
            >
              Suspend account
            </Button>
          )}
        </StickyActionBar>
      )}

      {modal && (
        <ConfirmDialog
          open={Boolean(modal)}
          onOpenChange={(open) => {
            if (!open) setModal(null);
          }}
          targetName={targetUser.fullName}
          title={
            modal === "confirm_phone"
              ? "Confirm phone number"
              : modal === "suspend"
                ? "Suspend user account"
                : "Unsuspend user account"
          }
          consequence={
            modal === "confirm_phone"
              ? "Marks this user's phone number as verified by an administrator."
              : modal === "suspend"
                ? "Blocks this account from signing in and hides active listings."
                : "Restores sign-in access for this account."
          }
          actionType={modal === "suspend" ? "suspend" : "default"}
          requireNote={modal === "suspend"}
          minNoteLength={3}
          confirmLabel={modal === "suspend" ? "Suspend" : "Confirm"}
          onConfirm={async (note) => {
            await actionMutation.mutateAsync({ kind: modal, note });
          }}
        />
      )}
    </div>
  );
}
