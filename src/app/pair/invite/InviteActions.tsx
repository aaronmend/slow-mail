"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button, TextButton } from "@/components/ui";

export function InviteActions({ code, name }: { code: string; name: string }) {
  const router = useRouter();
  const [copied, setCopied] = useState<"code" | "link" | null>(null);
  const link = typeof window !== "undefined" ? `${window.location.origin}/pair/join?code=${code}` : "";

  const share = async () => {
    const text = `${name || "Someone"} wants to send you slow letters. Join with code ${code}:`;
    try {
      if (navigator.share) await navigator.share({ title: "Slow Mail", text, url: link });
      else {
        await navigator.clipboard.writeText(`${text} ${link}`);
        setCopied("link");
      }
      router.push("/pair/waiting");
    } catch {
      /* share sheet dismissed */
    }
  };

  const copy = async () => {
    await navigator.clipboard.writeText(code);
    setCopied("code");
  };

  return (
    <>
      <Button onClick={share}>{copied === "link" ? "Link copied" : "Share invite link"}</Button>
      <Button variant="secondary" onClick={copy}>
        {copied === "code" ? "Copied" : "Copy code"}
      </Button>
      <TextButton href="/mailbox">Continue to my mailbox</TextButton>
    </>
  );
}
