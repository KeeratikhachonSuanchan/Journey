"use client";

import { Volume2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useT } from "@/lib/i18n/context";

/** A word to study again: the word and its sound, what it means, and a sentence that uses it. */
export function WordRow({
  word,
  pos,
  meaning,
  example,
  missed = false,
  onSpeak,
  children,
}: {
  word: string;
  pos?: string | null;
  meaning: string;
  example?: string;
  missed?: boolean;
  onSpeak: () => void;
  /** Extra facts beside the word, such as its level. */
  children?: React.ReactNode;
}) {
  const t = useT().english;
  return (
    <div className="flex items-start gap-1 py-2.5">
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-2">
          <span className="font-study text-lg font-semibold">{word}</span>
          {pos && <span className="text-xs text-muted-foreground">{pos}</span>}
          {children}
          {missed && <Missed />}
        </div>
        <div>{meaning}</div>
        {example && <div className="font-study text-muted-foreground">{example}</div>}
      </div>
      <Speak label={t.playWord} onClick={onSpeak} />
    </div>
  );
}

/** A sentence to study again, with its sound. */
export function SentenceRow({
  en,
  th,
  missed = false,
  onSpeak,
}: {
  en: string;
  th: string;
  missed?: boolean;
  onSpeak: () => void;
}) {
  const t = useT().english;
  return (
    <div className="flex items-start gap-1 py-2.5">
      <div className="min-w-0 flex-1">
        <div className="font-study text-[1.0625rem] leading-snug font-semibold">{en}</div>
        <div className="text-muted-foreground">{th}</div>
        {missed && <Missed />}
      </div>
      <Speak label={t.playSentence} onClick={onSpeak} />
    </div>
  );
}

function Missed() {
  const t = useT().english;
  return (
    <Badge variant="outline" className="border-warning/50 text-warning">
      {t.dayMissed}
    </Badge>
  );
}

export function Speak({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <Button variant="ghost" size="icon" className="-my-1.5 -mr-2 text-primary" aria-label={label} onClick={onClick}>
      <Volume2 />
    </Button>
  );
}
