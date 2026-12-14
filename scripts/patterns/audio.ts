// Records one mp3 per sentence with ElevenLabs. Only missing or edited
// sentences are sent again.
//
//   npm run patterns:audio -- --dry-run   (counts characters, calls nothing)
//   npm run patterns:audio
import { createHash } from "crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "fs";
import { join } from "path";
import { AUDIO_DIR, readPatterns } from "./load";
import type { Pattern } from "../../src/lib/patterns/content";

const MODEL = "eleven_multilingual_v2";
const MANIFEST = join(AUDIO_DIR, "manifest.json");

async function main() {
  const dryRun = process.argv.includes("--dry-run");
  const voice = process.env.ELEVENLABS_ENGLISH_VOICE_ID ?? "";
  const key = process.env.ELEVENLABS_API_KEY ?? "";
  if (!dryRun && (!voice || !key)) throw new Error("set ELEVENLABS_API_KEY and ELEVENLABS_ENGLISH_VOICE_ID in .env.local");

  const manifest: Record<string, string> = existsSync(MANIFEST) ? JSON.parse(readFileSync(MANIFEST, "utf-8")) : {};
  const todo = (readPatterns() as Pattern[])
    .flatMap((p) => p.sentences)
    .map((s) => ({ id: s.id, text: s.en, hash: createHash("sha256").update(`${voice}|${MODEL}|${s.en}`).digest("hex") }))
    .filter((s) => manifest[s.id] !== s.hash || !existsSync(join(AUDIO_DIR, `${s.id}.mp3`)));

  console.log(`${todo.length} sentences to record, ${todo.reduce((n, s) => n + s.text.length, 0)} characters.`);
  if (dryRun) return;

  mkdirSync(AUDIO_DIR, { recursive: true });
  for (const s of todo) {
    const response = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voice}?output_format=mp3_44100_64`, {
      method: "POST",
      headers: { "xi-api-key": key, "Content-Type": "application/json" },
      body: JSON.stringify({ text: s.text, model_id: MODEL }),
    });
    if (!response.ok) throw new Error(`${s.id}: ElevenLabs ${response.status} ${await response.text()}`);
    writeFileSync(join(AUDIO_DIR, `${s.id}.mp3`), Buffer.from(await response.arrayBuffer()));
    manifest[s.id] = s.hash;
    writeFileSync(MANIFEST, JSON.stringify(manifest, null, 2) + "\n");
    console.log(`  ${s.id}`);
  }
}

main().catch((e) => {
  console.error("patterns:audio failed:", e.message ?? e);
  process.exit(1);
});
