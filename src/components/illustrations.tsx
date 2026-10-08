// Placeholder illustrations exported from Figma, recoloured with design tokens.
// Swap these for hand-drawn SVG / Rive / Lottie later. Keep the same component names.
import s from "./illustrations.module.css";

type SvgProps = { className?: string; width?: number | string; title?: string };

const ink = "var(--text-primary)";
const paper = "var(--background-linen)";
const card = "var(--background-almond-cream)";
const oak = "var(--background-pale-oak)";
const flag = "var(--accent-flag)";

const dots = [
  [164, 194.7, 1.5], [213.5, 181.8, 1.2], [242.8, 211.2, 1.6], [186, 170.8, 1.1],
  [140.2, 213, 1.3], [222.7, 221.3, 1], [186.9, 275.3, 1.1], [178.7, 246, 0.9],
];

/** Figma: Mailbox (Flag=Up / Flag=Down) */
export function Mailbox({ flagUp = false, className, width = "100%", title }: SvgProps & { flagUp?: boolean }) {
  return (
    <svg viewBox="0 0 380 320" width={width} className={className} role="img" aria-label={title ?? (flagUp ? "Mailbox with the flag up: new mail" : "Mailbox")}>
      {flagUp && (
        <>
          <defs>
            <radialGradient id="mb-glow" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(190 160) scale(150 125)">
              <stop stopColor="var(--accent-glow)" stopOpacity="0.85" />
              <stop offset="0.35" stopColor="var(--accent-glow)" stopOpacity="0.45" />
              <stop offset="0.6" stopColor="var(--accent-default)" stopOpacity="0.16" />
              <stop offset="0.8" stopColor="var(--accent-subtle)" stopOpacity="0.12" />
              <stop offset="1" stopColor="var(--accent-subtle)" stopOpacity="0" />
            </radialGradient>
            <filter id="mb-blur" x="0" y="0" width="380" height="320" filterUnits="userSpaceOnUse">
              <feGaussianBlur stdDeviation="14" />
            </filter>
          </defs>
          {/* Figma: New mail glow — slow Dim ↔ Bright pulse (see illustrations.module.css) */}
          <g filter="url(#mb-blur)">
            <ellipse cx="190" cy="160" rx="150" ry="125" fill="url(#mb-glow)" className={s.glow} />
          </g>
        </>
      )}
      <path d="M129.2 301c37.9-3.7 75.8-3.4 113.7.9v5.5c-37.9-2.4-75.8-2.4-113.7 0V301Z" fill={ink} />
      <path d="M175.9 220.3l22-.9.9 83.4-23.8.9.9-83.4Z" fill={ink} />
      <path d="M101.7 230.4l-.9-49.5c0-24.8 17.4-38.5 41.2-37.6l96.3-.9c23.8.9 34.8 15.6 33.9 38.5l.9 48.6-171.4.9Z" fill={ink} />
      <path d="M133.8 148.8c-12.8 4.6-19.3 16.5-19.3 31.2l.9 45.8" stroke={paper} strokeWidth="3.7" strokeLinecap="round" fill="none" />
      <path d="M151.2 155.3l78.8-.9" stroke={paper} strokeWidth="2.75" strokeLinecap="round" />
      <rect x="104.4" y="183.7" width="6.4" height="16.5" rx="2.75" fill={paper} />
      {dots.map(([cx, cy, r], i) => (
        <circle key={i} cx={cx} cy={cy} r={r} fill={paper} />
      ))}
      {flagUp ? (
        <>
          <path d="M254.8 112.2h7.3l.9 75.1h-7.3l-.9-75.1Z" fill={flag} />
          <path d="M262.1 112.2l32.1 1.8-.9 25.7-31.2-1.8v-25.7Z" fill={flag} />
          <circle cx="259.3" cy="180" r="3.2" fill={ink} />
        </>
      ) : (
        <>
          <path d="M334.2 179v7.3l-75.2.9v-7.3l75.2-.9Z" fill={flag} />
          <path d="M334.2 186.3l-1.8 32.1-25.7-.9 1.8-31.2h25.7Z" fill={flag} />
          <circle cx="259.3" cy="180" r="3.2" fill={ink} />
        </>
      )}
    </svg>
  );
}

/** Figma: Envelope (Flap=Open / Flap=Closed) */
export function Envelope({ open = false, className, width = "100%", title }: SvgProps & { open?: boolean }) {
  return (
    <svg viewBox="0 0 260 260" width={width} className={className} role="img" aria-label={title ?? (open ? "Open envelope" : "Sealed envelope")}>
      {open ? (
        <>
          <path d="M20 140L130 60L240 140H20Z" fill={oak} stroke={ink} strokeWidth="3" strokeLinejoin="round" />
          <rect x="39" y="97" width="182" height="118" rx="1" fill={paper} stroke={ink} strokeWidth="2" />
          {[118, 134, 150].map((y) => (
            <rect key={y} opacity="0.35" x="58" y={y} width="140" height="2" fill={ink} />
          ))}
          <rect opacity="0.35" x="58" y="166" width="90" height="2" fill={ink} />
          <rect x="21.5" y="141.5" width="217" height="97" rx="2.5" fill={card} stroke={ink} strokeWidth="3" />
          <path d="M20 140L130 196L240 140" stroke={ink} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </>
      ) : (
        <>
          <rect x="21.5" y="61.5" width="217" height="137" rx="2.5" fill={card} stroke={ink} strokeWidth="3" />
          <path d="M20 200L130 124L240 200" stroke={ink} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d="M20 60L130 140L240 60H20Z" fill={oak} stroke={ink} strokeWidth="3" strokeLinejoin="round" />
        </>
      )}
    </svg>
  );
}

/** Figma: Illustration/Waiting for partner */
export function WaitingForPartner({ className, width = "100%" }: SvgProps) {
  return (
    <svg viewBox="0 0 342 241" width={width} className={className} role="img" aria-label="You, holding a letter, next to an empty space for your partner">
      <path d="M40 214H302" stroke={ink} strokeWidth="3" strokeLinecap="round" />
      <circle cx="106" cy="76" r="20" fill={ink} />
      <path d="M74 141.5c0-34 64-34 64 0v98H74v-98Z" fill={ink} />
      <rect x="132.9" y="147.1" width="32" height="22" transform="rotate(8 132.9 147.1)" fill={paper} stroke={ink} strokeWidth="2" />
      <path d="M132 146l17 12 17-12" stroke={ink} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <circle opacity="0.5" cx="236" cy="76" r="18.75" stroke={ink} strokeWidth="2.5" strokeDasharray="5 6" fill="none" />
      <path opacity="0.5" d="M204 141.5c0-34 64-34 64 0v98h-64v-98Z" stroke={ink} strokeWidth="2.5" strokeDasharray="5 6" fill="none" />
      <path d="M169.8 54.9c-14-10-6-20 0-12 6-8 14 2 0 12Z" fill="var(--accent-default)" />
    </svg>
  );
}

/** Figma: Stamp — simplified placeholder (perforated edge + forest ink panel) */
export function Stamp({ size = 40 }: { size?: number }) {
  const h = size * 1.25;
  return (
    <svg viewBox="0 0 40 50" width={size} height={h} aria-hidden="true">
      <defs>
        <mask id="perf">
          <rect width="40" height="50" fill="#fff" />
          {Array.from({ length: 9 }, (_, i) => (
            <g key={i} fill="#000">
              <circle cx={2 + i * 4.5} cy="0" r="1.6" />
              <circle cx={2 + i * 4.5} cy="50" r="1.6" />
            </g>
          ))}
          {Array.from({ length: 11 }, (_, i) => (
            <g key={`s${i}`} fill="#000">
              <circle cx="0" cy={2.5 + i * 4.5} r="1.6" />
              <circle cx="40" cy={2.5 + i * 4.5} r="1.6" />
            </g>
          ))}
        </mask>
      </defs>
      <rect width="40" height="50" fill={oak} mask="url(#perf)" />
      <rect x="5" y="5" width="30" height="40" fill="var(--decorative-forest)" />
      <path d="M5 34l9-10 7 7 5-5 9 9v10H5z" fill={paper} opacity="0.38" />
      <circle cx="27" cy="14" r="3" fill={paper} opacity="0.55" />
    </svg>
  );
}
