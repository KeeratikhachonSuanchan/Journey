import { useCallback, useEffect, useRef } from "react";

/** One audio element per round. A missing file or blocked autoplay only means silence, never a stuck screen. */
export function useAudio() {
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => () => audioRef.current?.pause(), []);

  const play = useCallback((src: string) => {
    const audio = (audioRef.current ??= new Audio());
    audio.pause();
    audio.src = src;
    audio.play().catch(() => {});
  }, []);

  const stop = useCallback(() => audioRef.current?.pause(), []);

  return { play, stop };
}
