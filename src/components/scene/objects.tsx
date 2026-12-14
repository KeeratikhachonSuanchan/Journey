import type { ReactNode } from "react";
import type { ObjectId } from "../../lib/patterns/scene";

const wood = "var(--scene-wood)";
const paper = "var(--scene-paper)";
const ink = "var(--scene-ink)";
const skin = "var(--scene-skin)";
const primary = "var(--primary)";
const teal = "var(--chart-2)";
const red = "var(--chart-3)";
const purple = "var(--chart-4)";
const blue = "var(--chart-5)";
const gray = "var(--muted-foreground)";

const wheel = (cx: number) => (
  <g>
    <circle cx={cx} cy="-8" r="8" fill={ink} />
    <circle cx={cx} cy="-8" r="3" fill={gray} />
  </g>
);

// Each object sits on y = 0, centred on x = 0, inside an 80x80 box.
export const OBJECT_ART: Record<ObjectId, ReactNode> = {
  suitcase: (
    <g>
      <path d="M-12 -54v-12h24v12" stroke={gray} strokeWidth="4" fill="none" />
      <rect x="-24" y="-56" width="48" height="52" rx="8" fill={red} />
      <path d="M-12 -54v48M12 -54v48" stroke={paper} strokeWidth="3" opacity="0.5" />
      <circle cx="-14" cy="-2" r="4" fill={ink} />
      <circle cx="14" cy="-2" r="4" fill={ink} />
    </g>
  ),
  key: (
    <g fill="none" stroke={primary} strokeWidth="8" strokeLinecap="round">
      <circle cx="-20" cy="-36" r="14" />
      <path d="M-6 -36h40M22 -36v14M34 -36v10" />
    </g>
  ),
  bed: (
    <g>
      <path d="M-38 0v-58" stroke={wood} strokeWidth="6" />
      <rect x="-36" y="-30" width="74" height="18" rx="4" fill={blue} />
      <rect x="-32" y="-42" width="24" height="12" rx="6" fill={paper} />
      <path d="M-36 -12h74M36 -12v12M-34 -12v12" stroke={wood} strokeWidth="6" />
    </g>
  ),
  table: (
    <g>
      <rect x="-40" y="-46" width="80" height="10" rx="5" fill={wood} />
      <path d="M0 -36v34M-18 -2h36" stroke={wood} strokeWidth="7" strokeLinecap="round" />
    </g>
  ),
  chair: (
    <path d="M-18 -70v70M-18 -34h36v34" stroke={wood} strokeWidth="8" fill="none" strokeLinecap="round" />
  ),
  plate: (
    <g>
      <ellipse cy="-20" rx="34" ry="12" fill={paper} />
      <ellipse cy="-21" rx="20" ry="7" fill="none" stroke={gray} strokeWidth="2" />
      <path d="M-40 -36v34M40 -36v34" stroke={gray} strokeWidth="4" strokeLinecap="round" />
    </g>
  ),
  food: (
    <g>
      <path d="M-30 -18a30 26 0 0 1 60 0z" fill={primary} />
      <rect x="-36" y="-18" width="72" height="8" rx="4" fill={paper} />
      <path className="scene-steam" d="M-10 -50q-8-9 0-18M10 -50q8-9 0-18" stroke={gray} strokeWidth="3" fill="none" />
    </g>
  ),
  cup: (
    <g>
      <rect x="-18" y="-38" width="32" height="36" rx="6" fill={red} />
      <path d="M14 -30h6a9 9 0 0 1 0 18h-6" stroke={red} strokeWidth="6" fill="none" />
      <path className="scene-steam" d="M-2 -46q-8-9 0-18" stroke={gray} strokeWidth="3" fill="none" />
    </g>
  ),
  laptop: (
    <g>
      <rect x="-28" y="-56" width="56" height="40" rx="4" fill={gray} />
      <rect x="-23" y="-51" width="46" height="30" fill={blue} />
      <path d="M-38 -10h76l-6-8h-64z" fill={gray} />
    </g>
  ),
  phone: (
    <g>
      <rect x="-19" y="-70" width="38" height="68" rx="8" fill={ink} />
      <rect x="-15" y="-62" width="30" height="50" rx="2" fill={teal} />
      <circle cy="-7" r="3" fill={gray} />
    </g>
  ),
  calendar: (
    <g>
      <rect x="-32" y="-68" width="64" height="62" rx="6" fill={paper} />
      <path d="M-32 -52v-10a6 6 0 0 1 6-6h52a6 6 0 0 1 6 6v10z" fill={blue} />
      {[-20, -4, 12].map((x) => (
        <g key={x} fill={gray}>
          <rect x={x} y="-44" width="9" height="9" rx="2" />
          <rect x={x} y="-28" width="9" height="9" rx="2" />
        </g>
      ))}
      <rect x="-4" y="-28" width="9" height="9" rx="2" fill={primary} />
    </g>
  ),
  clock: (
    <g>
      <circle cy="-40" r="32" fill={paper} stroke={primary} strokeWidth="6" />
      <path d="M0 -60v20l15 9" stroke={ink} strokeWidth="5" fill="none" strokeLinecap="round" />
    </g>
  ),
  document: (
    <g>
      <path d="M-24 -70h34l14 14v54h-48z" fill={paper} />
      <path d="M10 -70v14h14" fill={gray} />
      <path d="M-15 -46h30M-15 -34h30M-15 -22h20" stroke={ink} strokeWidth="3" opacity="0.6" />
    </g>
  ),
  money: (
    <g>
      <rect x="-34" y="-46" width="68" height="36" rx="5" fill={teal} />
      <circle cy="-28" r="11" fill={paper} />
      <path d="M-28 -10h68v-28" stroke={teal} strokeWidth="4" fill="none" opacity="0.6" />
    </g>
  ),
  card: (
    <g>
      <rect x="-34" y="-52" width="68" height="44" rx="7" fill={purple} />
      <rect x="-34" y="-42" width="68" height="9" fill={ink} />
      <rect x="-26" y="-24" width="18" height="9" rx="2" fill={primary} />
    </g>
  ),
  ticket: (
    <g>
      <path d="M-36 -48h72v12a7 7 0 0 0 0 14v12h-72v-12a7 7 0 0 0 0-14z" fill={primary} />
      <path d="M12 -46v34" stroke={ink} strokeWidth="3" strokeDasharray="4 4" />
      <path d="M-24 -36h24M-24 -24h16" stroke={ink} strokeWidth="4" />
    </g>
  ),
  passport: (
    <g>
      <rect x="-25" y="-68" width="50" height="66" rx="6" fill={red} />
      <g fill="none" stroke={paper} strokeWidth="3">
        <circle cy="-42" r="12" />
        <path d="M-12 -42h24M0 -54v24M-12 -16h24" />
      </g>
    </g>
  ),
  plane: (
    <g className="scene-bob">
      <path d="M-38 -32h50l18-20h9l-7 21c8 1 8 11 0 12l-84 3c-8-4-6-12 2-13z" fill={paper} />
      <path d="M-8 -22l-14 20h12l26-21zM-34 -30l-6-16h8l12 15z" fill={blue} />
    </g>
  ),
  taxi: (
    <g>
      <path d="M-38 -10v-20l10-4 10-18h34l12 18 10 4v20z" fill={primary} />
      <path d="M-14 -46l-7 13h17v-13zM2 -46v13h19l-9-13z" fill={blue} />
      <rect x="-9" y="-62" width="18" height="9" rx="2" fill={paper} />
      {wheel(-22)}
      {wheel(22)}
    </g>
  ),
  bus: (
    <g>
      <rect x="-39" y="-66" width="78" height="56" rx="9" fill={teal} />
      {[-32, -12, 8].map((x) => (
        <rect key={x} x={x} y="-56" width="16" height="20" rx="3" fill={paper} />
      ))}
      <rect x="28" y="-56" width="8" height="38" fill={paper} />
      {wheel(-22)}
      {wheel(18)}
    </g>
  ),
  map: (
    <g>
      <path d="M-36 -58l24 8 24-8 24 8v46l-24-8-24 8-24-8z" fill={paper} />
      <path d="M-12 -50v46M12 -58v46" stroke={gray} strokeWidth="2" />
      <path d="M-28 -22q20-26 30-6t24-18" stroke={red} strokeWidth="3" strokeDasharray="5 4" fill="none" />
    </g>
  ),
  bag: (
    <g>
      <path d="M-14 -44v-8a14 14 0 0 1 28 0v8" stroke={purple} strokeWidth="6" fill="none" />
      <path d="M-28 -44h56l6 42h-68z" fill={purple} />
    </g>
  ),
  box: (
    <g>
      <rect x="-30" y="-48" width="60" height="46" rx="3" fill={wood} />
      <path d="M-30 -48l10-14h40l10 14z" fill={skin} />
      <rect x="-7" y="-62" width="14" height="30" fill={paper} opacity="0.7" />
    </g>
  ),
  book: (
    <g>
      <path d="M0 -44q-18-12-36-4v40q18-8 36 4 18-12 36-4v-40q-18-8-36 4z" fill={paper} />
      <path d="M0 -44v40" stroke={gray} strokeWidth="3" />
      <path d="M-28 -34q10-3 20 2M8 -32q10-5 20-2M-28 -22q10-3 20 2" stroke={blue} strokeWidth="3" fill="none" />
    </g>
  ),
  screen: (
    <g>
      <rect x="-39" y="-74" width="78" height="52" rx="5" fill={ink} />
      <rect x="-33" y="-68" width="66" height="40" fill={blue} />
      <path d="M0 -22v18M-18 -3h36" stroke={gray} strokeWidth="6" strokeLinecap="round" />
    </g>
  ),
  chart: (
    <g>
      <rect x="-36" y="-70" width="72" height="68" rx="6" fill={paper} />
      <path d="M-24 -14v-16M-8 -14v-26M8 -14v-20M24 -14v-40" stroke={teal} strokeWidth="9" />
      <path d="M-32 -12h64" stroke={ink} strokeWidth="2" />
    </g>
  ),
  umbrella: (
    <g>
      <path d="M-36 -40a36 32 0 0 1 72 0q-9-8-18 0-9-8-18 0-9-8-18 0-9-8-18 0z" fill={blue} />
      <path d="M0 -40v30a7 7 0 0 1-14 0" stroke={gray} strokeWidth="5" fill="none" strokeLinecap="round" />
    </g>
  ),
  medicine: (
    <g>
      <rect x="-18" y="-66" width="36" height="12" rx="3" fill={gray} />
      <rect x="-24" y="-54" width="48" height="52" rx="8" fill={paper} />
      <path d="M-4 -42h8v10h10v8h-10v10h-8v-10h-10v-8h10z" fill={red} />
    </g>
  ),
  gift: (
    <g>
      <rect x="-28" y="-42" width="56" height="40" rx="3" fill={purple} />
      <rect x="-32" y="-52" width="64" height="12" rx="3" fill={purple} />
      <rect x="-5" y="-52" width="10" height="50" fill={primary} />
      <path d="M0 -52q-20-22-22-6t22 6q20-22 22-6t-22 6" fill="none" stroke={primary} strokeWidth="5" />
    </g>
  ),
  door: (
    <g>
      <rect x="-26" y="-80" width="52" height="78" rx="3" fill={wood} />
      <rect x="-18" y="-72" width="36" height="28" rx="2" fill={paper} opacity="0.25" />
      <circle cx="16" cy="-36" r="4" fill={primary} />
    </g>
  ),
};
