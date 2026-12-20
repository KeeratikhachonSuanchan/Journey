// Word tiles for building a sentence: the sentence's words without punctuation,
// plus one word borrowed from another sentence of the same pattern.
import { shuffle } from "../quiz/distractors";

const LEADING = /^["“‘(]+/;
const TRAILING = /[.,!?;:"”’)…]+$/;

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
    if (inAnswer.has(key) || seen.has(key)) continue;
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
