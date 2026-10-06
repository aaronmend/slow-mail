"use client";

import { useRef, useState } from "react";
import { ButtonLink, TopBar, codeBoxClass, codeRowClass } from "@/components/ui";
import { Screen, layout } from "@/components/Screen";

// 2.3 Enter code
export default function Join() {
  const [code, setCode] = useState<string[]>(Array(6).fill(""));
  const refs = useRef<(HTMLInputElement | null)[]>([]);

  const set = (i: number, v: string) => {
    const ch = v.slice(-1).toUpperCase();
    const next = [...code];
    next[i] = ch;
    setCode(next);
    if (ch && i < 5) refs.current[i + 1]?.focus();
  };

  const complete = code.every(Boolean);

  return (
    <Screen footer={<ButtonLink href={complete ? "/pair/connected" : "#"}>Connect</ButtonLink>}>
      <TopBar title="Join your partner" back="/" />
      <h1 className="type-display-md">Enter the invite code</h1>
      <p className={`type-body-md ${layout.muted}`}>Or just open the invite link they sent you.</p>
      <div className={codeRowClass}>
        {code.map((c, i) => (
          <input
            key={i}
            ref={(el) => {
              refs.current[i] = el;
            }}
            className={codeBoxClass}
            value={c}
            inputMode="text"
            autoCapitalize="characters"
            maxLength={2}
            aria-label={`Character ${i + 1}`}
            onChange={(e) => set(i, e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Backspace" && !c && i > 0) refs.current[i - 1]?.focus();
            }}
          />
        ))}
      </div>
    </Screen>
  );
}
