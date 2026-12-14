import { test } from "node:test";
import assert from "node:assert/strict";
import { renderToStaticMarkup } from "react-dom/server";
import { SceneArt } from "./scene";
import { BACKGROUNDS, OBJECTS, POSES, BADGES, type Scene } from "../../lib/patterns/scene";

const render = (scene: Scene) => renderToStaticMarkup(<SceneArt scene={scene} label="a scene" />);
const empty = render({ background: "office", items: [] });

test("renders a labelled image", () => {
  assert.match(empty, /^<svg[^>]*viewBox="0 0 400 260"/);
  assert.match(empty, /role="img"/);
  assert.match(empty, /aria-label="a scene"/);
});

test("every background draws something different", () => {
  const drawn = BACKGROUNDS.map((background) => render({ background, items: [] }));
  assert.equal(new Set(drawn).size, BACKGROUNDS.length);
});

test("every object, pose and badge adds to the picture", () => {
  const items: Scene["items"] = [
    ...OBJECTS.map((id) => ({ kind: "object" as const, id, slot: "center" as const })),
    ...POSES.map((pose) => ({ kind: "person" as const, pose, color: "teal" as const, slot: "center" as const })),
    ...BADGES.map((badge) => ({ kind: "badge" as const, badge, value: "2", slot: "top-left" as const })),
  ];
  const drawn = items.map((item) => render({ background: "office", items: [item] }));
  drawn.forEach((markup, i) => assert.ok(markup.length > empty.length + 40, JSON.stringify(items[i])));
  assert.equal(new Set(drawn).size, items.length);
});

test("a badge shows its value", () => {
  const markup = render({ background: "office", items: [{ kind: "badge", badge: "day", value: "FRI", slot: "top-right" }] });
  assert.match(markup, />FRI</);
});
