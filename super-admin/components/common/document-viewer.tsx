"use client";

import * as React from "react";
import {
  ExternalLink,
  FileText,
  RefreshCw,
  RotateCcw,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "./detail-helpers";
import { cn } from "@/lib/utils";

export interface DocumentViewerProps {
  url?: string | null;
  title: string;
  mimeType?: string;
  onRefreshLink?: () => void;
  isRefreshing?: boolean;
  className?: string;
}

function isPdfDocument(url: string, mimeType?: string): boolean {
  if (mimeType && mimeType.toLowerCase().includes("pdf")) return true;
  return /\.pdf(\?|$)/i.test(url);
}

export function DocumentViewer({
  url,
  title,
  mimeType,
  onRefreshLink,
  isRefreshing = false,
  className,
}: DocumentViewerProps) {
  if (!url) {
    return (
      <EmptyState
        title="No document available"
        description={`No file has been uploaded for ${title}.`}
        className={className}
      />
    );
  }

  return (
    <DocumentViewerContent
      key={url}
      url={url}
      title={title}
      mimeType={mimeType}
      onRefreshLink={onRefreshLink}
      isRefreshing={isRefreshing}
      className={className}
    />
  );
}

function DocumentViewerContent({
  url,
  title,
  mimeType,
  onRefreshLink,
  isRefreshing = false,
  className,
}: Omit<DocumentViewerProps, "url"> & { url: string }) {
  const [zoom, setZoom] = React.useState(1);
  const [hasError, setHasError] = React.useState(false);

  const isPdf = isPdfDocument(url, mimeType);

  return (
    <div
      className={cn(
        "rounded-lg border border-border bg-card overflow-hidden",
        className
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-3 py-2 bg-muted/30">
        <div className="flex items-center gap-2 min-w-0">
          <FileText className="size-4 text-muted-foreground shrink-0" />
          <span className="text-xs font-medium truncate">{title}</span>
        </div>

        <div className="flex items-center gap-1">
          {!isPdf && !hasError && (
            <>
              <Button
                type="button"
                variant="ghost"
                size="icon-xs"
                onClick={() => setZoom((z) => Math.max(0.5, z - 0.25))}
                aria-label="Zoom out"
                className="cursor-pointer"
              >
                <ZoomOut className="size-3.5" />
              </Button>
              <span className="text-[11px] text-muted-foreground w-10 text-center">
                {Math.round(zoom * 100)}%
              </span>
              <Button
                type="button"
                variant="ghost"
                size="icon-xs"
                onClick={() => setZoom((z) => Math.min(3, z + 0.25))}
                aria-label="Zoom in"
                className="cursor-pointer"
              >
                <ZoomIn className="size-3.5" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon-xs"
                onClick={() => setZoom(1)}
                aria-label="Reset zoom"
                className="cursor-pointer"
              >
                <RotateCcw className="size-3.5" />
              </Button>
            </>
          )}

          {onRefreshLink && (
            <Button
              type="button"
              variant="ghost"
              size="xs"
              disabled={isRefreshing}
              onClick={onRefreshLink}
              className="text-xs cursor-pointer"
            >
              <RefreshCw
                className={cn("size-3 mr-1", isRefreshing && "animate-spin")}
              />
              Refresh link
            </Button>
          )}

          <a
            href={url}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-primary hover:bg-muted"
          >
            Open in a new tab
            <ExternalLink className="size-3" />
          </a>
        </div>
      </div>

      {hasError ? (
        <div className="flex flex-col items-center justify-center p-8 text-center">
          <p className="text-xs text-muted-foreground mb-3">
            This document link may have expired or failed to load.
          </p>
          {onRefreshLink && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={isRefreshing}
              onClick={onRefreshLink}
              className="cursor-pointer"
            >
              <RefreshCw className="size-3.5 mr-1.5" />
              Reload signed link
            </Button>
          )}
        </div>
      ) : isPdf ? (
        <iframe
          src={url}
          title={title}
          className="w-full h-[460px] bg-background"
          onError={() => setHasError(true)}
        />
      ) : (
        <div className="overflow-auto max-h-[460px] bg-muted/20 flex items-center justify-center p-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={url}
            alt={title}
            onError={() => setHasError(true)}
            style={{ transform: `scale(${zoom})`, transformOrigin: "center" }}
            className="max-w-full max-h-[420px] object-contain transition-transform duration-150"
          />
        </div>
      )}
    </div>
  );
}
