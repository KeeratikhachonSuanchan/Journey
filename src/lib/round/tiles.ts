// Word tiles for building a sentence: the sentence's words without punctuation,
// plus one word borrowed from another sentence of the same pattern.
import { shuffle } from "../quiz/distractors";

const LEADING = /^["“‘(]+/;
const TRAILING = /[.,!?;:"”’)…]+$/;

/**
 * Words the Thai sentence rarely tells apart (a/the, my/your, this/that,
 * some/any). As the extra tile one could make an equally good sentence that is
 * marked wrong, so they are never borrowed.
 */
const SWAPPABLE = new Set([
  "a", "an", "the",
  "my", "your", "his", "her", "its", "our", "their",
  "this", "that", "these", "those",
  "some", "any",
]);

/** Words split on spaces; contractions ("I'm") and hyphenated words stay whole. */
export function tokenize(sentence: string): string[] {
  return sentence
    .split(/\s+/)
    .map((w) => w.replace(LEADING, "").replace(TRAILING, ""))
    .filter((w) => w.length > 0);
}

export function buildTiles(
  answerSentence: string,
  otherSentences: string[],
  rng: () => number
): { answer: string[]; tiles: string[] } {
  const answer = tokenize(answerSentence);
  const inAnswer = new Set(answer.map((w) => w.toLowerCase()));
  const seen = new Set<string>();
  const others: string[] = [];
  for (const word of otherSentences.flatMap(tokenize)) {
    const key = word.toLowerCase();
    if (inAnswer.has(key) || seen.has(key) || SWAPPABLE.has(key)) continue;
    seen.add(key);
    others.push(word);
  }
  const distractor = others.length > 0 ? [others[Math.floor(rng() * others.length)]] : [];
  return { answer, tiles: shuffle([...answer, ...distractor], rng) };
}

/** Right when every placed word matches the answer in order, ignoring case. */
export function checkTiles(answer: readonly string[], placed: readonly string[]): boolean {
  return answer.length === placed.length && answer.every((w, i) => w.toLowerCase() === placed[i].toLowerCase());
}

/**
 * Which placed words are out of place, as positions in `placed`: everything
 * outside the longest run of words already in the right order. Comparing
 * position by position would mark the whole sentence when only the first word
 * is missing.
 */
export function misplacedWords(answer: readonly string[], placed: readonly string[]): Set<number> {
  const a = answer.map((w) => w.toLowerCase());
  const p = placed.map((w) => w.toLowerCase());
  // longest[i][j]: words that can still match from a[i] and p[j] on.
  const longest = Array.from({ length: a.length + 1 }, () => new Array<number>(p.length + 1).fill(0));
  for (let i = a.length - 1; i >= 0; i--) {
    for (let j = p.length - 1; j >= 0; j--) {
      longest[i][j] = a[i] === p[j] ? longest[i + 1][j + 1] + 1 : Math.max(longest[i + 1][j], longest[i][j + 1]);
    }
  }

  const misplaced = new Set(p.keys());
  let i = 0;
  let j = 0;
  while (i < a.length && j < p.length) {
    if (a[i] === p[j]) {
      misplaced.delete(j);
      i++;
      j++;
    } else if (longest[i + 1][j] >= longest[i][j + 1]) i++;
    else j++;
  }
  return misplaced;
}
