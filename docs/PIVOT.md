# PIVOT — Find Your Direction. Build Your Future.

Hebrew/RTL web app that helps Israeli high-school students explore possible IDF roles, see which may fit them, and build a personal preparation roadmap. Built from `PIVOT_PRD_HE.docx` (v1.0, MVP).

> PIVOT is independent and not affiliated with the IDF. All role content is **sample data, not verified** (see "Data integrity").

## Run

```bash
export PATH="$HOME/.local/node/bin:$PATH"   # Node 22 was installed user-locally (the machine had no Node)
npm install
npm run dev            # http://localhost:3000
npm run build && npm start
```

Optional AI: copy `.env.example` to `.env.local` and set `ANTHROPIC_API_KEY`.

## What's implemented (by PRD priority)

| PRD | Feature | Where |
|---|---|---|
| P0 | Landing page (branding, how it works, features, trust & privacy, footer links) | `src/app/(marketing)/page.tsx` |
| P0 | Multi-step questionnaire: progress bar, back/next, validation, autosave, review step, edit mode | `src/components/questionnaire.tsx` |
| P0 | Profile + persistence (survives reload) | `src/lib/storage/*` |
| P0 | 27 sample roles, clearly marked unverified | `src/lib/data/roles.ts` |
| P0 | Rule-based, explainable matcher (3–5 recommendations, factor breakdown, strengths, skills to develop) | `src/lib/matching/engine.ts`, `/recommendations` |
| P0 | Role pages (description, responsibilities, skills/subjects, eligibility "not verified", sources, similar roles, personal match, build-roadmap CTA) | `/roles/[id]` |
| P0 | Personal roadmap: tasks with category, priority, duration, status, optional due date; mark done, edit, add, delete; progress | `/roadmap` |
| P0 | Dashboard: greeting, profile summary, recommendations, target role, progress, upcoming tasks, shortcuts | `/dashboard` |
| P0 | RTL + mobile (bottom tab bar), tablet, desktop | everywhere |
| P1 | Skill-gap analysis | `/roadmap` sidebar |
| P1 | Role search & filtering (text, category, interest; sort by fit) | `/roles` |
| P1 | Career simulator: area → preparation paths tree, side-by-side comparison, add steps to roadmap | `/simulator` |
| P1 | Profile editing, questionnaire reset, data export, delete all data | `/profile` |
| P1 | **Quest ("המסע שלי")**: three event phases (until the first tzav / Yom HaMeah / enlistment), all open, optional event dates (countdown + "gap" badge), the AI decides the number of levels (3–6) per phase for the role (default plan without AI), a role-change journey that keeps earned points; AI-generated level-based missions (quizzes + written tasks, quizzes + written tasks with AI feedback), completed inside PIVOT; next level unlocks when the previous is finished and adapts to earlier results | `src/lib/quest/*`, `src/components/mission-player.tsx`, `src/app/(app)/quest`, `/api/ai/quest-level`, `/api/ai/mission-feedback` |
| P1 | AI explanations + grounded role Q&A (when a key is configured) | `src/lib/ai/*`, `/api/ai/*` |
| P1 | Sources & verification status on every role; methodology page | `/about` |
| — | Privacy notice | `/privacy` |
| — | Accounts: sign up, log in, log out, delete account; progress synced to the server and restored on any device | `/signup`, `/login`, `src/app/api/auth/*`, `src/app/api/state`, `src/lib/server/*`, `src/lib/auth/client.ts` |

P2 items (advanced chat assistant, official data sync, analytics, parents/counsellors, notifications, more languages) were intentionally not started, per PRD §12.

## Architecture

```
src/
  app/(marketing)/      landing, privacy, about        (public layout)
  app/(app)/            dashboard, recommendations, roles, roadmap, simulator, profile  (app shell)
  app/onboarding/       questionnaire                   (focused layout)
  app/api/ai/           status | explain | ask | quest-plan | quest-level | mission-feedback          (server-only AI routes)
  components/           UI primitives, shell, trust/verification, role & task components
  lib/types.ts          domain model (User, MilitaryRole, Recommendation, Roadmap, RoadmapTask)
  lib/data/             taxonomy, roles DB, simulator content
  lib/matching/         matching engine
  lib/roadmap/          roadmap + skill-gap generator
  lib/storage/          PivotRepository interface, localStorage implementation, reactive store/actions
  lib/ai/               provider interface, Anthropic provider, request guards
```

UI never touches storage directly — it reads `usePivotState()` and mutates through `actions`. Swapping `LocalStorageRepository` for a Supabase implementation only touches `lib/storage`.

## Decisions & assumptions (please review)

1. **Accounts live in the team's Neon Postgres** (tables `pivot_users`, `pivot_sessions`, `pivot_app_state`, created by `db/002_pivot_accounts.sql`; code in `src/lib/server/db.ts`). Originally this was a local SQLite file; it was ported so it works on Vercel. Accounts (email + scrypt-hashed password), sessions (random token in an HttpOnly, SameSite=Lax cookie, stored hashed, 30 days) and each user's saved progress (one JSON document per user) are stored there. Rate limits are in-memory per server instance, so on serverless they are only best-effort. Guests still work without an account (browser storage); signing up uploads their progress, signing in loads saved progress (saved account data wins), signing out flushes and then clears this device. Mutating endpoints require a same-origin `Origin` header; login/signup are rate-limited in memory; login errors are generic. Email verification and password reset are **not** implemented.
2. **Role data is 100% sample.** I could not verify any official information, so every role is `verification_status: "sample"`, eligibility and selection process are empty and render "המידע טרם אומת", and no profiles, score thresholds, unit names or service lengths appear anywhere. Each role links to the official IDF recruits site (`https://www.mitgaisim.idf.il`) labelled as a place to check — **not** as a source the content was verified against. Please confirm that URL before launch.
3. **Questionnaire additions.** PRD §5.2 lists "relevant experience" as a match factor but §5.1 has no question for it, so I added an optional "experience & activities" multi-select. "Additional academic interests" is a chip list.
4. **Match score.** Weighted factors (interests 35%, skills 25%, preferences 20%, subjects 15%, experience 5%). Factors without user data are excluded and weights renormalised (a missing-data note is shown); scores are rounded to multiples of 5 and paired with a band label to avoid false precision. Fitness self-assessment is opt-in and only nudges physically demanding roles.
5. **Roadmap "suggested level"** is framed as a preparation focus, never a requirement.
6. **Simulator** describes generic preparation options (e.g. "a cyber enrichment programme, if available in your area") rather than named real programmes, which I could not verify.
7. **AI.** Server-side only, via the official Anthropic SDK with Claude Opus 5.5 (`claude-opus-5-5`, low effort, server-side refusal fallbacks enabled). The system prompt forbids inventing eligibility/selection details. Without a key the UI states that AI is unavailable and shows rule-based content; no AI call is ever simulated. Only an anonymous profile summary (no name) is sent. Rate limiting is in-memory (fine for a single instance). **Not tested against the live API** (no key here) — the wiring was verified with an invalid key (request reaches the API, 401 is handled as a graceful error).

## Verification done

- Typecheck, ESLint and `next build` pass.
- Browser-tested end to end: questionnaire (validation, autosave/resume, rapid-toggle edge case), recommendations, role pages, target selection, roadmap generation, task complete/add/edit, progress after reload, simulator compare + add steps, quick profile edit recomputing recommendations, delete-all, sparse-profile handling, 404, mobile (375px) and desktop layouts, no horizontal overflow.

## Quest ("המסע שלי") — how it works and its limits

- Five fixed levels (`LEVEL_ARC` in `src/lib/quest/quest.ts`); the AI writes 3–4 missions per level for the target role: **quizzes** (answer key stored with the mission, scored locally, 1–3 stars) and **written tasks** (AI feedback, no score). A level is generated only when the user presses the button, after the previous level is complete, and receives an anonymous summary of earlier results so focus/difficulty adapt.
- AI output is never trusted: `parseGeneratedLevel` rejects anything malformed (bad answer index, duplicate options, too few questions, no quiz…); one server-side retry, then an error is shown and nothing is saved. Progress is stored in `AppState.quests` (synced with the account like everything else).
- **Without `ANTHROPIC_API_KEY` no missions can be created** (quest content is AI-only by design, nothing is faked); already-generated missions stay playable and the page links to the regular roadmap.
- Rules given to the model: general preparation only, never imitate/predict official IDF tests, no invented official facts. The UI states the content is AI-generated, may contain errors, and that the level is preparation progress — not suitability or an admission chance.
- Tested with a local stand-in server for the Anthropic API (full flow in the browser, malformed-output and unavailable paths, validator unit tests). **Not tested against the live API**: real output quality, Hebrew quality, answer-key correctness, and the `output_config.format` + `fallbacks` combination still need a run with a real key.

### Update: journey works without AI + route map UI
- Levels are now generated with the **AI when a key is configured**, otherwise from a **hand-written bank** (`src/lib/quest/bank.ts`, `curated.ts`): 2 quizzes chosen from the role's most relevant skills + 1 written task filled from the role description, per level. Levels carry `source: "ai" | "curated"` and the UI labels them honestly ("משימות מובנות" vs "נוצר ב-AI"). If the AI fails mid-request, a curated level is created instead and the user is told.
- Written tasks always show self-check questions after submission; AI feedback is added only when available.
- The quest page is a route map (`src/components/route-map.tsx`): 5 level nodes + summit on an illustrated hill, a side panel with the selected level, its reward and its missions.
- Quiz answer keys in the bank were written and checked by hand, but have not been reviewed by a teacher/second person.

## Combat Fitness groups ("קבוצות כושר קרבי") — how it works and its limits

- **Invite:** a card on the dashboard and the quest page ("מתעניין בשירות קרבי?…") shows only for grades 10–12 with combat interest (target role, "field" service preference, or a combat role in the top recommendations). "אולי בהמשך" hides it (localStorage). No promise of acceptance anywhere.
- **Pages:** `/fitness` (browse, filter, join, my groups), `/fitness/register`, `/fitness/new`, `/fitness/group?id=…` (dashboard), `/fitness/session?id=…&n=…` (training session). Tables in `db/003_fitness_groups.sql`; API under `/api/fitness/*`, all with auth + same-origin checks.
- **Matching:** age (20) + area (30) + level (25/10) + overlapping availability (25). Scheduling: members mark weekly slots, the group sees counts, votes, organizer locks up to 3 slots → next session.
- **Plans:** 3 levels × 3 sessions with warm-up/main/cool-down, gradual progression, recovery week; safety notes; no selection simulations.
- **Privacy:** no ID number, phone, address or medical data stored; other members see only display name, level, role. Age window 15–19 (assumption); minors need a guardian-consent checkbox.
- **Demo limits (assumptions):** verification is clearly labelled demo (no identity provider); guardian consent is a self-declared checkbox; reports/blocks are only stored (no moderation staff, no notifications); no seeded fake groups; nav entry is desktop-only (mobile reaches it via the dashboard tile).
- **Verification:** 73 unit tests; 56-check API end-to-end run against the live DB (cleaned up afterwards); build passes.
