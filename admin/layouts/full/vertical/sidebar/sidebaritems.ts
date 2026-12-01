import {
  AlertTriangle,
  Bell,
  BookOpen,
  Calendar,
  CalendarCheck,
  Car,
  LayoutDashboard,
  LucideIcon,
  ShieldCheck,
  Star,
  TrendingUp,
  UserCircle,
} from "lucide-react";

export interface ChildItem {
  id?: number | string;
  name: string;
  icon?: LucideIcon;
  items?: ChildItem[];
  item?: unknown;
  url?: string;
  color?: string;
  disabled?: boolean;
  subtitle?: string;
  badge?: boolean;
  badgeType?: string;
  badgeContent?: string;
  isActive?: boolean;
  external?: boolean;
  requiresApproval?: boolean;
  countKey?: "bookings" | "issues" | "notifications";
}

export interface MenuItem {
  heading?: string;
  name?: string;
  icon?: LucideIcon;
  id?: number;
  to?: string;
  item?: MenuItem[];
  items?: ChildItem[];
  url?: string;
  disabled?: boolean;
  subtitle?: string;
  badgeType?: string;
  badge?: boolean;
  badgeContent?: string;
  isActive?: boolean;
}

const SidebarContent: MenuItem[] = [
  {
    heading: "Work",
    items: [
      {
        id: "today",
        name: "Today",
        icon: LayoutDashboard,
        url: "/",
      },
      {
        id: "bookings",
        name: "Bookings",
        icon: CalendarCheck,
        url: "/bookings",
        countKey: "bookings",
      },
      {
        id: "schedule",
        name: "Schedule",
        icon: Calendar,
        url: "/schedule",
      },
      {
        id: "vehicles",
        name: "Vehicles",
        icon: Car,
        url: "/vehicles",
        requiresApproval: true,
      },
    ],
  },
  {
    heading: "Trust",
    items: [
      {
        id: "verification",
        name: "Verification",
        icon: ShieldCheck,
        url: "/verification",
      },
      {
        id: "issues",
        name: "Issues",
        icon: AlertTriangle,
        url: "/issues",
        countKey: "issues",
      },
      {
        id: "reviews",
        name: "Reviews",
        icon: Star,
        url: "/reviews",
      },
      {
        id: "reliability",
        name: "Reliability",
        icon: TrendingUp,
        url: "/reliability",
      },
    ],
  },
  {
    heading: "Account",
    items: [
      {
        id: "notifications",
        name: "Notifications",
        icon: Bell,
        url: "/notifications",
        countKey: "notifications",
      },
      {
        id: "profile",
        name: "Profile",
        icon: UserCircle,
        url: "/profile",
      },
      {
        id: "guide",
        name: "Owner guide",
        icon: BookOpen,
        url: "/guide",
      },
    ],
  },
];

export default SidebarContent;
