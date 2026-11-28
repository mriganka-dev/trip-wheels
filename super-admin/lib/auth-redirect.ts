export function getSafeNextUrl(rawNext: string | null | undefined): string {
  if (!rawNext) return "/";
  const trimmed = rawNext.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//")) {
    return "/";
  }
  if (
    trimmed.startsWith("/login") ||
    trimmed.startsWith("/forgot-password") ||
    trimmed.startsWith("/reset-password")
  ) {
    return "/";
  }
  return trimmed;
}

export function getAuthErrorMessage(err: unknown, fallback: string): string {
  if (err && typeof err === "object" && "statusCode" in err) {
    const statusCode = (err as { statusCode?: number }).statusCode;
    const message = err instanceof Error ? err.message : "";
    if (statusCode === 429) {
      return message || "Too many attempts. Please wait a few minutes and try again.";
    }
    if (statusCode === 403 && message.toLowerCase().includes("suspend")) {
      return message;
    }
    if (message) {
      return message;
    }
  }
  if (err instanceof Error && err.message) {
    return err.message;
  }
  return fallback;
}
