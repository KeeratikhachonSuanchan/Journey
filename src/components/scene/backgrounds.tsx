import type { ReactNode } from "react";
import type { Background } from "../../lib/patterns/scene";

// Each backdrop decorates only the middle band (x 120-280, y 20-130), leaving
// the top corners for badges and the floor for people and objects.
const wall = "var(--scene-wall)";
const wood = "var(--scene-wood)";
const dark = "var(--scene-wood-dark)";
const paper = "var(--scene-paper)";
const ink = "var(--scene-ink)";
const accent = "var(--scene-accent)";
const light = "var(--scene-light)";
const blue = "var(--chart-5)";
const orange = "var(--chart-2)";

const sign = (text: string, fill: string) => (
  <g>
    <rect x="140" y="24" width="120" height="30" rx="6" fill={fill} />
    <text x="200" y="44" textAnchor="middle" fontSize="14" fontWeight="700" letterSpacing="2" fill={paper}>
      {text}
    </text>
  </g>
);

const window_ = (x: number, inside: ReactNode) => (
  <g transform={`translate(${x} 30)`}>
    <rect width="90" height="76" rx="6" fill={blue} opacity="0.35" />
    {inside}
    <path d="M45 0v76M0 38h90" stroke={paper} strokeWidth="3" />
    <rect width="90" height="76" rx="6" fill="none" stroke={paper} strokeWidth="4" />
  </g>
);

const DECOR: Record<Background, ReactNode> = {
  hotel: (
    <g>
      {sign("HOTEL", accent)}
      <rect x="156" y="66" width="88" height="46" rx="4" fill={wood} />
      {[172, 200, 228].map((x) => (
        <g key={x} fill={paper}>
          <circle cx={x} cy="80" r="4" />
          <rect x={x - 1.5} y="82" width="3" height="14" />
        </g>
      ))}
    </g>
  ),
  restaurant: (
    <g>
      <path d="M200 0v34" stroke={dark} strokeWidth="3" />
      <path d="M170 58c0-16 13-26 30-26s30 10 30 26z" fill={accent} />
      <path d="M172 58h56l30 80H142z" fill={light} opacity="0.22" />
    </g>
  ),
  office: (
    <g>
      {window_(155, <path d="M6 70V40h14v30M28 70V26h16v44M56 70V46h22v24" fill={dark} opacity="0.5" />)}
    </g>
  ),
  "meeting-room": (
    <g>
      <rect x="130" y="24" width="140" height="84" rx="6" fill={paper} />
      <path d="M148 92V70h16v22zM176 92V54h16v38zM204 92V62h16v30zM232 92V42h16v50z" fill={blue} />
      <path d="M144 94h112" stroke={ink} strokeWidth="2" />
    </g>
  ),
  airport: (
    <g>
      <rect x="120" y="22" width="160" height="90" rx="8" fill={blue} opacity="0.3" />
      <path d="M150 74l60-8 22-26h10l-8 25 30-3 10-12h7l-5 17-6 8-110 9z" fill={paper} />
      <path d="M160 22v90M200 22v90M240 22v90" stroke={wall} strokeWidth="4" />
    </g>
  ),
  cafe: (
    <g>
      {sign("CAFE", orange)}
      <rect x="150" y="68" width="100" height="6" rx="3" fill={wood} />
      {[160, 188, 216].map((x) => (
        <path key={x} d={`M${x} 68v-14h18v14zm18 -12h3a4 4 0 0 1 0 8h-3`} fill={paper} />
      ))}
    </g>
  ),
  shop: (
    <g>
      {sign("SHOP", accent)}
      {[66, 100].map((y) => (
        <rect key={y} x="132" y={y + 22} width="136" height="5" rx="2" fill={wood} />
      ))}
      <g fill={orange}>
        <rect x="142" y="66" width="18" height="22" rx="3" />
        <rect x="196" y="70" width="24" height="18" rx="3" />
        <rect x="240" y="64" width="16" height="24" rx="3" />
      </g>
      <g fill={blue}>
        <rect x="168" y="74" width="20" height="14" rx="3" />
        <rect x="150" y="102" width="26" height="20" rx="3" />
        <rect x="214" y="98" width="20" height="24" rx="3" />
      </g>
    </g>
  ),
  home: (
    <g>
      {window_(
        120,
        <circle cx="66" cy="20" r="10" fill={light} />
      )}
      <rect x="232" y="42" width="44" height="34" rx="3" fill={paper} />
      <path d="M236 72l12-16 9 10 6-6 9 12z" fill={orange} />
    </g>
  ),
  street: (
    <g>
      <g fill={dark} opacity="0.55">
        <rect x="124" y="70" width="44" height="148" />
        <rect x="174" y="40" width="52" height="178" />
        <rect x="232" y="88" width="44" height="130" />
      </g>
      <g fill={light} opacity="0.85">
        {[0, 1, 2, 3].map((row) => (
          <g key={row}>
            <rect x="184" y={54 + row * 26} width="10" height="12" />
            <rect x="206" y={54 + row * 26} width="10" height="12" />
          </g>
        ))}
      </g>
    </g>
  ),
};

export function Backdrop({ background }: { background: Background }) {
  return (
    <g>
      <rect width="400" height="260" fill={wall} />
      <rect y="218" width="400" height="42" fill={dark} opacity={background === "street" ? 0.85 : 0.5} />
      {DECOR[background]}
    </g>
  );
}
