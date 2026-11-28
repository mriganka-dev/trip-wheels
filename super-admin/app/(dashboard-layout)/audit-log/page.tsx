import { Suspense } from "react";
import type { Metadata } from "next";
import { AuditLogClient } from "./audit-log-client";

export const metadata: Metadata = {
  title: "Audit log",
};

export default function AuditLogPage() {
  return (
    <Suspense fallback={null}>
      <AuditLogClient />
    </Suspense>
  );
}
