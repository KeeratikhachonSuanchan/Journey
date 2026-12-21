// Tags every list word a pattern sentence uses, frame included, so the daily
// round can quiz it. Existing tags stay; only new ones are added.
//
//   npm run patterns:retag              report what would be added
//   npm run patterns:retag -- --write   write it into pattern-data/patterns.json
import { writeFileSync } from "fs";
import { PATTERNS_FILE, connect, readCards, readPatterns } from "./load";
import { wordRegex, type Pattern } from "../../src/lib/patterns/content";
import { retagSentence, type TagExclusion } from "../../src/lib/patterns/retag";

/** Words whose meaning in the list is not what they mean in the matching sentences. */
const EXCLUSIONS: TagExclusion[] = [
  { word: "Afraid", when: /I'm afraid/i },
  { word: "Call for", when: /phone call for/i },
  { word: "Like" }, // กดไลก์, but the sentences say "I'd like", "would you like", "sounds like"
  { word: "Right", when: /, right\?|right now|right size/i }, // ขวา
  { word: "Back", when: /\bback to\b/i }, // หลัง (ร่างกาย): "get back to you"
  { word: "Book", when: /\bbook (a|an|the|two)\b/i }, // หนังสือ, not จอง
  { word: "Change", when: /\bchange (my|our|the|your)\b/i }, // เงินทอน
  { word: "Close", when: /so close/i }, // ปิด
  { word: "Cloth", when: /\bclothes\b/i }, // ผ้า, not เสื้อผ้า
  { word: "Forward", when: /looking forward/i }, // ส่งต่อ (อีเมล)
  { word: "Hold", when: /\bhold a\b/i }, // ถือ: "hold a workshop"
  { word: "Leave", when: /on leave/i }, // ออกจาก, not ลางาน
  { word: "Left", when: /\bi left\b/i }, // ซ้าย
  { word: "Light", when: /the lights/i }, // เบา (น้ำหนัก)
  { word: "Mean", when: /mean to\b/i }, // หมายถึง, not ตั้งใจ
  { word: "Minute", when: /the minutes/i }, // meeting minutes
  { word: "Minutes", when: /a few minutes/i }, // รายงานการประชุม
  { word: "New", when: /new zealand/i },
  { word: "Order", when: /out of order/i }, // สั่ง (อาหาร)
  { word: "Running", when: /running a bit/i }, // การวิ่ง
  { word: "Short", when: /short of/i }, // สั้น, not ขาด
  { word: "Watch", when: /\bwatch (a|the)\b/i }, // นาฬิกาข้อมือ
];

async function main() {
  const write = process.argv.includes("--write");
  const patterns = readPatterns() as Pattern[];
  const { client, db } = connect();
  const cards = await readCards(db).finally(() => client.end());
  const byId = new Map(cards.map((c) => [c.id, c]));
  const usedIds = () => new Set(patterns.flatMap((p) => p.sentences.flatMap((s) => s.vocabCardIds)));

  const before = usedIds();
  const added = new Map<string, { id: string; en: string }[]>();
  let tags = 0;
  for (const s of patterns.flatMap((p) => p.sentences)) {
    const next = retagSentence(s.vocabCardIds, s.en, cards, EXCLUSIONS);
    for (const cardId of next.slice(s.vocabCardIds.length)) {
      added.set(cardId, [...(added.get(cardId) ?? []), { id: s.id, en: s.en }]);
      tags++;
    }
    s.vocabCardIds = next;
  }
  const after = usedIds();

  const groups = [...added.entries()].sort(
    ([a, sa], [b, sb]) => sb.length - sa.length || byId.get(a)!.word.localeCompare(byId.get(b)!.word)
  );
  for (const [cardId, sentences] of groups) {
    const c = byId.get(cardId)!;
    const isNew = before.has(cardId) ? "" : " · ใหม่";
    console.log(`\n${c.word} (${c.level}, ${c.source}) = ${c.meaning} · ${sentences.length} ประโยค${isNew}`);
    for (const s of sentences) console.log(`  ${s.id}  ${s.en.replace(wordRegex(c.word, "gi"), "[$&]")}`);
  }
  console.log(
    `\nใช้อยู่ ${before.size} คำ → ${after.size} คำ (คำใหม่ ${after.size - before.size} คำ, ป้ายใหม่ ${tags} ป้าย)`
  );

  if (write) {
    writeFileSync(PATTERNS_FILE, JSON.stringify(patterns, null, 2) + "\n");
    console.log(`เขียนลง ${PATTERNS_FILE} แล้ว`);
  }
}

main().catch((e) => {
  console.error("patterns:retag failed:", e.message ?? e);
  process.exit(1);
});
