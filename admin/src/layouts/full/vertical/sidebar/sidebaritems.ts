import {
  Bell,
  BookOpen,
  CalendarDays,
  Car,
  CircleUserRound,
  ClipboardList,
  House,
  LucideIcon,
  MessageSquareWarning,
  ShieldCheck,
  Star,
  TrendingUp,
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
  isPro?: boolean;
  requiresApproval?: boolean;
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
  isPro?: boolean;
}

const SidebarContent: MenuItem[] = [
  {
    heading: "Work",
    items: [
      {
        id: "today",
        name: "Today",
        icon: House,
        url: "/",
      },
      {
        id: "bookings",
        name: "Bookings",
        icon: ClipboardList,
        url: "/bookings",
        requiresApproval: true,
      },
      {
        id: "schedule",
        name: "Schedule",
        icon: CalendarDays,
        url: "/schedule",
        requiresApproval: true,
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
        icon: MessageSquareWarning,
        url: "/issues",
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
      },
      {
        id: "profile",
        name: "Profile",
        icon: CircleUserRound,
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
