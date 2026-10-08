// Code versions of the Figma Hi-fi component library (frame 48:750).
// Component names match Figma so design ↔ code stays easy to trace.
import { AppLink as Link } from "./AppEnv";
import type { ComponentProps, ReactNode } from "react";
import { Stamp } from "./illustrations";
import s from "./ui.module.css";

const cx = (...c: (string | false | undefined)[]) => c.filter(Boolean).join(" ");

/* ── Button ──────────────────────────────────────────────── */
type Variant = "primary" | "secondary" | "light" | "ghostLight" | "destructive";
type ButtonBase = { variant?: Variant; icon?: ReactNode; children: ReactNode; className?: string };

export function Button({ variant = "primary", icon, children, className, ...rest }: ButtonBase & ComponentProps<"button">) {
  return (
    <button className={cx(s.button, s[variant], className)} {...rest}>
      {icon}
      {children}
    </button>
  );
}

export function ButtonLink({ variant = "primary", icon, children, className, href }: ButtonBase & { href: string }) {
  return (
    <Link href={href} className={cx(s.button, s[variant], className)}>
      {icon}
      {children}
    </Link>
  );
}

export const PlusIcon = () => (
  <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
    <path d="M10 4v12M4 10h12" stroke="currentColor" strokeWidth="1.875" strokeLinecap="round" />
  </svg>
);

/* ── Input ───────────────────────────────────────────────── */
export function Input({ className, ...rest }: ComponentProps<"input">) {
  return <input className={cx(s.input, className)} {...rest} />;
}

/* ── Onboarding header: Icon badge + Progress ────────────── */
export function IconBadge({ glyph }: { glyph: string }) {
  return (
    <span className={s.iconBadge} aria-hidden="true">
      {glyph}
    </span>
  );
}

export function Progress({ step, total = 5 }: { step: number; total?: number }) {
  return (
    <span className={s.progress} role="progressbar" aria-valuemin={1} aria-valuemax={total} aria-valuenow={step} aria-label={`Step ${step} of ${total}`}>
      {Array.from({ length: total }, (_, i) => (
        <span key={i} className={cx(s.dot, i < step && s.dotOn)} />
      ))}
    </span>
  );
}

export function StepHeader({ glyph, step, total }: { glyph: string; step?: number; total?: number }) {
  return (
    <div className={s.header}>
      <IconBadge glyph={glyph} />
      {step !== undefined && <Progress step={step} total={total} />}
    </div>
  );
}

/* ── Next button ─────────────────────────────────────────── */
export function NextButton({ href, label = "Next" }: { href: string; label?: string }) {
  return (
    <Link href={href} className={s.nextButton} aria-label={label}>
      →
    </Link>
  );
}

/* ── Top bar ─────────────────────────────────────────────── */
export function TopBar({
  title,
  back,
  backGlyph = "←",
  backLabel = "Back",
  right,
  onBack,
}: {
  title: string;
  back?: string;
  backGlyph?: string;
  backLabel?: string;
  right?: ReactNode;
  onBack?: () => void;
}) {
  return (
    <div className={s.topBar}>
      {onBack ? (
        <button type="button" onClick={onBack} className={s.iconButton} aria-label={backLabel}>
          {backGlyph}
        </button>
      ) : back ? (
        <Link href={back} className={s.iconButton} aria-label={backLabel}>
          {backGlyph}
        </Link>
      ) : (
        <span />
      )}
      <h1 className={cx("type-heading-sm", s.topBarTitle)}>{title}</h1>
      {right ?? <span />}
    </div>
  );
}

export function IconButton({ href, label, children }: { href: string; label: string; children: ReactNode }) {
  return (
    <Link href={href} className={s.iconButton} aria-label={label}>
      {children}
    </Link>
  );
}

export const SettingsIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.5" />
    <path
      d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z"
      stroke="currentColor"
      strokeWidth="1.5"
    />
  </svg>
);

/* ── Letter card (+ Compact) ─────────────────────────────── */
export function LetterCard({
  title,
  sub,
  meta,
  href,
  onClick,
  compact = false,
}: {
  title: string;
  sub?: ReactNode;
  meta: ReactNode;
  href?: string;
  /** Makes the card a button (e.g. opens the journey map). */
  onClick?: () => void;
  compact?: boolean;
}) {
  const inner = (
    <>
      <Stamp size={compact ? 29 : 40} />
      <span className={s.letterText}>
        <span className="type-heading-sm">{title}</span>
        {sub && <span className={cx("type-body-italic", s.sub)}>{sub}</span>}
        <span className={cx("type-label-meta", s.meta)}>{meta}</span>
      </span>
      {compact && (
        <span className={s.chevron} aria-hidden="true">
          ›
        </span>
      )}
    </>
  );
  const cls = cx(s.letterCard, compact && s.letterCardCompact);
  if (href)
    return (
      <Link href={href} className={cls}>
        {inner}
      </Link>
    );
  if (onClick)
    return (
      <button type="button" onClick={onClick} className={cx(cls, s.letterCardButton)}>
        {inner}
      </button>
    );
  return <div className={cls}>{inner}</div>;
}

/* ── Settings row ────────────────────────────────────────── */
export function SettingsRow({
  label,
  value,
  action,
  href,
  onClick,
}: {
  label?: string;
  value: ReactNode;
  action?: string;
  href?: string;
  onClick?: () => void;
}) {
  const inner = (
    <>
      <span className={s.letterText}>
        {label && <span className={cx("type-label-meta", s.meta)}>{label}</span>}
        <span className="type-heading-sm">{value}</span>
      </span>
      {action && <span className={cx("type-label-link", s.rowAction)}>{action}</span>}
    </>
  );
  if (href)
    return (
      <Link href={href} className={s.settingsRow}>
        {inner}
      </Link>
    );
  if (onClick)
    return (
      <button type="button" onClick={onClick} className={s.settingsRow}>
        {inner}
      </button>
    );
  return <div className={s.settingsRow}>{inner}</div>;
}

/* ── Section label ───────────────────────────────────────── */
export function SectionLabel({ children, as: Tag = "h2" }: { children: ReactNode; as?: "h2" | "p" }) {
  return <Tag className={cx("type-label-section", s.sectionLabel)}>{children}</Tag>;
}

/* ── Sort button ─────────────────────────────────────────── */
export function SortButton({ order, onToggle }: { order: "oldest" | "newest"; onToggle: () => void }) {
  return (
    <button type="button" className={cx("type-label-meta", s.sort)} onClick={onToggle}>
      {order === "oldest" ? "Oldest first ↑" : "Newest first ↓"}
    </button>
  );
}

/* ── Image placeholder ───────────────────────────────────── */
export function ImagePlaceholder({ height = 220, label = "Image" }: { height?: number; label?: string }) {
  return (
    <div className={cx("type-label-meta", s.imagePlaceholder)} style={{ height }}>
      {label}
    </div>
  );
}

/* ── Invite code boxes ───────────────────────────────────── */
export function CodeDisplay({ code }: { code: string }) {
  return (
    <div className={s.code} aria-label={`Invite code ${code.split("").join(" ")}`}>
      {code.split("").map((c, i) => (
        <span key={i} className={s.codeBox} aria-hidden="true">
          {c}
        </span>
      ))}
    </div>
  );
}

export const codeBoxClass = s.codeBox;
export const codeRowClass = s.code;

/* ── Bottom sheet ────────────────────────────────────────── */
export function Sheet({ children, onClose, labelledBy }: { children: ReactNode; onClose: () => void; labelledBy: string }) {
  return (
    <>
      <div className={s.scrim} onClick={onClose} aria-hidden="true" />
      <div className={s.sheet} role="dialog" aria-modal="true" aria-labelledby={labelledBy}>
        <span className={s.handle} />
        {children}
      </div>
    </>
  );
}

export function TextButton({ children, onClick, href }: { children: ReactNode; onClick?: () => void; href?: string }) {
  if (href)
    return (
      <Link href={href} className={cx("type-label-link", s.linkButton)}>
        {children}
      </Link>
    );
  return (
    <button type="button" onClick={onClick} className={cx("type-label-link", s.linkButton)}>
      {children}
    </button>
  );
}

/* ── Form helpers ────────────────────────────────────────── */
export function FormError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p role="alert" className="type-body-sm" style={{ color: "var(--text-destructive)" }}>
      {message}
    </p>
  );
}
