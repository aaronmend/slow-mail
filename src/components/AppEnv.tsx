"use client";

// The "environment" a screen runs in: the real app (Supabase + Next routing)
// or the /demo page (data in the browser + an in-memory router per phone).
// Shared screens only talk to this, so the demo and real app stay identical.

import Link from "next/link";
import { useRouter } from "next/navigation";
import { createContext, useContext, type ComponentProps, type ReactNode } from "react";
import * as actions from "@/app/actions";

type Result = { error?: string; ok?: boolean; id?: string } | undefined;

export type AppApi = {
  saveDraft: (id: string | null, body: string) => Promise<Result>;
  deleteDraft: (id: string) => Promise<Result>;
  sendLetter: (id: string) => Promise<Result>;
  markRead: (id: string) => Promise<Result>;
};

export type AppEnv = {
  isDemo: boolean;
  navigate: (href: string, opts?: { replace?: boolean }) => void;
  api: AppApi;
};

const DemoCtx = createContext<AppEnv | null>(null);

export function DemoEnvProvider({ env, children }: { env: AppEnv; children: ReactNode }) {
  return <DemoCtx.Provider value={env}>{children}</DemoCtx.Provider>;
}

const realApi: AppApi = {
  saveDraft: actions.saveDraft,
  deleteDraft: actions.deleteDraft,
  sendLetter: actions.sendLetter,
  markRead: actions.markRead,
};

export function useAppEnv(): AppEnv {
  const demo = useContext(DemoCtx);
  const router = useRouter();
  if (demo) return demo;
  return {
    isDemo: false,
    navigate: (href, opts) => (opts?.replace ? router.replace(href) : router.push(href)),
    api: realApi,
  };
}

/** Link that works in both the real app (Next.js routing) and the demo (in-memory routing). */
export function AppLink({ href, onClick, ...rest }: ComponentProps<"a"> & { href: string }) {
  const demo = useContext(DemoCtx);
  if (!demo) return <Link href={href} onClick={onClick} {...rest} />;
  return (
    <a
      href={href}
      {...rest}
      onClick={(e) => {
        onClick?.(e);
        if (e.defaultPrevented) return;
        e.preventDefault();
        if (href.startsWith("mailto:")) return;
        demo.navigate(href);
      }}
    />
  );
}
