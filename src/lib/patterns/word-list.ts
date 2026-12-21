// The vocabulary list the pattern generator gives the model: the words new
// sentences may be built on. Relative imports only: scripts load this.

export type ListCard = { id: string; word: string; level: string; source: string; oxford: boolean };

/** The learner's own words and Oxford 3000 words, which new sentences use first. */
function isPreferred(card: ListCard): boolean {
  return card.source === "user" || card.oxford;
}

/**
 * A2–B1 catalog words plus all of the learner's own, as "id word" lines: the
 * preferred words under a heading of their own, then the rest. Within each
 * part the learner's own words come first, then by id.
 */
export function vocabularyList(cards: readonly ListCard[]): string {
  const listed = cards
    .filter((c) => c.source === "user" || c.level === "A2" || c.level === "B1")
    .sort((a, b) => Number(b.source === "user") - Number(a.source === "user") || a.id.localeCompare(b.id));
  const lines = (part: ListCard[]) => part.map((c) => `${c.id} ${c.word}`).join("\n") || "(none)";
  return [
    "Preferred words (the learner's own and Oxford 3000):",
    lines(listed.filter(isPreferred)),
    "",
    "Other words:",
    lines(listed.filter((c) => !isPreferred(c))),
  ].join("\n");
}
