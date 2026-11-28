import type { LucideIcon } from "lucide-react";
import {
  AlertTriangle,
  BarChart3,
  CalendarCheck,
  Car,
  Download,
  Eye,
  Home,
  ListChecks,
  MapPin,
  ScrollText,
  Settings,
  ShieldCheck,
  Users,
} from "lucide-react";
import type { DashboardCounts } from "@/types/dashboard";

export type NavBadgeKey = keyof Pick<
  DashboardCounts,
  "openTasks" | "pendingVerifications" | "pendingVehicles" | "openIssues"
>;

export interface NavItem {
  title: string;
  href: string;
  icon: LucideIcon;
  badgeKey?: NavBadgeKey;
}

export interface NavGroup {
  label: string;
  items: NavItem[];
}

export const NAV_GROUPS: NavGroup[] = [
  {
    label: "Work",
    items: [
      { title: "Today", href: "/", icon: Home },
      { title: "Tasks", href: "/tasks", icon: ListChecks, badgeKey: "openTasks" },
      {
        title: "Verifications",
        href: "/verifications",
        icon: ShieldCheck,
        badgeKey: "pendingVerifications",
      },
      {
        title: "Vehicles",
        href: "/vehicles",
        icon: Car,
        badgeKey: "pendingVehicles",
      },
      {
        title: "Issues",
        href: "/issues",
        icon: AlertTriangle,
        badgeKey: "openIssues",
      },
    ],
  },
  {
    label: "Records",
    items: [
      { title: "Bookings", href: "/bookings", icon: CalendarCheck },
      { title: "Users", href: "/users", icon: Users },
      { title: "Destinations", href: "/destinations", icon: MapPin },
    ],
  },
  {
    label: "Insight",
    items: [
      { title: "Analytics", href: "/analytics", icon: BarChart3 },
      { title: "Watchlists", href: "/watchlists", icon: Eye },
      { title: "Exports", href: "/exports", icon: Download },
    ],
  },
  {
    label: "System",
    items: [
      { title: "Settings", href: "/settings", icon: Settings },
      { title: "Audit log", href: "/audit-log", icon: ScrollText },
    ],
  },
];

const EXTRA_ROUTE_TITLES: Record<string, string> = {
  "/notifications": "Notifications",
  "/profile": "Your profile",
};

export function isNavItemActive(pathname: string, href: string): boolean {
  if (href === "/") {
    return pathname === "/";
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function getPageTitleForPath(pathname: string): string {
  for (const group of NAV_GROUPS) {
    for (const item of group.items) {
      if (isNavItemActive(pathname, item.href)) {
        return item.title;
      }
    }
  }
  if (EXTRA_ROUTE_TITLES[pathname]) {
    return EXTRA_ROUTE_TITLES[pathname];
  }
  return "Dashboard";
}
