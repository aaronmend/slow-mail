// Shared HTML layout for every Slow Mail email. Table-based with inline styles,
// because that's what email apps (Gmail, Outlook, Apple Mail) render reliably.
import { brand, type EmailContent } from "./emails.config";

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export function renderEmail(e: EmailContent): { subject: string; html: string; text: string } {
  const c = brand.colors;
  const f = brand.fonts;

  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light only">
<title>${esc(e.subject)}</title>
</head>
<body style="margin:0;padding:0;background:${c.outside};">
<span style="display:none;max-height:0;overflow:hidden;opacity:0;">${esc(e.preheader)}</span>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${c.outside};padding:32px 16px;">
  <tr><td align="center">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:440px;background:${c.paper};border-radius:6px;">
      <tr><td style="padding:40px 32px 36px;font-family:${f.serif};color:${c.ink};">
        <p style="margin:0 0 24px;font:700 12px/1.2 ${f.mono};letter-spacing:.1em;text-transform:uppercase;color:${c.accent};">Slow Mail · ${esc(e.label)}</p>
        <h1 style="margin:0 0 16px;font-weight:500;font-size:28px;line-height:1.15;color:${c.ink};">${esc(e.heading)}</h1>
        ${e.paragraphs
          .map((p) => `<p style="margin:0 0 14px;font-size:16px;line-height:1.5;color:${c.muted};">${esc(p)}</p>`)
          .join("\n        ")}
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:24px;">
          <tr><td style="border-radius:6px;background:${c.accent};" align="center">
            <a href="${esc(e.button.href)}" style="display:block;padding:18px 24px;font:700 15px/1.2 ${f.mono};letter-spacing:.08em;text-transform:uppercase;color:${c.buttonText};text-decoration:none;">${esc(e.button.label)}</a>
          </td></tr>
        </table>
        ${e.note ? `<p style="margin:20px 0 0;font-size:14px;line-height:1.4;color:${c.muted};">${esc(e.note)}</p>` : ""}
      </td></tr>
      <tr><td style="padding:16px 32px 28px;border-top:1px solid ${c.rule};font:400 12px/1.5 ${f.mono};color:${c.muted};">${esc(brand.footer)}</td></tr>
    </table>
  </td></tr>
</table>
</body>
</html>`;

  const text = [e.heading, "", ...e.paragraphs, "", `${e.button.label}: ${e.button.href}`, e.note ?? "", "", brand.footer]
    .filter((l, i, a) => !(l === "" && a[i - 1] === ""))
    .join("\n");

  return { subject: e.subject, html, text };
}
