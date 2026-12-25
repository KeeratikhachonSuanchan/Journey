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
    <>
      {/* Tied to the screen's height, so the sentence under it stays in view on a short phone. */}
      <div className="w-full max-w-[min(26rem,44dvh)] overflow-hidden rounded-xl">
        <SceneArt scene={sentence.scene} label={sentence.en} />
      </div>
      <div className="space-y-1">
        <div className="font-study text-2xl leading-snug font-bold text-balance">
          {sentence.frame.split("___").map((part, i) => (
            <Fragment key={i}>
              {i > 0 && <span className="text-primary">{sentence.slots[i - 1]}</span>}
              {part}
            </Fragment>
          ))}
        </div>
        <div className="text-base">{sentence.th}</div>
      </div>
      <Button variant="ghost" className="-my-1 text-primary" onClick={onReplay}>
        <Volume2 />
        {t.replayAudio}
      </Button>
    </>
  );
}
