"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { usePathname } from "next/navigation";
import { Container } from "./container";
import { Wordmark } from "./wordmark";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { NotificationBell } from "@/components/notifications/notification-bell";
import { useAuth } from "@/hooks/use-auth";
import clsx from "clsx";

export interface HeaderProps {
  variant?: "solid" | "hero";
  className?: string;
}

export function Header({ variant = "solid", className }: HeaderProps) {
  const pathname = usePathname();
  const { user, isAuthenticated, isLoading, logout, isLoggingOut } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  const isAuthRoute =
    pathname?.startsWith("/login") ||
    pathname?.startsWith("/register") ||
    pathname?.startsWith("/verify-email") ||
    pathname?.startsWith("/forgot-password") ||
    pathname?.startsWith("/reset-password");

  const isHeroRoute =
    pathname === "/" ||
    (pathname?.startsWith("/destinations/") &&
      pathname.split("/").filter(Boolean).length === 2);

  if (isAuthRoute || (variant === "solid" && isHeroRoute)) {
    return null;
  }

  const isHero = variant === "hero";

  return (
    <header
      className={clsx(
        "w-full z-30 transition-colors",
        isHero
          ? "bg-transparent h-20 flex items-center"
          : "sticky top-0 bg-white border-b border-(--line) h-20 flex items-center",
        className
      )}
    >
      <Container>
        <div className="flex items-center justify-between gap-6">
          <Wordmark variant={isHero ? "hero" : "solid"} />

          {/* Desktop navigation */}
          <nav
            aria-label="Main navigation"
            className="hidden md:flex items-center gap-6"
          >
            <Link
              href="/destinations"
              className={clsx(
                "text-sm font-medium transition-colors",
                isHero
                  ? "text-white/90 hover:text-white"
                  : "text-(--ink-soft) hover:text-(--ink)"
              )}
            >
              Destinations
            </Link>
            <Link
              href="/how-it-works"
              className={clsx(
                "text-sm font-medium transition-colors",
                isHero
                  ? "text-white/90 hover:text-white"
                  : "text-(--ink-soft) hover:text-(--ink)"
              )}
            >
              How it works
            </Link>
            {mounted && isAuthenticated && (
              <Link
                href="/bookings"
                className={clsx(
                  "text-sm font-medium transition-colors",
                  isHero
                    ? "text-white/90 hover:text-white"
                    : "text-(--ink-soft) hover:text-(--ink)"
                )}
              >
                My Bookings
              </Link>
            )}
          </nav>

          {/* Action on right */}
          <div className="flex items-center gap-3">
            {!mounted || isLoading ? (
              <div
                className={clsx(
                  "h-11 w-24 rounded-full animate-pulse",
                  isHero ? "bg-white/20" : "bg-(--surface)"
                )}
              />
            ) : isAuthenticated && user ? (
              <div className="flex items-center gap-3">
                <NotificationBell />
                <Link
                  href="/profile"
                  className="flex items-center gap-2 text-xs font-semibold text-(--ink) hover:text-(--brand)"
                >
                  <Avatar name={user.fullName} size="sm" src={user.avatar?.url} />
                  <span
                    className={clsx(
                      "hidden sm:inline-block max-w-[120px] truncate",
                      isHero ? "text-white" : "text-(--ink)"
                    )}
                  >
                    {user.fullName}
                  </span>
                </Link>
                <Button
                  variant="quiet"
                  size="sm"
                  onClick={() => logout()}
                  disabled={isLoggingOut}
                  className={isHero ? "text-white hover:bg-white/10" : undefined}
                >
                  Sign out
                </Button>
              </div>
            ) : (
              <Link
                href="/login"
                className="hidden md:inline-flex items-center justify-center font-semibold text-sm h-11 px-6 rounded-full bg-(--brand) text-white hover:bg-(--brand-dark) transition-colors select-none"
              >
                Sign in
              </Link>
            )}

            {/* Mobile menu toggle */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className={clsx(
                "md:hidden p-2 rounded-[12px] transition-colors focus-visible:outline-2 focus-visible:outline-(--brand)",
                isHero
                  ? "text-white hover:bg-white/10"
                  : "text-(--ink) hover:bg-(--surface)"
              )}
              aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? (
                <X className="w-6 h-6" />
              ) : (
                <Menu className="w-6 h-6" />
              )}
            </button>
          </div>
        </div>
      </Container>

      {/* Mobile drawer sheet */}
      {mobileMenuOpen && (
        <div className="md:hidden fixed inset-0 top-20 z-40 bg-black/30" onClick={() => setMobileMenuOpen(false)}>
          <div
            className="bg-white border-b border-(--line) p-6 shadow-[var(--shadow-panel)]"
            onClick={(e) => e.stopPropagation()}
          >
            <nav className="flex flex-col gap-4 text-base font-semibold">
              <Link
                href="/destinations"
                onClick={() => setMobileMenuOpen(false)}
                className="text-(--ink) hover:text-(--brand) py-2"
              >
                Destinations
              </Link>
              <Link
                href="/how-it-works"
                onClick={() => setMobileMenuOpen(false)}
                className="text-(--ink) hover:text-(--brand) py-2"
              >
                How it works
              </Link>
              {mounted && isAuthenticated ? (
                <>
                  <Link
                    href="/bookings"
                    onClick={() => setMobileMenuOpen(false)}
                    className="text-(--ink) hover:text-(--brand) py-2"
                  >
                    My Bookings
                  </Link>
                  <Link
                    href="/profile"
                    onClick={() => setMobileMenuOpen(false)}
                    className="text-(--ink) hover:text-(--brand) py-2"
                  >
                    Your Profile
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      logout();
                    }}
                    className="text-left text-(--negative) py-2"
                  >
                    Sign out
                  </button>
                </>
              ) : (
                <div className="pt-2">
                  <Link
                    href="/login"
                    onClick={() => setMobileMenuOpen(false)}
                    className="inline-flex w-full items-center justify-center font-semibold text-sm h-11 px-6 rounded-full bg-(--brand) text-white hover:bg-(--brand-dark) transition-colors"
                  >
                    Sign in
                  </Link>
                </div>
              )}
            </nav>
          </div>
        </div>
      )}
    </header>
  );
}
