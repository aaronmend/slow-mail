import type { Metadata } from "next";
import { DemoLoader } from "@/demo/DemoLoader";

// Portfolio demo: both phones at once, no sign-in, on a fast-forwarded calendar.
// Built from the same views as the real app — see CLAUDE.md for the keep-in-sync rule.
export const metadata: Metadata = {
  title: "Slow Mail · Interactive demo",
  description: "Try Slow Mail as two people at once: write a letter in Toronto and follow it to Lisbon.",
};

export default function DemoPage() {
  return <DemoLoader />;
}
