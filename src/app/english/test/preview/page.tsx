export const dynamic = "force-dynamic";

import Link from "next/link";
import { notFound } from "next/navigation";
import { buildOptions, seededRng, type QuizCard } from "@/lib/quiz/distractors";
import type { TestQuestion } from "@/lib/vocab-test/logic";
import { TestPreview } from "./test-preview";

const CARDS: (QuizCard & { example: string })[] = [
  { id: "fx-postpone", word: "postpone", meaning: "เลื่อนออกไป", level: "B1", pos: "verb", example: "We had to postpone the meeting." },
  { id: "fx-repair", word: "repair", meaning: "ซ่อมแซม", level: "A2", pos: "verb", example: "They repaired the roof last week." },
  { id: "fx-recommend", word: "recommend", meaning: "แนะนำ", level: "B1", pos: "verb", example: "Can you recommend a good hotel?" },
  { id: "fx-receipt", word: "receipt", meaning: "ใบเสร็จ", level: "A2", pos: "noun", example: "Please keep your receipt." },
  { id: "fx-polite", word: "polite", meaning: "สุภาพ", level: "A2", pos: "adjective", example: "She is always polite to customers." },
  { id: "fx-confirm", word: "confirm", meaning: "ยืนยัน", level: "B1", pos: "verb", example: "Please confirm your booking." },
  { id: "fx-borrow", word: "borrow", meaning: "ยืม", level: "A2", pos: "verb", example: "Can I borrow your pen?" },
  { id: "fx-schedule", word: "schedule", meaning: "ตารางเวลา", level: "A2", pos: "noun", example: "Check the train schedule." },
];

/** Dev only: the real test screens with a pretend server, so no answer reaches the database. */
export default async function TestPreviewPage({
  searchParams,
}: {
  searchParams: Promise<{ fail?: string | string[] }>;
}) {
  if (process.env.NODE_ENV === "production") notFound();
  const { fail } = await searchParams;
  const failOnce = fail === "1";

  const rng = seededRng("test-preview");
  const questions: TestQuestion[] = CARDS.slice(0, 5).map((card) => ({
    cardId: card.id,
    word: card.word,
    pos: card.pos,
    meaning: card.meaning,
    example: card.example,
    options: buildOptions(card, CARDS, rng),
  }));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
        <span>Test preview (dev only, nothing is saved)</span>
        <Link href={failOnce ? "/english/test/preview" : "/english/test/preview?fail=1"} className="underline">
          {failOnce ? "normal saves" : "fail the 3rd save"}
        </Link>
      </div>
      <TestPreview key={String(failOnce)} questions={questions} failOnce={failOnce} />
    </div>
  );
}
