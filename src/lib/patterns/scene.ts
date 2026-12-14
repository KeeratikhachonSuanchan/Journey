// The vocabulary a scene is described in. Content carries only these ids and
// slots — never markup — and src/components/scene draws them.
import { z } from "zod";

export const BACKGROUNDS = [
  "hotel", "restaurant", "office", "meeting-room", "airport", "cafe", "shop", "home", "street",
] as const;

export const OBJECTS = [
  "suitcase", "key", "bed", "table", "chair", "plate", "food", "cup", "laptop", "phone",
  "calendar", "clock", "document", "money", "card", "ticket", "passport", "plane", "taxi", "bus",
  "map", "bag", "box", "book", "screen", "chart", "umbrella", "medicine", "gift", "door",
] as const;

export const POSES = ["stand", "sit", "talk", "point", "walk"] as const;
export const PERSON_COLORS = ["teal", "blue", "purple", "red"] as const;
export const BADGES = ["number", "day", "time", "nights"] as const;

export const SLOTS = [
  "left", "center", "right", "front-left", "front-right", "top-left", "top-right",
] as const;

const personSchema = z.object({
  kind: z.literal("person"),
  pose: z.enum(POSES),
  color: z.enum(PERSON_COLORS),
  slot: z.enum(["left", "center", "right"]),
});

const objectSchema = z.object({
  kind: z.literal("object"),
  id: z.enum(OBJECTS),
  slot: z.enum(["left", "center", "right", "front-left", "front-right"]),
});

const badgeSchema = z.object({
  kind: z.literal("badge"),
  badge: z.enum(BADGES),
  value: z.string().min(1).max(8),
  slot: z.enum(["top-left", "top-right"]),
});

export const sceneSchema = z.object({
  background: z.enum(BACKGROUNDS),
  items: z
    .array(z.discriminatedUnion("kind", [personSchema, objectSchema, badgeSchema]))
    .min(1)
    .max(5)
    // One item per slot is what keeps generated scenes from overlapping.
    .refine((items) => new Set(items.map((i) => i.slot)).size === items.length, {
      message: "two items use the same slot",
    }),
});

export type Scene = z.infer<typeof sceneSchema>;
export type SceneItem = Scene["items"][number];
export type Background = Scene["background"];
export type ObjectId = (typeof OBJECTS)[number];
export type Pose = (typeof POSES)[number];
export type PersonColor = (typeof PERSON_COLORS)[number];
export type BadgeKind = (typeof BADGES)[number];
export type Slot = (typeof SLOTS)[number];
