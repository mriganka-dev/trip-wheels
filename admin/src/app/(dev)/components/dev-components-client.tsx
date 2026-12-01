"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusBadge } from "@/components/shared/status-badge";
import { FileUpload } from "@/components/shared/file-upload";
import { PinPicker, type Coordinates } from "@/components/shared/pin-picker";
import { AvailabilityCalendar } from "@/components/shared/availability-calendar";
import { DataTableShell } from "@/components/shared/data-table-shell";
import { Countdown } from "@/components/shared/countdown";
import { DetailRow } from "@/components/shared/detail-row";

export function DevComponentsClient() {
  const [file, setFile] = useState<File | null>(null);
  const [pin, setPin] = useState<Coordinates | null>(null);
  const [selectedDay, setSelectedDay] = useState<Date | undefined>(undefined);

  return (
    <div className="container mx-auto p-6 flex flex-col gap-6">
      <h1 className="text-2xl font-semibold">Shared Blocks Preview</h1>

      <Card>
        <CardHeader>
          <CardTitle>Status Badges & Countdown</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-wrap items-center gap-3">
          <StatusBadge kind="booking" status="requested" />
          <StatusBadge kind="booking" status="confirmed" />
          <StatusBadge kind="vehicle" status="active" />
          <StatusBadge kind="verification" status="pending" />
          <Countdown deadline={new Date(Date.now() + 90 * 60_000)} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>File Upload</CardTitle>
        </CardHeader>
        <CardContent>
          <FileUpload kind="photo" value={file} onChange={setFile} label="Vehicle photo" />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Pin Picker</CardTitle>
        </CardHeader>
        <CardContent>
          <PinPicker value={pin} onChange={setPin} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Availability Calendar</CardTitle>
        </CardHeader>
        <CardContent>
          <AvailabilityCalendar selected={selectedDay} onSelect={setSelectedDay} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Data Table States (Skeleton, Empty, Error)</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-6">
          <DataTableShell columns={[]} data={[]} rowKey={() => ""} isLoading />
          <DataTableShell
            columns={[]}
            data={[]}
            rowKey={() => ""}
            emptyMessage="No records found."
          />
          <DataTableShell
            columns={[]}
            data={[]}
            rowKey={() => ""}
            isError
            onRetry={() => {}}
          />
          <DetailRow label="Example row" value="Value" />
        </CardContent>
      </Card>
    </div>
  );
}
