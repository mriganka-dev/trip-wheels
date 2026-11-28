import type { Metadata } from "next";
import { ExportsClient } from "./exports-client";

export const metadata: Metadata = {
  title: "Exports",
};

export default function ExportsPage() {
  return <ExportsClient />;
}
