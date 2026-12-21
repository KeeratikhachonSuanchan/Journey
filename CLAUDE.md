# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## Next.js version warning

This project runs **Next.js 16.2.9**, which post-dates most training data. `AGENTS.md` (imported above) directs you to `node_modules/next/dist/docs/` before writing routing/caching/data-fetching code — treat that as load-bearing, not optional, since App Router APIs here (e.g. `use cache`, Cache Components, `unstable_instant`) may differ from what you already "know."

## Commands

```bash
npm run dev          # dev server
npm run build         # production build
npm run lint          # eslint (flat config, eslint-config-next)
npm run db:generate    # generate a Drizzle migration from schema.ts changes
npm run db:migrate     # apply migrations (drizzle-kit migrate, uses DIRECT_URL)
npm run db:seed        # seed one hardcoded user + sample data (tsx src/db/seed.ts)
npm run db:studio      # Drizzle Studio
npm test               # node:test via tsx (src/**/*.test.ts, *.test.tsx)

npm run patterns:generate -- --count N   # Claude appends to pattern-data/patterns.json (paid; N = total wanted)
npm run patterns:audio                   # ElevenLabs mp3s into public/audio/patterns (paid; --dry-run to count)
npm run patterns:retag                   # tag every list word each sentence uses (report; -- --write saves it)
npm run patterns:check                   # content rules, vocabulary ids, audio present
npm run patterns:seed                    # upsert into pattern tables, never deletes
npm run vocab:audio                      # ElevenLabs mp3 per word into public/audio/words, user + Oxford first (paid; --dry-run, --preferred, --ids a,b)
```

Tests cover only pure logic and the scene renderer. Type-check with `tsc --noEmit` (via the `next` build) since there's no standalone `typecheck` script.

Env vars (`.env.local`): `DATABASE_URL` (pooled, used by `src/db/index.ts`) and `DIRECT_URL` (direct connection, used by `drizzle.config.ts` for migrations) — both point at the same Supabase Postgres instance.

## Architecture

**Core domain concept**: this app is one generic loop — **Define → Break down → Log → Review** — applied to two domains (finance and self-development/"dev"), not two separate apps. See `journey-build-prompt.md` for the original spec and the non-negotiable design decisions; the schema and route structure exist to keep both domains sharing the same conceptual model so a third domain could be bolted on later.

- **Goals vs. habits are intentionally separate tables** (`src/db/schema.ts`): goals are one-off and period-bound (`periodStart`/`periodEnd`, `domain: 'finance'|'dev'`), habits are recurring (`cadence`). Do not merge them.
- **Reflections are the differentiator**: a reflection (`outcome` + free-text `reason` + optional `reasonTag`) is the only thing that can set a goal's `status`. There is no scheduled job that marks goals `missed` — a goal stays `open` until the user explicitly reflects. Any new feature that touches goal status must go through a reflection, not a direct status write.
- **`reflections.goal_id`/`habit_id` is XOR-enforced** by a DB check constraint (`goal_or_habit_xor`) — exactly one is set, never both/neither.
- **`goals.parentId` is a self-reference that is stored but has no rollup/aggregation logic** — deliberately inert in the current phase (see build-prompt "Critical design decisions"). Don't add roll-up math unless explicitly asked.
- **Buckets (needs/wants/savings) live on `categories`, never on `transactions`** — bucket totals in `src/lib/finance.ts` are always derived by joining a transaction through its category. Don't add a bucket column to transactions.
- **Single-user, no auth (phase 1)**: `src/lib/currentUser.ts` returns a hardcoded `SEED_USER_ID`. Every table still carries `user_id` and every query still filters by it, so real auth can be dropped in later without a schema change — keep writing queries that filter by `getCurrentUserId()` even though today it's a constant.
- **Money is stored/passed as numeric strings**, not floats (Drizzle `numeric` columns come back as `string`); arithmetic goes through `parseFloat` at the point of use in `src/lib/finance.ts`, not earlier.
- **"Today" is anchored to Bangkok time** regardless of server timezone (`src/lib/dates.ts` `nowInBangkok()`), and `weekStart` is always Monday-based. Use the helpers in `src/lib/dates.ts` for any date/period math instead of raw `Date`/`date-fns` calls — this is the one shared date utility used across finance and goals periods.
- **Data access pattern**: each route segment owns an `actions.ts` with `"use server"` functions that both mutate (via Drizzle) and read (e.g. `getTodayData`, `getFinanceData`, `getWeeklyReview`); pages call these directly as async Server Components. Mutations end with `revalidatePath(...)` for every route that shows the changed data (check sibling actions in the same file for the full revalidate list before adding a new mutation).
- **i18n and theme are both cookie-backed, server-first**: `src/lib/i18n` (locale: `en`/`th`, dictionaries in `dictionaries.ts`) and `src/lib/theme` (light/dark) each follow the same `server.ts` (read cookie) + `context.tsx` (client provider) + `actions.ts` (server action to set cookie) split. Follow this same three-file split if adding another cookie-backed preference.
- **`src/app/workout` is a separate, mostly static personal tracker** (exercise/running plan data + tables), not part of the finance/goals domain loop — its `data.ts`/`running-data.ts` are hand-authored content, not DB-backed.
- Migrations in `drizzle/` are checked in and generated from `src/db/schema.ts` — never hand-edit a migration file; change the schema and run `db:generate`.
- **`src/app/english` (daily round, vocabulary test, Learning Roadmap) is a third domain loop, separate from finance/goals** — it does not reuse `habits`/`reflections`. `/english/review` is the **daily round**: 5 words as a four-choice meaning quiz, then sentence patterns (frame with `___` blanks, six sentences each, one scheduled state per pattern) built from word tiles. Each day's round is one `english_daily_rounds` row per user and day, holding its `plan` and the answers so far (`progress`) as JSON, so leaving and coming back resumes it. Answering today's round revalidates `/english`; in Next 16.2.9 any `revalidatePath` in a server action also re-renders the page the action came from, so the round page re-runs after each saved answer and `RoundSession` must keep the round it mounted with. Answers to the previous day's round (play past midnight) skip revalidation, or that re-render would create the new day's round from a schedule still being updated (`answerMayRevalidate`). The rules are pure, tested functions in `src/lib/round/` (`compose.ts` picks the words and patterns: `WORDS_PER_ROUND`, `MAX_DUE_PATTERNS`, `newPatternCount`, `PRACTICE_PATTERNS`; words rank by tier — due, failed the test, untested, the rest — then the user's own and Oxford 3000 words first, then A2–B1, B2, A1); its DB reads are in `src/lib/round/queries.ts`. A word's first answer in a round writes `vocab_review_states`/`vocab_review_logs`; a pattern's state and `pattern_review_logs` are written once all its items in the round are answered (practice patterns, which only fill an otherwise empty day, don't move the schedule). The streak and the total study days count finished rounds only, plus days with older review or roadmap activity before the first round (`loadCountedDays`). `/english/test` (vocabulary-size test, sets of 50 over the whole word list, Oxford 3000 words drawn first; the headline estimate counts Oxford words and other words get a line of their own) keeps each word's latest answer in `vocab_test_results` (one row per user and card) and never creates review state; `/english/vocab` shows and filters by that status. `/english/review/preview` and `/english/test/preview` are dev-only pages with fake saves (`?fail=1` fails one save) and return 404 in production.
- **English content and words**: patterns are generated offline into `pattern-data/patterns.json` + `public/audio/patterns/` and seeded into `sentence_patterns`/`pattern_sentences` (content, no `user_id`); `pattern_review_states`/`pattern_review_logs` are user-scoped. The app never calls a paid API for this. Words get one recording each the same way, `public/audio/words/<cardId>.mp3` (`npm run vocab:audio`, model `eleven_v4_turbo`; only missing or changed words are sent, and `SPOKEN` in `src/lib/word-audio.ts` makes words spelled alike read in the card's sense, e.g. "to close"). The round plays a word as it appears; the word list and the test play it only on a tap; a word without a file (added after the last run) falls back to the browser's speech synthesis (`src/app/english/use-audio.ts`). Pattern, sentence and card ids are permanent (progress is keyed by them). A sentence's `vocabCardIds` tag every list word in the whole sentence, frame included, because the round quizzes them (`npm run patterns:retag`), except grammar words and wrong-sense uses, which `EXCLUSIONS` in `scripts/patterns/retag.ts` lists. `vocab_cards.oxford` marks Oxford 3000 headwords; it comes from `vocab-data/*.json` when seeding, on the user's own words too (the only column the seed updates on those). `patterns:generate` gives the model the user's own and Oxford words as the preferred part of its word list (`src/lib/patterns/word-list.ts`). Illustrations are data, not markup: a `scene` names parts that `src/components/scene` draws. `vocab_cards.user_id` is `NULL` for shared catalog words and set only for user-added words — never filter it with a bare `eq(userId)`; use `visibleCards(userId)` from `src/lib/srs/queries.ts`. The Leitner algorithm is verbatim in `src/lib/srs/srs-logic.ts` (do not edit); DB/Bangkok reconciliation lives in `src/lib/srs/adapter.ts`, which patterns use by passing `patternId` as `cardId`.