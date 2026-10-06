"use client";

// Formats a date in the reader's own time zone (the server runs in UTC).
export function When({ iso, style = "short" }: { iso: string; style?: "short" | "weekday" | "long" }) {
  const d = new Date(iso);
  const opts: Intl.DateTimeFormatOptions =
    style === "weekday"
      ? { weekday: "short", month: "short", day: "numeric" }
      : style === "long"
        ? { weekday: "long", month: "long", day: "numeric" }
        : { month: "short", day: "numeric" };
  return (
    <time dateTime={iso} suppressHydrationWarning>
      {d.toLocaleDateString("en-CA", opts)}
    </time>
  );
}
