# Metro-Map Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking. The user asked for low cost: work inline, no subagents. Nothing is committed until the user asks, so the usual commit steps are left out.

**Goal:** Restyle the whole app as a metro map and fix the daily-use problems in the English section, without changing any practice rule, content or table.

**Architecture:** Colours, type and control sizes live in `globals.css` and `src/components/ui`, so most pages change through tokens. `Nav` puts `data-section` on the header and CSS sets `--primary` for the whole document from it. The round and the vocabulary test share one full-screen frame (`FocusFrame`) that owns the progress line and the fixed main button.

**Tech Stack:** Next.js 16.2.9, React 19, Tailwind v4, `@base-ui/react`, lucide-react, Drizzle, `node:test` via tsx.

**Spec:** `docs/superpowers/specs/2026-12-25-metro-redesign-design.md`

## Global Constraints

- No new packages, no migration, no paid API call. Never open `/english/review` against the real database while testing: it creates the day's round. Use the two `preview` pages.
- `src/lib/srs/srs-logic.ts` stays untouched; `RoundSession` keeps the round it mounted with; goal status changes only through reflections.
- Every new string goes in `Dictionary`, `en` and `th`. Client components call `useT()`; dictionaries are never passed as props into client components.
- Buttons and inputs are at least 44 px high (`sm` is 36 px and never the only way to do something). Text at least 4.5:1 in both themes. State is never shown by colour alone.
- Numbers use Anuphan (Atkinson has a slashed zero). English study text uses the `font-study` utility. `font-mono` is gone.

## Review Focus

1. A sentence with the same word twice ("The cat saw the dog"): only the misplaced copy is marked. → Task 1
2. A round finished after midnight: the finish screen shows the week of the round's own day. → Task 1
3. Undo on Today for something reflected on twice, or on another day: only that reflection goes, and a goal can never be reopened by undo. → Task 6
4. Pressing Enter while a button has focus must not fire the main action twice; 1–4 must not fire while a field has focus. → Task 4 (checked in the browser)
5. A long Thai or English word in tiles, chips, the bottom bar or table rows at 360 px: wraps or truncates, never scrolls the page sideways. → Task 8 (checked in the browser)

---

### Task 1: Pure helpers

**Files:** Modify `src/lib/round/tiles.ts`, `src/lib/round/days.ts`, `src/lib/round/progress.ts`; Test `tiles.test.ts`, `days.test.ts` beside them.

**Interfaces — produces:**
- `misplacedWords(answer: readonly string[], placed: readonly string[]): Set<number>` — positions in `placed` outside the longest run of words already in the right order (case ignored).
- `type WeekDay = { day: string; done: boolean }`, `weekOf(day: string, done: ReadonlySet<string>): WeekDay[]` — seven days, Monday first, of the week holding `day`.
- `type LineCell = { done: boolean; before: boolean; after: boolean; soon: boolean }`, `lineCell(day: string, done: ReadonlySet<string>, todayStr: string): LineCell` — how a day joins its neighbours on the calendar: `before`/`after` when a line runs to the previous/next day, `soon` when that line is the one still to be earned (yesterday done, today not).
- `TodayRound.week: WeekDay[]`.

- [x] Write failing tests:

```ts
test("only the word out of place is marked", () => {
  const answer = ["He", "was", "too", "tired", "to", "study"];
  assert.deepEqual([...misplacedWords(answer, ["He", "was", "tired", "too", "to", "study"])].length, 1);
  assert.deepEqual([...misplacedWords(answer, ["was", "too", "tired", "to", "study"])], []); // one missing, none misplaced
  assert.deepEqual([...misplacedWords(answer, ["He", "was", "too", "tired", "to", "study", "book"])], [6]);
});
test("a word used twice is marked only where it is out of place", () =>
  assert.deepEqual([...misplacedWords(["The", "cat", "saw", "the", "dog"], ["the", "The", "cat", "saw", "dog"])].length, 1));
test("the week of a day runs Monday to Sunday and knows its finished days", () => {
  const week = weekOf("2026-12-27", new Set(["2026-12-21", "2026-12-28"])); // a Sunday
  assert.equal(week[0].day, "2026-12-21"); assert.equal(week[6].day, "2026-12-27");
  assert.deepEqual(week.filter((d) => d.done).map((d) => d.day), ["2026-12-21"]);
});
test("the line joins finished days and stays dashed up to an unfinished today", () => {
  const done = new Set(["2026-12-23", "2026-12-24"]);
  assert.deepEqual(lineCell("2026-12-23", done, "2026-12-25"), { done: true, before: false, after: true, soon: false });
  assert.deepEqual(lineCell("2026-12-24", done, "2026-12-25"), { done: true, before: true, after: true, soon: true });
  assert.deepEqual(lineCell("2026-12-25", done, "2026-12-25"), { done: false, before: true, after: false, soon: true });
});
```

- [x] Run `npx tsx --test "src/lib/round/*.test.ts"`: the new tests fail. Implement (longest common subsequence for `misplacedWords`; `weekStart` from `src/lib/dates.ts` for `weekOf`). Run again: all pass.
- [x] Fill `week` in `getTodayRound` from the counted days it already loads, and in `review/preview/fixture.ts`.

### Task 2: Tokens, type and shared controls

**Files:** Modify `src/app/globals.css`, `src/app/layout.tsx`, `src/components/ui/{button,card,input,select,textarea,label,tabs,table,dialog,badge,skeleton,dropdown-menu,date-picker,calendar}.tsx`, `src/components/{spinner,page-skeletons}.tsx`, `src/lib/line.ts` (the six dark hex values only).

**Interfaces — produces:**
- CSS: colour tokens from the spec; `--needs`, `--wants`, `--savings` (Tailwind `bg-needs` …); `--line-<section>` per section; `:root:has([data-section="x"])` and `[data-line="x"]` set `--primary`, `--primary-foreground`, `--ring`; utility `font-study`; `body:has([data-focus])` hides elements marked `data-chrome`.
- `Button` sizes: `default` 44, `sm` 36, `lg` 52, `icon` 44, `icon-sm` 36; pill shaped.
- `Card`: flat, 18 px radius, 20 px padding; `CardTitle` is sentence-case, 17 px semibold. Pages stop adding `py-*` to `CardContent`.
- `src/components/page-header.tsx`: `PageHeader({ title, sub?, children? })`.
- `src/components/fold.tsx`: `Fold({ title, sub?, defaultOpen?, openOnWide?, children })` — a card row that opens on a tap, for anything folded away; `openOnWide` keeps it open from `lg`.

- [x] Write the tokens and components; delete `font-mono` and `uppercase tracking-wide` uses across `src`.
- [x] Verify: `npx tsc --noEmit`, `npm run lint`, `npm test`; `grep -rn "font-mono\|uppercase" src` finds nothing.

### Task 3: Shell

**Files:** Modify `src/app/layout.tsx`, `src/components/nav.tsx`, `live-clock.tsx`; Create `src/components/bottom-nav.tsx`, `src/components/sections.ts`; Delete `src/components/mobile-nav.tsx`.

**Interfaces — produces:** `SECTIONS: { key: SectionKey; href: string; icon: LucideIcon }[]`, `sectionOf(pathname: string): SectionKey` (unknown paths are `"dashboard"`), `isActive(pathname, href)`.

- [x] Header with the wordmark, desktop links (a ring marks the active one), clock, toggles. Bottom bar below `md` with six items, `env(safe-area-inset-bottom)`, `viewportFit: "cover"`; `main` gets matching bottom padding. Both carry `data-chrome`.
- [x] Verify in the browser at 390 px and 1280 px: every section one tap away, active item in its line colour, nothing hidden behind the bar.

### Task 4: Practice frame, daily round and test

**Files:** Create `src/app/english/focus-frame.tsx`, `src/app/english/week-line.tsx`; Modify `review/{page,round-session,word-step,build-step,sentence-view,round-end,loading}.tsx`, `test/{page,test-home,test-session}.tsx`, both `preview/page.tsx`, `quiz-options.tsx`, `word-heading.tsx`; Test `src/lib/round/progress.test.ts`.

**Interfaces — produces:**
- `FocusFrame({ progress?, notice?, children })` renders `data-focus`, the close button and the progress line; inside it `FocusBody` is the part that scrolls and `FocusAction` the reserved bottom slot.
- `MainAction({ onPress, disabled?, variant?, children })` — the button in that slot; Enter presses it unless a button, link or field has focus.
- `QuizOptions` handles keys 1–4 and shows the number on each option from `md` up.
- `missedItems(plan: RoundPlan, attempts: readonly RoundAttempt[]): RoundItem[]` in `progress.ts` — items whose first answer was wrong, in plan order (tested with one word and one build wrong, then right).
- `WeekLine({ week, today, draw? })` — seven stations; `draw` animates the last segment once, off under reduced motion.

- [x] Failing test for `missedItems`, then implement.
- [x] Word step, build step, model step, finish screen and test session on the frame. Build result: the player's own sentence with misplaced words struck through, then picture, right sentence, Thai, replay.
- [x] Test end: main button starts the next set at once; a second one goes back.
- [x] Verify on both preview pages, normal and `?fail=1`: play to the end with taps and with the keyboard; the main button's top edge has the same y on every step.

### Task 5: English home and word list

**Files:** Modify `src/app/english/{page,section-nav,study-calendar,day-activity-card,roadmap-section,loading}.tsx`, `vocab/{page,vocab-filters,loading}.tsx`, `vocab/new/*`; Create `vocab/vocab-list.tsx` (replaces `vocab-table.tsx`).

- [x] Tabs overview / vocabulary / test. Overview order: round card, calendar line, the chosen day, progress, Roadmap in a `Fold`; two columns from `lg`.
- [x] Day card: tabs for words, sentences and test when more than one has something; missed ones first.
- [x] Word list: search, status chips, level and source selects, rows with word, meaning, level and sound; status text only for known and unknown.
- [x] Verify: `/english` starts a round without scrolling at 390×844 and is under two and a half screens tall.

### Task 6: Dashboard and Today

**Files:** Modify `src/app/dashboard/{page,loading}.tsx`, `src/app/today/*`, `src/components/{inline-reflection-form,reflection-fields}.tsx`, `src/app/goals/actions.ts`, `src/lib/round/queries.ts`.

**Interfaces — produces:** `loadEnglishToday(userId: string, now: Date): Promise<{ streak; totalDays; status; week; todayStr }>` in `queries.ts`; server action `undoHabitReflection(reflectionId: string): Promise<void>` — deletes only where `user_id` is the current user **and** `habit_id` is set, then revalidates `/today`, `/dashboard`, `/goals`, `/goals/review`.

- [x] Dashboard: clock on mobile, English card first (`data-line="english"`), to-dos, goals, budget.
- [x] Today: one-tap Achieved; Partial and Missed open reason and tag; completed list with undo on to-dos; reminder settings in a `Fold`.
- [x] Verify: actions are checked with a random id and with POSTs intercepted, never with real data.

### Task 7: Finance, goals and workout

**Files:** Modify every component under `src/app/finance`, `src/app/goals`, `src/app/workout`, and their `loading.tsx`.

- [x] Finance: buckets, add form with one-tap category chips, list; budget and categories in `Fold`s below `lg`, side column above. Hex colours become `--needs`, `--wants`, `--savings`.
- [x] Goals: list first with open goals on top; one dialog each for goals and to-dos adds and edits, one asks before deleting. Detail and review pages restyled.
- [x] Workout: the week as seven stations on one line, today open, its detail underneath at every size.

### Task 8: Whole-app check

- [x] `npm test`, `npx tsc --noEmit`, `npm run lint` in parallel.
- [x] Capped dev server (6 GB). Screenshot every page: light and dark, Thai and English, 390 px and 1280 px. Automated checks on each: no sideways scroll at 390 and 360 px, no console error, visible controls at least 36 px high, text contrast at least 4.5:1.
- [x] Update `CLAUDE.md` where its notes changed.

Covered: every page at 390 px light Thai and 1280 px dark English on the production build, and at 360 px dark English and 1280 px light English on the dev server; the round and the test played to the end in their previews. Not covered: a real phone, Safari, saves on real data, a slip scan (paid) and a sent LINE message.
