"use client";

import * as React from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { BarChart, Bar } from "recharts";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/common/data-table";
import { FilterBar } from "@/components/common/filter-bar";
import { TablePagination } from "@/components/common/table-pagination";
import { StatCard } from "@/components/common/stat-card";
import { StatusBadge } from "@/components/common/status-badge";
import { ConfirmDialog } from "@/components/common/confirm-dialog";
import {
  DetailCard,
  DetailRow,
  EmptyState,
  ErrorState,
  LoadingCard,
  PhoneLink,
} from "@/components/common/detail-helpers";
import { DocumentViewer } from "@/components/common/document-viewer";
import { ChartCard } from "@/components/common/chart-card";
import { ReviewLayout } from "@/components/common/review-layout";
import { MapView } from "@/components/common/map-view";

interface EmptyRecord {
  id: string;
}

const COLUMNS: ColumnDef<EmptyRecord, unknown>[] = [
  { id: "id", header: "ID", accessorKey: "id" },
  { id: "status", header: "Status", accessorKey: "id" },
];

export function ComponentsShowcaseClient() {
  const [confirmOpen, setConfirmOpen] = React.useState(false);

  return (
    <div className="container py-6 px-4 space-y-8">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight">
          Real Data Foundation (Empty &amp; State Preview)
        </h1>
        <p className="text-sm text-muted-foreground">
          Development-only preview showing loading, empty, and error states with no sample data.
        </p>
      </div>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">StatCard</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard label="Loading stat" value={0} isLoading />
          <StatCard label="Zero count" value={0} context="No pending items" />
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">StatusBadge</h2>
        <div className="flex flex-wrap gap-2">
          <StatusBadge domain="verification" status="pending" />
          <StatusBadge domain="verification" status="approved" />
          <StatusBadge domain="verification" status="rejected" />
          <StatusBadge domain="vehicle" status="active" />
          <StatusBadge domain="booking" status="ongoing" />
          <StatusBadge domain="issue" status="open" />
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">FilterBar &amp; DataTable (Loading / Empty / Error)</h2>
        <FilterBar
          searchPlaceholder="Search by ID or reference"
          selects={[
            {
              key: "status",
              label: "All statuses",
              options: [
                { label: "Open", value: "open" },
                { label: "Done", value: "done" },
              ],
            },
          ]}
          dateRange={{ label: "Date range" }}
        />

        <div className="space-y-4">
          <DataTable columns={COLUMNS} data={[]} totalItems={0} isLoading />
          <DataTable columns={COLUMNS} data={[]} totalItems={0} />
          <DataTable
            columns={COLUMNS}
            data={[]}
            totalItems={0}
            isError
            errorMessage="Preview error state with retry action."
            onRetry={() => {}}
          />
          <TablePagination
            page={1}
            pageSize={20}
            totalItems={0}
            onPageChange={() => {}}
          />
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">Detail Helpers &amp; Feedback</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <LoadingCard rows={3} />
          <EmptyState />
          <ErrorState onRetry={() => {}} />
        </div>
        <DetailCard title="Empty detail card">
          <DetailRow label="Phone" value={<PhoneLink phone={null} />} />
          <DetailRow label="Reference" value="Not provided" />
        </DetailCard>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">ConfirmDialog</h2>
        <Button variant="outline" onClick={() => setConfirmOpen(true)}>
          Open ConfirmDialog
        </Button>
        <ConfirmDialog
          open={confirmOpen}
          onOpenChange={setConfirmOpen}
          title="Confirm action"
          targetName="Target record"
          consequence="This preview demonstrates the mandatory audit note requirement."
          actionType="reject"
          confirmLabel="Reject"
          onConfirm={() => {}}
        />
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">ChartCard &amp; MapView &amp; DocumentViewer</h2>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <ChartCard
            title="Empty chart preview"
            summary="Shows an empty state when the API returns no series."
            config={{ count: { label: "Count", color: "var(--chart-1)" } }}
            hasEnoughData={false}
          >
            <BarChart data={[]}>
              <Bar dataKey="count" fill="var(--color-count)" />
            </BarChart>
          </ChartCard>
          <MapView latitude={0} longitude={0} />
        </div>
        <DocumentViewer title="Signed document" url={null} />
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">ReviewLayout</h2>
        <ReviewLayout
          factsColumn={<LoadingCard rows={3} />}
          evidenceColumn={<DocumentViewer title="Evidence" url={null} />}
          actionSummary="Decision bar preview"
          actions={
            <Button variant="outline" size="sm" disabled>
              No actions available
            </Button>
          }
        />
      </section>
    </div>
  );
}
