# SEO_PROGRESS.md

Short running log for the sprint in `SEO_PLAN.md` (local file, untracked). Claude Code: read this at the start of every session and update it at the end of every phase. Keep it brief and current.

## STATUS

| Phase | State | Commit | Date |
|---|---|---|---|
| 0 Safety net and reality check | DONE | see `git log` | 13 Dec 2026 |
| 1 Audit | IN PROGRESS | | |
| 2 Home page and technical | NOT STARTED | | |
| 3 Strengthen pages | NOT STARTED | | |
| 4 Separate aesthetics | NOT STARTED | | |
| 5 Linking, local, reviews, QA, handoff | NOT STARTED | | |

States: NOT STARTED, IN PROGRESS, DONE (all Done-when IDs passed), BLOCKED (name the gate or item).

Test baseline (Phase 0): 383 passing. Current: 385 passing. The count may never drop.

## DECISIONS

- D1 `SEO_PLAN.md` is kept local and untracked: it quotes Search Console positions and this repository is public.
- D2 Aesthetics pages. The plan says keep `/service/hydrafacial` and `/service/injectables`; they do not exist and answer 410 as retired services. Left at 410: no confirmed service, provider or copy exists to publish.
- D3 `/locations` and `/schedule` are live 301s (to `/contact` and `/new-patients`), `/service/immunizations` is a 301 to `/services`, `/service/mental-health` is a 404 (service never confirmed). Left as they are; `/contact` takes the plan's "Locations" role.
- D4 12-minute Elk Grove claim. The plan says it has no source; the repo has one (Google Maps, 6 Nov 2026). Kept, recorded in `src/data/local-facts.ts`. Time of day was not recorded, so it stays a VERIFY item. The unsourced "6.2 miles" was removed.
- D5 Private reports. One Search Console audit and five Word reports were tracked in a public repository. Untracked (files kept on disk); they remain in git history.

## NEXT

- Phase 1: page-by-page audit and the section 10 skills.
