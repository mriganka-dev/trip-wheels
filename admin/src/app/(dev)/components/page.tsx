import { notFound } from "next/navigation";
import { DevComponentsClient } from "./dev-components-client";

export default function DevComponentsPage() {
  if (process.env.NODE_ENV === "production") {
    notFound();
  }

  return <DevComponentsClient />;
}
