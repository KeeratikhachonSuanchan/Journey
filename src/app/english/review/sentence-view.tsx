"use client";

import { Fragment } from "react";
import { Volume2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SceneArt } from "@/components/scene/scene";
import { useT } from "@/lib/i18n/context";
import type { SentenceView as Sentence } from "@/lib/round/progress";

/** A sentence in full: its picture, the frame with the slot words picked out, the Thai, and a replay button. */
export function SentenceView({ sentence, onReplay }: { sentence: Sentence; onReplay: () => void }) {
  const t = useT().english;
  return (
    <div className="flex w-full flex-col items-center gap-3 text-center">
      <div className="w-full max-w-md overflow-hidden rounded-xl">
        <SceneArt scene={sentence.scene} label={sentence.en} />
      </div>
      <div className="space-y-1">
        <div className="text-2xl font-semibold tracking-tight">
          {sentence.frame.split("___").map((part, i) => (
            <Fragment key={i}>
              {i > 0 && <span className="text-primary">{sentence.slots[i - 1]}</span>}
              {part}
            </Fragment>
          ))}
        </div>
        <div className="text-sm text-muted-foreground">{sentence.th}</div>
      </div>
      <Button variant="outline" className="h-11 px-4" onClick={onReplay}>
        <Volume2 />
        {t.replayAudio}
      </Button>
    </div>
  );
}
