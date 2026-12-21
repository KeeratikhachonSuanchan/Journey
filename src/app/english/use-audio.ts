import { useCallback, useEffect, useRef } from "react";
import { wordAudioSrc } from "@/lib/word-audio";

/**
 * One audio element per screen. A missing file or blocked autoplay only means
 * silence, never a stuck screen. A word with no recording yet (added after the
 * last `npm run vocab:audio`) is read by the browser's own voice instead.
 */
export function useAudio() {
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const stop = useCallback(() => {
    audioRef.current?.pause();
    window.speechSynthesis?.cancel();
  }, []);

  useEffect(() => stop, [stop]);

  const play = useCallback(
    (src: string, fallback?: string) => {
      stop();
      const audio = (audioRef.current ??= new Audio());
      audio.src = src;
      audio.play().catch((error: unknown) => {
        // NotSupportedError means no file. Blocked autoplay (NotAllowedError) stays silent.
        const missing = error instanceof DOMException && error.name === "NotSupportedError";
        if (fallback && missing && audio.src.endsWith(src)) speak(fallback);
      });
    },
    [stop]
  );

  const playWord = useCallback((cardId: string, word: string) => play(wordAudioSrc(cardId), word), [play]);

  return { play, playWord, stop };
}

function speak(text: string) {
  if (!("speechSynthesis" in window)) return;
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "en-US";
  window.speechSynthesis.speak(utterance);
}
