import Image from "next/image";
import type { ReactNode } from "react";
import s from "./screen.module.css";

type Theme = "ink" | "accent";

/** Figma: 390×844 screen with Paper background. Content flows top-down; `footer` is pinned to the bottom. */
export function Screen({
  children,
  footer,
  theme,
  className,
}: {
  children: ReactNode;
  footer?: ReactNode;
  theme?: Theme;
  className?: string;
}) {
  return (
    <main className={[s.screen, className].filter(Boolean).join(" ")} data-theme={theme === "accent" ? "accent" : undefined}>
      {children}
      {footer && <div className={s.footer}>{footer}</div>}
    </main>
  );
}

/** Figma: Photo backdrop — full-bleed photo with ink scrim (1.1, 2.4, 3.4). */
export function PhotoScreen({
  src,
  alt = "",
  children,
  footer,
}: {
  src: string;
  alt?: string;
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <main className={`${s.screen} ${s.photo}`}>
      <Image src={src} alt={alt} fill priority sizes="430px" className={s.photoImg} />
      <div className={s.scrim} aria-hidden="true" />
      <div className={s.photoTop} />
      {children}
      {footer && <div className={s.footer}>{footer}</div>}
    </main>
  );
}

export const layout = s;
