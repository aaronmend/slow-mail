import type { Metadata } from "next";
import { samples } from "@/emails/emails.config";
import { renderEmail } from "@/emails/layout";

// Preview of every notification email with sample data. Nothing is sent from here.
// Edit src/emails/emails.config.ts and refresh.
export const metadata: Metadata = { title: "Slow Mail · Email previews", robots: { index: false } };

const names: Record<keyof typeof samples, string> = {
  letterArrived: "A letter has arrived",
  partnerJoined: "Your partner joined",
};

export default function EmailsPreview() {
  return (
    <main style={{ padding: "32px 16px", background: "var(--surface-sunken)", minHeight: "100dvh" }}>
      <div style={{ maxWidth: 1000, margin: "0 auto" }}>
        <p className="type-label-section" style={{ color: "var(--text-label)" }}>
          Slow Mail · email previews
        </p>
        <h1 className="type-heading-lg" style={{ margin: "4px 0 6px" }}>
          Notification emails
        </h1>
        <p className="type-body-sm" style={{ color: "var(--text-muted)", marginBottom: 24 }}>
          Edit <code>src/emails/emails.config.ts</code> to change wording or colours. Sign-in emails are separate: they
          live in Supabase (copies in <code>supabase/templates/</code>).
        </p>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 24 }}>
          {(Object.keys(samples) as (keyof typeof samples)[]).map((k) => {
            const { subject, html } = renderEmail(samples[k]);
            return (
              <section key={k} style={{ flex: "1 1 420px" }}>
                <p className="type-label-meta" style={{ color: "var(--text-muted)" }}>
                  {names[k]}
                </p>
                <p className="type-heading-sm" style={{ margin: "4px 0 10px" }}>
                  Subject: {subject}
                </p>
                <iframe
                  title={names[k]}
                  srcDoc={html}
                  style={{ width: "100%", height: 640, border: "1px solid var(--border-subtle)", borderRadius: 6, background: "white" }}
                />
              </section>
            );
          })}
        </div>
      </div>
    </main>
  );
}
