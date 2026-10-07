import type { Metadata } from "next";
import { DemoLoader } from "@/demo/DemoLoader";

// Portfolio demo: both phones at once, no sign-in, letters travel in seconds.
// Built from the same views as the real app — see CLAUDE.md for the keep-in-sync rule.
export const metadata: Metadata = {
  title: "Slow Mail · Interactive demo",
  description: "Try Slow Mail as two people at once. Letters that take days in real life arrive in seconds here.",
};

export default function DemoPage() {
  return <DemoLoader />;
}
