"use client";

import { WifiOff } from "lucide-react";

export default function OfflinePage() {
  return (
    <main
      className="min-h-screen w-full flex items-center justify-center bg-background text-foreground px-6"
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "24px",
        fontFamily: "system-ui, -apple-system, sans-serif",
      }}
    >
      <div
        className="max-w-sm w-full flex flex-col items-center text-center gap-4"
        style={{
          maxWidth: "360px",
          width: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          textAlign: "center",
          gap: "16px",
        }}
      >
        <div
          className="h-20 w-20 rounded-full bg-muted flex items-center justify-center text-muted-foreground"
          style={{
            height: "80px",
            width: "80px",
            borderRadius: "9999px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: "rgba(128, 128, 128, 0.14)",
          }}
        >
          <WifiOff className="h-9 w-9" />
        </div>

        <div className="flex flex-col gap-1.5" style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
          <h1 className="text-xl font-semibold tracking-tight" style={{ fontSize: "20px", fontWeight: 600, margin: 0 }}>
            You are offline
          </h1>
          <p
            className="text-sm text-muted-foreground"
            style={{ fontSize: "14px", opacity: 0.75, margin: 0, lineHeight: 1.5 }}
          >
            Check your connection and try again. Requests cannot be answered while offline.
          </p>
        </div>

        <button
          type="button"
          onClick={() => window.location.reload()}
          className="mt-2 inline-flex items-center justify-center rounded-full bg-primary text-primary-foreground px-6 py-2.5 text-sm font-medium hover:opacity-90 transition cursor-pointer"
          style={{
            marginTop: "8px",
            borderRadius: "9999px",
            padding: "10px 24px",
            fontSize: "14px",
            fontWeight: 500,
            border: "1px solid currentColor",
            backgroundColor: "transparent",
            cursor: "pointer",
          }}
        >
          Try again
        </button>
      </div>
    </main>
  );
}
