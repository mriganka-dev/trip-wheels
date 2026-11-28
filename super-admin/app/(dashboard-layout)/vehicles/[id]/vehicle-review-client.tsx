"use client";

import * as React from "react";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AlertTriangle, ArrowLeft, CheckCircle2 } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
  approveVehicle,
  getAdminVehicleById,
  rejectVehicle,
  suspendVehicle,
} from "@/lib/api/vehicles";
import {
  formatCurrency,
  formatDateOnly,
  formatDateTime,
  formatWaitingFor,
} from "@/lib/format";
import { queryKeys } from "@/lib/query-keys";

type VehicleModalType = "approve" | "reject" | "suspend" | null;

const MIN_REQUIRED_PHOTOS = 3;

function getInsuranceStatusNote(validUntil?: string): {
  isWarning: boolean;
  text: string;
} | null {
  if (!validUntil) return null;
  const expiry = new Date(validUntil);
  if (Number.isNaN(expiry.getTime())) return null;
  const diffDays = Math.ceil(
    (expiry.getTime() - Date.now()) / (1000 * 60 * 60 * 24)
  );
  if (diffDays <= 0) {
    return { isWarning: true, text: "Insurance has expired." };
  }
  if (diffDays <= 30) {
    return {
      isWarning: true,
      text: `Insurance expires in ${diffDays} days.`,
    };
  }
  return null;
}

export function VehicleReviewClient({ vehicleId }: { vehicleId: string }) {
  const queryClient = useQueryClient();
  const { showToast } = useToast();
  const [modal, setModal] = React.useState<VehicleModalType>(null);
  const [activePhotoIndex, setActivePhotoIndex] = React.useState(0);

  const detailQuery = useQuery({
    queryKey: queryKeys.vehicles.detail(vehicleId),
    queryFn: () => getAdminVehicleById(vehicleId),
  });

  const vehicle = detailQuery.data;
  usePageTitle(
    vehicle
      ? `Vehicle review: ${vehicle.brand} ${vehicle.model}`
      : "Vehicle review"
  );

  const actionMutation = useMutation({
    mutationFn: async ({
      kind,
      note,
    }: {
      kind: NonNullable<VehicleModalType>;
      note: string;
    }) => {
      switch (kind) {
        case "approve":
          return approveVehicle(vehicleId);
        case "reject":
          return rejectVehicle(vehicleId, { reason: note });
        case "suspend":
          return suspendVehicle(vehicleId, { reason: note });
      }
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: queryKeys.vehicles.detail(vehicleId),
      });
      await queryClient.invalidateQueries({ queryKey: queryKeys.vehicles.all });
      await queryClient.invalidateQueries({
        queryKey: queryKeys.dashboard.overview,
      });
      showToast("Vehicle status updated.", "brand");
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

  if (detailQuery.isError || !vehicle) {
    return (
      <ErrorState
        message="Unable to load vehicle details."
        onRetry={() => void detailQuery.refetch()}
      />
    );
  }

  const rcOwnerName = vehicle.rc?.ownerName?.trim() || "";
  const accountName = vehicle.publisher?.fullName?.trim() || "";
  const ownerMatches =
    Boolean(rcOwnerName && accountName) &&
    rcOwnerName.toLowerCase() === accountName.toLowerCase();

  const insuranceWarning = getInsuranceStatusNote(vehicle.insurance?.validUntil);
  const coords = vehicle.pickup?.location?.coordinates;
  const hasCoords =
    Array.isArray(coords) &&
    coords.length === 2 &&
    typeof coords[0] === "number" &&
    typeof coords[1] === "number";

  const photos = vehicle.images || [];
  const activePhoto = photos[activePhotoIndex] || photos[0] || null;
  const meetsPhotoMinimum = photos.length >= MIN_REQUIRED_PHOTOS;

  const canApprove =
    vehicle.status === "pending_review" ||
    vehicle.status === "rejected" ||
    vehicle.status === "suspended";
  const canReject =
    vehicle.status === "pending_review" || vehicle.status === "active";
  const canSuspend = vehicle.status === "active";

  const headerNode = (
    <div className="space-y-1">
      <Link
        href="/vehicles"
        className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-3.5" />
        Back to vehicle queue
      </Link>
      <div className="flex flex-wrap items-center gap-2.5">
        <h1 className="text-2xl font-bold tracking-tight">
          {vehicle.brand} {vehicle.model}
          {vehicle.variant ? ` ${vehicle.variant}` : ""}
        </h1>
        <Badge variant="secondary" className="capitalize">
          {vehicle.type}
        </Badge>
        <StatusBadge domain="vehicle" status={vehicle.status} />
      </div>
      <p className="text-xs text-muted-foreground">
        Submitted {formatWaitingFor(vehicle.createdAt)} ago
      </p>
    </div>
  );

  const factsColumn = (
    <>
      <DetailCard title="Vehicle">
        <DetailRow label="Type" value={vehicle.type} />
        <DetailRow label="Brand" value={vehicle.brand} />
        <DetailRow label="Model" value={vehicle.model} />
        {vehicle.variant && (
          <DetailRow label="Variant" value={vehicle.variant} />
        )}
        <DetailRow label="Year" value={vehicle.year} />
        <DetailRow label="Color" value={vehicle.color || "Not provided"} />
        <DetailRow label="Transmission" value={vehicle.transmission} />
        <DetailRow label="Fuel" value={vehicle.fuelType} />
        {vehicle.type === "car" && vehicle.seats && (
          <DetailRow label="Seats" value={vehicle.seats} />
        )}
        {vehicle.type === "bike" && vehicle.engineCc && (
          <DetailRow label="Engine size" value={`${vehicle.engineCc} cc`} />
        )}
        <DetailRow
          label="Minimum rental hours"
          value={`${vehicle.minRentalHours} hours`}
        />
        <DetailRow
          label="Destination"
          value={vehicle.destination?.name || "Not set"}
        />
      </DetailCard>

      <DetailCard title="Pricing (informational)">
        <DetailRow
          label="Per day"
          value={formatCurrency(vehicle.pricing?.perDay)}
        />
        {vehicle.pricing?.perHour !== undefined &&
          vehicle.pricing?.perHour !== null && (
            <DetailRow
              label="Per hour"
              value={formatCurrency(vehicle.pricing.perHour)}
            />
          )}
        <DetailRow
          label="Deposit"
          value={formatCurrency(vehicle.pricing?.deposit ?? 0)}
        />
      </DetailCard>

      <DetailCard title="Pickup">
        <DetailRow
          label="Mode"
          value={vehicle.pickup?.mode?.replace(/_/g, " ") || "Not set"}
        />
        {vehicle.pickup?.address && (
          <DetailRow label="Address" value={vehicle.pickup.address} />
        )}
        {vehicle.pickup?.landmark && (
          <DetailRow label="Landmark" value={vehicle.pickup.landmark} />
        )}
        {vehicle.pickup?.approximateArea && (
          <DetailRow
            label="Approximate area"
            value={vehicle.pickup.approximateArea}
          />
        )}
        {hasCoords && coords && (
          <div className="pt-3">
            <MapView
              latitude={coords[1]}
              longitude={coords[0]}
              label={`${vehicle.brand} ${vehicle.model}`}
            />
          </div>
        )}
      </DetailCard>

      <DetailCard title="Identity">
        <DetailRow
          label="Registration number"
          value={
            <span className="font-mono">
              {vehicle.registrationNumber ||
                vehicle.rc?.registrationNumber ||
                "Not provided"}
            </span>
          }
        />
        <DetailRow
          label="Chassis number"
          value={
            <span className="font-mono">
              {vehicle.chassisNumber || "Not provided"}
            </span>
          }
        />
        <DetailRow
          label="RC owner name"
          value={rcOwnerName || "Not provided"}
        />
        <DetailRow
          label="Account name"
          value={accountName || "Not provided"}
        />
        <DetailRow
          label="Name comparison"
          value={
            !rcOwnerName || !accountName
              ? "Cannot compare (missing name)"
              : ownerMatches
                ? "Matches account name"
                : "Does not match account name"
          }
        />
      </DetailCard>

      <DetailCard title="Insurance">
        <DetailRow
          label="Policy number"
          value={vehicle.insurance?.policyNumber || "Not provided"}
        />
        <DetailRow
          label="Valid until"
          value={
            vehicle.insurance?.validUntil
              ? formatDateOnly(vehicle.insurance.validUntil)
              : "Not provided"
          }
        />
        {insuranceWarning && (
          <Alert variant="destructive" className="mt-3 py-2.5">
            <AlertTriangle className="size-4" />
            <AlertDescription className="text-xs">
              {insuranceWarning.text}
            </AlertDescription>
          </Alert>
        )}
      </DetailCard>

      <DetailCard
        title="Owner"
        action={
          vehicle.publisher?._id && (
            <Link
              href={`/users/${vehicle.publisher._id}`}
              className="text-xs font-medium text-primary hover:underline"
            >
              View profile
            </Link>
          )
        }
      >
        <DetailRow
          label="Name"
          value={vehicle.publisher?.fullName || "Unknown"}
        />
        <DetailRow
          label="Phone"
          value={<PhoneLink phone={vehicle.publisher?.phone} />}
        />
        <DetailRow
          label="Type"
          value={
            vehicle.publisherProfile?.publisherType ||
            vehicle.publisher?.role ||
            "Unknown"
          }
        />
        {vehicle.publisherProfile?.verificationStatus && (
          <DetailRow
            label="Verification"
            value={
              <StatusBadge
                domain="verification"
                status={vehicle.publisherProfile.verificationStatus}
              />
            }
          />
        )}
        {vehicle.publisherProfile?.reliability && (
          <DetailRow
            label="Reliability score"
            value={vehicle.publisherProfile.reliability.score}
          />
        )}
      </DetailCard>

      {vehicle.rejectionReason && (
        <DetailCard title="Previous rejection reason">
          <p className="text-sm text-destructive">{vehicle.rejectionReason}</p>
        </DetailCard>
      )}

      {vehicle.publisherProfile?.flags &&
        vehicle.publisherProfile.flags.length > 0 && (
          <div className="space-y-2">
            {vehicle.publisherProfile.flags.map((flag, idx) => (
              <Alert key={`v-flag-${idx}`} variant="destructive" className="py-2.5">
                <AlertTriangle className="size-4" />
                <AlertTitle className="text-xs font-semibold uppercase">
                  Owner flag: {flag.type.replace(/_/g, " ")}
                </AlertTitle>
                <AlertDescription className="text-xs">
                  {flag.note || "No note"} ({formatDateTime(flag.createdAt)})
                </AlertDescription>
              </Alert>
            ))}
          </div>
        )}
    </>
  );

  const evidenceColumn = (
    <>
      <DetailCard
        title={`Photo gallery (${photos.length})`}
        action={
          <span className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground">
            {meetsPhotoMinimum ? (
              <>
                <CheckCircle2 className="size-3.5 text-primary" />
                Minimum {MIN_REQUIRED_PHOTOS} photos met
              </>
            ) : (
              <>
                <AlertTriangle className="size-3.5 text-destructive" />
                Fewer than {MIN_REQUIRED_PHOTOS} photos
              </>
            )}
          </span>
        }
      >
        {photos.length === 0 ? (
          <p className="text-xs text-muted-foreground">No photos uploaded.</p>
        ) : (
          <div className="space-y-3">
            {activePhoto && (
              <div className="rounded-md border border-border bg-muted/20 overflow-hidden flex items-center justify-center max-h-80">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={activePhoto.url}
                  alt={`${vehicle.brand} ${vehicle.model} photo ${
                    activePhotoIndex + 1
                  }`}
                  className="max-h-80 w-full object-contain"
                />
              </div>
            )}
            <div className="flex flex-wrap gap-2">
              {photos.map((img, idx) => (
                <button
                  key={img._id || img.publicId || idx}
                  type="button"
                  onClick={() => setActivePhotoIndex(idx)}
                  className={`rounded-md overflow-hidden border-2 cursor-pointer ${
                    idx === activePhotoIndex
                      ? "border-primary"
                      : "border-border opacity-80 hover:opacity-100"
                  }`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={img.url}
                    alt={`Thumbnail ${idx + 1}`}
                    className="h-14 w-20 object-cover"
                  />
                </button>
              ))}
            </div>
          </div>
        )}
      </DetailCard>

      <DetailCard title="Vehicle documents">
        <Tabs defaultValue="rc" className="space-y-3">
          <TabsList>
            <TabsTrigger value="rc">RC</TabsTrigger>
            <TabsTrigger value="insurance">Insurance</TabsTrigger>
            <TabsTrigger value="noc">NOC</TabsTrigger>
          </TabsList>

          <TabsContent value="rc">
            <DocumentViewer
              url={vehicle.rc?.file?.url}
              title="Registration Certificate (RC)"
              onRefreshLink={() => void detailQuery.refetch()}
              isRefreshing={detailQuery.isFetching}
            />
          </TabsContent>

          <TabsContent value="insurance">
            <DocumentViewer
              url={vehicle.insurance?.file?.url}
              title="Insurance Policy"
              onRefreshLink={() => void detailQuery.refetch()}
              isRefreshing={detailQuery.isFetching}
            />
          </TabsContent>

          <TabsContent value="noc">
            <DocumentViewer
              url={vehicle.noc?.file?.url}
              title="No Objection Certificate (NOC)"
              onRefreshLink={() => void detailQuery.refetch()}
              isRefreshing={detailQuery.isFetching}
            />
          </TabsContent>
        </Tabs>
      </DetailCard>
    </>
  );

  const actionsNode = (
    <>
      {canReject && (
        <Button
          type="button"
          variant="destructive"
          size="sm"
          onClick={() => setModal("reject")}
          className="cursor-pointer"
        >
          Reject
        </Button>
      )}
      {canSuspend && (
        <Button
          type="button"
          variant="destructive"
          size="sm"
          onClick={() => setModal("suspend")}
          className="cursor-pointer"
        >
          Suspend
        </Button>
      )}
      {canApprove && (
        <Button
          type="button"
          size="sm"
          onClick={() => setModal("approve")}
          className="cursor-pointer"
        >
          Approve
        </Button>
      )}
    </>
  );

  return (
    <>
      <ReviewLayout
        header={headerNode}
        factsColumn={factsColumn}
        evidenceColumn={evidenceColumn}
        actionSummary={`Current status: ${vehicle.status.replace(/_/g, " ")}`}
        actions={actionsNode}
      />

      {modal && (
        <ConfirmDialog
          open={Boolean(modal)}
          onOpenChange={(open) => {
            if (!open) setModal(null);
          }}
          targetName={`${vehicle.brand} ${vehicle.model}`}
          title={
            modal === "approve"
              ? "Approve vehicle"
              : modal === "reject"
                ? "Reject vehicle"
                : "Suspend vehicle"
          }
          consequence={
            modal === "approve"
              ? "Publishes this vehicle live for customer bookings."
              : modal === "reject"
                ? "Rejects this listing. The owner will see this reason."
                : "Vehicle will be hidden from customers and cannot receive new requests."
          }
          actionType={modal === "approve" ? "approve" : modal}
          requireNote={modal !== "approve"}
          minNoteLength={3}
          confirmLabel={
            modal === "approve"
              ? "Approve"
              : modal === "reject"
                ? "Reject"
                : "Suspend"
          }
          onConfirm={async (note) => {
            await actionMutation.mutateAsync({ kind: modal, note });
          }}
        />
      )}
    </>
  );
}
