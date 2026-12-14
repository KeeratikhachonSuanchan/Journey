import { Backdrop } from "./backgrounds";
import { Person } from "./people";
import { OBJECT_ART } from "./objects";
import { Badge } from "./badges";
import type { Scene, SceneItem, Slot } from "../../lib/patterns/scene";

// Fixed anchors are what guarantee items never overlap: main slots are 120
// apart and hold art at most 84 wide, front slots sit in the gaps at 0.45x.
const ANCHORS: Record<Slot, { x: number; y: number; scale: number }> = {
  left: { x: 80, y: 232, scale: 1.05 },
  center: { x: 200, y: 232, scale: 1.05 },
  right: { x: 320, y: 232, scale: 1.05 },
  "front-left": { x: 140, y: 253, scale: 0.45 },
  "front-right": { x: 260, y: 253, scale: 0.45 },
  "top-left": { x: 58, y: 34, scale: 1 },
  "top-right": { x: 342, y: 34, scale: 1 },
};

function art(item: SceneItem) {
  if (item.kind === "person") return <Person pose={item.pose} color={item.color} />;
  if (item.kind === "badge") return <Badge kind={item.badge} value={item.value} />;
  return OBJECT_ART[item.id];
}

export function SceneArt({ scene, label }: { scene: Scene; label: string }) {
  return (
    <svg viewBox="0 0 400 260" role="img" aria-label={label} className="block h-auto w-full">
      <Backdrop background={scene.background} />
      {scene.items.map((item) => {
        const { x, y, scale } = ANCHORS[item.slot];
        return (
          <g key={item.slot} transform={`translate(${x} ${y}) scale(${scale})`}>
            {art(item)}
          </g>
        );
      })}
    </svg>
  );
}
