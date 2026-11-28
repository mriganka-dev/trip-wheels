import { Suspense } from "react";
import type { Metadata } from "next";
import { IssuesClient } from "./issues-client";

export const metadata: Metadata = {
  title: "Issues",
};

export default function IssuesPage() {
  return (
    <Suspense fallback={null}>
      <IssuesClient />
    </Suspense>
  );
}
