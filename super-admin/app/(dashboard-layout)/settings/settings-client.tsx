"use client";

import * as React from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AlertCircle } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/components/ui/toast";
import { ConfirmDialog } from "@/components/common/confirm-dialog";
import { ErrorState, LoadingCard } from "@/components/common/detail-helpers";
import { StickyActionBar } from "@/components/common/sticky-action-bar";
import { getSettings, updateSettings } from "@/lib/api/system";
import { settingsValidationSchema } from "@/lib/settings-diff";
import { queryKeys } from "@/lib/query-keys";
import {
  DEFAULT_BUSINESS_SETTINGS,
  type PlatformSettings,
  type UpdateSettingsPayload,
} from "@/types/system";

type SettingKey = keyof UpdateSettingsPayload;

interface FieldMeta {
  key: SettingKey;
  label: string;
  description: string;
  unit: string;
  isArray?: boolean;
}

const SETTING_GROUPS: { title: string; fields: FieldMeta[] }[] = [
  {
    title: "Booking",
    fields: [
      {
        key: "RESPONSE_WINDOW_HOURS",
        label: "Owner response window",
        description: "Hours an owner has to accept or reject a booking request.",
        unit: "hours",
      },
      {
        key: "MIN_BOOKING_LEAD_HOURS",
        label: "Minimum booking lead time",
        description: "Minimum hours before pickup a customer can book.",
        unit: "hours",
      },
      {
        key: "MAX_ACTIVE_REQUESTS_PER_CUSTOMER",
        label: "Max active requests per customer",
        description: "Concurrent pending requests allowed per customer.",
        unit: "requests",
      },
    ],
  },
  {
    title: "Vehicle confirmation",
    fields: [
      {
        key: "VEHICLE_CONFIRMATION_LEAD_HOURS",
        label: "Confirmation lead time",
        description: "Hours before pickup when vehicle confirmation opens.",
        unit: "hours",
      },
      {
        key: "VEHICLE_CONFIRMATION_REMINDER_HOURS_BEFORE",
        label: "Confirmation reminder schedule",
        description: "Comma-separated hours before pickup in descending order.",
        unit: "hours",
        isArray: true,
      },
      {
        key: "VEHICLE_CONFIRMATION_DEADLINE_HOURS_BEFORE",
        label: "Confirmation deadline",
        description: "Hours before pickup by which the vehicle must be confirmed.",
        unit: "hours",
      },
      {
        key: "LATE_DISCLOSURE_HOURS",
        label: "Late disclosure threshold",
        description: "Hours before pickup under which unavailability is marked late.",
        unit: "hours",
      },
    ],
  },
  {
    title: "Trip",
    fields: [
      {
        key: "PRE_PICKUP_REMINDER_HOURS_BEFORE",
        label: "Pre-pickup reminder",
        description: "Hours before pickup to send the final pickup reminder.",
        unit: "hours",
      },
      {
        key: "NO_SHOW_GRACE_MINUTES",
        label: "No-show grace period",
        description: "Minutes after pickup time before marking a no-show.",
        unit: "minutes",
      },
      {
        key: "AUTO_COMPLETE_GRACE_HOURS",
        label: "Auto-complete grace period",
        description: "Hours after return time before a trip auto-completes.",
        unit: "hours",
      },
    ],
  },
  {
    title: "Owners",
    fields: [
      {
        key: "INDIVIDUAL_MAX_VEHICLES",
        label: "Individual owner vehicle limit",
        description: "Maximum active vehicles allowed for an individual owner.",
        unit: "vehicles",
      },
      {
        key: "INSURANCE_EXPIRY_WARNING_DAYS",
        label: "Insurance expiry warning days",
        description: "Comma-separated days before expiry in descending order.",
        unit: "days",
        isArray: true,
      },
    ],
  },
  {
    title: "OTP",
    fields: [
      {
        key: "OTP_EXPIRY_MINUTES",
        label: "OTP expiry",
        description: "Minutes before a verification code expires.",
        unit: "minutes",
      },
      {
        key: "OTP_MAX_ATTEMPTS",
        label: "OTP max attempts",
        description: "Maximum failed verification attempts per code.",
        unit: "attempts",
      },
      {
        key: "OTP_RESEND_COOLDOWN_SECONDS",
        label: "OTP resend cooldown",
        description: "Seconds before a user can request another code.",
        unit: "seconds",
      },
      {
        key: "OTP_MAX_PER_HOUR",
        label: "OTP hourly limit",
        description: "Maximum OTP requests allowed per hour.",
        unit: "requests",
      },
    ],
  },
  {
    title: "Reviews and issues",
    fields: [
      {
        key: "REVIEW_WINDOW_DAYS",
        label: "Review window",
        description: "Days after trip completion a review can be submitted.",
        unit: "days",
      },
      {
        key: "ISSUE_WINDOW_DAYS_AFTER_COMPLETION",
        label: "Issue reporting window",
        description: "Days after trip completion an issue can be raised.",
        unit: "days",
      },
    ],
  },
];

function serializeValue(val: unknown): string {
  if (Array.isArray(val)) return val.join(", ");
  return String(val ?? "");
}

function parseFormToPayload(
  raw: Record<SettingKey, string>
): UpdateSettingsPayload {
  const result: Record<string, unknown> = {};
  for (const group of SETTING_GROUPS) {
    for (const f of group.fields) {
      const str = raw[f.key] ?? "";
      if (f.isArray) {
        result[f.key] = str
          .split(",")
          .map((s) => Number(s.trim()))
          .filter((n) => !Number.isNaN(n));
      } else {
        result[f.key] = Number(str.trim());
      }
    }
  }
  return result as UpdateSettingsPayload;
}

export function SettingsClient() {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const settingsQuery = useQuery({
    queryKey: queryKeys.settings.all,
    queryFn: getSettings,
  });

  const [formValues, setFormValues] = React.useState<
    Record<SettingKey, string>
  >({} as Record<SettingKey, string>);
  const [prevData, setPrevData] = React.useState<PlatformSettings | undefined>(
    undefined
  );
  const [fieldErrors, setFieldErrors] = React.useState<Record<string, string>>(
    {}
  );
  const [confirmOpen, setConfirmOpen] = React.useState(false);

  if (settingsQuery.data && settingsQuery.data !== prevData) {
    setPrevData(settingsQuery.data);
    const next: Record<string, string> = {};
    for (const group of SETTING_GROUPS) {
      for (const f of group.fields) {
        next[f.key] = serializeValue(settingsQuery.data[f.key]);
      }
    }
    setFormValues(next as Record<SettingKey, string>);
  }

  const saveMutation = useMutation({
    mutationFn: (payload: UpdateSettingsPayload) => updateSettings(payload),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: queryKeys.settings.all });
      showToast("Platform settings updated.", "brand");
    },
  });

  if (settingsQuery.isLoading) {
    return (
      <div className="space-y-4">
        <LoadingCard rows={4} />
        <LoadingCard rows={4} />
      </div>
    );
  }

  if (settingsQuery.isError || !settingsQuery.data) {
    return (
      <ErrorState
        message="Unable to load platform settings."
        onRetry={() => void settingsQuery.refetch()}
      />
    );
  }

  const current = settingsQuery.data;
  const changes: { label: string; from: string; to: string }[] = [];
  for (const group of SETTING_GROUPS) {
    for (const f of group.fields) {
      const oldStr = serializeValue(current[f.key]);
      const newStr = formValues[f.key] ?? "";
      if (oldStr !== newStr) {
        changes.push({ label: f.label, from: oldStr, to: newStr });
      }
    }
  }

  const hasChanges = changes.length > 0;

  const handleOpenSave = () => {
    const parsedPayload = parseFormToPayload(formValues);
    const validation = settingsValidationSchema.safeParse(parsedPayload);
    if (!validation.success) {
      const nextErrors: Record<string, string> = {};
      for (const issue of validation.error.issues) {
        const key = String(issue.path[0] || "");
        if (key && !nextErrors[key]) {
          nextErrors[key] = issue.message;
        }
      }
      setFieldErrors(nextErrors);
      return;
    }
    setFieldErrors({});
    setConfirmOpen(true);
  };

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Settings</h1>
        <p className="text-sm text-muted-foreground">
          Configure operational windows, limits, and reminder schedules.
        </p>
      </div>

      {Object.keys(fieldErrors).length > 0 && (
        <Alert variant="destructive" className="py-2.5">
          <AlertCircle className="size-4" />
          <AlertDescription className="text-xs">
            Fix the highlighted validation errors before saving.
          </AlertDescription>
        </Alert>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
        {SETTING_GROUPS.map((group) => (
          <Card key={group.title}>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">{group.title}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {group.fields.map((field) => {
                const defaultVal = serializeValue(
                  DEFAULT_BUSINESS_SETTINGS[field.key]
                );
                const err = fieldErrors[field.key];
                return (
                  <div key={field.key} className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <Label htmlFor={field.key} className="text-sm">
                        {field.label} ({field.unit})
                      </Label>
                      <span className="text-[11px] text-muted-foreground">
                        Default: {defaultVal}
                      </span>
                    </div>
                    <Input
                      id={field.key}
                      value={formValues[field.key] ?? ""}
                      onChange={(e) => {
                        setFormValues((prev) => ({
                          ...prev,
                          [field.key]: e.target.value,
                        }));
                        if (err) {
                          setFieldErrors((prev) => {
                            const copy = { ...prev };
                            delete copy[field.key];
                            return copy;
                          });
                        }
                      }}
                    />
                    <p className="text-xs text-muted-foreground">
                      {field.description}
                    </p>
                    {err && <p className="text-xs text-destructive">{err}</p>}
                  </div>
                );
              })}
            </CardContent>
          </Card>
        ))}
      </div>

      <StickyActionBar
        summary={
          hasChanges
            ? `${changes.length} setting${changes.length > 1 ? "s" : ""} modified`
            : "No unsaved changes"
        }
      >
        <Button
          type="button"
          size="sm"
          disabled={!hasChanges}
          onClick={handleOpenSave}
          className="cursor-pointer"
        >
          Save settings
        </Button>
      </StickyActionBar>

      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title="Confirm settings update"
        targetName={`${changes.length} modified setting${
          changes.length > 1 ? "s" : ""
        }`}
        consequence={`Changes apply to new activity within a short time. ${changes
          .map((c) => `${c.label}: ${c.from} to ${c.to}`)
          .join("; ")}`}
        requireNote
        minNoteLength={5}
        confirmLabel="Save changes"
        onConfirm={async () => {
          const parsedPayload = parseFormToPayload(formValues);
          await saveMutation.mutateAsync(parsedPayload);
        }}
      />
    </div>
  );
}
