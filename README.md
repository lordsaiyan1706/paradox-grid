# PARADOX GRID

*Everyone has a secret. Nobody breaks their nature.*

A 4×4 Knights-and-Knaves deduction game. Every puzzle is machine-verified to have
**exactly one solution** that can be reached **by logic alone, without guessing**.

## Run it

Requires Node 16+ (dependencies are pinned to Vite 4 / Vitest 0.34 for Node 16 compatibility).

```bash
npm install
npm run dev          # http://localhost:5173
npm test             # all unit tests + 1,000-puzzle validation (~90 s)
npm run validate     # standalone validation report (default 1000 puzzles; pass a count)
npm run build        # typecheck + production build into dist/
npm run fallbacks    # regenerate the verified fallback-puzzle pool
```

## How it plays

- 16 characters, each a Knight (always truthful) or Knave (always lies).
- Every row and column has exactly two of each.
- Two statements start revealed; reveal more by clicking a character (costs score, never identity).
- Mark identities with the tool bar, the clue panel, or the keyboard (arrows, `K`, `N`, `U`, `R`, `Enter`).
- **Check my answers** confirms correct marks; any wrong mark costs one of three mistakes. Unmarked cells are never penalised.
- Progressive hints (direction → where to look → full argument) come from the solver's actual next step.
- Daily challenge (same for everyone, date-seeded) and unlimited practice at three difficulties.

## First-time players

New players get a short guided onboarding; returning players (anyone with saved progress,
statistics or the older `seen-tutorial` flag) go straight to the home screen.

1. **Cinematic introduction**: five player-paced screens (the characters → statements → following
   the logic → the grid rule → your turn). Nothing advances on its own: Back / Next (or the arrow
   keys), Skip introduction (or Escape), a 01/05 counter and progress bar. Each screen plays its
   own entrance once and then waits; with reduced motion every screen appears in its final state.
   *Let's play* opens the mini-puzzle; *Skip* opens the three-step How to Play.
   Screens live in `src/components/onboarding/intro/scenes/`, one file each.
2. **How to Play in three steps** (Read → Deduce → Mark), each with a small visual.
3. **Interactive mini-puzzle**: four two-character examples, each proven to have exactly one
   answer by `src/onboarding/__tests__`. Feedback, hints, reset, another example, replayed
   explanation. Fully local: never touches stats, mistakes or daily progress.
4. **First-game tips**: one dismissible tip at a time (reveal → read → mark → check → first
   confirmed deduction), spotlighting the relevant cell or control.

Progress is stored under `paradox-grid:onboarding`. Settings can replay the introduction, the
tutorial, or the first-game tips.

## Architecture

```
src/engine/            pure TypeScript, no React
  types.ts             Board/Statement/Puzzle types (statements are typed, JSON-serialisable data)
  grid.ts              coordinates, neighbours, rows/columns
  seededRandom.ts      Mulberry32 PRNG + FNV-1a string hashing
  truthMatrix.ts       balanced-matrix generation (rejection sampling) and the full set of 90
  statementDefinitions.ts  statement library: refs / evaluate / text / difficulty per kind
  statementGenerator.ts    samples statements consistent with the hidden board
  constraintSolver.ts  exact backtracking solver (row/col pruning, early statement checks)
  deductionEngine.ts   human-style rules: line counting, single-clue case analysis, 1-level contradiction
  puzzleValidator.ts   uniqueness + deducibility checks, greedy "careful player" simulation
  puzzleGenerator.ts   deterministic pipeline + difficulty banding + verified fallbacks
  hintGenerator.ts     3-level hints from real deduction steps
  gameLogic.ts         pure game-state reducer: reveal / mark / check / win / lose / score
  dailyPuzzle.ts, explain.ts, bulkValidation.ts, fallbackPuzzles.ts (generated)
src/onboarding/        tutorial examples + onboarding / first-game-guide state (pure, tested)
src/hooks/             useGame, useDailyPuzzle, useStatistics, useSettings, useOnboarding
src/utils/             storage (LocalStorage), dateUtils, statistics reducer, shareResults
src/components/        Header, GameGrid, CharacterCell, CharacterAvatar (SVG), CluePanel,
                       IdentitySelector, GameControls, MistakeIndicator, modals, Home/Game screens,
                       onboarding/ (intro/IntroExperience + scenes, TutorialPuzzle, FirstGameGuide)
```

### Key design decisions

- **Two separate checks.** The *solver* proves the 16 statements admit exactly one balanced board.
  The *deduction engine* proves a player can get there using only sound, human-style rules
  (no search). A puzzle is accepted only if both pass.
- **Puzzle = 16 statements, 2 shown up front.** Uniqueness is guaranteed for the full set; the
  greedy simulation finds how many reveals a careful player needs (*par*), which drives scoring.
  Revealing more never makes a puzzle unsolvable.
- **Difficulty** is measured, not assumed: easy = no proof by contradiction needed, medium = 1–2,
  hard = 3+ (on the reference solve path).
- **Determinism.** Generation depends only on `(seed, difficulty)` and an attempt budget, never on time.
  The daily seed is a hash of the local date; the generated daily is also cached per date so it
  can't change mid-day.
- **Spoiler-free sharing.** The share grid shows which statements were revealed (🟨) versus
  deduced unread (⬛) — never identities.

## Scoring

1000 − 150 per mistake − 40 per clue beyond par − 25 per hint level, +100 for solving at or under par (min 100).
