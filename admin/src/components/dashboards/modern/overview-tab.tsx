"use client";

import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { RefreshCcw, Sun, Moon } from "lucide-react";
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
      return <Sun size={25} className="text-warning" />;
    }
    return <Moon size={25} />;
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
    <div className="flex items-center flex-wrap lg:flex-nowrap lg:gap-0 gap-4 justify-between">
      <div className="flex flex-col items-start">
        <h2 className="text-xl flex items-center gap-2">
          {greeting}, {displayName}{" "}
          <span className="flex items-center">{getGreetingIcon()}</span>
        </h2>
        <p className="text-sm font-normal text-muted-foreground">
          Here is what needs your attention today
        </p>
      </div>
      <div className="flex items-center lg:flex-nowrap flex-wrap gap-2">
        <Button
          variant="outline"
          onClick={handleRefresh}
          disabled={isRefreshing}
          aria-label="Refresh dashboard"
          className="p-2.5 h-auto outline rounded-lg cursor-pointer"
        >
          <RefreshCcw size={16} className={isRefreshing ? "animate-spin" : ""} />
        </Button>
      </div>
    </div>
  );
}
