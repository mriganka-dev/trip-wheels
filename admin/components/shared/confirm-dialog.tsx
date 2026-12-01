"use client";

import { useState } from "react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";

interface ConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  targetName?: string;
  consequence: string;
  actionLabel: string;
  destructive?: boolean;
  noteMode?: "none" | "optional" | "required";
  noteLabel?: string;
  notePlaceholder?: string;
  isBusy?: boolean;
  error?: string | null;
  onConfirm: (note?: string) => void | Promise<void>;
}

export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  targetName,
  consequence,
  actionLabel,
  destructive = false,
  noteMode = "none",
  noteLabel = "Note",
  notePlaceholder = "Add a note...",
  isBusy = false,
  error = null,
  onConfirm,
}: ConfirmDialogProps) {
  const [note, setNote] = useState("");
  const canSubmit =
    !isBusy && (noteMode !== "required" || note.trim().length > 0);

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>
            {title}
            {targetName ? `: ${targetName}` : ""}
          </AlertDialogTitle>
          <AlertDialogDescription>{consequence}</AlertDialogDescription>
        </AlertDialogHeader>

        {noteMode !== "none" && (
          <div className="space-y-2 py-2">
            <Label htmlFor="confirm-dialog-note">
              {noteLabel}
              {noteMode === "required" ? " *" : " (optional)"}
            </Label>
            <Textarea
              id="confirm-dialog-note"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder={notePlaceholder}
              disabled={isBusy}
              rows={3}
            />
          </div>
        )}

        {error && (
          <p className="text-sm text-destructive" role="alert">
            {error}
          </p>
        )}

        <AlertDialogFooter>
          <AlertDialogCancel disabled={isBusy}>Cancel</AlertDialogCancel>
          <AlertDialogAction
            disabled={!canSubmit}
            onClick={(e) => {
              e.preventDefault();
              void onConfirm(noteMode === "none" ? undefined : note.trim());
            }}
            className={
              destructive
                ? "bg-destructive text-destructive-foreground hover:bg-destructive/90"
                : undefined
            }
          >
            {isBusy ? "Please wait..." : actionLabel}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
