// Tunable knobs for the vocabulary SRS. Kept out of actions.ts because a
// "use server" file may only export async functions (and re-exported types) —
// see src/app/english/actions.ts.

// Leitner box considered "mastered" — must match the last key of
// BOX_INTERVALS_DAYS in ./srs-logic.
export const MASTERED_BOX = 6;

export const BROWSE_PAGE_SIZE = 30;
