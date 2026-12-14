// Everything that must be true before seeding: content rules, vocabulary ids,
// and an audio file for every sentence.
//
//   npm run patterns:check
import { existsSync, statSync } from "fs";
import { join } from "path";
import { AUDIO_DIR, connect, readCards, readPatterns } from "./load";
import { validatePatterns, type Pattern } from "../../src/lib/patterns/content";

async function main() {
  const patterns = readPatterns() as Pattern[];
  const { client, db } = connect();
  const cards = await readCards(db).finally(() => client.end());

  const errors = validatePatterns(patterns, cards);
  const sentences = errors.length === 0 ? patterns.flatMap((p) => p.sentences) : [];
  for (const s of sentences) {
    const file = join(AUDIO_DIR, `${s.id}.mp3`);
    if (!existsSync(file) || statSync(file).size === 0) errors.push(`${s.id}: no audio`);
  }

  const used = new Set(sentences.flatMap((s) => s.vocabCardIds));
  console.log(`${patterns.length} patterns, ${sentences.length} sentences, ${used.size}/${cards.length} vocabulary words used.`);
  if (errors.length > 0) throw new Error(`\n  ${errors.join("\n  ")}`);
  console.log("OK");
}

main().catch((e) => {
  console.error("patterns:check failed:", e.message ?? e);
  process.exit(1);
});
