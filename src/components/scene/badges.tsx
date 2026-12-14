import type { ReactNode } from "react";
import type { BadgeKind } from "../../lib/patterns/scene";

const ink = "var(--scene-ink)";
const accent = "var(--chart-4)";

const ICON: Record<BadgeKind, ReactNode> = {
  number: <path d="M-7 -8h16M-9 6h16M-2 -14l-5 28M9 -14l-5 28" stroke={accent} strokeWidth="3" strokeLinecap="round" />,
  day: (
    <g>
      <rect x="-12" y="-11" width="24" height="23" rx="3" fill="none" stroke={accent} strokeWidth="3" />
      <path d="M-12 -4h24M-6 -15v7M6 -15v7" stroke={accent} strokeWidth="3" />
    </g>
  ),
  time: (
    <g fill="none" stroke={accent} strokeWidth="3" strokeLinecap="round">
      <circle r="12" />
      <path d="M0 -6v6l5 3" />
    </g>
  ),
  nights: <path d="M-2 -13a13 13 0 1 0 14 19 11 11 0 0 1-14-19z" fill={accent} />,
};

// A 92x44 card centred on (0, 0).
export function Badge({ kind, value }: { kind: BadgeKind; value: string }) {
  return (
    <g className="scene-bob">
      <rect x="-46" y="-22" width="92" height="44" rx="10" fill="var(--scene-paper)" />
      <g transform="translate(-27 0)">{ICON[kind]}</g>
      <text
        x="15"
        y="6"
        textAnchor="middle"
        fontSize={value.length > 4 ? 12 : 18}
        fontWeight="700"
        fill={ink}
      >
        {value}
      </text>
    </g>
  );
}
