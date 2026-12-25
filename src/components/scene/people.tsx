import type { Pose, PersonColor } from "../../lib/patterns/scene";

// The names are permanent ids in the content; the colours follow the palette.
const SHIRT: Record<PersonColor, string> = {
  teal: "var(--chart-2)",
  blue: "var(--chart-5)",
  purple: "var(--chart-4)",
  red: "var(--chart-3)",
};
const skin = "var(--scene-skin)";
const hair = "var(--scene-hair)";
const ink = "var(--scene-ink)";

// Drawn around x = 0 with the feet at y = 0, staying within x -40..40.
export function Person({ pose, color }: { pose: Pose; color: PersonColor }) {
  const shirt = SHIRT[color];
  const drop = pose === "sit" ? 20 : 0;
  const arm = { stroke: shirt, strokeWidth: 12, fill: "none", strokeLinecap: "round" as const };

  return (
    <g>
      {pose === "sit" && <path d="M-26 -70v70M-26 -34h44v34" stroke="var(--scene-wood)" strokeWidth="7" fill="none" />}
      <g stroke={ink} strokeWidth="14" strokeLinecap="round" fill="none">
        {pose === "walk" && <path d="M-6 -52L-22 -6M8 -52L24 -6" />}
        {pose === "sit" && <path d="M-6 -36h28v30M-12 -36h26v30" />}
        {pose !== "walk" && pose !== "sit" && <path d="M-11 -52v46M11 -52v46" />}
      </g>
      <g transform={`translate(0 ${drop})`}>
        <path d="M-24 -48v-40c0-18 11-28 24-28s24 10 24 28v40z" fill={shirt} />
        {pose === "point" ? <path d="M16 -92L36 -122" {...arm} /> : <path d="M18 -90q14 16 12 34" {...arm} />}
        <path d="M-18 -90q-14 16 -12 34" {...arm} />
        <circle cy="-136" r="21" fill={skin} />
        <path d="M-22 -134c-4-22 9-31 23-31s26 10 21 29c-10 0-20-5-27-12-3 7-8 11-17 14z" fill={hair} />
        <circle cx="-4" cy="-135" r="2.3" fill={ink} />
        <circle cx="9" cy="-135" r="2.3" fill={ink} />
        {pose === "talk" ? (
          <>
            <ellipse cx="3" cy="-124" rx="4" ry="4.5" fill={ink} />
            <g fill="var(--scene-paper)" className="scene-bob">
              <ellipse cx="28" cy="-158" rx="12" ry="9" />
              <path d="M20 -154l-4 9 10-5z" />
            </g>
          </>
        ) : (
          <path d="M-4 -126q6 5 13 0" stroke={ink} strokeWidth="2" fill="none" strokeLinecap="round" />
        )}
      </g>
    </g>
  );
}
