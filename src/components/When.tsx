"use client";

// Formats a date in the reader's own time zone (the server runs in UTC).
export function When({ iso, style = "short" }: { iso: string; style?: "short" | "weekday" | "long" | "time" }) {
  const d = new Date(iso);
  if (style === "time")
    return (
      <time dateTime={iso} suppressHydrationWarning>
        {d.toLocaleTimeString("en-CA", { hour: "numeric", minute: "2-digit", second: "2-digit" })}
      </time>
    );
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
