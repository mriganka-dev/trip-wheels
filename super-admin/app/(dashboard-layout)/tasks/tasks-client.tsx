"use client";

import * as React from "react";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { ColumnDef } from "@tanstack/react-table";
import { AlertCircle, ExternalLink, UserCheck } from "lucide-react";
import { DataTable } from "@/components/common/data-table";
import { FilterBar } from "@/components/common/filter-bar";
import { StatusBadge } from "@/components/common/status-badge";
import { PhoneLink } from "@/components/common/detail-helpers";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/hooks/use-auth";
import { useUrlState } from "@/hooks/use-url-state";
import { getAdminTasks, updateAdminTask } from "@/lib/api/tasks";
import { TASK_STATUS_META, TASK_TYPE_LABELS } from "@/lib/constants";
import { formatDateTime } from "@/lib/format";
import { queryKeys } from "@/lib/query-keys";
import type { AdminTask, TaskBooking, TaskStatus } from "@/types/tasks";

function resolveBookingLink(booking: string | TaskBooking | null): {
  id: string | null;
  code: string;
} {
  if (!booking) return { id: null, code: "N/A" };
  if (typeof booking === "string") return { id: booking, code: booking.slice(-6) };
  return {
    id: booking._id,
    code: booking.bookingCode || booking._id.slice(-6),
  };
}

function getTaskDeepLink(task: AdminTask): { label: string; href: string } | null {
  const booking = resolveBookingLink(task.booking);
  if (task.type === "review_issue") {
    return { label: "Open issues", href: "/issues" };
  }
  if (task.type === "review_flag") {
    return { label: "Open watchlists", href: "/watchlists" };
  }
  if (booking.id) {
    return { label: `Booking ${booking.code}`, href: `/bookings/${booking.id}` };
  }
  if (task.publisher?._id) {
    return {
      label: `Owner ${task.publisher.fullName}`,
      href: `/users/${task.publisher._id}`,
    };
  }
  return null;
}

export function TasksClient() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const { page, pageSize, getParam } = useUrlState({ defaultPageSize: 20 });

  const statusParam = getParam("status") || "open";
  const typeParam = getParam("type") || "all";

  const [selectedTask, setSelectedTask] = React.useState<AdminTask | null>(null);
  const [editStatus, setEditStatus] = React.useState<TaskStatus>("open");
  const [editNote, setEditNote] = React.useState("");
  const [assignToMe, setAssignToMe] = React.useState(false);
  const [dialogError, setDialogError] = React.useState<string | null>(null);

  const tasksQuery = useQuery({
    queryKey: queryKeys.tasks.list({
      page,
      limit: pageSize,
      status: statusParam,
      type: typeParam,
    }),
    queryFn: () =>
      getAdminTasks({
        page,
        limit: pageSize,
        status: statusParam,
        type: typeParam,
      }),
    refetchInterval: 60_000,
    refetchOnWindowFocus: true,
  });

  const updateMutation = useMutation({
    mutationFn: ({
      taskId,
      payload,
    }: {
      taskId: string;
      payload: Parameters<typeof updateAdminTask>[1];
    }) => updateAdminTask(taskId, payload),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: queryKeys.tasks.all });
      await queryClient.invalidateQueries({
        queryKey: queryKeys.dashboard.overview,
      });
      setSelectedTask(null);
    },
    onError: (err: unknown) => {
      setDialogError(
        err instanceof Error ? err.message : "Failed to update task."
      );
    },
  });

  const openTaskDialog = (task: AdminTask) => {
    setSelectedTask(task);
    setEditStatus(task.status);
    setEditNote(task.note || "");
    setAssignToMe(Boolean(user && task.assignedTo?._id === user._id));
    setDialogError(null);
  };

  const handleSaveTask = () => {
    if (!selectedTask) return;
    const isCallTask = selectedTask.type.startsWith("call_");
    const trimmedNote = editNote.trim();

    if (isCallTask && editStatus === "done" && trimmedNote.length < 5) {
      setDialogError(
        "Completing a call task requires an outcome note of at least 5 characters."
      );
      return;
    }

    setDialogError(null);
    updateMutation.mutate({
      taskId: selectedTask._id,
      payload: {
        status: editStatus,
        note: trimmedNote,
        assignedTo: assignToMe && user ? user._id : selectedTask.assignedTo?._id ?? null,
      },
    });
  };

  const columns: ColumnDef<AdminTask, unknown>[] = [
    {
      id: "type",
      header: "Type",
      cell: ({ row }) => (
        <span className="font-medium">
          {TASK_TYPE_LABELS[row.original.type] || row.original.type}
        </span>
      ),
    },
    {
      id: "owner",
      header: "Owner",
      cell: ({ row }) => {
        const pub = row.original.publisher;
        if (!pub) return <span className="text-muted-foreground">None</span>;
        return (
          <div className="flex flex-col">
            <span className="font-medium text-xs">{pub.fullName}</span>
            <PhoneLink phone={pub.phone} className="text-xs" />
          </div>
        );
      },
    },
    {
      id: "booking",
      header: "Booking",
      cell: ({ row }) => {
        const b = resolveBookingLink(row.original.booking);
        if (!b.id) {
          return <span className="text-xs text-muted-foreground">N/A</span>;
        }
        return (
          <Link
            href={`/bookings/${b.id}`}
            onClick={(e) => e.stopPropagation()}
            className="font-mono text-xs text-primary hover:underline"
          >
            {b.code}
          </Link>
        );
      },
    },
    {
      id: "status",
      header: "Status",
      cell: ({ row }) => (
        <StatusBadge domain="task" status={row.original.status} />
      ),
    },
    {
      id: "note",
      header: "Note",
      cell: ({ row }) => (
        <span className="text-xs text-muted-foreground max-w-[200px] truncate block">
          {row.original.note || "No note"}
        </span>
      ),
    },
    {
      id: "assignedTo",
      header: "Assigned to",
      cell: ({ row }) => (
        <span className="text-xs">
          {row.original.assignedTo?.fullName || "Unassigned"}
        </span>
      ),
    },
    {
      id: "createdAt",
      header: "Created",
      cell: ({ row }) => (
        <span className="text-xs text-muted-foreground">
          {formatDateTime(row.original.createdAt)}
        </span>
      ),
    },
    {
      id: "dueAt",
      header: "Due",
      cell: ({ row }) => (
        <span className="text-xs text-muted-foreground">
          {row.original.dueAt ? formatDateTime(row.original.dueAt) : "Not set"}
        </span>
      ),
    },
  ];

  const deepLink = selectedTask ? getTaskDeepLink(selectedTask) : null;

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Tasks</h1>
        <p className="text-sm text-muted-foreground">
          Follow up on unconfirmed bookings, call requests, and flagged reviews.
        </p>
      </div>

      <FilterBar
        searchPlaceholder="Search tasks by note or owner"
        selects={[
          {
            key: "status",
            label: "Status: Open",
            options: [
              { label: "All statuses", value: "all" },
              ...Object.entries(TASK_STATUS_META).map(([value, meta]) => ({
                label: meta.label,
                value,
              })),
            ],
          },
          {
            key: "type",
            label: "All task types",
            options: Object.entries(TASK_TYPE_LABELS).map(([value, label]) => ({
              label,
              value,
            })),
          },
        ]}
      />

      <DataTable
        columns={columns}
        data={tasksQuery.data?.items || []}
        totalItems={tasksQuery.data?.totalItems || 0}
        isLoading={tasksQuery.isLoading}
        isError={tasksQuery.isError}
        onRetry={() => void tasksQuery.refetch()}
        onRowClick={openTaskDialog}
        emptyTitle="No tasks found"
        emptyDescription="No tasks match the selected filters."
      />

      <Dialog
        open={Boolean(selectedTask)}
        onOpenChange={(open) => {
          if (!open) setSelectedTask(null);
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Update task</DialogTitle>
            <DialogDescription>
              {selectedTask
                ? TASK_TYPE_LABELS[selectedTask.type] || selectedTask.type
                : ""}
            </DialogDescription>
          </DialogHeader>

          {selectedTask && (
            <div className="space-y-4">
              {selectedTask.publisher && (
                <div className="rounded-md border border-border bg-muted/40 p-3 space-y-1 text-xs">
                  <div className="font-medium text-foreground">
                    {selectedTask.publisher.fullName}
                  </div>
                  <PhoneLink phone={selectedTask.publisher.phone} />
                </div>
              )}

              {deepLink && (
                <div>
                  <Link
                    href={deepLink.href}
                    className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                  >
                    {deepLink.label}
                    <ExternalLink className="size-3" />
                  </Link>
                </div>
              )}

              <div className="space-y-1.5">
                <Label htmlFor="task-status">Status</Label>
                <Select
                  id="task-status"
                  value={editStatus}
                  onChange={(e: React.ChangeEvent<HTMLSelectElement>) =>
                    setEditStatus(e.target.value as TaskStatus)
                  }
                  options={Object.entries(TASK_STATUS_META).map(
                    ([value, meta]) => ({
                      label: meta.label,
                      value,
                    })
                  )}
                />
              </div>

              <div className="flex items-center justify-between gap-2">
                <span className="text-xs text-muted-foreground">
                  Assigned:{" "}
                  {assignToMe && user
                    ? user.fullName
                    : selectedTask.assignedTo?.fullName || "Unassigned"}
                </span>
                {user && (
                  <Button
                    type="button"
                    variant={assignToMe ? "secondary" : "outline"}
                    size="xs"
                    onClick={() => setAssignToMe(true)}
                    className="cursor-pointer"
                  >
                    <UserCheck className="size-3.5 mr-1" />
                    Assign to me
                  </Button>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="task-note">
                  Outcome note
                  {selectedTask.type.startsWith("call_") && editStatus === "done"
                    ? " (required)"
                    : ""}
                </Label>
                <Textarea
                  id="task-note"
                  rows={3}
                  value={editNote}
                  onChange={(e) => setEditNote(e.target.value)}
                  placeholder="Record call outcome or follow-up details..."
                />
              </div>

              {dialogError && (
                <Alert variant="destructive" className="py-2">
                  <AlertCircle className="size-4" />
                  <AlertDescription className="text-xs">
                    {dialogError}
                  </AlertDescription>
                </Alert>
              )}
            </div>
          )}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setSelectedTask(null)}
              disabled={updateMutation.isPending}
            >
              Cancel
            </Button>
            <Button
              type="button"
              isLoading={updateMutation.isPending}
              onClick={handleSaveTask}
              className="cursor-pointer"
            >
              Save task
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
