"use client";

export default function Footer() {
  return (
    <footer className="flex md:flex-row flex-col items-center justify-between gap-3 text-center border-t border-border pt-4 text-xs text-muted-foreground">
      <p>Trip Wheels Super Admin. Private Operations Console.</p>
      <p>
        Template:{" "}
        <a
          href="https://shadcndashboard.dev/"
          target="_blank"
          rel="noopener noreferrer"
          className="hover:text-foreground underline-offset-2 hover:underline"
        >
          Shadcn Dashboard
        </a>
      </p>
    </footer>
  );
}
