// Four-choice options for a word: the right meaning plus three distractors whose
// meanings cannot be mistaken for it. Used by the daily round and the vocabulary
// test. Pure and deterministic for a given rng, so a day's options never change.

export type QuizLevel = "A1" | "A2" | "B1" | "B2";
export type QuizCard = { id: string; word: string; meaning: string; level: QuizLevel; pos: string | null };
export type QuizOption = { cardId: string; meaning: string };

const LEVELS: readonly QuizLevel[] = ["A1", "A2", "B1", "B2"];

/** xmur3: a 32-bit hash of the seed string. */
function hashSeed(seed: string): number {
  let h = 1779033703 ^ seed.length;
  for (let i = 0; i < seed.length; i++) {
    h = Math.imul(h ^ seed.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  h = Math.imul(h ^ (h >>> 16), 2246822507);
  h = Math.imul(h ^ (h >>> 13), 3266489909);
  return (h ^ (h >>> 16)) >>> 0;
}

/** mulberry32 seeded from the string: same seed, same sequence of numbers in [0, 1). */
export function seededRng(seed: string): () => number {
  let a = hashSeed(seed);
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Fisher–Yates on a copy. */
export function shuffle<T>(items: readonly T[], rng: () => number): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

/** The separate Thai glosses of a meaning; parentheses stay with their gloss. */
export function glosses(meaning: string): string[] {
  return meaning
    .split(/[,/]/)
    .map((g) => g.trim())
    .filter((g) => g.length > 0);
}

/** Thai has no spaces between words, so one gloss inside another counts as the same meaning. */
export function meaningsOverlap(a: string, b: string): boolean {
  const gb = glosses(b);
  return glosses(a).some((x) => gb.some((y) => x.includes(y) || y.includes(x)));
}

/** "phrase/verb" → "phrase"; blank → null. */
export function primaryPos(pos: string | null): string | null {
  const first = pos?.split("/")[0].trim().toLowerCase();
  return first ? first : null;
}

function adjacentLevels(a: QuizLevel, b: QuizLevel): boolean {
  return Math.abs(LEVELS.indexOf(a) - LEVELS.indexOf(b)) === 1;
}

/**
 * Up to `count` distractors, filled tier by tier: same part of speech and level,
 * same part of speech and a neighbouring level, same part of speech, same level,
 * anything. A word without a part of speech starts at "same level". Order within
 * a tier comes from `rng`. A distractor never shares a meaning with the target or
 * with another distractor.
 */
export function pickDistractors(
  target: QuizCard,
  pool: readonly QuizCard[],
  rng: () => number,
  count = 3
): QuizCard[] {
  const pos = primaryPos(target.pos);
  const samePos = (c: QuizCard) => pos !== null && primaryPos(c.pos) === pos;
  const tiers: ((c: QuizCard) => boolean)[] = [
    (c) => samePos(c) && c.level === target.level,
    (c) => samePos(c) && adjacentLevels(c.level, target.level),
    (c) => samePos(c),
    (c) => c.level === target.level,
    () => true,
  ];

  const picked: QuizCard[] = [];
  const clashes = (c: QuizCard) =>
    c.id === target.id ||
    meaningsOverlap(c.meaning, target.meaning) ||
    picked.some((p) => p.id === c.id || meaningsOverlap(c.meaning, p.meaning));

  for (const inTier of pos === null ? tiers.slice(3) : tiers) {
    if (picked.length >= count) break;
    for (const candidate of shuffle(pool.filter(inTier), rng)) {
      if (clashes(candidate)) continue;
      picked.push(candidate);
      if (picked.length >= count) break;
    }
  }
  return picked;
}

/** The target and its distractors in an order fixed by `rng`. */
export function buildOptions(target: QuizCard, pool: readonly QuizCard[], rng: () => number): QuizOption[] {
  return shuffle([target, ...pickDistractors(target, pool, rng)], rng).map((c) => ({
    cardId: c.id,
    meaning: c.meaning,
  }));
}
