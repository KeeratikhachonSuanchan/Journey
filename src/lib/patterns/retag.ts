// Finds the list words a pattern sentence uses anywhere, frame included, so
// the daily round can quiz them. Relative imports only: scripts load this.
import { wordRegex } from "./content";

export type TagCard = { id: string; word: string };
/** A word that must not be tagged: always, or only when `when` matches the sentence. */
export type TagExclusion = { word: string; when?: RegExp };

type Span = { start: number; end: number };

function isExcluded(word: string, en: string, exclusions: readonly TagExclusion[]): boolean {
  const key = word.trim().toLowerCase();
  return exclusions.some((ex) => ex.word.trim().toLowerCase() === key && (!ex.when || ex.when.test(en)));
}

/**
 * Card ids whose word appears in `en`, ordered by first appearance. A word is
 * dropped when every place it appears lies inside a longer matched word
 * ("Excuse" inside "Excuse me"). Exclusions are applied first, so a wrong-sense
 * phrase does not hide the shorter word inside it.
 */
export function findTagCandidates(en: string, cards: TagCard[], exclusions: TagExclusion[]): string[] {
  const found: { id: string; spans: Span[] }[] = [];
  for (const card of cards) {
    if (!card.word.trim() || isExcluded(card.word, en, exclusions)) continue;
    const spans = [...en.matchAll(wordRegex(card.word, "gi"))].map((m) => ({
      start: m.index,
      end: m.index + m[0].length,
    }));
    if (spans.length > 0) found.push({ id: card.id, spans });
  }

  const insideLonger = (span: Span, self: string) =>
    found.some(
      (other) =>
        other.id !== self &&
        other.spans.some(
          (o) => o.start <= span.start && span.end <= o.end && o.end - o.start > span.end - span.start
        )
    );

  return found
    .filter((f) => !f.spans.every((span) => insideLonger(span, f.id)))
    .sort((a, b) => a.spans[0].start - b.spans[0].start)
    .map((f) => f.id);
}

/** Existing tags stay first and in order; newly found words follow, once each. */
export function retagSentence(
  existing: string[],
  en: string,
  cards: TagCard[],
  exclusions: TagExclusion[]
): string[] {
  const result = [...existing];
  for (const id of findTagCandidates(en, cards, exclusions)) {
    if (!result.includes(id)) result.push(id);
  }
  return result;
}
