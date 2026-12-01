"use client";

import { useRef, useState } from "react";
import { Camera, FileText, Trash2, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface FileUploadProps {
  kind: "photo" | "document";
  value?: File | null;
  onChange: (file: File | null) => void;
  label?: string;
  className?: string;
}

const PHOTO_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/avif"]);
const DOC_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/avif", "application/pdf"]);

export function FileUpload({
  kind,
  value,
  onChange,
  label,
  className,
}: FileUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const cameraRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const maxBytes = kind === "photo" ? 5 * 1024 * 1024 : 8 * 1024 * 1024;
  const maxMb = kind === "photo" ? 5 : 8;
  const allowedTypes = kind === "photo" ? PHOTO_TYPES : DOC_TYPES;
  const accept =
    kind === "photo"
      ? "image/jpeg,image/png,image/webp,image/avif"
      : "image/jpeg,image/png,image/webp,image/avif,application/pdf";

  const handleFile = (file: File | undefined) => {
    if (!file) return;
    if (!allowedTypes.has(file.type)) {
      setError(
        kind === "photo"
          ? "Only JPG, PNG, WebP or AVIF images are allowed."
          : "Only JPG, PNG, WebP, AVIF or PDF files are allowed."
      );
      return;
    }
    if (file.size > maxBytes) {
      setError(`File is too large. Maximum size is ${maxMb} MB.`);
      return;
    }
    setError(null);
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    if (file.type.startsWith("image/")) {
      setPreviewUrl(URL.createObjectURL(file));
    } else {
      setPreviewUrl(null);
    }
    onChange(file);
  };

  const handleRemove = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(null);
    setError(null);
    if (inputRef.current) inputRef.current.value = "";
    if (cameraRef.current) cameraRef.current.value = "";
    onChange(null);
  };

  const sizeMb = value ? (value.size / (1024 * 1024)).toFixed(2) : null;

  return (
    <div className={cn("flex flex-col gap-2", className)}>
      {label && <span className="text-sm font-medium text-foreground">{label}</span>}

      <input
        ref={inputRef}
        type="file"
        accept={accept}
        className="hidden"
        onChange={(e) => handleFile(e.target.files?.[0])}
      />
      <input
        ref={cameraRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={(e) => handleFile(e.target.files?.[0])}
      />

      {!value ? (
        <div className="flex flex-wrap items-center gap-2 rounded-lg border border-dashed border-border p-4">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => inputRef.current?.click()}
            className="gap-2"
          >
            <Upload className="h-4 w-4" />
            Choose a file
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => cameraRef.current?.click()}
            className="gap-2 sm:hidden"
          >
            <Camera className="h-4 w-4" />
            Take a photo
          </Button>
        </div>
      ) : (
        <div className="flex items-center justify-between gap-3 rounded-lg border border-border p-3">
          <div className="flex items-center gap-3 min-w-0">
            {previewUrl ? (
              <img
                src={previewUrl}
                alt={value.name}
                className="h-12 w-12 rounded-md object-cover shrink-0 border border-border"
              />
            ) : (
              <div className="h-12 w-12 rounded-md bg-muted flex items-center justify-center shrink-0">
                <FileText className="h-5 w-5 text-muted-foreground" />
              </div>
            )}
            <div className="min-w-0">
              <p className="text-sm font-medium truncate">{value.name}</p>
              <p className="text-xs text-muted-foreground">{sizeMb} MB</p>
            </div>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={handleRemove}
            className="text-destructive hover:text-destructive shrink-0 gap-1.5"
          >
            <Trash2 className="h-4 w-4" />
            Remove
          </Button>
        </div>
      )}

      {error && (
        <p className="text-xs text-destructive" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
