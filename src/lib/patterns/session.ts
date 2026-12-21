// The double-press rule shared by the daily round and the vocabulary test. No
// imports, so tests can load it outside Next.

const MIN_RATING_GAP_MS = 400;

/** The next screen's answer and next buttons sit where the previous ones were,
 * so the second half of a double press would answer something nobody has seen. */
export function isAccidentalRating(previousRatingAt: number | null, now: number): boolean {
  return previousRatingAt !== null && now - previousRatingAt < MIN_RATING_GAP_MS;
}
