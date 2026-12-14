// Writes new sentence patterns with Claude and appends them to
// pattern-data/patterns.json. Existing patterns are never rewritten, so their
// ids (and the review progress keyed by them) stay put.
//
//   npm run patterns:generate -- --count 5     (--count is the total wanted)
import { writeFileSync } from "fs";
import Anthropic from "@anthropic-ai/sdk";
import { z } from "zod";
import { connect, readCards, readPatterns, PATTERNS_FILE } from "./load";
import { validatePatterns, type Pattern } from "../../src/lib/patterns/content";
import { BACKGROUNDS, OBJECTS, POSES, PERSON_COLORS, BADGES } from "../../src/lib/patterns/scene";

const BATCH = 5;

// Looser than patternSchema on purpose: length limits are checked per pattern
// afterwards, so one bad pattern doesn't throw away the whole batch.
const slot = z.enum(["left", "center", "right", "front-left", "front-right"]);
const item = z.union([
  z.object({ kind: z.literal("person"), pose: z.enum(POSES), color: z.enum(PERSON_COLORS), slot: z.enum(["left", "center", "right"]) }),
  z.object({ kind: z.literal("object"), id: z.enum(OBJECTS), slot }),
  z.object({ kind: z.literal("badge"), badge: z.enum(BADGES), value: z.string(), slot: z.enum(["top-left", "top-right"]) }),
]);
const outputSchema = z.object({
  patterns: z.array(
    z.object({
      frame: z.string(),
      topic: z.enum(["work", "travel", "smalltalk"]),
      level: z.enum(["A2", "B1"]),
      sentences: z.array(
        z.object({
          en: z.string(),
          th: z.string(),
          slots: z.array(z.string()),
          vocabCardIds: z.array(z.string()),
          scene: z.object({ background: z.enum(BACKGROUNDS), items: z.array(item) }),
        })
      ),
    })
  ),
});

const INSTRUCTIONS = `You write sentence patterns for a Thai adult learning spoken English (A2 moving to B1), for talking with foreign colleagues, travelling and everyday small talk, ahead of a move to New Zealand.

A pattern is a frame with one or two blanks written as ___, plus exactly six sentences that fill it.

Rules:
- The frame is something a person really says, and works with all six fillings.
- "en" is exactly the frame with each ___ replaced, in order, by the entries of "slots". Check spelling, spacing and punctuation character by character.
- "th" is natural spoken Thai, the way a Thai person would actually say it. The learner is a man: every "th" ends with ครับ (never ค่ะ or คะ), and "I" is ผม, never ฉัน.
- Every sentence uses at least one word from the vocabulary list inside a slot (the word itself or its plural, not another form). List the ids of those words in "vocabCardIds". Prefer the ids starting with "u" (the learner's own words) whenever they fit naturally.
- The first sentence is the model the learner sees first: the clearest, most typical one.
- The six sentences differ in meaning, not just in a number.
- Spread the topics across work, travel and smalltalk.

Scene: a flat illustration shown with the answer. It must make this particular sentence recognisable, so choose what differs between the six sentences.
- 1 to 5 items, each in a different slot.
- People only in left, center or right. Objects in left, center, right, front-left or front-right (front slots are drawn small). Badges only in top-left or top-right.
- Badge "value" is at most 8 characters ("4", "FRI", "7:30 pm", "×2").`;

// Sent as raw JSON Schema: the SDK 0.112 zod helper demotes enum/const to
// descriptions, so the API would not enforce which parts exist.
const { $schema, ...jsonSchema } = z.toJSONSchema(outputSchema);
void $schema;

async function main() {
  const flag = process.argv.indexOf("--count");
  const target = Number(process.argv[flag + 1]);
  if (flag === -1 || !Number.isInteger(target) || target < 1) throw new Error("usage: --count <total patterns wanted>");

  const patterns = readPatterns() as Pattern[];
  if (patterns.length >= target) {
    console.log(`Already have ${patterns.length} patterns; nothing to do.`);
    return;
  }

  const { client, db } = connect();
  const cards = await readCards(db).finally(() => client.end());
  const wordList = cards
    .filter((c) => c.source === "user" || c.level === "A2" || c.level === "B1")
    .sort((a, b) => Number(b.source === "user") - Number(a.source === "user") || a.id.localeCompare(b.id))
    .map((c) => `${c.id} ${c.word}`)
    .join("\n");

  const anthropic = new Anthropic();
  let emptyBatches = 0;

  while (patterns.length < target) {
    const wanted = Math.min(BATCH, target - patterns.length);
    const existing = patterns.map((p) => p.frame).join("\n") || "(none)";

    const response = await anthropic.beta.messages
      .stream({
        model: "claude-opus-5-5",
        max_tokens: 32000,
        betas: ["server-side-fallback-2026-07-01"],
        fallbacks: [{ model: "claude-opus-4-8" }],
        output_config: { effort: "medium", format: { type: "json_schema", schema: jsonSchema } },
        system: [
          { type: "text", text: `${INSTRUCTIONS}\n\nVocabulary list (id word):\n${wordList}`, cache_control: { type: "ephemeral" } },
        ],
        messages: [
          { role: "user", content: `Write ${wanted} new patterns. Do not repeat or closely paraphrase these frames:\n${existing}` },
        ],
      })
      .finalMessage();

    if (response.stop_reason !== "end_turn") throw new Error(`generation stopped: ${response.stop_reason}`);
    const text = response.content.flatMap((b) => (b.type === "text" ? [b.text] : [])).join("");
    const output = JSON.parse(text) as z.infer<typeof outputSchema>;

    let added = 0;
    for (const draft of output.patterns.slice(0, wanted)) {
      const next = Math.max(0, ...patterns.map((p) => Number(p.id.slice(1)))) + 1;
      const id = `p${String(next).padStart(3, "0")}`;
      const candidate = { id, ...draft, sentences: draft.sentences.map((s, i) => ({ id: `${id}-s${i + 1}`, ...s })) };
      const errors = validatePatterns([...patterns, candidate], cards, { written: new Set(patterns.map((p) => p.id)) });
      if (errors.length > 0) {
        console.warn(`Dropped "${draft.frame}":\n  ${errors.join("\n  ")}`);
        continue;
      }
      patterns.push(candidate as Pattern);
      added += 1;
    }

    writeFileSync(PATTERNS_FILE, JSON.stringify(patterns, null, 2) + "\n");
    console.log(`${patterns.length}/${target} patterns (tokens in ${response.usage.input_tokens}, out ${response.usage.output_tokens})`);

    emptyBatches = added === 0 ? emptyBatches + 1 : 0;
    if (emptyBatches === 2) throw new Error("two batches in a row produced nothing valid; stopping");
  }
}

main().catch((e) => {
  console.error("patterns:generate failed:", e.message ?? e);
  process.exit(1);
});
