// Tags every list word a pattern sentence uses, frame included, so the daily
// round can quiz it. Existing tags stay; only new ones are added.
//
//   npm run patterns:retag              report what would be added
//   npm run patterns:retag -- --write   write it into pattern-data/patterns.json
import { writeFileSync } from "fs";
import { PATTERNS_FILE, connect, readCards, readPatterns } from "./load";
import { wordRegex, type Pattern } from "../../src/lib/patterns/content";
import { retagSentence, type TagExclusion } from "../../src/lib/patterns/retag";

/** Grammar words: a meaning quiz on them teaches nothing, so they are never tagged. */
const GRAMMAR_WORDS = [
  "I", "Me", "My", "Mine", "You", "Your", "We", "Us", "Our", "It", "Its",
  "He", "Him", "His", "She", "Her", "They", "Them", "Their", "This", "That",
  "Be", "Do", "Have", "Can", "Could", "May", "Might", "Must", "Shall", "Should", "Would",
  "And", "Or", "But", "So", "If", "As", "Than",
  "At", "By", "For", "From", "In", "Into", "Of", "On", "To", "Up", "With",
  "What", "When", "Where", "Which", "Who", "Whom", "Whose", "How",
  "Not", "No", "Yes", "One",
];

/** Words whose meaning in the list is not what they mean in the matching sentences. */
const EXCLUSIONS: TagExclusion[] = [
  ...GRAMMAR_WORDS.map((word) => ({ word })),
  { word: "Will" }, // พินัยกรรม, but the sentences use the modal "will"
  { word: "Afraid", when: /I'm afraid/i },
  { word: "After", when: /look after/i }, // หลังจาก, not ดูแล
  { word: "Call for", when: /phone call for/i },
  { word: "Like" }, // กดไลก์, but the sentences say "I'd like", "would you like", "sounds like"
  { word: "Right", when: /, right\?|right now|right size/i }, // ขวา
  { word: "Back", when: /\bback to\b/i }, // หลัง (ร่างกาย): "get back to you"
  { word: "Being" }, // สิ่งมีชีวิต, but the sentences use "being" as a form of "be"
  { word: "Better", when: /'d better/i }, // ดีกว่า, not ควรจะ
  { word: "Book", when: /\bbook (a|an|the|two)\b/i }, // หนังสือ, not จอง
  { word: "Change", when: /\bchange (my|our|the|your)\b/i }, // เงินทอน
  { word: "Close", when: /so close/i }, // ปิด
  { word: "Cloth", when: /\bclothes\b/i }, // ผ้า, not เสื้อผ้า
  { word: "Double", when: /double-check/i }, // สองเท่า, not ตรวจซ้ำ
  { word: "Forward", when: /looking forward/i }, // ส่งต่อ (อีเมล)
  { word: "Get", when: /get back to/i }, // ได้รับ, not ติดต่อกลับ
  { word: "Glass", when: /\bglasses\b/i }, // แก้ว, not แว่นตา
  { word: "Hold", when: /\bhold a\b/i }, // ถือ: "hold a workshop"
  { word: "Leave", when: /on leave/i }, // ออกจาก, not ลางาน
  { word: "Left", when: /\bi left\b/i }, // ซ้าย
  { word: "Light", when: /the lights/i }, // เบา (น้ำหนัก)
  { word: "Living", when: /living (in|abroad)/i }, // การเลี้ยงชีพ, not อาศัยอยู่
  { word: "Look", when: /look after/i }, // ดู, not ดูแล
  { word: "Mean", when: /mean to\b/i }, // หมายถึง, not ตั้งใจ
  { word: "Minute", when: /the minutes/i }, // meeting minutes
  { word: "Minutes", when: /a few minutes/i }, // รายงานการประชุม
  { word: "New", when: /new zealand/i },
  { word: "Order", when: /out of order/i }, // สั่ง (อาหาร)
  { word: "Out", when: /run out of|out of order/i }, // ออก, not หมด or เสีย
  { word: "Run", when: /run out of/i }, // วิ่ง, not หมด
  { word: "Running", when: /running a bit/i }, // การวิ่ง
  { word: "Short", when: /short of/i }, // สั้น, not ขาด
  { word: "Take", when: /take (care|a photo|some photos|a long holiday|a road trip)/i }, // เอาไป, ใช้เวลา, ขึ้น (รถ)
  { word: "Under", when: /under review/i }, // ใต้, not อยู่ระหว่าง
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
