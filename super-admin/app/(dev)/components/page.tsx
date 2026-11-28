import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isProduction } from "@/lib/env";
import { ComponentsShowcaseClient } from "./showcase-client";

export const metadata: Metadata = {
  title: "Components Preview",
};

export default function DevComponentsPage() {
  if (isProduction()) {
    notFound();
  }

  return (
    <Suspense fallback={null}>
      <ComponentsShowcaseClient />
    </Suspense>
  );
}
