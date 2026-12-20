// Shape and rules of pattern-data/*.json, shared by the generator, the checker
// and the seeder. Relative imports only: scripts load this outside Next.
import { z } from "zod";
import { sceneSchema } from "./scene";

export const SENTENCES_PER_PATTERN = 6;

const sentenceSchema = z.object({
  id: z.string(),
  en: z.string().min(1),
  th: z.string().min(1),
  slots: z.array(z.string().min(1)),
  vocabCardIds: z.array(z.string().min(1)).min(1),
  scene: sceneSchema,
});

export const patternSchema = z.object({
  id: z.string().regex(/^p\d{3}$/),
  frame: z.string().min(1),
  topic: z.enum(["work", "travel", "smalltalk"]),
  level: z.enum(["A2", "B1"]),
  sentences: z.array(sentenceSchema).length(SENTENCES_PER_PATTERN),
});

export type Pattern = z.infer<typeof patternSchema>;
export type PatternSentence = Pattern["sentences"][number];

const BLANK = "___";

/** Matches `word` as a whole word, case-insensitive, allowing a plural s/es. */
export function wordRegex(word: string, flags = "i"): RegExp {
  const escaped = word.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`(?<![A-Za-z])${escaped}(e?s)?(?![A-Za-z])`, flags);
}

/** Whole-word, case-insensitive, allowing a plural s/es. */
export function containsWord(text: string, word: string): boolean {
  return wordRegex(word).test(text);
}

/** Returns human-readable problems; an empty array means the content is valid. */
export function validatePatterns(
  patterns: unknown,
  cards: { id: string; word: string }[],
  // Ids of patterns already in the content file: a word they use may have been
  // deleted since (the app skips it), so that alone does not make them invalid.
  { written = new Set<string>() }: { written?: Set<string> } = {}
): string[] {
  const parsed = z.array(patternSchema).safeParse(patterns);
  if (!parsed.success) {
    return parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`);
  }

  const words = new Map(cards.map((c) => [c.id, c.word]));
  const errors: string[] = [];
  const ids = new Set<string>();
  const frames = new Set<string>();

  for (const pattern of parsed.data) {
    if (ids.has(pattern.id)) errors.push(`${pattern.id}: duplicate id`);
    ids.add(pattern.id);
    const frameKey = pattern.frame.trim().toLowerCase();
    if (frames.has(frameKey)) errors.push(`${pattern.id}: duplicate frame "${pattern.frame}"`);
    frames.add(frameKey);

    const parts = pattern.frame.split(BLANK);
    const blanks = parts.length - 1;
    if (blanks < 1 || blanks > 2) {
      errors.push(`${pattern.id}: frame needs one or two ${BLANK} blanks`);
      continue;
    }

    pattern.sentences.forEach((s, index) => {
      const expectedId = `${pattern.id}-s${index + 1}`;
      if (s.id !== expectedId) errors.push(`${expectedId}: id is "${s.id}"`);

      // One voice across all patterns: the learner is a man.
      if (!s.th.trim().endsWith("ครับ") || /ฉัน|ค่ะ/.test(s.th)) {
        errors.push(`${s.id}: "th" must end with ครับ and use ผม, not ฉัน or ค่ะ`);
      }

      if (s.slots.length !== blanks) {
        errors.push(`${s.id}: ${s.slots.length} slots for ${blanks} blanks`);
      } else {
        const filled = parts.reduce((acc, part, i) => acc + s.slots[i - 1] + part);
        if (filled !== s.en) errors.push(`${s.id}: "${s.en}" is not the frame filled with its slots`);
      }

      // A tagged word may be anywhere in the sentence, frame included, but at
      // least one of them must be in a slot: that is what the pattern practises.
      let known = 0;
      let inSlot = 0;
      for (const cardId of s.vocabCardIds) {
        const word = words.get(cardId);
        if (word === undefined) {
          if (!written.has(pattern.id)) errors.push(`${s.id}: unknown vocabulary id ${cardId}`);
          continue;
        }
        known++;
        if (!containsWord(s.en, word)) errors.push(`${s.id}: "${word}" is not in the sentence`);
        if (s.slots.some((slot) => containsWord(slot, word))) inSlot++;
      }
      if (known > 0 && inSlot === 0) errors.push(`${s.id}: no tagged word is in a slot`);
    });
  }

  return errors;
}
