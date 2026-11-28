import { Suspense } from "react";
import type { Metadata } from "next";
import { TasksClient } from "./tasks-client";

export const metadata: Metadata = {
  title: "Tasks",
};

export default function TasksPage() {
  return (
    <Suspense fallback={null}>
      <TasksClient />
    </Suspense>
  );
}
