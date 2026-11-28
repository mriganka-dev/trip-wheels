"use client";

import { useSyncExternalStore } from "react";
import { useTheme } from "next-themes";
import { Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";

const emptySubscribe = () => () => {};

export default function LightDark() {
  const { theme: activeMode, setTheme: setActiveMode } = useTheme();
  const isMounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const toggleTheme = () => {
    setActiveMode(activeMode === "light" ? "dark" : "light");
  };

  if (!isMounted) {
    return null;
  }

  return (
    <Button
      variant="ghost"
      size="icon"
      aria-label={activeMode === "light" ? "Switch to dark mode" : "Switch to light mode"}
      className="rounded-full cursor-pointer"
      onClick={toggleTheme}
    >
      {activeMode === "light" ? (
        <Moon className="size-4" />
      ) : (
        <Sun className="size-4" />
      )}
    </Button>
  );
}
