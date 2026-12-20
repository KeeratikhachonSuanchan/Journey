# English Daily Round and Vocabulary Test Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** เปลี่ยน `/english/review` เป็นรอบรายวันแบบเกม (ควิซคำ 5 ข้อ → เรียงคำเป็นประโยค 1–3 โครง → หน้าจบรอบ) นับวันต่อเนื่องจากรอบที่เล่นจบ มีปฏิทินในหน้า `/english` และเพิ่มข้อสอบวัดคลังคำที่ `/english/test`

**Architecture:** กฎทั้งหมดเป็นฟังก์ชันล้วนใน `src/lib/quiz/`, `src/lib/round/`, `src/lib/vocab-test/` มีเทสต์ทุกตัว รอบของวันสร้างครั้งเดียวตอนเปิดหน้า เก็บแผนและรายการคำตอบเป็น JSON ในตาราง `english_daily_rounds` แถวละวัน ข้อถัดไปและข้อที่ต้องทำซ้ำคำนวณจากรายการคำตอบ จึงเล่นต่อข้ามเครื่องได้ ผลสอบคลังคำเก็บใน `vocab_test_results` แยกจากรอบทบทวน server action เป็นตัวเขียนฐานข้อมูล client ถ่ายสำเนา props ตอน mount

**Tech Stack:** Next.js 16.2.9 (App Router, server actions), Drizzle 0.45 + Postgres (Supabase), zod 4, date-fns 4, `node:test` ผ่าน tsx

**Spec:** `docs/superpowers/specs/2026-12-20-english-daily-round-design.md`

## Global Constraints

- หน้าเว็บต้องไม่เรียก API ที่เสียเงิน
- ห้ามแก้ `src/lib/srs/srs-logic.ts` คำนวณรอบทบทวนผ่าน `src/lib/srs/adapter.ts` (`newStateFields`, `applyReview`)
- "วันนี้" ยึดเวลากรุงเทพ ใช้ `today()` / `formatDate()` จาก `src/lib/dates.ts` ฝั่ง client ไม่คำนวณวันเอง
- ข้อความบนหน้าจอมีทั้งไทยและอังกฤษใน `src/lib/i18n/dictionaries.ts` น้ำเสียงเป็นกันเอง client component เรียก `useT()` เอง ห้ามส่ง dictionary เป็น prop UI เดิมเรียกรูปแบบประโยคว่า "โครง"
- ใช้บนมือถือเป็นหลัก ปุ่มคำและปุ่มตัวเลือกสูงอย่างน้อย 44px
- ตารางใหม่สร้างด้วย `npm run db:generate` ห้ามแก้ไฟล์ migration ด้วยมือ
- อ่านเอกสาร Next ใน `node_modules/next/dist/docs/` ก่อนเขียนโค้ด Next อย่างน้อย `01-app/01-getting-started/07-mutating-data.md` และ `09-revalidating.md`
- ทุก query กรองด้วย `getCurrentUserId()` ส่วน `vocab_cards` ใช้ `visibleCards(userId)` เสมอ
- โมดูลที่ไม่แตะฐานข้อมูลใน `src/lib/quiz`, `src/lib/round`, `src/lib/vocab-test` ใช้ relative import ตามแบบ `src/lib/patterns/session.ts`
- client component ที่รับรอบหรือชุดข้อสอบ ถ่ายสำเนาด้วย `useState(initial)` ตอน mount ตามคอมเมนต์ใน `review-session.tsx`
- server action ของรอบและข้อสอบ `revalidatePath` ได้เฉพาะ `/english` และ `/english/vocab` ห้าม revalidate หน้าที่กำลังเล่น
- ไม่ลบแถวประวัติทบทวนของผู้ใช้ ยกเว้นที่ `deleteUserWord` ทำอยู่แล้ว
- ทำงานบน branch `feat/english-daily-round` commit ท้ายทุก task และจบข้อความ commit ด้วย `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`
- ไฟล์ชั่วคราวเก็บใน scratchpad ไม่ใช่ใน repo เพราะไฟล์ `.ts/.tsx` ใต้ `.superpowers/` ทำให้ lint ล้ม
- **ต้องถามเจ้าของโปรเจกต์ก่อน:** `db:migrate`, `patterns:seed`, เปิดหรือเล่นรอบจริงและทำข้อสอบจริงบนฐานข้อมูลจริง, merge, push

## Review Focus

1. ส่งคำตอบเดิมซ้ำ (กดรัว หรือกดลองบันทึกอีกครั้งหลังเน็ตหลุด) ต้องไม่นับซ้ำและไม่เลื่อนรอบทบทวนซ้ำ → เทสต์ `acceptAttempt` ใน Task 5
2. เล่นข้ามเที่ยงคืน: คำตอบหลังเที่ยงคืนยังเข้ารอบของวันที่เริ่มและนับให้วันนั้น แต่แท็บที่ค้างไว้เกินหนึ่งวันถูกปฏิเสธ → เทสต์ `isRoundDayOpen` ใน Task 5 และ `countedDays` ใน Task 6
3. คำที่ชนิดคำหายาก (determiner มี 3 คำ, preposition/adjective มี 1 คำ) ยังได้ 4 ตัวเลือกที่ความหมายไม่ซ้อนกัน → เทสต์ใน Task 2
4. ดูประโยคต้นแบบของโครงใหม่แล้วทิ้งรอบก่อนเรียงคำครบ โครงนั้นต้องยังไม่ถูกบันทึกรอบทบทวน และกลับมาเป็นโครงใหม่ → เทสต์ `patternItemsComplete` ใน Task 5
5. คำถูกลบหลังรอบถูกสร้าง: เลือกคำข้ามคำนั้น ตอบข้อของคำนั้นแล้วรอบยังเดินต่อจนจบได้ ไม่ชน foreign key → เทสต์ใน Task 3 และ 9 ส่วน action ตรวจการมีอยู่ของคำก่อนเขียน (Task 10)

## File Structure

| ไฟล์ | หน้าที่ |
|---|---|
| `src/lib/patterns/retag.ts`, `scripts/patterns/retag.ts` | หาและเพิ่มป้ายคำทั้งประโยค |
| `src/lib/quiz/distractors.ts` | ตัวเลือกหลอก สับลำดับ ตัวสุ่มแบบกำหนด seed ใช้ทั้งรอบและข้อสอบ |
| `src/lib/round/compose.ts` | เลือกโครงและคำของวัน |
| `src/lib/round/tiles.ts` | แบ่งปุ่มคำ ตรวจคำตอบ |
| `src/lib/round/progress.ts` | ชนิดข้อมูลของรอบ ข้อถัดไป การนับผล |
| `src/lib/round/days.ts` | วันที่นับ วันต่อเนื่อง ตารางปฏิทิน |
| `src/lib/round/plan.ts` | ประกอบแผนของวันจากข้อมูลที่โหลดแล้ว |
| `src/lib/round/queries.ts` | อ่านฐานข้อมูลที่หลายหน้าใช้ร่วม (ไม่ใช่ "use server") |
| `src/lib/vocab-test/logic.ts`, `queries.ts` | สถานะคำ ตัวเลขประมาณ ทดสอบซ้ำ และการอ่านผลสอบ |
| `src/app/english/review/**` | หน้ารอบ และหน้าพรีวิวสำหรับนักพัฒนา |
| `src/app/english/test/**` | หน้าข้อสอบ และหน้าพรีวิวสำหรับนักพัฒนา |
| `src/app/english/{actions.ts,page.tsx,study-calendar.tsx}` | หน้าภาพรวม |

---

### Task 1: ติดป้ายคำเพิ่มใน 600 ประโยค

**Files:** Modify `src/lib/patterns/content.ts`, `content.test.ts`, `package.json`, `pattern-data/patterns.json`; Create `src/lib/patterns/retag.ts`, `retag.test.ts`, `scripts/patterns/retag.ts`

**Interfaces — Produces:**
```ts
// content.ts: export the existing helper unchanged
export function containsWord(text: string, word: string): boolean;
// retag.ts
export type TagCard = { id: string; word: string };
export type TagExclusion = { word: string; when?: RegExp }; // no `when` = never add this word
export function findTagCandidates(en: string, cards: TagCard[], exclusions: TagExclusion[]): string[];
export function retagSentence(existing: string[], en: string, cards: TagCard[], exclusions: TagExclusion[]): string[];
```

- [ ] **Step 1: เตรียม branch** `git checkout -b feat/english-daily-round` แล้ว commit เอกสาร: `git add docs/superpowers/specs/2026-12-20-english-daily-round-design.md docs/superpowers/plans/2026-12-20-english-daily-round.md && git commit -m "docs: design and plan for the English daily round"`

- [ ] **Step 2: แก้เทสต์กฎตรวจเนื้อหา** ใน `content.test.ts` เพิ่ม `{ id: "c3", word: "Book" }` ใน `cards` แล้วแทนเทสต์ "the vocabulary word must appear as a whole word in a slot" ด้วย:
```ts
test("a tagged word must appear as a whole word in the sentence", () => {
  assert.match(errorsFor(swap("a mushroom")), /p001-s1.*Room.*sentence/);
  assert.equal(errorsFor(swap("two Rooms")), "");
});
test("a tagged word may sit in the frame when another tagged word is in a slot", () => {
  assert.equal(errorsFor((p) => (p.sentences[0].vocabCardIds = ["c1", "c3"])), "");
});
test("at least one tagged word must be in a slot", () => {
  assert.match(errorsFor((p) => (p.sentences[0].vocabCardIds = ["c3"])), /p001-s1.*slot/);
});
```
(`swap` ย้ายออกมาเป็นฟังก์ชันระดับไฟล์)

- [ ] **Step 3: รันให้ล้ม** `npx tsx --test src/lib/patterns/content.test.ts` → Expected: FAIL ที่สามเทสต์ใหม่

- [ ] **Step 4: เปลี่ยนกฎใน `validatePatterns`** คำที่รู้จักต้อง `containsWord(s.en, word)` ไม่อย่างนั้น error `${s.id}: "${word}" is not in the sentence` และถ้ามีคำที่รู้จักแต่ไม่มีคำไหนอยู่ในช่อง error `${s.id}: no tagged word is in a slot` คำที่ไม่รู้จักใช้กฎ `written` เดิม

- [ ] **Step 5: รันให้ผ่าน** คำสั่งเดิม → Expected: PASS ทั้งไฟล์

- [ ] **Step 6: เขียนเทสต์ `retag.test.ts`**
```ts
const cards = [{ id: "a", word: "Book" }, { id: "b", word: "Room" }, { id: "c", word: "Excuse me" },
  { id: "d", word: "Excuse" }, { id: "e", word: "Afraid" }, { id: "f", word: "Like" }];
test("finds whole words anywhere in the sentence, in order of appearance", () =>
  assert.deepEqual(findTagCandidates("Can I book two rooms?", cards, []), ["a", "b"]));
test("a word inside a longer matched phrase is not tagged on its own", () =>
  assert.deepEqual(findTagCandidates("Excuse me, is this seat free?", cards, []), ["c"]));
test("an exclusion with a context applies only when the sentence matches it", () => {
  const ex = [{ word: "afraid", when: /I'm afraid/i }];
  assert.deepEqual(findTagCandidates("I'm afraid we've run out.", cards, ex), []);
  assert.deepEqual(findTagCandidates("She is afraid of dogs.", cards, ex), ["e"]);
});
test("an exclusion without a context never tags the word", () =>
  assert.deepEqual(findTagCandidates("I like it.", cards, [{ word: "Like" }]), []));
test("retagging keeps existing tags first and adds new ones once", () =>
  assert.deepEqual(retagSentence(["b"], "Can I book two rooms?", cards, []), ["b", "a"]));
```

- [ ] **Step 7: รันให้ล้ม** `npx tsx --test src/lib/patterns/retag.test.ts` → Expected: FAIL (ไม่มีโมดูล)

- [ ] **Step 8: เขียน `retag.ts`** หาช่วงที่ตรงด้วย regex เดียวกับ `containsWord` แบบ global ทิ้งคำที่ทุกช่วงอยู่ในช่วงของคำอื่นที่ยาวกว่า เทียบ exclusion แบบไม่สนตัวพิมพ์ เรียงตามตำแหน่งแรกที่เจอ

- [ ] **Step 9: รันให้ผ่าน** คำสั่งเดิม → Expected: PASS

- [ ] **Step 10: เขียนสคริปต์ `scripts/patterns/retag.ts`** ใช้ `readPatterns`, `connect`, `readCards` จาก `./load` ค่าเริ่มต้นพิมพ์รายงานจัดกลุ่มตามคำที่เพิ่ม (`คำ (ระดับ, แหล่ง) = ความหมาย · N ประโยค` ตามด้วย `sentenceId  en` ทุกประโยค) และสรุปจำนวนคำก่อนและหลัง ส่วน `--write` เขียน `JSON.stringify(patterns, null, 2) + "\n"` ลง `PATTERNS_FILE` ค่าคงที่ `EXCLUSIONS: TagExclusion[]` อยู่บนสุดของไฟล์ เริ่มด้วย `{ word: "Afraid", when: /I'm afraid/i }` และ `{ word: "Call for", when: /phone call for/i }` เพิ่ม `"patterns:retag": "tsx scripts/patterns/retag.ts"` ใน `package.json`

- [ ] **Step 11: รันรายงาน** `npm run patterns:retag` → Expected: ใช้อยู่ 401 คำ คำใหม่ราว 123 คำ ราว 712 ป้าย

- [ ] **Step 12: คัดความหมายทีละคำ** อ่านทุกบรรทัดในรายงาน แล้วเพิ่ม exclusion เมื่อความหมายไทยในคลังไม่ใช่ความหมายในประโยค เช่น สำนวนตายตัว "would like", "so far", "right now", "how long", "get back to", "in order to", "I mean" ถ้าผิดเฉพาะบางประโยคใช้ `when` ถ้าไม่ตรงเลยไม่ต้องใส่ `when` รันซ้ำจนทุกบรรทัดที่เหลือถูกความหมาย → Expected: คำที่ใช้ราว 500 คำ จดตัวเลขสุดท้ายไว้ใน ledger

- [ ] **Step 13: เขียนและตรวจ** `npm run patterns:retag -- --write && npm run patterns:check` → Expected: `100 patterns, 600 sentences, N/3041 vocabulary words used.` และ `OK` จากนั้น `git diff pattern-data/patterns.json` ต้องเปลี่ยนเฉพาะ `vocabCardIds`

- [ ] **Step 14: เทสต์ทั้งหมด** `npm test` → Expected: PASS

- [ ] **Step 15: Commit** `git add -A src/lib/patterns scripts/patterns package.json pattern-data/patterns.json && git commit -m "feat: tag every list word a pattern sentence uses"` (ยังไม่ seed ลงฐานข้อมูล ทำตอน Task 12)

---

### Task 2: ตัวเลือกของข้อ 4 ตัวเลือก

**Files:** Create `src/lib/quiz/distractors.ts`, `distractors.test.ts`

**Interfaces — Produces:**
```ts
export type QuizLevel = "A1" | "A2" | "B1" | "B2";
export type QuizCard = { id: string; word: string; meaning: string; level: QuizLevel; pos: string | null };
export type QuizOption = { cardId: string; meaning: string };
export function seededRng(seed: string): () => number;          // same seed, same sequence
export function shuffle<T>(items: readonly T[], rng: () => number): T[];
export function glosses(meaning: string): string[];
export function meaningsOverlap(a: string, b: string): boolean;
export function primaryPos(pos: string | null): string | null;
export function pickDistractors(target: QuizCard, pool: readonly QuizCard[], rng: () => number, count?: number): QuizCard[];
export function buildOptions(target: QuizCard, pool: readonly QuizCard[], rng: () => number): QuizOption[];
```

กฎ:
- `glosses` แยกด้วย `,` และ `/` ตัดช่องว่าง ทิ้งค่าว่าง วงเล็บอยู่ในคำนั้นต่อ (ข้อมูลจริง: 475 ความหมายมีจุลภาค 23 มีทับ 92 มีวงเล็บ)
- `meaningsOverlap` เป็นจริงเมื่อ gloss ใดของฝั่งหนึ่งมี gloss ใดของอีกฝั่งอยู่ข้างใน ภาษาไทยไม่เว้นวรรค จึงเทียบแบบ substring
- `primaryPos("phrase/verb")` คือ `"phrase"` ตัดช่องว่างและทำเป็นตัวเล็ก ค่าว่างคือ `null` (ข้อมูลจริงมีชนิดคำผสมเช่น `noun/verb` และ `null` 100 คำ)
- `pickDistractors` ไล่ 5 ชั้น สุ่มลำดับภายในชั้นด้วย `rng` ข้ามคำที่เป็นตัวเดียวกับโจทย์ หรือความหมายซ้อนกับโจทย์หรือกับตัวหลอกที่เลือกแล้ว: 1) ชนิดคำหลักเดียวกันและระดับเดียวกัน 2) ชนิดคำเดียวกันและระดับติดกัน (A1–A2–B1–B2) 3) ชนิดคำเดียวกัน 4) ระดับเดียวกัน 5) คำใดก็ได้ ถ้าโจทย์ไม่มีชนิดคำ เริ่มที่ชั้น 4 หยุดเมื่อครบ `count` (ค่าเริ่มต้น 3)
- `buildOptions` คือโจทย์กับตัวหลอก สับลำดับด้วย `rng`
- `seededRng` แปลงสตริงเป็น seed 32 บิต (เช่น xmur3) แล้วใช้ mulberry32

- [ ] **Step 1: เขียนเทสต์**
```ts
const card = (id: string, meaning: string, level: QuizLevel = "A2", pos: string | null = "noun") =>
  ({ id, word: id, meaning, level, pos });
test("glosses split on commas and slashes", () =>
  assert.deepEqual(glosses("ใบแจ้งหนี้, ใบวางบิล/บิล"), ["ใบแจ้งหนี้", "ใบวางบิล", "บิล"]));
test("meanings overlap when a gloss contains another", () => {
  assert.equal(meaningsOverlap("ลูกค้า", "ลูกค้า, ผู้ว่าจ้าง"), true);
  assert.equal(meaningsOverlap("ลูกค้าประจำ", "ลูกค้า"), true);
  assert.equal(meaningsOverlap("ห้อง", "หน้าต่าง"), false);
});
test("Customer never gets Client's meaning as a distractor", () => {
  const customer = card("Customer", "ลูกค้า");
  const pool = [customer, card("Client", "ลูกค้า, ผู้ว่าจ้าง"), card("Desk", "โต๊ะทำงาน"),
    card("Chair", "เก้าอี้"), card("Lamp", "โคมไฟ"), card("Cup", "ถ้วย")];
  for (let i = 0; i < 50; i++)
    assert.ok(!pickDistractors(customer, pool, seededRng(`s${i}`)).some((c) => c.id === "Client"));
});
test("the same part of speech and level come first", () => {
  const run = card("Run", "วิ่ง", "A1", "verb");
  const pool = [run, card("Jump", "กระโดด", "A1", "verb"), card("Swim", "ว่ายน้ำ", "A1", "verb"),
    card("Walk", "เดิน", "A1", "verb"), card("Table", "โต๊ะ", "A1", "noun"), card("Argue", "เถียง", "B1", "verb")];
  assert.deepEqual(pickDistractors(run, pool, seededRng("x")).map((c) => c.id).sort(), ["Jump", "Swim", "Walk"]);
});
test("a rare part of speech still gets three distractors with distinct meanings", () => {
  const each = card("Each", "แต่ละ", "A1", "determiner");
  const pool = [each, card("Every", "ทุก ๆ", "A1", "determiner"), card("Table", "โต๊ะ", "A1"),
    card("Chair", "เก้าอี้", "A2"), card("Red", "สีแดง", "A1", "adjective")];
  const picked = pickDistractors(each, pool, seededRng("y"));
  assert.equal(picked.length, 3);
  assert.equal(picked[0].id, "Every");
  for (const a of picked) for (const b of picked) if (a !== b) assert.equal(meaningsOverlap(a.meaning, b.meaning), false);
});
test("options hold the target once among four, in a repeatable order", () => {
  const options = buildOptions(each, pool, seededRng("z"));   // same `each` and `pool` as above
  assert.equal(options.length, 4);
  assert.equal(options.filter((o) => o.cardId === "Each").length, 1);
  assert.deepEqual(buildOptions(each, pool, seededRng("z")), options);
});
```

- [ ] **Step 2: รันให้ล้ม** `npx tsx --test src/lib/quiz/distractors.test.ts` → Expected: FAIL (ไม่มีโมดูล)

- [ ] **Step 3: เขียน `distractors.ts`** ตามกฎข้างบน

- [ ] **Step 4: รันให้ผ่าน** คำสั่งเดิม → Expected: PASS

- [ ] **Step 5: Commit** `git commit -m "feat: pick four-choice options without overlapping meanings"`

---

### Task 3: เลือกโครงและคำของวัน

**Files:** Create `src/lib/round/compose.ts`, `compose.test.ts`

**Interfaces — Produces:**
```ts
export const WORDS_PER_ROUND = 5;
export const MAX_DUE_PATTERNS = 6;
export const PRACTICE_PATTERNS = 3;
export function newPatternCount(dueTotal: number): number;
export type PatternPlan = { due: string[]; fresh: string[]; practice: string[] };
export function planPatterns(input: { dueIds: string[]; unstartedIds: string[]; leastRecentIds: string[] }): PatternPlan;
export type WordInfo = { id: string; level: VocabLevel; source: VocabSource }; // types from ../../db/schema
export type TestStatus = "known" | "unknown";                                 // no entry = untested
export function wordTier(input: { dueDate?: string; test?: TestStatus; today: string }): 1 | 2 | 3 | 4;
export function pickRoundWords(input: {
  candidateIds: string[];             // tags of the day's sentences, in order of appearance
  cards: Map<string, WordInfo>;       // visible cards; a missing id was deleted
  dueDates: Map<string, string>;      // cardId -> due date of its vocab review state
  tests: Map<string, TestStatus>;
  otherDueIds: string[];              // due words, oldest first, for filling
  today: string;
  size?: number;                      // default WORDS_PER_ROUND
}): string[];
```

กฎ:
- `newPatternCount`: 0–2 → 3, 3–4 → 2, 5–6 → 1, ตั้งแต่ 7 → 0
- `planPatterns`: `due = dueIds.slice(0, 6)` (ผู้เรียกเรียงวันครบกำหนดเก่าสุดก่อน แล้วกล่องน้อยก่อน), `fresh = unstartedIds.slice(0, newPatternCount(dueIds.length))`, ถ้า `due` และ `fresh` ว่างทั้งคู่ `practice = leastRecentIds.slice(0, 3)` ไม่อย่างนั้นว่าง
- `wordTier`: มีวันครบกำหนดและถึงแล้ว → 1, ไม่เคยทบทวนและผลสอบยังไม่รู้ → 2, ไม่เคยทบทวนและยังไม่ได้ทดสอบ → 3, ที่เหลือ → 4
- `pickRoundWords`: ตัดซ้ำ ข้ามคำที่ไม่อยู่ใน `cards` เรียงตามชั้น แล้วคำของผู้ใช้หรือระดับ A2–B1 ก่อน แล้วลำดับที่เจอ เอา `size` คำ ถ้าไม่ครบเติมจาก `otherDueIds` ที่ยังไม่ถูกเลือกและอยู่ใน `cards`

- [ ] **Step 1: เขียนเทสต์** (ข้อมูลทดสอบสร้างในไฟล์)
```ts
test("new patterns shrink as due patterns grow", () => {
  assert.deepEqual([0, 1, 2, 3, 4, 5, 6, 7, 20].map(newPatternCount), [3, 3, 3, 2, 2, 1, 1, 0, 0]);
});
test("at most six due patterns and no new ones when more than six are due", () =>
  assert.deepEqual(planPatterns({ dueIds: ["d1","d2","d3","d4","d5","d6","d7","d8"], unstartedIds: ["n1"], leastRecentIds: [] }),
    { due: ["d1","d2","d3","d4","d5","d6"], fresh: [], practice: [] }));
test("new patterns are limited by what is left", () =>
  assert.deepEqual(planPatterns({ dueIds: [], unstartedIds: ["n1"], leastRecentIds: ["a"] }).fresh, ["n1"]));
test("a day with nothing due and nothing new practices the three least recent", () =>
  assert.deepEqual(planPatterns({ dueIds: [], unstartedIds: [], leastRecentIds: ["a","b","c","d"] }).practice, ["a","b","c"]));
test("practice happens only when the day would otherwise be empty", () =>
  assert.deepEqual(planPatterns({ dueIds: ["d1"], unstartedIds: [], leastRecentIds: ["a"] }).practice, []));
test("word tiers follow due, unknown, untested, known", () => {
  const t = "2026-12-20";
  assert.equal(wordTier({ dueDate: "2026-12-20", today: t }), 1);
  assert.equal(wordTier({ dueDate: "2026-12-21", today: t }), 4);
  assert.equal(wordTier({ test: "unknown", today: t }), 2);
  assert.equal(wordTier({ today: t }), 3);
  assert.equal(wordTier({ test: "known", today: t }), 4);
});
test("user and A2–B1 words come first within a tier", ...);  // candidates [A1 "a1", B1 "b1"], both untested → ["b1","a1"]
test("deleted words are skipped and the round fills with other due words", ...);
  // candidates ["gone","a"], cards {a, x}, otherDueIds ["x","a"] → ["a","x"]
test("never more than five words and no duplicates", ...);   // 7 candidates with repeats → 5 distinct ids
```

- [ ] **Step 2: รันให้ล้ม** `npx tsx --test src/lib/round/compose.test.ts` → Expected: FAIL

- [ ] **Step 3: เขียน `compose.ts`** ตามกฎข้างบน

- [ ] **Step 4: รันให้ผ่าน** คำสั่งเดิม → Expected: PASS

- [ ] **Step 5: Commit** `git commit -m "feat: choose the day's patterns and words"`

---

### Task 4: ปุ่มคำ

**Files:** Create `src/lib/round/tiles.ts`, `tiles.test.ts`

**Interfaces — Produces:**
```ts
export function tokenize(sentence: string): string[];
export function buildTiles(answerSentence: string, otherSentences: string[], rng: () => number): { answer: string[]; tiles: string[] };
export function checkTiles(answer: readonly string[], placed: readonly string[]): boolean;
```

กฎ:
- `tokenize` แยกด้วยช่องว่าง ตัดอักขระ `"“‘(` หน้าคำ และ `.,!?;:"”’)…` ท้ายคำ ทิ้งค่าว่าง เก็บ `'` และ `-` ในคำ (ข้อมูลจริงมีแค่ `? . ' , - !` ตัวเลข `10` และคำมีขีดเช่น `double-check` ประโยคละ 3–16 คำ)
- `buildTiles`: `answer = tokenize(answerSentence)` ตัวหลอกคือคำจากประโยคอื่นที่ไม่อยู่ในคำตอบ (เทียบตัวเล็ก) สุ่มหนึ่งคำ ถ้าไม่มีก็ไม่ใส่ `tiles = shuffle(answer + ตัวหลอก, rng)` (`shuffle` จาก Task 2)
- `checkTiles`: ยาวเท่ากันและตรงทุกตำแหน่งแบบไม่สนตัวพิมพ์

- [ ] **Step 1: เขียนเทสต์**
```ts
test("punctuation is dropped and contractions stay whole", () =>
  assert.deepEqual(tokenize("I'm afraid we've run out, sorry!"), ["I'm","afraid","we've","run","out","sorry"]));
test("hyphenated words and numbers stay one tile", () =>
  assert.deepEqual(tokenize("Can you double-check the 10 forms?"), ["Can","you","double-check","the","10","forms"]));
test("tiles hold the answer plus one word from another sentence", () => {
  const { answer, tiles } = buildTiles("Can I book a room?", ["Can I book a table?"], seededRng("t"));
  assert.deepEqual(answer, ["Can","I","book","a","room"]);
  assert.deepEqual([...tiles].sort(), ["Can","I","a","book","room","table"].sort());
});
test("no distractor when every other word is already in the answer", () =>
  assert.equal(buildTiles("Can I book a room?", ["can I book a ROOM"], seededRng("t")).tiles.length, 5));
test("checking ignores case but not order", () => {
  assert.equal(checkTiles(["The","cat","saw","the","dog"], ["the","cat","saw","The","dog"]), true);
  assert.equal(checkTiles(["a","b"], ["b","a"]), false);
  assert.equal(checkTiles(["a","b"], ["a"]), false);
});
test("every sentence in the content tokenizes into clean tiles", () => {
  const patterns = JSON.parse(readFileSync(join(process.cwd(), "pattern-data", "patterns.json"), "utf-8"));
  for (const p of patterns) for (const s of p.sentences) {
    const tokens = tokenize(s.en);
    assert.ok(tokens.length >= 3, s.id);
    for (const t of tokens) assert.match(t, /^[A-Za-z0-9][A-Za-z0-9'-]*$/, `${s.id}: ${t}`);
  }
});
```

- [ ] **Step 2: รันให้ล้ม** `npx tsx --test src/lib/round/tiles.test.ts` → Expected: FAIL

- [ ] **Step 3: เขียน `tiles.ts`** ตามกฎข้างบน

- [ ] **Step 4: รันให้ผ่าน** คำสั่งเดิม → Expected: PASS

- [ ] **Step 5: Commit** `git commit -m "feat: split sentences into word tiles"`

---

### Task 5: เดินรอบและนับผล

**Files:** Create `src/lib/round/progress.ts`, `progress.test.ts`

**Interfaces — Produces:**
```ts
export type PatternRole = "due" | "fresh" | "practice";
export type SentenceView = { sentenceId: string; position: number; frame: string; en: string; th: string;
  slots: string[]; scene: Scene; audioSrc: string };                      // Scene from ../patterns/scene
export type WordItem = { id: string; kind: "word"; cardId: string; word: string; pos: string | null;
  meaning: string; example: string; options: QuizOption[]; showIntro: boolean };
export type ModelItem = { id: string; kind: "model"; patternId: string; role: PatternRole; sentence: SentenceView };
export type BuildItem = { id: string; kind: "build"; patternId: string; role: PatternRole; sentence: SentenceView;
  tiles: string[]; answer: string[] };
export type RoundItem = WordItem | ModelItem | BuildItem;      // ids: "w:<cardId>", "m:<sentenceId>", "b:<sentenceId>"
export type RoundPlan = { version: 1; items: RoundItem[] };
export type RoundAttempt = { itemId: string; correct: boolean; at: string };
export type RoundProgress = { attempts: RoundAttempt[]; appliedPatterns: string[] };
export type RoundStep = { item: RoundItem; retry: boolean };
export type TodayRound = { day: string; plan: RoundPlan; attempts: RoundAttempt[]; finished: boolean;
  streakBefore: number; totalBefore: number };
export type AnswerInput = { day: string; itemId: string; attemptNo: number; correct: boolean };
export type AnswerResult = { status: "saved" | "ignored" | "expired"; finished: boolean; streak?: number; total?: number };

export function attemptCount(attempts: readonly RoundAttempt[], itemId: string): number;
export function acceptAttempt(attempts: readonly RoundAttempt[], itemId: string, attemptNo: number): boolean;
export function nextStep(plan: RoundPlan, attempts: readonly RoundAttempt[]): RoundStep | null;
export function roundFinished(plan: RoundPlan, attempts: readonly RoundAttempt[]): boolean;
export function progressCounts(plan: RoundPlan, attempts: readonly RoundAttempt[]): { done: number; total: number };
export function patternItemsComplete(plan: RoundPlan, attempts: readonly RoundAttempt[], patternId: string): boolean;
export function patternBuildResults(plan: RoundPlan, attempts: readonly RoundAttempt[], patternId: string):
  { sentenceId: string; position: number; correct: boolean }[];            // first attempts, plan order
export function wordResult(correct: boolean): ReviewResult;                 // good | again
export function patternResult(builds: readonly { correct: boolean }[]): ReviewResult;
export function nextPositionAfterRound(builds: readonly { position: number; correct: boolean }[]): number;
export function isRoundDayOpen(roundDay: string, today: string): boolean;
```

กฎ:
- `nextStep` แบ่งสองส่วน คำศัพท์ก่อน แล้วโครง (model + build) ในแต่ละส่วน ข้อที่ยังไม่เคยตอบมาก่อน ตามลำดับแผน เมื่อตอบครบทุกข้อแล้วจึงถึงข้อทำซ้ำ คือข้อที่คำตอบล่าสุดผิด เลือกข้อที่คำตอบล่าสุดเก่าที่สุดก่อน ข้อทำซ้ำที่ผิดอีกจะวนกลับมาจนกว่าจะถูก ทุกข้อถูกแล้วคืน `null`
```ts
for (const section of [words, patternItems]) {
  const fresh = section.find((i) => attemptCount(attempts, i.id) === 0);
  if (fresh) return { item: fresh, retry: false };
  let pick: { item: RoundItem; at: number } | null = null;
  for (const item of section) {
    const last = lastIndexOfItem(attempts, item.id);
    if (!attempts[last].correct && (!pick || last < pick.at)) pick = { item, at: last };
  }
  if (pick) return { item: pick.item, retry: true };
}
return null;
```
- `acceptAttempt` จริงเมื่อ `attemptNo === attemptCount(attempts, itemId)` (ส่งซ้ำจะไม่ผ่าน)
- `progressCounts`: `done` คือข้อที่คำตอบล่าสุดถูก `total = plan.items.length`
- `patternItemsComplete` จริงเมื่อทุกข้อ model และ build ของโครงนั้นมีคำตอบอย่างน้อยหนึ่งครั้ง
- `patternResult` ผิดครั้งแรกสักข้อ → `again` ไม่อย่างนั้น `good`
- `nextPositionAfterRound` ตำแหน่งแรกที่ผิด ถ้าถูกหมด `(ตำแหน่งสุดท้าย % SENTENCES_PER_PATTERN) + 1`
- `isRoundDayOpen` จริงเมื่อเป็นวันนี้หรือเมื่อวาน (ใช้ `parseISO`, `subDays` และ `formatDate` จาก `../dates`)

- [ ] **Step 1: เขียนเทสต์** สร้างแผนทดสอบในไฟล์: คำ `w:a`, `w:b` → โครงใหม่ `m:p1-s1`, `b:p1-s2`, `b:p1-s3` → โครงเก่า `b:p2-s4` และ helper `answer(attempts, id, correct)`
```ts
test("words come first, then patterns, in plan order", ...);
  // no attempts → w:a; after w:a ✓, w:b ✓ → m:p1-s1
test("a wrong word is asked again after the last word and before any pattern", ...);
  // w:a ✗, w:b ✓ → { item: w:a, retry: true }
test("a wrong sentence is built again after every other pattern item", ...);
  // words ✓, m:p1-s1 ✓, b:p1-s2 ✗, b:p1-s3 ✓ → b:p2-s4; then b:p2-s4 ✓ → { item: b:p1-s2, retry: true }
test("retries repeat until right, longest-waiting first", ...);
  // w:a ✗, w:b ✗ → w:a; w:a ✗ again → w:b; w:b ✓ → w:a; w:a ✓ → m:p1-s1
test("resuming from saved attempts continues at the same step, including retries", ...);
  // a JSON round-trip of the attempts gives the same nextStep as the originals
test("the round finishes only when every item's latest attempt is right", ...);
  // every item ✓ once → true; one item ✗ with no retry yet → false
test("a resent answer is not accepted twice", () => {
  const attempts = [{ itemId: "w:a", correct: false, at: "t" }];
  assert.equal(acceptAttempt(attempts, "w:a", 0), false);
  assert.equal(acceptAttempt(attempts, "w:a", 1), true);
});
test("a new pattern left after its model sentence is not complete", () =>
  assert.equal(patternItemsComplete(plan, [{ itemId: "m:p1-s1", correct: true, at: "t" }], "p1"), false));
test("the pattern result comes from first attempts only", ...);   // b:p1-s2 wrong then right → again
test("the next sentence is the first wrong one, otherwise the one after the last", () => {
  assert.equal(nextPositionAfterRound([{ position: 2, correct: true }, { position: 3, correct: true }]), 4);
  assert.equal(nextPositionAfterRound([{ position: 2, correct: false }, { position: 3, correct: true }]), 2);
  assert.equal(nextPositionAfterRound([{ position: 2, correct: true }, { position: 3, correct: false }]), 3);
  assert.equal(nextPositionAfterRound([{ position: 6, correct: true }]), 1);
  assert.equal(nextPositionAfterRound([{ position: 4, correct: false }]), 4);
});
test("a round stays open until the end of the next day", () => {
  assert.equal(isRoundDayOpen("2026-12-20", "2026-12-20"), true);
  assert.equal(isRoundDayOpen("2026-12-20", "2026-12-21"), true);
  assert.equal(isRoundDayOpen("2026-12-20", "2026-12-22"), false);
});
test("progress counts items whose latest attempt is right", ...);
```

- [ ] **Step 2: รันให้ล้ม** `npx tsx --test src/lib/round/progress.test.ts` → Expected: FAIL

- [ ] **Step 3: เขียน `progress.ts`** ตามกฎข้างบน

- [ ] **Step 4: รันให้ผ่าน** คำสั่งเดิม → Expected: PASS

- [ ] **Step 5: Commit** `git commit -m "feat: walk a daily round and score it once per day"`

---

### Task 6: วันที่นับ วันต่อเนื่อง และปฏิทิน

**Files:** Create `src/lib/round/days.ts`, `days.test.ts`

**Interfaces — Produces:**
```ts
export function countedDays(input: { legacyDays: Iterable<string>; finishedRoundDays: Iterable<string>;
  firstRoundDay: string | null }): Set<string>;
export function streakSummary(days: ReadonlySet<string>, anchor: Date): { streak: number; total: number };
export function monthGrid(year: number, monthIndex: number): (string | null)[][];   // Monday-first weeks
export function parseMonthParam(param: string | undefined, today: Date): { year: number; monthIndex: number };
export function shiftMonth(year: number, monthIndex: number, delta: number): { year: number; monthIndex: number };
export function monthParam(year: number, monthIndex: number): string;               // "2026-12"
```

กฎ:
- `countedDays`: วันจากบันทึกเดิม (ทบทวนคำ ทบทวนโครง ติ๊ก Roadmap) นับเฉพาะก่อน `firstRoundDay` (ถ้ายังไม่มีรอบ นับทั้งหมด) รวมกับวันที่เล่นจบรอบ นี่คือวิธีนับ 6 วันในอดีตโดยไม่ต้องเขียนข้อมูลย้อนหลัง
- `streakSummary`: `streak = computeStreak(days, anchor)` จาก `../streak`, `total = days.size`
- `monthGrid`: แต่ละแถวมี 7 ช่อง จันทร์ถึงอาทิตย์ ช่องนอกเดือนเป็น `null`
- `parseMonthParam`: รับ `"YYYY-MM"` ถ้าผิดรูปแบบหรือเกินเดือนปัจจุบัน ใช้เดือนปัจจุบัน

- [ ] **Step 1: เขียนเทสต์**
```ts
test("old activity counts only before the first round, finished rounds always count", () => {
  const days = countedDays({ legacyDays: ["2026-12-14", "2026-12-21", "2026-12-22"],
    finishedRoundDays: ["2026-12-21"], firstRoundDay: "2026-12-21" });
  assert.deepEqual([...days].sort(), ["2026-12-14", "2026-12-21"]);
});
test("before any round, all old activity counts", () =>
  assert.equal(countedDays({ legacyDays: ["2026-09-15", "2026-12-11"], finishedRoundDays: [], firstRoundDay: null }).size, 2));
test("streak keeps yesterday's value until today ends, total counts every day", () => {
  const days = new Set(["2026-12-13", "2026-12-14", "2026-12-15"]);
  assert.deepEqual(streakSummary(days, new Date(2026, 11, 16)), { streak: 3, total: 3 });
  assert.deepEqual(streakSummary(days, new Date(2026, 11, 17)), { streak: 0, total: 3 });
});
test("December 2026 starts on a Tuesday and has five Monday-first weeks", () => {
  const weeks = monthGrid(2026, 11);
  assert.equal(weeks.length, 5);
  assert.deepEqual(weeks[0].slice(0, 2), [null, "2026-12-01"]);
  assert.deepEqual(weeks[2][0], "2026-12-14");
  assert.deepEqual(weeks[4], ["2026-12-28", "2026-12-29", "2026-12-30", "2026-12-31", null, null, null]);
});
test("month parameter falls back to the current month", () => {
  const now = new Date(2026, 11, 20);
  assert.deepEqual(parseMonthParam("2026-11", now), { year: 2026, monthIndex: 10 });
  assert.deepEqual(parseMonthParam("2027-01", now), { year: 2026, monthIndex: 11 });
  assert.deepEqual(parseMonthParam("nope", now), { year: 2026, monthIndex: 11 });
});
test("months shift across years", () => {
  assert.deepEqual(shiftMonth(2026, 0, -1), { year: 2025, monthIndex: 11 });
  assert.equal(monthParam(2026, 11), "2026-12");
});
```

- [ ] **Step 2: รันให้ล้ม** `npx tsx --test src/lib/round/days.test.ts` → Expected: FAIL

- [ ] **Step 3: เขียน `days.ts`** ตามกฎข้างบน

- [ ] **Step 4: รันให้ผ่าน** คำสั่งเดิม → Expected: PASS

- [ ] **Step 5: Commit** `git commit -m "feat: count study days and lay out the month calendar"`

---

### Task 7: ตรรกะข้อสอบคลังคำ

**Files:** Create `src/lib/vocab-test/logic.ts`, `logic.test.ts`

**Interfaces — Produces:**
```ts
export type TestOutcome = "correct" | "wrong" | "dont_know";
export type TestResultRow = { cardId: string; firstResult: TestOutcome; lastResult: TestOutcome; lastOn: string };
export type WordStatus = "known" | "unknown" | "untested";
export const TEST_SET_SIZE = 50;
export const RETEST_AFTER_DAYS = 7;
export const MIN_TESTED_FOR_ESTIMATE = 50;
export function outcomeOf(cardId: string, choice: string | null): TestOutcome;   // null = "ไม่รู้"
export function wordStatus(lastResult: TestOutcome | undefined): WordStatus;
export function estimateKnown(total: number, rows: readonly TestResultRow[]): { known: number; margin: number } | null;
export function retestEligible(rows: readonly TestResultRow[], today: string): string[];
export function nextRetestOn(rows: readonly TestResultRow[], today: string): string | null;
export function pickTestSet(ids: readonly string[], rng: () => number, size?: number): string[];
export type TestQuestion = { cardId: string; word: string; pos: string | null; meaning: string; example: string; options: QuizOption[] };
export type TestAnswerInput = { cardId: string; choice: string | null };
export type TestAnswerResult = { ok: true; outcome: TestOutcome } | { ok: false };
export type TestSummary = { total: number; tested: number; estimate: { known: number; margin: number } | null;
  untested: number; retestable: number; nextRetestOn: string | null };
```

สูตรตัวเลขประมาณ (ข้อ 8 ของ spec):
```ts
// n = rows.length; null when n < MIN_TESTED_FOR_ESTIMATE
const knownTested = count(last === "correct") - count(last === "wrong") / 3;
const p = clamp((count(first === "correct") - count(first === "wrong") / 3) / n, 0, 1);
const known = clamp(Math.round(knownTested + Math.max(0, total - n) * p), 0, total);
const margin = n >= total ? 0
  : Math.round((1.96 * total * Math.sqrt((p * (1 - p)) / n * ((total - n) / (total - 1)))) / 10) * 10;
```
- `retestEligible`: ผลล่าสุดไม่ใช่ `correct` และ `lastOn` ไม่เกิน `today - 7 วัน`
- `nextRetestOn`: ในคำที่ยังไม่ครบ 7 วัน วันที่ `lastOn` น้อยสุดบวก 7 วัน ไม่มีคืน `null`
- `pickTestSet`: `shuffle(ids, rng).slice(0, size)` ค่าเริ่มต้น `TEST_SET_SIZE`

- [ ] **Step 1: เขียนเทสต์** (helper `rows(n, outcome, lastOutcome?)` สร้างแถว)
```ts
test("estimate extrapolates the first-attempt rate and subtracts lucky guesses", () =>
  assert.deepEqual(estimateKnown(1000, [...rows(60, "correct"), ...rows(30, "wrong"), ...rows(10, "dont_know")]),
    { known: 500, margin: 90 }));
test("retests change tested words but not the rate used for untested ones", () => {
  // first 60/30/10, last 70 correct / 25 wrong / 5 dont_know → 70 - 25/3 + 900 * 0.5
  assert.equal(estimateKnown(1000, flipped)!.known, 512);
});
test("no estimate before fifty words", () => assert.equal(estimateKnown(1000, rows(49, "correct")), null));
test("everything tested gives the exact count and no margin", () =>
  assert.deepEqual(estimateKnown(100, [...rows(80, "correct"), ...rows(15, "wrong"), ...rows(5, "dont_know")]),
    { known: 75, margin: 0 }));
test("heavy guessing never goes below zero", () =>
  assert.deepEqual(estimateKnown(1000, [...rows(10, "correct"), ...rows(40, "wrong")]), { known: 0, margin: 0 }));
test("unknown words can be retested after seven days", ...);   // wrong on 12-13 ✓, wrong on 12-14 ✗, correct ✗, dont_know 12-01 ✓ (today 12-20)
test("the next retest date is the earliest waiting word plus seven days", ...); // 12-15 and 12-18 → "2026-12-22"; none → null
test("a test set has at most fifty distinct words from the given ids", ...);   // 120 ids → 50; 30 ids → 30
test("outcome and status", ...);   // outcomeOf("a","a") correct, ("a","b") wrong, ("a",null) dont_know; wordStatus
```

- [ ] **Step 2: รันให้ล้ม** `npx tsx --test src/lib/vocab-test/logic.test.ts` → Expected: FAIL

- [ ] **Step 3: เขียน `logic.ts`** ตามสูตรและกฎข้างบน

- [ ] **Step 4: รันให้ผ่าน** คำสั่งเดิม → Expected: PASS

- [ ] **Step 5: Commit** `git commit -m "feat: estimate how many list words are known"`

---

### Task 8: ตารางใหม่และ migration

**Files:** Modify `src/db/schema.ts`; Create `drizzle/0008_*.sql` และไฟล์ใน `drizzle/meta/` (สร้างโดย drizzle-kit)

**Interfaces — Consumes:** `RoundPlan`, `RoundProgress` (Task 5, type import แบบเดียวกับ `Scene`) **Produces:**
```ts
export const vocabTestResultEnum = pgEnum("vocab_test_result", ["correct", "wrong", "dont_know"]);
export const englishDailyRounds;  // id uuid pk, user_id → users, day date, plan jsonb<RoundPlan>, progress jsonb<RoundProgress>,
                                  // started_at timestamptz default now, finished_at timestamptz null,
                                  // uniqueIndex english_daily_rounds_user_day_idx (user_id, day)
export const vocabTestResults;    // id uuid pk, user_id → users, card_id text → vocab_cards, first_result, first_on date,
                                  // last_result, last_on date, created_at; uniqueIndex vocab_test_results_user_card_idx (user_id, card_id)
export type EnglishDailyRound = typeof englishDailyRounds.$inferSelect;
export type VocabTestResult = typeof vocabTestResults.$inferSelect;
```

- [ ] **Step 1: เพิ่มตารางและ enum** ใน `schema.ts` พร้อมคอมเมนต์สั้นๆ แบบตารางอื่นในไฟล์ (รอบหนึ่งแถวต่อวัน, ผลสอบหนึ่งแถวต่อคำ และไม่สร้าง review state)

- [ ] **Step 2: สร้าง migration** `npm run db:generate` → Expected: ไฟล์ใหม่ `drizzle/0008_*.sql`

- [ ] **Step 3: อ่าน SQL** → Expected: มีแค่ `CREATE TYPE`, `CREATE TABLE` สองตาราง, `ADD CONSTRAINT ... FOREIGN KEY` และ `CREATE UNIQUE INDEX` ไม่มี `DROP` หรือการแก้ตารางเดิม

- [ ] **Step 4: ตรวจชนิด** `npx tsc --noEmit && npm test` → Expected: ไม่มี error, PASS

- [ ] **Step 5: Commit** `git commit -m "feat: add daily round and vocabulary test tables"` (ยังไม่ migrate)

---

### Task 9: ประกอบแผนของวัน

**Files:** Create `src/lib/round/plan.ts`, `plan.test.ts`

**Interfaces — Consumes:** Task 2 `buildOptions`, `QuizCard`; Task 4 `buildTiles`; Task 5 types **Produces:**
```ts
export type PlanPattern = { patternId: string; frame: string; role: PatternRole; nextPosition: number };
export type PlanSentence = { id: string; patternId: string; position: number; en: string; th: string;
  slots: string[]; vocabCardIds: string[]; scene: Scene };
export type PlanCard = QuizCard & { example: string; source: VocabSource };
export function roundPositions(role: PatternRole, nextPosition: number): { model: number | null; builds: number[] };
export function candidateWordIds(patterns: readonly PlanPattern[], sentences: readonly PlanSentence[]): string[];
export function assemblePlan(input: { patterns: readonly PlanPattern[]; sentences: readonly PlanSentence[];
  wordIds: readonly string[]; cards: ReadonlyMap<string, PlanCard>; reviewedCardIds: ReadonlySet<string>;
  rng: () => number }): RoundPlan;
```

กฎ:
- `roundPositions`: โครงใหม่ → ต้นแบบประโยค 1, เรียงคำประโยค 2 และ 3; โครงเก่าและโครงฝึก → เรียงคำประโยค `nextPosition`
- `candidateWordIds`: ป้ายคำของประโยคที่จะได้เจอวันนี้เท่านั้น ตามลำดับโครงและตำแหน่ง ไม่ซ้ำ
- `assemblePlan`: ข้อคำศัพท์ตามลำดับ `wordIds` (ข้ามคำที่ไม่อยู่ใน `cards`) แล้วข้อของโครงตามลำดับ `patterns` (ผู้เรียกเรียง due → fresh → practice) ตัวเลือกจาก `buildOptions(card, [...cards.values()], rng)` `showIntro = !reviewedCardIds.has(cardId)` ปุ่มคำจาก `buildTiles(en, ประโยคอื่นอีกห้าประโยคของโครง, rng)` `audioSrc = /audio/patterns/${sentenceId}.mp3`

- [ ] **Step 1: เขียนเทสต์**
```ts
// fixture: patterns [p2 due nextPosition 4, p1 fresh, p3 practice nextPosition 1], six sentences each,
// cards c1..c8 with meanings that do not overlap, wordIds ["c1","c2"]
test("items run words, due builds, new model and builds, then practice", ...);
  // ids ["w:c1","w:c2","b:p2-s4","m:p1-s1","b:p1-s2","b:p1-s3","b:p3-s1"]
test("word items offer four options with the right meaning once", ...);
test("only never-reviewed words show the introduction first", ...);   // reviewedCardIds {c1} → c1 false, c2 true
test("a word deleted since the round was chosen is skipped", ...);    // wordIds ["c1","gone"] → only w:c1
test("candidate words come only from the sentences shown today, in order, without repeats", ...);
  // tags of p2-s4, p1-s1, p1-s2, p1-s3, p3-s1 in that order; a tag only in p1-s5 is absent
test("build items hold every answer word plus at most one other", ...);
```

- [ ] **Step 2: รันให้ล้ม** `npx tsx --test src/lib/round/plan.test.ts` → Expected: FAIL

- [ ] **Step 3: เขียน `plan.ts`** ตามกฎข้างบน

- [ ] **Step 4: รันให้ผ่าน** คำสั่งเดิม → Expected: PASS

- [ ] **Step 5: Commit** `git commit -m "feat: assemble the day's round plan"`

---

### Task 10: server action ของรอบ

**Files:** Create `src/lib/round/queries.ts`, `src/app/english/review/actions.ts`

**Interfaces — Consumes:** Task 3, 5, 6, 8, 9; `newStateFields`, `applyReview`; `visibleCards`; `sceneSchema` **Produces:**
```ts
// src/lib/round/queries.ts (server only, no "use server")
export async function loadCountedDays(userId: string): Promise<Set<string>>;
export async function loadRoundStatus(userId: string, day: string): Promise<"none" | "started" | "finished">;
// src/app/english/review/actions.ts ("use server")
export async function getTodayRound(): Promise<TodayRound | null>;   // null = no patterns at all
export async function answerRoundItem(input: AnswerInput): Promise<AnswerResult>;
```

- [ ] **Step 1: เขียน `queries.ts`** `loadCountedDays` อ่านวันที่ไม่ซ้ำจาก `vocab_review_logs`, `pattern_review_logs`, `english_practice_logs` และ `day`, `finished_at` จาก `english_daily_rounds` แล้วส่งให้ `countedDays` (`firstRoundDay` คือ `day` น้อยสุด)

- [ ] **Step 2: เขียน `getTodayRound`**
  1. มีแถวของวันนี้แล้ว → คืนแถวนั้น
  2. โหลด pattern states และ patterns: `dueIds` (ครบกำหนดแล้ว เรียง `dueDate`, `box`), `unstartedIds` (ไม่มี state เรียง `sortOrder`), `leastRecentIds` (เรียง `lastReviewedOn`) → `planPatterns` → `PlanPattern[]` เรียง due, fresh, practice
  3. โหลดทั้งหกประโยคของโครงที่เลือก `scene` ผ่าน `sceneSchema.safeParse` ถ้าไม่ผ่านใช้ `{ background: "office", items: [] }` แบบโค้ดเดิม
  4. โหลดคำที่มองเห็นทั้งหมด (id, word, meaning, level, pos, example, source), review states ของคำ (cardId, dueDate) และผลสอบ (`correct` → known, อื่น → unknown)
  5. `pickRoundWords` (`otherDueIds` = state ที่ครบกำหนดแล้ว เรียง `dueDate`) → `assemblePlan` ด้วย `rng = seededRng(`${userId}:${today}`)` แผนว่างคืน `null`
  6. insert `{ plan, progress: { attempts: [], appliedPatterns: [] } }` แบบ `onConflictDoNothing` ที่ (user_id, day) แล้ว select ใหม่ เปิดสองแท็บพร้อมกันจะได้แผนเดียวกัน
  7. `streakBefore`, `totalBefore` จาก `streakSummary(await loadCountedDays(userId), today())`

- [ ] **Step 3: เขียน `answerRoundItem`**
  1. `isRoundDayOpen(input.day, วันนี้)` ไม่ผ่าน → `{ status: "expired", finished: false }`
  2. ใน `db.transaction` อ่านแถวด้วย `.for("update")` ไม่มีแถว → expired; จบแล้ว → `{ status: "ignored", finished: true }`; `acceptAttempt` ไม่ผ่านหรือหาข้อไม่เจอ → ignored
  3. ต่อท้ายคำตอบ (`model` นับว่าถูกเสมอ)
  4. ถ้าเป็นคำตอบครั้งแรกของข้อคำศัพท์: ตรวจว่าคำยังมองเห็นอยู่ แล้ว `applyReview` ด้วย `wordResult` upsert `vocab_review_states` (ใช้ `newStateFields` ถ้ายังไม่มี) และ insert `vocab_review_logs` ถ้าคำถูกลบแล้วข้ามการเขียน แต่ยังบันทึกคำตอบ
  5. ถ้าเป็นคำตอบครั้งแรกของข้อโครง และ `patternItemsComplete` และโครงยังไม่อยู่ใน `appliedPatterns`: ผลจาก `patternResult(patternBuildResults(...))` โครงฝึกบันทึกแค่ log (`boxAfter` = กล่องเดิม) ที่เหลือ `applyReview` กับ state เดิมหรือ `newStateFields(patternId)` ตั้ง `nextPosition = nextPositionAfterRound(...)` upsert state และ insert log ทุกข้อ build ด้วยผลครั้งแรกของข้อนั้น แล้วเพิ่ม patternId ใน `appliedPatterns`
  6. อัปเดต `progress` และตั้ง `finished_at` ถ้า `roundFinished`
  7. หลัง transaction: บันทึกแล้ว → `revalidatePath("/english")` ถ้าผลเป็น `finished: true` (ทั้ง saved และ ignored เพราะคำตอบสุดท้ายที่ส่งซ้ำต้องได้ตัวเลขเหมือนกัน) → แนบ `streak`, `total` จาก `streakSummary(await loadCountedDays(userId), today())`

- [ ] **Step 4: ตรวจ** `npx tsc --noEmit && npm run lint && npm test` → Expected: ไม่มี error, PASS (พฤติกรรมกับฐานข้อมูลตรวจตอนรับงาน)

- [ ] **Step 5: Commit** `git commit -m "feat: create and save the daily round"`

---

### Task 11: หน้ารอบ

**Files:** Modify `src/app/english/review/page.tsx`, `src/lib/i18n/dictionaries.ts`; Create `src/app/english/review/round-session.tsx`, `word-step.tsx`, `sentence-view.tsx`, `build-step.tsx`, `round-end.tsx`, `use-audio.ts`, `preview/page.tsx`, `preview/round-preview.tsx`, `preview/fixture.ts`

**Interfaces — Consumes:** Task 4 `checkTiles`; Task 5 `nextStep`, `progressCounts`, `attemptCount`, `roundFinished`, types; Task 10 actions; `isAccidentalRating` จาก `src/lib/patterns/session.ts`; `SceneArt` **Produces:**
```ts
export function RoundSession(props: { round: TodayRound; save: (input: AnswerInput) => Promise<AnswerResult> }): JSX.Element;
```

พฤติกรรม:
- `page.tsx` เรียก `getTodayRound()`: `null` → การ์ด `noPatterns`, จบแล้ว → การ์ดจบวันนี้พร้อมตัวเลขและลิงก์กลับภาพรวม, ไม่อย่างนั้น `<RoundSession round={round} save={answerRoundItem} />`
- `RoundSession` เก็บคำตอบในเครื่องและหาข้อถัดไปด้วย `nextStep` แถบบนสุดใช้ `progressCounts` ส่งคำตอบทีละรายการตามลำดับ (`attemptNo` = `attemptCount` ก่อนตอบ) ไม่รอการบันทึกก่อนไปข้อต่อ ถ้าบันทึกล้ม หยุดคิว แสดง `saveFailed` และปุ่มลองอีกครั้ง ถ้าได้ `expired` แสดงข้อความพร้อมลิงก์โหลดใหม่
- ข้อคำศัพท์: ถ้า `showIntro` และยังไม่เคยตอบ แสดงคำ ชนิดคำ คำแปล ประโยคตัวอย่าง และปุ่มไปต่อก่อน คำถามแสดงคำกับชนิดคำและ 4 ตัวเลือก (บนจอแคบเรียงแถวเดียว) ตอบถูกขึ้นสีเขียวแล้วไปต่อเองใน 800 ms ตอบผิดขึ้นสีแดงที่ข้อที่เลือก เขียวที่ข้อถูก แล้วรอกดต่อไป ข้อทำซ้ำมีป้ายบอก
- ข้อต้นแบบ: ป้าย "โครงใหม่" ภาพ โครงที่เน้นคำในช่อง คำแปล เสียงเล่นเองตอนเข้าข้อ และปุ่มไปต่อ ซึ่งบันทึกเป็นคำตอบถูก
- ข้อเรียงคำ: แสดงคำแปลไทยเป็นโจทย์ แตะปุ่มคำเพื่อวาง แตะคำที่วางแล้วเพื่อเอาออก กดตรวจได้เมื่อวางอย่างน้อยหนึ่งคำ หลังตรวจแสดงถูกผิด ประโยคที่ถูก ภาพ คำแปล เล่นเสียงทันที และชวนพูดตาม แล้วกดต่อไป ปุ่มคำใช้ index เป็น key เพราะคำซ้ำได้
- กดปุ่มตอบหรือต่อไปซ้ำภายใน 400 ms ไม่มีผล (`isAccidentalRating`)
- จบ: เมื่อ `nextStep` เป็น `null` และคิวว่าง แสดง `RoundEnd` ด้วย `streakBefore` → `streak` และ `total` จากคำตอบสุดท้ายของ server ถ้ายังไม่ได้ตัวเลข แสดงสถานะกำลังบันทึกหรือปุ่มลองอีกครั้ง
- `use-audio.ts` ย้ายฟังก์ชัน `playAudio` เดิมมา (ไฟล์หายหรือเบราว์เซอร์บล็อกต้องเงียบเฉยๆ)
- พรีวิว: `preview/page.tsx` เป็น server component ที่เรียก `notFound()` เมื่อ `NODE_ENV === "production"` แล้วแสดง `RoundPreview` (client) ซึ่งใช้รอบตัวอย่างใน `fixture.ts` (2 คำ โครงใหม่ 1 โครง โครงเก่า 1 โครง ใช้ประโยคและฉากจริงของ p001) กับ `save` ปลอมที่คำนวณ `finished` ด้วย `roundFinished` และคืน streak 4, total 10 ใส่ `?fail=1` ให้การบันทึกครั้งที่ 3 ล้มหนึ่งครั้ง
- คำใหม่ใน dictionary (ทั้ง en และ th): หัวข้อคำศัพท์ n/5, ไปต่อ, ต่อไป, ตรวจ, ป้ายทำซ้ำ, ชวนพูดตาม, ถูก, ยังไม่ถูก, บันทึกไม่สำเร็จ ลองอีกครั้ง, รอบหมดเวลา, เรียนจบวันนี้แล้ว, วันต่อเนื่อง a → b, เรียนจบทั้งหมด n วัน, วันนี้จบแล้ว กลับมาพรุ่งนี้

- [ ] **Step 1: เขียน component และหน้าพรีวิว** ตามพฤติกรรมข้างบน

- [ ] **Step 2: ตรวจ** `npx tsc --noEmit && npm run lint && npm test` → Expected: ไม่มี error, PASS

- [ ] **Step 3: ลองในเบราว์เซอร์** `npm run dev` เปิด `/english/review/preview` ที่จอ 390×844 → Expected: ตอบคำผิดแล้วถูกถามซ้ำหลังคำสุดท้าย, ต้นแบบเล่นเสียง, เรียงคำผิดแล้วได้ทำซ้ำท้ายส่วนโครง, วางและเอาคำออกได้, หน้าจบแสดง 3 → 4 และ 10 วัน, `?fail=1` ขึ้นปุ่มลองอีกครั้งแล้วบันทึกต่อได้ ยังไม่เปิด `/english/review` จริง เพราะจะสร้างรอบของวันนี้ ปิด dev server ที่เปิดเองเมื่อเสร็จ

- [ ] **Step 4: Commit** `git commit -m "feat: play the daily round with quiz and word tiles"`

---

### Task 12: หน้าภาพรวม

**Files:** Modify `src/app/english/actions.ts` (`getEnglishOverview`), `src/app/english/page.tsx`, `src/lib/i18n/dictionaries.ts`; Create `src/app/english/study-calendar.tsx`, `src/lib/vocab-test/queries.ts`; Delete `src/app/english/activity-chart.tsx`

**Interfaces — Consumes:** Task 6, 7, 10 `loadCountedDays`, `loadRoundStatus` **Produces:**
```ts
// src/lib/vocab-test/queries.ts (server only)
export async function loadTestRows(userId: string): Promise<TestResultRow[]>;            // visible cards only
export async function loadTestSummary(userId: string, today: string): Promise<TestSummary>;
// src/app/english/actions.ts
export async function getEnglishOverview(month?: string): Promise<{
  progress: { total: number; mastered: number; learning: number; notStarted: number };
  streak: number; totalDays: number; todayStatus: "none" | "started" | "finished";
  calendar: { year: number; monthIndex: number; weeks: (string | null)[][]; studied: string[]; todayStr: string; isCurrentMonth: boolean };
  vocabTest: TestSummary; phaseStreaks: Record<string, number>; checkedToday: string[] }>;
```

- [ ] **Step 1: ถามเจ้าของโปรเจกต์และรอคำตอบ** ขอรัน `npm run db:migrate` (สร้าง `english_daily_rounds` และ `vocab_test_results`) และ `npm run patterns:seed` (อัปเดตป้ายคำของ 600 ประโยค) บนฐานข้อมูลจริง ถ้าไม่อนุญาต ทำโค้ดต่อ ข้ามการลองในเบราว์เซอร์ที่ต้องอ่านตารางใหม่ และจดไว้ใน ledger

- [ ] **Step 2: เขียน `getEnglishOverview`** สถิติโครงเหมือนเดิมแต่ไม่มี `due` วันต่อเนื่องและจำนวนวันจาก `streakSummary(await loadCountedDays(userId), today())` สถานะวันนี้จาก `loadRoundStatus` ปฏิทินจาก `parseMonthParam` + `monthGrid` ส่วน `studied` คือวันที่นับได้ในเดือนนั้น ลบโค้ดกราฟ 30 วันและ `newPatternLimit` ออกจากฟังก์ชัน

- [ ] **Step 3: แก้หน้า** การ์ดบนสุดแสดงเลขวันต่อเนื่องตัวใหญ่ จำนวนวันที่เรียนจบ และปุ่มตามสถานะ (เริ่มรอบวันนี้ / เล่นต่อ / วันนี้เรียนจบแล้ว ลิงก์ไป `/english/review`) ใต้นั้นเป็น `StudyCalendar` (server component, ลิงก์ `?month=` เดือนก่อน และเดือนถัดไปเมื่อไม่ใช่เดือนปัจจุบัน, หัวสัปดาห์เริ่มวันจันทร์จาก dictionary, ชื่อเดือนจาก `Intl.DateTimeFormat` โดยภาษาไทยใช้ `th-TH-u-ca-gregory` ให้ปีเป็น ค.ศ., วันที่เรียนจบเป็นจุดเต็ม, วันนี้มีวงรอบ) แล้วบรรทัดคลังคำ (`รู้แล้วประมาณ X / N คำ · ทดสอบต่อ` หรือ `ทดสอบว่ารู้กี่คำ` ลิงก์ไป `/english/test`) สถิติโครงและ Roadmap คงเดิม ลบ `activity-chart.tsx` และคำใน dictionary ที่ใช้แค่ที่นั่น

- [ ] **Step 4: ตรวจ** `npx tsc --noEmit && npm run lint && npm test` → Expected: ไม่มี error, PASS

- [ ] **Step 5: ลองในเบราว์เซอร์** (เมื่อ migrate แล้ว) เปิด `/english` ที่จอ 390×844 → Expected: `0 วันต่อเนื่อง · เรียนจบทั้งหมด 6 วัน` ถ้ายังไม่มีรอบ ปฏิทินธันวาคมมีจุดวันที่ 11, 13, 14, 15, 17 เลื่อนไปกันยายนเห็นวันที่ 15 ปุ่มเป็นเริ่มรอบวันนี้ และบรรทัดคลังคำชวนทดสอบ

- [ ] **Step 6: Commit** `git commit -m "feat: show streak, study days and a month calendar"`

---

### Task 13: หน้าข้อสอบคลังคำ

**Files:** Create `src/app/english/test/actions.ts`, `page.tsx`, `test-home.tsx`, `test-session.tsx`, `preview/page.tsx`, `preview/test-preview.tsx`; Modify `src/app/english/actions.ts` (`deleteUserWord`), `src/lib/i18n/dictionaries.ts`

**Interfaces — Consumes:** Task 2 `buildOptions`; Task 7; Task 12 `loadTestRows`, `loadTestSummary` **Produces:**
```ts
// src/app/english/test/actions.ts ("use server")
export async function getTestSummary(): Promise<TestSummary>;
export async function startTestSet(mode: "new" | "retest"): Promise<TestQuestion[]>;
export async function answerTestQuestion(input: TestAnswerInput): Promise<TestAnswerResult>;
```

พฤติกรรม:
- `startTestSet`: `new` ใช้คำที่มองเห็นและยังไม่มีผล `retest` ใช้ `retestEligible` แล้ว `pickTestSet(ids, Math.random)` ตัวเลือกจาก `buildOptions(card, คำที่มองเห็นทั้งหมด, Math.random)`
- `answerTestQuestion`: คำไม่อยู่แล้ว → `{ ok: false }` ไม่อย่างนั้น `outcomeOf` แล้ว insert ผลครั้งแรกและล่าสุดเป็นค่าเดียวกัน `onConflictDoUpdate` ที่ (user_id, card_id) ตั้งเฉพาะ `lastResult`, `lastOn` จากนั้น `revalidatePath("/english")` และ `revalidatePath("/english/vocab")` ห้ามเขียนตาราง `vocab_review_*`
- `deleteUserWord` ลบ `vocab_test_results` ของคำนั้นก่อนลบคำ
- หน้าแรก: ทดสอบแล้วกี่คำ ตัวเลขประมาณหรือข้อความชวนทำชุดแรก ปุ่มทำชุดต่อไปเมื่อยังมีคำที่ไม่ได้ทดสอบ ปุ่มทดสอบซ้ำพร้อมจำนวนเมื่อมีคำที่ทดสอบซ้ำได้ ถ้าไม่มีอะไรให้ทำ แสดงวันที่ทดสอบซ้ำได้ครั้งถัดไป
- ชุดข้อสอบ: ถ่ายสำเนาคำถาม ทีละข้อ (`ข้อ i/n`) คำกับชนิดคำ 4 ตัวเลือก และปุ่มไม่รู้ ตอบแล้วแสดงข้อถูก (และข้อที่เลือกผิด) 1 วินาทีแล้วไปต่อเอง กันกดซ้ำ ส่งคำตอบทีละรายการตามลำดับ บันทึกล้มขึ้นปุ่มลองอีกครั้ง จบชุดแสดงจำนวนถูก ไม่รู้ ผิด และคำที่ยังไม่รู้พร้อมคำแปลและประโยคตัวอย่าง แล้วโหลดตัวเลขใหม่ด้วย `getTestSummary` ปุ่มทำชุดต่อไปกลับหน้าแรกด้วย `router.refresh()`
- พรีวิว: แบบเดียวกับ Task 11 ใช้ 5 ข้อตัวอย่างกับ save และ summary ปลอม

- [ ] **Step 1: เขียน action หน้า และพรีวิว** ตามพฤติกรรมข้างบน

- [ ] **Step 2: ตรวจ** `npx tsc --noEmit && npm run lint && npm test` → Expected: ไม่มี error, PASS

- [ ] **Step 3: ลองในเบราว์เซอร์** `/english/test/preview` ที่จอ 390×844 → Expected: ตอบถูก ผิด และไม่รู้ได้ เฉลยขึ้นแล้วไปต่อเอง หน้าจบชุดถูกต้อง แล้วเปิด `/english/test` จริง (อ่านอย่างเดียว) → Expected: ทดสอบแล้ว 0 / 3,041 และชวนทำชุดแรก ห้ามเริ่มชุดจริง

- [ ] **Step 4: Commit** `git commit -m "feat: add the vocabulary size test"`

---

### Task 14: ตัวกรองผลสอบในหน้ารายการคำ

**Files:** Modify `src/app/english/actions.ts` (`BrowseFilters`, `BrowseRow`, `getVocabList`), `src/app/english/vocab/page.tsx`, `vocab-filters.tsx`, `vocab-table.tsx`, `src/lib/i18n/dictionaries.ts`

**Interfaces — Produces:** `BrowseFilters.test?: WordStatus` และ `BrowseRow.testStatus: WordStatus`

- [ ] **Step 1: แก้ `getVocabList`** left join `vocab_test_results` ของผู้ใช้ กรอง known (`last_result = 'correct'`), unknown (`wrong` หรือ `dont_know`), untested (ไม่มีแถว) และคืน `testStatus` ทุกแถว

- [ ] **Step 2: แก้หน้า** อ่าน `?test=` และเก็บไว้ใน `pageHref` เพิ่ม Select ที่สามแบบเดียวกับระดับและแหล่งที่มา ป้ายสถานะในแต่ละแถว และปุ่มไป `/english/test` ข้างปุ่มเพิ่มคำศัพท์

- [ ] **Step 3: ตรวจ** `npx tsc --noEmit && npm run lint && npm test` → Expected: ไม่มี error, PASS

- [ ] **Step 4: ลองในเบราว์เซอร์** `/english/vocab` → Expected: ยังไม่ได้ทดสอบ 3,041 คำ รู้แล้วและยังไม่รู้แสดงข้อความไม่พบ ป้ายแต่ละแถวเป็นยังไม่ได้ทดสอบ เปลี่ยนตัวกรองแล้วหน้ากลับไปหน้า 1

- [ ] **Step 5: Commit** `git commit -m "feat: filter the word list by test result"`

---

### Task 15: ลบของเก่าและอัปเดตเอกสาร

**Files:** Modify `src/app/english/actions.ts`, `src/lib/patterns/session.ts`, `session.test.ts`, `src/lib/i18n/dictionaries.ts`, `CLAUDE.md`; Delete `src/app/english/review/review-session.tsx`

- [ ] **Step 1: ลบโค้ดที่ไม่ใช้** `getPatternQueue`, `submitPatternReview`, `PatternCard` และ import ที่ค้าง, `nextPosition`, `newPatternLimit`, `NEW_PATTERNS_PER_DAY` พร้อมเทสต์ของมัน (เก็บ `isAccidentalRating`), `review-session.tsx`, และคำใน dictionary ที่ไม่มีที่ใช้แล้ว (grep ทีละคำ)

- [ ] **Step 2: อัปเดตส่วนภาษาอังกฤษใน `CLAUDE.md`** `/english/review` เป็นรอบรายวัน เก็บใน `english_daily_rounds` (แผนและคำตอบเป็น JSON ไม่ revalidate ระหว่างเล่น) กฎอยู่ใน `src/lib/round/` ค่าคงที่อยู่ใน `compose.ts` แทน `NEW_PATTERNS_PER_DAY` `vocab_review_states/logs` กลับมาใช้กับควิซคำ วันต่อเนื่องนับรอบที่เล่นจบ บวกวันจากบันทึกเดิมก่อนรอบแรก `/english/test` เก็บใน `vocab_test_results` และไม่สร้าง review state ป้ายคำของประโยคนับทั้งประโยค (`patterns:retag`) และหน้าพรีวิวใช้เฉพาะตอนพัฒนา

- [ ] **Step 3: ตรวจทั้งหมด** `npm test && npm run lint && npm run build` → Expected: PASS ทั้งหมด และ grep ชื่อที่ลบไม่เจอใน `src/`

- [ ] **Step 4: Commit** `git commit -m "chore: remove the self-rated review and update project notes"`

---

### หลังทำครบทุก task

- [ ] **ตรวจทั้ง branch** ตามวิธีทำงานที่เลือก
- [ ] **รับงานกับเจ้าของโปรเจกต์ (ถามก่อน)** ให้เจ้าของเล่นรอบจริงของวันนี้บน dev server ที่จอมือถือ จับเวลา ปิดกลางรอบหนึ่งครั้งแล้วกลับมาเล่นต่อ และทำข้อสอบหนึ่งชุดโดยออกกลางชุดหนึ่งครั้ง จากนั้นรัน query อ่านอย่างเดียวจาก scratchpad → Expected: แถวรอบของวันนี้มี `finished_at`, `vocab_review_logs` วันนี้เท่ากับจำนวนข้อคำศัพท์ในรอบ (ปกติ 5), state ของโครงที่ทำครบถูกอัปเดต, ทุกข้อที่ตอบในข้อสอบมีแถวใน `vocab_test_results` และไม่มี `vocab_review_states` ใหม่จากข้อสอบ, `/english` แสดงวันต่อเนื่อง 1 เรียนจบทั้งหมด 7 วัน และจุดวันนี้ในปฏิทิน, ตัวกรองในหน้ารายการคำตรงกับผลสอบ, รอบใช้เวลาไม่เกิน 10 นาที
- [ ] **ปิดงาน** ใช้ superpowers:finishing-a-development-branch
