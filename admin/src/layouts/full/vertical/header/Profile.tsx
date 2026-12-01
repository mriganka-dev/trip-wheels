"use client";

import Link from "next/link";
import { Mail, X } from "lucide-react";
import {
  Sheet,
  SheetTrigger,
  SheetContent,
  SheetFooter,
  SheetClose,
} from "src/components/ui/sheet";
import { Avatar, AvatarImage, AvatarFallback } from "src/components/ui/avatar";
import { Button } from "src/components/ui/button";
import { cn } from "src/lib/utils";
import { profileDD } from "./data";
import { useAuth } from "@/hooks/use-auth";

function getInitials(name?: string | null): string {
  if (!name) return "TW";
  const parts = name.trim().split(/\s+/);
  return parts
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");
}

export default function ProfileSheet() {
  const { user, logout, isLoggingOut } = useAuth();
  const displayName = user?.fullName || "Partner";
  const initials = getInitials(user?.fullName);

  return (
    <Sheet>
      <SheetTrigger
        aria-label="Open profile menu"
        className="cursor-pointer hover:bg-primary/5 flex items-center justify-center rounded-full h-10 w-10"
      >
        <Avatar className="h-8 w-8">
          {user?.avatar?.url && <AvatarImage src={user.avatar.url} alt={displayName} />}
          <AvatarFallback>{initials}</AvatarFallback>
        </Avatar>
      </SheetTrigger>

      <SheetContent
        showCloseButton={false}
        side="right"
        className="border-s-0 w-full sm:max-w-80 max-w-60"
      >
        <SheetClose
          aria-label="Close"
          className="absolute top-5 end-5 p-2 hover:bg-primary/5 hover:text-primary rounded-full"
        >
          <X className="h-5 w-5" />
        </SheetClose>

        <div className="p-6 py-6">
          <div className="flex flex-col gap-4 justify-center items-center pt-10">
            <Avatar className="h-16 w-16">
              {user?.avatar?.url && <AvatarImage src={user.avatar.url} alt={displayName} />}
              <AvatarFallback>{initials}</AvatarFallback>
            </Avatar>

            <div className="text-center">
              <h6 className="text-lg font-semibold">{displayName}</h6>
              {user?.email && (
                <div className="flex items-center gap-2 justify-center text-muted-foreground">
                  <Mail size={16} />
                  <p className="text-sm">{user.email}</p>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="border-t border-border">
          <ul className="flex flex-col gap-2 p-6">
            {profileDD.map((item) => (
              <li key={item.title} className="group">
                <Link
                  href={item.href}
                  className={cn(
                    "flex gap-3 py-2 px-3 rounded-md group-hover:bg-primary/5 text-muted-foreground"
                  )}
                >
                  <item.avatar width={20} height={20} className="group-hover:text-primary" />
                  <div className="flex gap-3 items-center">
                    <h6 className="text-sm group-hover:text-primary">{item.title}</h6>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <SheetFooter className="px-6 pb-6">
          <div className="border-t border-border w-full pt-4">
            <Button
              variant="secondary"
              disabled={isLoggingOut}
              onClick={() => logout().catch(() => {})}
              className="w-full text-primary"
            >
              Sign out
            </Button>
          </div>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
