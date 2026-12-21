// Turns the day's chosen patterns and words, already loaded from the database,
// into the round's plan: every item, its options or tiles, in playing order.
import type { VocabSource } from "../../db/schema";
import type { Scene } from "../patterns/scene";
import { buildOptions, type QuizCard } from "../quiz/distractors";
import { buildTiles } from "./tiles";
import type { PatternRole, RoundItem, RoundPlan, SentenceView } from "./progress";

/** Where a sentence's recording is served from (`npm run patterns:audio`). */
export function sentenceAudioSrc(sentenceId: string): string {
  return `/audio/patterns/${sentenceId}.mp3`;
}

export type PlanPattern = { patternId: string; frame: string; role: PatternRole; nextPosition: number };
export type PlanSentence = {
  id: string;
  patternId: string;
  position: number;
  en: string;
  th: string;
  slots: string[];
  vocabCardIds: string[];
  scene: Scene;
};
export type PlanCard = QuizCard & { example: string; source: VocabSource };

/** A new pattern shows sentence 1 as the model and builds 2 and 3; any other builds its next sentence. */
export function roundPositions(role: PatternRole, nextPosition: number): { model: number | null; builds: number[] } {
  return role === "fresh" ? { model: 1, builds: [2, 3] } : { model: null, builds: [nextPosition] };
}

function shownSentences(pattern: PlanPattern, sentences: readonly PlanSentence[]) {
  const own = sentences.filter((s) => s.patternId === pattern.patternId);
  const at = (position: number) => own.find((s) => s.position === position);
  const { model, builds } = roundPositions(pattern.role, pattern.nextPosition);
  return { own, model: model === null ? undefined : at(model), builds: builds.map(at).filter((s) => s !== undefined) };
}

/** Tags of the sentences the day will show, model sentences included, in playing order, once each. */
export function candidateWordIds(patterns: readonly PlanPattern[], sentences: readonly PlanSentence[]): string[] {
  const ids = new Set<string>();
  for (const pattern of patterns) {
    const { model, builds } = shownSentences(pattern, sentences);
    for (const s of model ? [model, ...builds] : builds) s.vocabCardIds.forEach((id) => ids.add(id));
  }
  return [...ids];
}

/** Words first in `wordIds` order, then each pattern's items in `patterns` order (due, fresh, practice). */
export function assemblePlan(input: {
  patterns: readonly PlanPattern[];
  sentences: readonly PlanSentence[];
  wordIds: readonly string[];
  cards: ReadonlyMap<string, PlanCard>;
  reviewedCardIds: ReadonlySet<string>;
  rng: () => number;
}): RoundPlan {
  const { cards, rng } = input;
  const pool = [...cards.values()];
  const items: RoundItem[] = [];

  for (const cardId of input.wordIds) {
    const card = cards.get(cardId);
    if (!card) continue;
    items.push({
      id: `w:${cardId}`,
      kind: "word",
      cardId,
      word: card.word,
      pos: card.pos,
      meaning: card.meaning,
      example: card.example,
      options: buildOptions(card, pool, rng),
      showIntro: !input.reviewedCardIds.has(cardId),
    });
  }

  for (const pattern of input.patterns) {
    const { own, model, builds } = shownSentences(pattern, input.sentences);
    const view = (s: PlanSentence): SentenceView => ({
      sentenceId: s.id,
      position: s.position,
      frame: pattern.frame,
      en: s.en,
      th: s.th,
      slots: s.slots,
      scene: s.scene,
      audioSrc: sentenceAudioSrc(s.id),
    });
    const base = { patternId: pattern.patternId, role: pattern.role };
    if (model) items.push({ id: `m:${model.id}`, kind: "model", ...base, sentence: view(model) });
    for (const s of builds) {
      const others = own.filter((o) => o.id !== s.id).map((o) => o.en);
      const { answer, tiles } = buildTiles(s.en, others, rng);
      items.push({ id: `b:${s.id}`, kind: "build", ...base, sentence: view(s), tiles, answer });
    }
  }

  return { version: 1, items };
}
