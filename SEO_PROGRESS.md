# SEO_PROGRESS.md

Short running log for the sprint in `SEO_PLAN.md` (local file, untracked). Claude Code: read this at the start of every session and update it at the end of every phase. Keep it brief and current.

## STATUS

| Phase | State | Commit | Date |
|---|---|---|---|
| 0 Safety net and reality check | DONE | see `git log` | 13 Dec 2026 |
| 1 Audit | DONE | see `git log` | 13 Dec 2026 |
| 2 Home page and technical | DONE | see `git log` | 13 Dec 2026 |
| 3 Strengthen pages | IN PROGRESS | | |
| 4 Separate aesthetics | NOT STARTED | | |
| 5 Linking, local, reviews, QA, handoff | NOT STARTED | | |

States: NOT STARTED, IN PROGRESS, DONE (all Done-when IDs passed), BLOCKED (name the gate or item).

Test baseline (Phase 0): 383 passing. Current: 518 passing. The count may never drop.

## DECISIONS

- D1 `SEO_PLAN.md` is kept local and untracked: it quotes Search Console positions and this repository is public.
- D2 Aesthetics pages. The plan says keep `/service/hydrafacial` and `/service/injectables`; they do not exist and answer 410 as retired services. Left at 410: no confirmed service, provider or copy exists to publish.
- D3 `/locations` and `/schedule` are live 301s (to `/contact` and `/new-patients`), `/service/immunizations` is a 301 to `/services`, `/service/mental-health` is a 404 (service never confirmed). Left as they are; `/contact` takes the plan's "Locations" role.
- D4 12-minute Elk Grove claim. The plan says it has no source; the repo has one (Google Maps, 6 Nov 2026). Kept, recorded in `src/data/local-facts.ts`. Time of day was not recorded, so it stays a VERIFY item. The unsourced "6.2 miles" was removed.
- D5 Private reports. One Search Console audit and five Word reports were tracked in a public repository. Untracked (files kept on disk); they remain in git history.
- D6 Search results check (`seo-sxo`). "family doctor sacramento": mostly directories plus health-system location pages; the home page is the right type. "best family physician in sacramento": directory lists; the guide is a different, honest type with a lower ceiling. Keyword map unchanged. Evidence in `SEO_AUDIT.md` section 9.
- D7 Skills skipped. `technical-seo-audit` is not installed. The `anthropic-skills` versions of `local-seo-audit` and `localseodata-tool` are not installed; the same-named `local-seo-skills` versions were read. `localseodata-tool` calls an external data service that needs sign-in, so it was skipped (`PAID_TOOLS: DENIED`); the `local-seo-audit` checklist was used. `claude-seo` scripts need a setup command the plan does not allow, so its checklists were applied by hand. Link-graph and CrUX data are therefore missing. GEO/AEO tools used: `seo-geo` and `seo-geo-aeo`.
- D8 Old service URLs `/service/chronic-disease-management`, `/service/pediatrics` and `/service/women's-health` stay 404. The repo holds them until the practice confirms those services.
- D9 The certification link goes to a general ABMS page since ABMS moved it. Phase 2 changes it to the public lookup at certificationmatters.org.
- D10 The plan's CHANGELOG text for the home title quotes Search Console positions. They were left out of the committed file (public repository); the reasoning is unchanged.
- D11 Schema. `medicalSpecialty` stays PrimaryCare because schema.org has no "Family Practice" value. One MedicalClinic node serves as Organization and LocalBusiness, since it is a subtype of both. The NPI is not published (owner instruction, Nov 2026).
- D12 Directions. The plan's fallback is a Maps search link; the site keeps its Maps directions link for the same address, which needs no Google listing and is already tested. `NEXT_PUBLIC_GBP_MAPS_URL` replaces it when set.
- D13 GA4 conflicts with `docs/seo/analytics-decision.md` (no vendor until the owner decides). The adapter is built but loads nothing until the owner sets the ID; a privacy policy comes first.
- D14 New patients. The claim is in dozens of sentences and one page's topic, so the flag drives the shared parts and a test lists every page to rewrite if the flag is turned off.
- D15 `seo-schema`, `seo-sitemap`, `seo-images`: checklists applied by hand (see D7). Schema checked against the schema.org vocabulary with `npm run validate:schema`: pass. validator.schema.org itself needs a public URL, so it is a post-deploy step.

## NEXT

- Phase 3: guide retarget, `/primary-care-sacramento`, 911 note, shared-text and similarity checks.
