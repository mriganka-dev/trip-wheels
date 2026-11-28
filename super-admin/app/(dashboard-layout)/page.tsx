import type { Metadata } from "next";
import { TodayClient } from "./today-client";

export const metadata: Metadata = {
  title: "Today",
};

export default function TodayPage() {
  return <TodayClient />;
}
