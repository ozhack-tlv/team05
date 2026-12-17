# PIVOT — handoff summary

## What this is
A Hebrew RTL web app that guides Israeli high-school students toward possible IDF roles and helps them build a preparation plan. The source of truth is `~/Downloads/PIVOT_PRD_HE.docx`. All P0 and P1 items are built; P2 is intentionally not started (the PRD says to wait until the MVP is stable).

## Environment (important)
- The machine has no system Node, Python or Homebrew. Node 22 is installed at `~/.local/node`, so start each shell with `export PATH="$HOME/.local/node/bin:$PATH"`.
- Next.js 16.5 (App Router, `cacheComponents` on), React 19, Tailwind v4, TypeScript. **This Next version differs from older ones: read `node_modules/next/dist/docs/` before using Next APIs.**
- The dev server is configured in `.claude/launch.json` (`pivot-dev`, port 3100).
- Checks: `npm test`, `npx tsc --noEmit -p .`, `npx eslint src`, `npx next build`. All three pass.
- This folder is not a git repo, and nothing has been committed.

## Architecture
- `src/lib/types.ts`: the domain model (User, MilitaryRole, Recommendation, Roadmap, RoadmapTask, AppState).
- `src/lib/data/`:
  - `taxonomy.ts`: Hebrew labels and `OFFICIAL_REFERENCE`.
  - `roles.ts`: 27 sample roles.
  - `simulator.ts`: interest areas and preparation paths.
- `src/lib/matching/engine.ts`: rule-based matcher.
  - Weights: interests .35, skills .25, preferences .20, subjects .15, experience .05.
  - Factors with no user data are excluded and the remaining weights rescaled.
  - Scores are rounded to multiples of 5, with bands high ≥70 / medium ≥50 / partial.
  - Near-ties are broken by how related a role is to the top match.
- `src/lib/roadmap/generator.ts`: skill-gap analysis plus task templates.
- `src/lib/storage/`:
  - `repository.ts`: the `PivotRepository` interface and its localStorage implementation (key `pivot:v1`).
  - `store.ts`: `usePivotState()` (built on useSyncExternalStore; returns null before hydration) and `actions`. The UI changes data only through `actions`.
- `src/lib/ai/`: server-only provider layer.
  - `provider.ts`: interface, system prompt, `getProvider()`.
  - `anthropic.ts`: official SDK, `claude-opus-5-5`, effort low, beta `server-side-fallback-2026-07-01` with `fallbacks: "default"`.
  - `guard.ts`: rate limiting and input checks.
- `src/app/api/ai/{status,explain,ask}`: `status` calls `await connection()` so it stays dynamic.
- Pages:
  - `(marketing)`: `/`, `/privacy`, `/about`.
  - `(app)` (uses the AppShell): `/dashboard`, `/recommendations`, `/roles`, `/roles/[id]`, `/roadmap`, `/simulator`, `/profile`.
  - `/onboarding`: has its own layout.
- Components: `ui.tsx` (primitives), `shell.tsx`, `trust.tsx` (verification badges, AI status), `roles.tsx`, `role-detail.tsx`, `questionnaire.tsx`, `task-form.tsx`.

## Rules that must not be broken
- **Never invent official military information.** Every role keeps `verification_status: "sample"`. Eligibility and the selection process stay empty with status "unverified", so the UI shows "המידע טרם אומת". Do not add profile numbers, score thresholds, unit names or service lengths unless the user supplies verified data.
- The match score is not a probability of admission. That disclaimer stays visible.
- When no AI provider is configured, the UI must say AI is unavailable and never fake an AI reply. Only an anonymous profile summary (no name) goes to the AI.
- Keep the conservative privacy setup: never ask for ID numbers, medical details or an address.
- Keep the app RTL with mobile as the first priority, and use logical CSS (`ms-`, `ps-`, `start-`).

## Gotchas already solved
- Next keeps hidden routes mounted (React Activity). That is why the questionnaire reads straight from the stored draft (`startDraft`, `patchDraft`, `setDraftStep`) instead of keeping its own local copy.
- Page files may only export Next's allowed names.
- On `/roles/[id]`, `params` must be read inside `<Suspense>`.
- The React-compiler lint rule rejects setState called directly inside effects.

## Decisions to remember
- Visual design (changed on the user's request, replacing the PRD's dark-blue/cyan): light cream background with olive-green accent, and a landing layout modelled on a reference image (nav header with CTA, slanted hero panel, feature strip, horizontal journey timeline, green CTA banner). Colors are tokens in `src/app/globals.css`. The reference image's photo and 'הכנה לצה״ל' branding were deliberately not copied, because PIVOT must look independent and avoid military imagery.
- Accounts: Neon Postgres (`pivot_*` tables, db/002) with email+password; guests still work via browser storage. Progress syncs to the server while signed in (`sync` in `lib/storage/store.ts`, `lib/auth/client.ts`); logout clears the device. No email verification or password reset yet.
- I added an optional "experience" question to the questionnaire, because the PRD uses experience as a match factor but never asks for it.
- The simulator describes preparation options in generic terms and names no real programmes.

## Still open
- Confirm the official URL `https://www.mitgaisim.idf.il`.
- Quest (AI level missions) is built but only tested against a local fake API server; verify with a real key, especially answer-key correctness of generated quizzes.
- Test the AI against the live API (needs an `ANTHROPIC_API_KEY`; it was only tested with an invalid key).
- No role data is verified.
- Password reset and email verification; hosted database (Supabase) for real deployment; account-level rate limiting beyond in-memory.
- More automated tests (engine and generator are covered by `npm test`; UI and storage are not).
- Formal accessibility audit.
- Git repo and first commit.
- P2 features.

The README lists the full set of assumptions.
