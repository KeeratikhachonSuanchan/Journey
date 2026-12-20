import { test } from "node:test";
import assert from "node:assert/strict";
import {
  buildOptions,
  glosses,
  meaningsOverlap,
  pickDistractors,
  seededRng,
  type QuizLevel,
} from "./distractors";

const card = (id: string, meaning: string, level: QuizLevel = "A2", pos: string | null = "noun") => ({
  id,
  word: id,
  meaning,
  level,
  pos,
});

const each = card("Each", "แต่ละ", "A1", "determiner");
const rarePool = [
  each,
  card("Every", "ทุก ๆ", "A1", "determiner"),
  card("Table", "โต๊ะ", "A1"),
  card("Chair", "เก้าอี้", "A2"),
  card("Red", "สีแดง", "A1", "adjective"),
];

test("glosses split on commas and slashes", () =>
  assert.deepEqual(glosses("ใบแจ้งหนี้, ใบวางบิล/บิล"), ["ใบแจ้งหนี้", "ใบวางบิล", "บิล"]));

test("meanings overlap when a gloss contains another", () => {
  assert.equal(meaningsOverlap("ลูกค้า", "ลูกค้า, ผู้ว่าจ้าง"), true);
  assert.equal(meaningsOverlap("ลูกค้าประจำ", "ลูกค้า"), true);
  assert.equal(meaningsOverlap("ห้อง", "หน้าต่าง"), false);
});

test("Customer never gets Client's meaning as a distractor", () => {
  const customer = card("Customer", "ลูกค้า");
  const pool = [
    customer,
    card("Client", "ลูกค้า, ผู้ว่าจ้าง"),
    card("Desk", "โต๊ะทำงาน"),
    card("Chair", "เก้าอี้"),
    card("Lamp", "โคมไฟ"),
    card("Cup", "ถ้วย"),
  ];
  for (let i = 0; i < 50; i++) {
    assert.ok(!pickDistractors(customer, pool, seededRng(`s${i}`)).some((c) => c.id === "Client"));
  }
});

test("the same part of speech and level come first", () => {
  const run = card("Run", "วิ่ง", "A1", "verb");
  const pool = [
    run,
    card("Jump", "กระโดด", "A1", "verb"),
    card("Swim", "ว่ายน้ำ", "A1", "verb"),
    card("Walk", "เดิน", "A1", "verb"),
    card("Table", "โต๊ะ", "A1", "noun"),
    card("Argue", "เถียง", "B1", "verb"),
  ];
  assert.deepEqual(
    pickDistractors(run, pool, seededRng("x"))
      .map((c) => c.id)
      .sort(),
    ["Jump", "Swim", "Walk"]
  );
});

test("a rare part of speech still gets three distractors with distinct meanings", () => {
  const picked = pickDistractors(each, rarePool, seededRng("y"));
  assert.equal(picked.length, 3);
  assert.equal(picked[0].id, "Every");
  for (const a of picked) {
    for (const b of picked) if (a !== b) assert.equal(meaningsOverlap(a.meaning, b.meaning), false);
  }
});

test("options hold the target once among four, in a repeatable order", () => {
  const options = buildOptions(each, rarePool, seededRng("z"));
  assert.equal(options.length, 4);
  assert.equal(options.filter((o) => o.cardId === "Each").length, 1);
  assert.deepEqual(buildOptions(each, rarePool, seededRng("z")), options);
});
