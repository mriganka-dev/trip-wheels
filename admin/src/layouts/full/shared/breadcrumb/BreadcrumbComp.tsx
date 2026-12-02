"use client";

import { Card } from "@/components/ui/card";
import Link from "next/link";

interface BreadcrumbItem {
  to?: string;
  title: string;
}

interface BreadCrumbType {
  subtitle?: string;
  items?: BreadcrumbItem[];
  title: string;
}

const BreadcrumbComp = (_props: BreadCrumbType) => {
  return null;
};

export default BreadcrumbComp;
