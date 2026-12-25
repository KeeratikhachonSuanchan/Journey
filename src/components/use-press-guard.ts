import { useCallback, useRef } from "react";
import { isAccidentalRating } from "@/lib/patterns/session";

/**
 * Returns a check to call first in an answer or next button's handler: false
 * for a press that came too soon after the previous one (a double tap).
 */
export function usePressGuard(): () => boolean {
  const pressedAtRef = useRef<number | null>(null);
  return useCallback(() => {
    // Otherwise the pressed button keeps focus and Enter or Space presses it again.
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
    const now = performance.now();
    if (isAccidentalRating(pressedAtRef.current, now)) return false;
    pressedAtRef.current = now;
    return true;
  }, []);
}
