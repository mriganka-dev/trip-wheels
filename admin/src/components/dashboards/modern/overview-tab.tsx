"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowRight, RefreshCcw, Sun, Moon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";

export default function OverviewTab() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [greeting, setGreeting] = useState("Hello");
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    const hour = new Date().getHours();

    if (hour >= 5 && hour < 12) {
      setGreeting("Good morning");
    } else if (hour >= 12 && hour < 17) {
      setGreeting("Good afternoon");
    } else if (hour >= 17 && hour < 21) {
      setGreeting("Good evening");
    } else {
      setGreeting("Good night");
    }
  }, []);

  const getGreetingIcon = () => {
    if (greeting === "Good morning" || greeting === "Good afternoon") {
      return <Sun size={22} className="text-warning" />;
    }
    return <Moon size={22} className="text-muted-foreground" />;
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      await queryClient.invalidateQueries();
    } finally {
      setIsRefreshing(false);
    }
  };

  const displayName = user?.fullName || "Partner";

  return (
    <Card className="h-full rounded-xl border border-border">
      <CardContent className="p-6 h-full flex flex-col justify-between gap-6">
        <div className="flex items-start justify-between gap-4">
          <div className="flex flex-col gap-1.5">
            <h1 className="text-2xl font-semibold tracking-tight flex items-center gap-2">
              {greeting}, {displayName}
              <span className="inline-flex items-center">{getGreetingIcon()}</span>
            </h1>
            <p className="text-sm text-muted-foreground">
              Here is what needs your attention today.
            </p>
          </div>

          <Button
            variant="outline"
            size="icon"
            onClick={handleRefresh}
            disabled={isRefreshing}
            aria-label="Refresh dashboard"
            className="rounded-lg shrink-0 cursor-pointer"
          >
            <RefreshCcw size={16} className={isRefreshing ? "animate-spin" : ""} />
          </Button>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Button
            nativeButton={false} render={<Link href="/bookings" />}
            className="rounded-lg gap-2"
          >
            View Bookings
            <ArrowRight className="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            nativeButton={false} render={<Link href="/verification" />}
            className="rounded-lg"
          >
            Verification
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
