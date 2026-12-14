# Sentence Pattern Review Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** เปลี่ยนการทบทวนรายวันใน `/english/review` จากการ์ดคำเดี่ยว เป็นการ์ดโครงประโยคที่มีเสียงและภาพ

**Architecture:** เนื้อหาสร้างล่วงหน้าด้วยสคริปต์ เก็บเป็น JSON ใน `pattern-data/` และ mp3 ใน `public/` แล้ว seed ลงตารางใหม่ 4 ตาราง แอปอ่านอย่างเดียว ภาพวาดด้วย React SVG จากข้อมูลฉาก คำนวณรอบทบทวนด้วย `src/lib/srs/adapter.ts` เดิม

**Tech Stack:** Next.js 16.2.9, Drizzle, zod 4, `@anthropic-ai/sdk` 0.112.1, ElevenLabs REST, `node:test` ผ่าน tsx

**Spec:** `docs/superpowers/specs/2026-12-14-sentence-pattern-review-design.md`

## Global Constraints

- ห้ามแก้ `src/lib/srs/srs-logic.ts` และไม่แตะตาราง `vocab_*`
- "วันนี้" ใช้ `today()` / `formatDate()` จาก `src/lib/dates.ts`
- ตารางรายผู้ใช้กรองด้วย `getCurrentUserId()` เสมอ ตารางเนื้อหาไม่มี `user_id`
- หน้าเว็บและ server action ต้องไม่เรียก API ที่เสียเงิน
- ข้อความบนจอมีทั้ง `en` และ `th` ใน `src/lib/i18n/dictionaries.ts` client component เรียก `useT()` เอง ห้ามส่ง dictionary เป็น prop เข้า client component
- อ่านเอกสารที่เกี่ยวข้องใน `node_modules/next/dist/docs/` ก่อนเขียนโค้ด Next
- โครงใหม่วันละ 3, สูงสุด 40 การ์ดต่อรอบ, โครงละ 6 ประโยค
- ทำงานบน branch `feat/sentence-patterns` และ commit ท้ายทุก task ด้วยบรรทัด `Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>`
- **ต้องถามเจ้าของโปรเจกต์ก่อน:** `db:migrate` และ seed (ฐานข้อมูลจริง), รันสคริปต์ที่เสียเงิน, push หรือ deploy

## Review Focus

1. คำที่ประโยคอ้างถึงถูกลบจากคลัง การ์ดยังแสดงได้ แค่ไม่มีบรรทัดความหมายคำนั้น (Task 6)
2. ไฟล์เสียงหายหรือเบราว์เซอร์บล็อกการเล่นอัตโนมัติ การ์ดยังใช้และให้คะแนนได้ (Task 7)
3. รันสร้างเนื้อหาและ seed ซ้ำหลังเริ่มทบทวนแล้ว id เดิมไม่เปลี่ยน ความคืบหน้าไม่หาย (Task 1, 5)
4. กดรัว กดปุ่ม "ดูโครง" หรือใช้คีย์บอร์ด ไม่ข้ามการ์ดและไม่เฉลยเอง (Task 7)
5. ยังไม่มีโครงในฐานข้อมูล หรือครบโควตาวันนี้แล้ว หน้าแสดงข้อความ ไม่ error และรีเฟรชแล้วไม่ได้โครงใหม่เกิน 3 (Task 2, 7)

## File Structure

| ไฟล์ | หน้าที่ |
|---|---|
| `src/lib/patterns/scene.ts` | ชนิดและ zod schema ของฉาก รายชื่อชิ้นส่วน |
| `src/lib/patterns/content.ts` | schema ของโครงและประโยค กฎตรวจเนื้อหา |
| `src/lib/patterns/session.ts` | เลือกประโยค นับโควตา (ไม่แตะ DB) |
| `src/components/scene/` | วาด SVG จากข้อมูลฉาก |
| `scripts/patterns/{generate,audio,check,seed}.ts` | สร้าง ทำเสียง ตรวจ นำเข้า |
| `pattern-data/patterns.json`, `public/audio/patterns/` | เนื้อหาและเสียง |
| `src/app/english/**` | server action และหน้าจอ |

---

### Task 1: ฉากและกฎตรวจเนื้อหา

**Files:** Create `src/lib/patterns/scene.ts`, `content.ts`, `content.test.ts`; Modify `package.json`

**Interfaces — Produces:**
```ts
// scene.ts
export const BACKGROUNDS = ["hotel","restaurant","office","meeting-room","airport","cafe","shop","home","street"] as const;
export const OBJECTS = ["suitcase","key","bed","table","chair","plate","food","cup","laptop","phone","calendar","clock",
  "document","money","card","ticket","passport","plane","taxi","bus","map","bag","box","book","screen","chart",
  "umbrella","medicine","gift","door"] as const;
export const SLOTS = ["left","center","right","front-left","front-right","top-left","top-right"] as const;
export const sceneSchema; // { background, items: 1..5 }
export type Scene;
// item เป็น union ตาม kind:
//  { kind:"person", pose:"stand"|"sit"|"talk"|"point"|"walk", color:"teal"|"blue"|"purple"|"red", slot: left|center|right }
//  { kind:"object", id: (typeof OBJECTS)[number], slot: left|center|right|front-left|front-right }
//  { kind:"badge", badge:"number"|"day"|"time"|"nights", value: string (1..8), slot: top-left|top-right }
// slot ในฉากเดียวห้ามซ้ำ (กันของซ้อน)

// content.ts
export const patternSchema;  // { id: /^p\d{3}$/, frame, topic: "work"|"travel"|"smalltalk", level: "A2"|"B1", sentences: ยาว 6 }
export type Pattern; export type PatternSentence;
// sentence: { id: `${patternId}-s${1..6}`, en, th, slots: string[], vocabCardIds: string[] (>=1), scene: Scene }
export function validatePatterns(patterns: unknown, cards: { id: string; word: string }[]): string[]; // [] = ผ่าน
```

- [ ] **Step 1:** เพิ่ม script `"test": "tsx --test \"src/**/*.test.ts\""`
- [ ] **Step 2:** เขียน `content.test.ts` โดยมี fixture โครง `Can I book ___ for ___?` ครบ 6 ประโยค และ cards `[{id:"c1",word:"Room"},{id:"c2",word:"Table"}]` แต่ละ test เรียก `validatePatterns`:
  - fixture ถูกต้อง → `[]`
  - `en` ไม่เท่ากับ frame ที่แทน `___` ด้วย `slots` ตามลำดับ → มี error ที่ระบุ id ประโยค
  - จำนวน `slots` ไม่เท่าจำนวน `___` (frame มีได้ 1–2 ช่อง) → error
  - `vocabCardIds` ชี้ id ที่ไม่มีใน cards → error
  - คำของการ์ดไม่อยู่ใน slot ใดเลย → error (เทียบทั้งคำ ไม่สนตัวพิมพ์ ยอมรับพหูพจน์ `s`/`es`: `"two rooms"` ผ่านสำหรับ `Room`, `"mushroom"` ไม่ผ่าน)
  - มี 5 ประโยค, id โครงซ้ำ, frame ซ้ำ (ไม่สนตัวพิมพ์), สอง item ใช้ slot เดียวกัน → error ทุกกรณี
- [ ] **Step 3:** `npm test` → FAIL (ยังไม่มีโมดูล)
- [ ] **Step 4:** เขียน `scene.ts` และ `content.ts`
- [ ] **Step 5:** `npm test` → PASS
- [ ] **Step 6:** Commit `feat: add sentence pattern content schema`

### Task 2: ตรรกะรอบทบทวน

**Files:** Create `src/lib/patterns/session.ts`, `session.test.ts`

**Interfaces — Produces:**
```ts
export const NEW_PATTERNS_PER_DAY = 3;
export const SENTENCES_PER_PATTERN = 6;
export function nextPosition(current: number, result: ReviewResult, isIntro: boolean): number;
export function newPatternLimit(dueCount: number, introducedToday: number, sessionLimit: number): number;
```
`SESSION_LIMIT` (40) ใช้จาก `src/lib/srs/config.ts`

- [ ] **Step 1:** เขียน test
  - intro ทุกผลคะแนน → `1`
  - `nextPosition(1,"good",false)===2`, `(6,"easy",false)===1`, `(4,"again",false)===4`, `(4,"hard",false)===5`
  - `newPatternLimit(0,0,40)===3`, `(39,0,40)===1`, `(40,0,40)===0`, `(0,3,40)===0`, `(0,5,40)===0`
- [ ] **Step 2:** `npm test` → FAIL
- [ ] **Step 3:** เขียนสองฟังก์ชัน
- [ ] **Step 4:** `npm test` → PASS แล้ว commit `feat: add pattern session logic`

### Task 3: ตารางและสคริปต์นำเข้า

**Files:** Modify `src/db/schema.ts`; Create `scripts/patterns/seed.ts`, migration ใน `drizzle/`; Modify `package.json`

**Interfaces — Produces** (ชื่อ export ใน schema):
- `sentencePatterns`: `id` text PK, `frame`, `topic` text, `level` vocabLevelEnum, `sortOrder` int
- `patternSentences`: `id` text PK, `patternId` FK, `position` int (check 1..6), `en`, `th`, `slots` jsonb `string[]`, `vocabCardIds` jsonb `string[]`, `scene` jsonb `Scene`; unique `(patternId, position)`
- `patternReviewStates`: `id` uuid, `userId`, `patternId` FK, `box` (check 1..6), `dueDate`, `lastReviewedOn`, `introducedOn`, `totalReviews`, `correctStreak`, `nextPosition` int default 1; unique `(userId, patternId)`; index `(userId, dueDate)`, `(userId, introducedOn)`
- `patternReviewLogs`: `id` uuid, `userId`, `patternId` FK, `sentenceId` FK, `result` reviewResultEnum, `boxAfter`, `occurredOn`, `createdAt`; index `(userId, occurredOn)`

- [ ] **Step 1:** เพิ่มตารางตามรูปแบบของ `vocabReviewStates`
- [ ] **Step 2:** `npm run db:generate` แล้วอ่านไฟล์ SQL: ต้องมีแต่ `CREATE TABLE` / `CREATE INDEX` / constraint ของ 4 ตารางใหม่ ไม่มี `DROP` หรือ `ALTER` ตารางเดิม
- [ ] **Step 3:** เขียน `seed.ts` ตามแบบ `src/db/seed-vocab.ts` เรียก `validatePatterns` ก่อนเขียน upsert ด้วย id ไม่ลบแถวใด มี `--check` ที่ไม่เขียน DB เพิ่ม script `patterns:seed`
- [ ] **Step 4:** ถามเจ้าของโปรเจกต์ แล้วรัน `npm run db:migrate` → สำเร็จ
- [ ] **Step 5:** `npx tsc --noEmit` → ผ่าน แล้ว commit `feat: add sentence pattern tables`

### Task 4: ตัววาดฉาก

**Files:** Create `src/components/scene/{scene,backgrounds,people,objects,badges}.tsx`, `scene.test.tsx`; Modify `src/app/globals.css`, `package.json` (ให้ test รวม `*.test.tsx`)

**Interfaces — Consumes:** `Scene`, `BACKGROUNDS`, `OBJECTS` (Task 1). **Produces:** `export function SceneArt({ scene, label }: { scene: Scene; label: string })` คืน `<svg viewBox="0 0 400 260" role="img" aria-label={label}>`

- [ ] **Step 1:** เขียน test ด้วย `renderToStaticMarkup`: ทุก background, ทุก object, ทุก pose, ทุก badge render ได้ และ markup ของ object แต่ละชิ้นไม่ว่าง (`Record<ObjectId, …>` ให้ TypeScript บังคับว่าครบ)
- [ ] **Step 2:** `npm test` → FAIL
- [ ] **Step 3:** วาดชิ้นส่วน สไตล์เดียวกับภาพตัวอย่าง (คนแบบแบน สีจาก CSS variable) แต่ละ slot มีจุดยึดตายตัว สีฉาก (`--scene-wall`, `--scene-wood`, `--scene-paper`, `--scene-skin`) ประกาศใน `globals.css` ทั้ง `:root` และ `.dark` ขยับเบาๆ ด้วย CSS และปิดใน `prefers-reduced-motion`
- [ ] **Step 4:** `npm test` → PASS
- [ ] **Step 5:** สร้างหน้า HTML ชั่วคราวในโฟลเดอร์ scratchpad ที่แสดงทุก background และทุก object ถ่ายภาพหน้าจอทั้งสองธีม ตรวจว่าไม่มีชิ้นล้นกรอบหรือซ้อนกัน
- [ ] **Step 6:** Commit `feat: add composable scene illustrations`

### Task 5: สคริปต์สร้างเนื้อหาและเสียง

**Files:** Create `scripts/patterns/{generate,audio,check}.ts`, `pattern-data/patterns.json` (เริ่มจาก fixture 1 โครง `p001` เขียนมือ); Modify `package.json`, `.env.example`

**Interfaces — Consumes:** `patternSchema`, `validatePatterns` (Task 1). **Produces:** `public/audio/patterns/<sentenceId>.mp3`; scripts `patterns:generate`, `patterns:audio`, `patterns:check`

- [ ] **Step 1:** `generate.ts --count N`
  - อ่านคลังคำจาก `vocab_cards` (อ่านอย่างเดียว): คำของผู้ใช้ทั้งหมด แล้วคำกลางระดับ A2–B1
  - เรียกทีละ 5 โครง ด้วย `client.beta.messages.parse`, model `claude-opus-5-5`, `output_config: { effort: "medium", format: betaZodOutputFormat(z.object({ patterns: z.array(patternSchema) })) }`, `max_tokens: 16000`, `betas: ["server-side-fallback-2026-07-01"]`, `fallbacks: [{ model: "claude-opus-4-8" }]` รายการคำอยู่ใน `system` พร้อม `cache_control`
  - `stop_reason` เป็น `refusal` หรือ `max_tokens` หรือ parse ไม่ได้ → หยุดพร้อมข้อความ ของที่บันทึกแล้วไม่หาย
  - **ต่อท้ายไฟล์เท่านั้น** id นับต่อจากเดิม (ทับ id ที่โมเดลส่งมา) ส่ง frame เดิมไปด้วยเพื่อไม่ให้ซ้ำ โครงที่ `validatePatterns` ไม่ผ่านให้ทิ้งและรายงาน `--count` คือจำนวนรวมที่ต้องการ
- [ ] **Step 2:** `audio.ts`
  - `POST https://api.elevenlabs.io/v1/text-to-speech/{ELEVENLABS_ENGLISH_VOICE_ID}?output_format=mp3_44100_64` header `xi-api-key`, body `{ text, model_id: "eleven_multilingual_v2" }`
  - `public/audio/patterns/manifest.json` เก็บ hash ของ (text, voice, model) ต่อประโยค สร้างเฉพาะที่ hash เปลี่ยนหรือไฟล์ไม่มี
  - พิมพ์จำนวนตัวอักษรที่จะใช้ก่อนเริ่ม มี `--dry-run` HTTP error → หยุดพร้อมข้อความ
- [ ] **Step 3:** `check.ts`: `validatePatterns` กับคลังจาก DB, ทุกประโยคมี mp3 ขนาดมากกว่า 0, พิมพ์จำนวนคำในคลังที่ใช้ไปแล้ว ผิดข้อใด exit 1
- [ ] **Step 4:** เพิ่ม `ELEVENLABS_API_KEY=` และ `ELEVENLABS_ENGLISH_VOICE_ID=` ใน `.env.example`
- [ ] **Step 5:** `npm run patterns:audio -- --dry-run` → รายงาน 6 ประโยค ไม่เรียก API; `npm run patterns:generate -- --count 1` → ไม่สร้างเพิ่ม (มีครบแล้ว)
- [ ] **Step 6:** Commit `feat: add pattern content and audio scripts`

### Task 6: Server action

**Files:** Modify `src/app/english/actions.ts`

**Interfaces — Consumes:** ตาราง (Task 3), `nextPosition`, `newPatternLimit` (Task 2), `newStateFields`, `applyReview` (ส่ง `patternId` เป็น `cardId` ไม่ต้องแก้ adapter)

**Produces:**
```ts
export type PatternCard = {
  patternId: string; sentenceId: string; frame: string;
  en: string; th: string; slots: string[];
  vocab: { word: string; meaning: string }[]; // id ที่หาไม่เจอให้ข้าม
  scene: Scene; audioSrc: string; isIntro: boolean;
};
export async function getPatternQueue(): Promise<{ cards: PatternCard[]; dueTotal: number; patternTotal: number }>;
export async function submitPatternReview(patternId: string, sentenceId: string, result: ReviewResult): Promise<void>;
```

- [ ] **Step 1:** `getPatternQueue`: การ์ดครบกำหนดเรียง `dueDate, box` จำกัด 40 แล้วเติมโครงใหม่ตาม `sortOrder` จำนวน `newPatternLimit(...)` ประโยคเลือกด้วย `nextPosition` ที่เก็บไว้ (โครงใหม่ใช้ 1) ค้นคำในคลังด้วย `visibleCards(userId)` ฉากที่ `sceneSchema` ไม่ผ่านให้แทนด้วย `{background:"office",items:[]}` เฉพาะตอนแสดง
- [ ] **Step 2:** `submitPatternReview`: upsert แบบ `onConflictDoUpdate` ที่ `(userId, patternId)`, ตั้ง `nextPosition`, เขียน log, `revalidatePath("/english")` เท่านั้น ห้าม revalidate `/english/review`
- [ ] **Step 3:** ลบ `getReviewQueue`, `submitReview`, `QueueCard` (หน้าเดิมจะ error จนจบ Task 7 จึง commit รวมกับ Task 7)

### Task 7: หน้าทบทวน

**Files:** Modify `src/app/english/review/{page.tsx,review-session.tsx,loading.tsx}`, `src/lib/i18n/dictionaries.ts`

**Interfaces — Consumes:** `PatternCard`, `getPatternQueue`, `submitPatternReview` (Task 6), `SceneArt` (Task 4)

ข้อความใหม่ (`en` / `th`): `showPattern` "Show pattern"/"ดูโครง", `replayAudio` "Play again"/"ฟังอีกครั้ง", `newPattern` "New pattern"/"โครงใหม่", `sayItFirst` "Say it in English, then tap to check"/"พูดเป็นภาษาอังกฤษก่อน แล้วแตะเพื่อเฉลย", `noPatterns` "No sentence patterns yet"/"ยังไม่มีโครงประโยค"

- [ ] **Step 1:** หน้า: `patternTotal === 0` → `noPatterns`; ไม่มีการ์ด → ข้อความ `noCardsDue` เดิม
- [ ] **Step 2:** `review-session.tsx` คงของเดิม: snapshot `cards`, `answeredIndexRef`, ตัวบอกสถานะบันทึก, Space และ 1–4
  - `isIntro`: แสดงครบทันทีพร้อมปุ่มคะแนน ป้าย `newPattern`
  - ไม่ใช่ intro: ด้านหน้ามี `th`, `sayItFirst`, ปุ่ม `showPattern` (ต้อง `stopPropagation` ทั้งคลิกและคีย์)
  - เฉลย: `SceneArt` (label = `en`), `en` เน้นคำใน `slots`, `frame`, คำ = ความหมาย, ปุ่ม `replayAudio`
- [ ] **Step 3:** เสียง: ใช้ `Audio` ตัวเดียว เล่นตอนกดเฉลยและตอนขึ้นการ์ด intro หยุดตัวเก่าเมื่อเปลี่ยนการ์ด `play().catch(() => {})`
- [ ] **Step 4:** `npm run lint` และ `npm run build` → ผ่าน
- [ ] **Step 5:** ถามเจ้าของโปรเจกต์ แล้ว seed fixture และรัน `npm run dev` ตรวจในเบราว์เซอร์ที่ความกว้างมือถือและเดสก์ท็อป ทั้งสองธีม: intro, ให้คะแนน, กดรัว, ปุ่มดูโครง, คีย์บอร์ด, ลบไฟล์ mp3 ชั่วคราวแล้วการ์ดยังใช้ได้
- [ ] **Step 6:** Commit Task 6+7 `feat: review sentence patterns with audio and illustrations`

### Task 8: หน้าภาพรวมและหน้าคำศัพท์

**Files:** Modify `src/app/english/{actions.ts,page.tsx}`, `vocab/{page,vocab-table,vocab-filters}.tsx`, `dictionaries.ts`; Delete `src/app/english/box-badge.tsx`

- [ ] **Step 1:** `getEnglishOverview`: `total/mastered/learning/notStarted` นับโครง, `due` = ครบกำหนด + `newPatternLimit(...)` (ไม่เกินจำนวนโครงที่ยังไม่เริ่ม), สถิติต่อเนื่องและกราฟรวม `vocabReviewLogs` กับ `patternReviewLogs`
- [ ] **Step 2:** ป้าย `totalWords` เปลี่ยนเป็น `totalPatterns` "Total patterns"/"โครงทั้งหมด"
- [ ] **Step 3:** หน้าคำศัพท์: เอาคอลัมน์กล่อง ตัวกรองสถานะ `box`, `dueDate` และ join กับ `vocabReviewStates` ออก ลบคีย์ข้อความที่ไม่ใช้แล้ว
- [ ] **Step 4:** `npm run lint`, `npm run build`, `npm test` → ผ่าน
- [ ] **Step 5:** ตรวจในเบราว์เซอร์: ตัวเลขตรงกับคิว, กราฟยังมีประวัติเดิม, เพิ่มและลบคำได้
- [ ] **Step 6:** Commit `feat: show pattern progress and simplify vocab list`

### Task 9: ชุดทดลอง 5 โครง (จุดหยุดให้ตรวจ)

- [ ] **Step 1:** ให้เจ้าของโปรเจกต์ใส่ `ELEVENLABS_ENGLISH_VOICE_ID` และอนุญาตการรันที่เสียเงิน
- [ ] **Step 2:** `patterns:generate -- --count 5` → `patterns:audio` → `patterns:check` (ผ่าน) → `patterns:seed`
- [ ] **Step 3:** ให้เจ้าของโปรเจกต์ตรวจประโยค คำแปล เสียง และภาพในแอป **หยุดรอคำตอบ** แก้ prompt หรือชิ้นส่วนภาพตามที่บอก แล้วทำซ้ำจนผ่าน

### Task 10: ครบ 100 โครง

- [ ] **Step 1:** `patterns:generate -- --count 100` → `patterns:audio` (แจ้งจำนวนตัวอักษรก่อน) → `patterns:check` → `patterns:seed`
- [ ] **Step 2:** อ่านสุ่ม 10 โครง ตรวจไวยากรณ์ คำแปล และฉาก
- [ ] **Step 3:** อัปเดตหัวข้อ English ใน `CLAUDE.md` (การทบทวนใช้โครงประโยค, ตาราง `pattern_*`, สคริปต์ `patterns:*`, `npm test`)
- [ ] **Step 4:** `npm test`, `npm run lint`, `npm run build` → ผ่าน แล้ว commit `feat: add 100 sentence patterns`
- [ ] **Step 5:** รายงานผล และถามก่อน merge หรือ push
