/** Shared display formatting for server-loaded signed-in data. */

const DATE_FORMAT = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
});

const NUMBER_FORMAT = new Intl.NumberFormat("en-US");

/** Formats an ISO timestamp; a malformed value renders a readable fallback. */
export function formatDate(value: string): string {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "Unknown date" : DATE_FORMAT.format(date);
}

/** Formats counts for large datasets without rendering unreadable digits. */
export function formatCount(value: number): string {
  return Number.isFinite(value) ? NUMBER_FORMAT.format(value) : "0";
}
