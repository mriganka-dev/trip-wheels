import { Bell, User } from "lucide-react";

export interface ProfileLinkItem {
  title: string;
  href: string;
  avatar: typeof User;
}

const profileDD: ProfileLinkItem[] = [
  {
    avatar: User,
    title: "Profile",
    href: "/profile",
  },
  {
    avatar: Bell,
    title: "Notifications",
    href: "/notifications",
  },
];

export { profileDD };
