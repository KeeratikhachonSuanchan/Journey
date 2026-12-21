// Records one mp3 per word with ElevenLabs: the user's own words first, then
// Oxford 3000, then the rest, so a run cut short by credits has the words that
// matter most. Only missing or changed words are sent again.
//
//   npm run vocab:audio -- --dry-run          (counts characters, calls nothing)
//   npm run vocab:audio -- --ids c001,c0274   (only these cards)
//   npm run vocab:audio -- --preferred        (only the user's own and Oxford words)
//   npm run vocab:audio
import { createHash } from "crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "fs";
import { join } from "path";
import { connect, readCards } from "../patterns/load";
import { audioOrder, spokenText } from "../../src/lib/word-audio";

const MODEL = "eleven_v4_turbo";
/** ElevenLabs credits per character on MODEL. */
const RATE = 0.5;
const PARALLEL = 3;
const AUDIO_DIR = join(__dirname, "..", "..", "public", "audio", "words");
const MANIFEST = join(AUDIO_DIR, "manifest.json");

async function record(text: string, voice: string, key: string): Promise<Buffer> {
  for (let attempt = 1; ; attempt++) {
    const response = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voice}?output_format=mp3_44100_64`, {
      method: "POST",
      headers: { "xi-api-key": key, "Content-Type": "application/json" },
      body: JSON.stringify({ text, model_id: MODEL }),
    });
    if (response.ok) return Buffer.from(await response.arrayBuffer());
    const body = await response.text();
    // Busy or too many at once: wait and retry. Anything else, such as no credits left, stops the run.
    if ((response.status !== 429 && response.status < 500) || attempt === 4) {
      throw new Error(`ElevenLabs ${response.status} ${body}`);
    }
    await new Promise((resolve) => setTimeout(resolve, attempt * 3000));
  }
}

async function main() {
  const dryRun = process.argv.includes("--dry-run");
  const idsArg = process.argv.find((_, i) => process.argv[i - 1] === "--ids");
  const only = idsArg ? new Set(idsArg.split(",")) : null;
  const preferredOnly = process.argv.includes("--preferred");
  const voice = process.env.ELEVENLABS_ENGLISH_VOICE_ID ?? "";
  const key = process.env.ELEVENLABS_API_KEY ?? "";
  if (!dryRun && (!voice || !key)) throw new Error("set ELEVENLABS_API_KEY and ELEVENLABS_ENGLISH_VOICE_ID in .env.local");

  const { client, db } = connect();
  const cards = await readCards(db);
  await client.end();

  const manifest: Record<string, string> = existsSync(MANIFEST) ? JSON.parse(readFileSync(MANIFEST, "utf-8")) : {};
  const todo = audioOrder(cards)
    .filter((c) => !only || only.has(c.id))
    .filter((c) => !preferredOnly || c.source === "user" || c.oxford)
    .map((c) => {
      const text = spokenText(c);
      const group = c.source === "user" ? "your own" : c.oxford ? "Oxford" : "other";
      return { id: c.id, text, group, hash: createHash("sha256").update(`${voice}|${MODEL}|${text}`).digest("hex") };
    })
    .filter((w) => manifest[w.id] !== w.hash || !existsSync(join(AUDIO_DIR, `${w.id}.mp3`)));

  const credits = (words: typeof todo) => Math.ceil(words.reduce((n, w) => n + w.text.length, 0) * RATE);
  console.log(`${todo.length} words to record on ${MODEL}, about ${credits(todo)} credits.`);
  for (const group of ["your own", "Oxford", "other"]) {
    const part = todo.filter((w) => w.group === group);
    if (part.length) console.log(`  ${group}: ${part.length} words, about ${credits(part)} credits`);
  }
  if (dryRun || !todo.length) return;

  mkdirSync(AUDIO_DIR, { recursive: true });
  const save = () => {
    const sorted = Object.entries(manifest).sort(([a], [b]) => a.localeCompare(b, "en", { numeric: true }));
    writeFileSync(MANIFEST, JSON.stringify(Object.fromEntries(sorted), null, 2) + "\n");
  };
  process.on("SIGINT", () => {
    save();
    process.exit(130);
  });

  let next = 0;
  let done = 0;
  // Set inside the workers, so TypeScript must not narrow it to null here.
  let stopped = null as Error | null;
  async function worker() {
    while (!stopped && next < todo.length) {
      const word = todo[next++];
      try {
        writeFileSync(join(AUDIO_DIR, `${word.id}.mp3`), await record(word.text, voice, key));
        manifest[word.id] = word.hash;
        if (++done % 50 === 0) {
          save();
          console.log(`  ${done}/${todo.length}`);
        }
      } catch (e) {
        stopped ??= e instanceof Error ? e : new Error(String(e));
      }
    }
  }
  await Promise.all(Array.from({ length: PARALLEL }, worker));
  save();
  if (stopped) throw new Error(`${done} recorded, ${todo.length - done} left. ${stopped.message}`);
  console.log(`${done} recorded.`);
}

main().catch((e) => {
  console.error("vocab:audio failed:", e.message ?? e);
  process.exit(1);
});
