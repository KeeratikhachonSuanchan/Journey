// Upserts pattern-data/patterns.json into the pattern tables. Never deletes, so
// review progress (keyed by these ids) survives re-runs.
//
//   npm run patterns:seed -- --check   (validate only, writes nothing)
//   npm run patterns:seed
import { sql } from "drizzle-orm";
import { connect, readCards, readPatterns } from "./load";
import { validatePatterns, type Pattern } from "../../src/lib/patterns/content";
import { sentencePatterns, patternSentences } from "../../src/db/schema";

async function main() {
  const checkOnly = process.argv.includes("--check");
  const patterns = readPatterns() as Pattern[];
  const { client, db } = connect();

  try {
    const errors = validatePatterns(patterns, await readCards(db), { written: new Set(patterns.map((p) => p.id)) });
    if (errors.length > 0) throw new Error(`invalid content:\n  ${errors.join("\n  ")}`);
    console.log(`Validated ${patterns.length} patterns.`);
    if (checkOnly || patterns.length === 0) return;

    await db.transaction(async (tx) => {
      await tx
        .insert(sentencePatterns)
        .values(
          patterns.map(({ id, frame, topic, level }) => ({
            id,
            frame,
            topic,
            level,
            sortOrder: Number(id.slice(1)),
          }))
        )
        .onConflictDoUpdate({
          target: sentencePatterns.id,
          set: {
            frame: sql`excluded.frame`,
            topic: sql`excluded.topic`,
            level: sql`excluded.level`,
            sortOrder: sql`excluded.sort_order`,
          },
        });

      await tx
        .insert(patternSentences)
        .values(
          patterns.flatMap((p) => p.sentences.map((s, i) => ({ ...s, patternId: p.id, position: i + 1 })))
        )
        .onConflictDoUpdate({
          target: patternSentences.id,
          set: {
            en: sql`excluded.en`,
            th: sql`excluded.th`,
            slots: sql`excluded.slots`,
            vocabCardIds: sql`excluded.vocab_card_ids`,
            scene: sql`excluded.scene`,
          },
        });
    });
    console.log("Seeded.");
  } finally {
    await client.end();
  }
}

main().catch((e) => {
  console.error("patterns:seed failed:", e.message ?? e);
  process.exit(1);
});
