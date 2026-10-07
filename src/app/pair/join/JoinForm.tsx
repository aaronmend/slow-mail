"use client";

import { useActionState, useRef, useState } from "react";
import { joinWithCode } from "@/app/actions";
import { SubmitButton } from "@/components/SubmitButton";
import { FormError, TopBar, codeBoxClass, codeRowClass } from "@/components/ui";
import { Screen, layout } from "@/components/Screen";

export function JoinForm({ initial, signedIn }: { initial: string; signedIn: boolean }) {
  const [state, action] = useActionState(joinWithCode, undefined);
  const [code, setCode] = useState<string[]>(() => Array.from({ length: 6 }, (_, i) => initial[i] ?? ""));
  const refs = useRef<(HTMLInputElement | null)[]>([]);

  const set = (i: number, v: string) => {
    const clean = v.toUpperCase().replace(/[^A-Z0-9]/g, "");
    if (clean.length > 1) {
      // pasted a whole code
      const next = Array.from({ length: 6 }, (_, k) => clean[k] ?? "");
      setCode(next);
      refs.current[Math.min(clean.length, 5)]?.focus();
      return;
    }
    const next = [...code];
    next[i] = clean;
    setCode(next);
    if (clean && i < 5) refs.current[i + 1]?.focus();
  };

  const complete = code.every(Boolean);

  return (
    <form action={action} style={{ display: "contents" }}>
      <Screen footer={<SubmitButton disabled={!complete}>{signedIn ? "Connect" : "Continue"}</SubmitButton>}>
        <TopBar title="Join your partner" back="/" />
        <h1 className="type-display-md">Enter the invite code</h1>
        <p className={`type-body-md ${layout.muted}`}>
          {signedIn ? "Or just open the invite link they sent you." : "Next, you'll make your account so you can connect."}
        </p>
        <input type="hidden" name="code" value={code.join("")} />
        <div className={codeRowClass}>
          {code.map((c, i) => (
            <input
              key={i}
              ref={(el) => {
                refs.current[i] = el;
              }}
              className={codeBoxClass}
              value={c}
              autoCapitalize="characters"
              autoComplete="off"
              aria-label={`Character ${i + 1}`}
              onChange={(e) => set(i, e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Backspace" && !c && i > 0) refs.current[i - 1]?.focus();
              }}
            />
          ))}
        </div>
        <FormError message={state?.error} />
      </Screen>
    </form>
  );
}
