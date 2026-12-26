# SEO_PROGRESS.md

Short running log for the sprint in `SEO_PLAN.md` (local file, untracked). Claude Code: read this at the start of every session and update it at the end of every phase. Keep it brief and current.

## STATUS

| Phase | State | Commit | Date |
|---|---|---|---|
| 0 Safety net and reality check | DONE | see `git log` | 13 Dec 2026 |
| 1 Audit | DONE | see `git log` | 13 Dec 2026 |
| 2 Home page and technical | DONE | see `git log` | 13 Dec 2026 |
| 3 Strengthen pages | DONE | see `git log` | 13 Dec 2026 |
| 4 Separate aesthetics | DONE (P4-2, P4-4 have no page to test, see D2) | see `git log` | 13 Dec 2026 |
| 5 Linking, local, reviews, QA, handoff | DONE | see `git log` | 13 Dec 2026 |

States: NOT STARTED, IN PROGRESS, DONE (all Done-when IDs passed), BLOCKED (name the gate or item).

Test baseline (Phase 0): 383 passing. Current: 697 passing (26 Dec 2026). The count may never drop.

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
- D16 FAQ count. The plan asks for 4 to 6 per page. Eight live pages already have more (7 to 11) and an existing test needs at least eight on key pages, so no answer was removed. 4 is the minimum everywhere; the exceptions are listed in `site-content.test.ts`.
- D17 `/primary-care-sacramento` may split primary care searches with `/`, which already shows for them; earlier notes in `docs/` rejected a separate page for that reason. Built because the plan requires it. If `/` loses primary care impressions by day 28, redirect the page to `/`. The old `/service/primary-care` redirect still goes to `/`.
- D18 Neighborhoods. Florin, Valley Hi and Meadowview have fewer than two checked facts each, so they are a section on the primary care page, not three pages.
- D19 `/sports-physical-sacramento` stays held (404) until Dr. Panesar reviews it; a test checks the page as it will look when published.
- D20 Provider stubs. No name is known for either provider, so there is no URL to create. The empty slots in `practice.ts` (`OTHER_CLINICIANS`) stand in for them.
- D21 "Best" guide title. An existing test banned the word everywhere. It now exempts this one exact title, as the plan orders.
- D22 P5-5. Vitest here has no browser, so axe runs in `scripts/verify-seo-geo.mjs` (headless Chrome) on every page: 0 critical or serious issues.
- D23 External links. All answer 200 except benefitscal.com and certificationmatters.org, which refuse automated requests (403). The certification page opens in a browser. benefitscal.com refused the browser here too, so it is **not verified**: open it from a US connection.
- D24 `local-seo-audit` checklist applied by hand to the on-site part: name, address and phone as text, `tel:` links, map, LocalBusiness subtype, `areaServed`, `geo` and hours are all present. The off-site part is `OFFSITE_CHECKLIST.md`. `localseodata-tool` skipped (D7).
- D25 The "Book online" target is the CHCA home page, which an earlier check found has no booking form. Left unchanged (the plan protects the booking link). The owner confirmed it on 20 Dec 2026.
- D26 Home title (21 Dec 2026). The owner made "family physician in sacramento" the main target and "best family physician in sacramento" the second; the home title goes back to the physician variant, "best" stays on the guide only, and the other keywords keep their pages. This overrides `HOME_TITLE_VARIANT: doctor`.
- D27 Merge with `main` (21 Dec 2026). `main`'s 18 Dec owner facts (hours, CHCA, coverage) win over the branch. Nivano Physicians stays in `MEDICAL_GROUPS`, not in the insurer list, so the S3 rule still holds. Gates S1 and S3 stay PENDING: the new facts came through a website request, and only the owner can clear a gate.

- D28 Sprint of 26 Dec 2026 (local branch `seo/sprint-48h-2026-12-26`). The pstack skills named in the request (poteto-mode, swarm, interrogate, show-me-your-work, unslop, deslop) are not installed; the audit ran as three read-only subagents and the rest by hand. Page edits ran one after another, not as parallel writers, because all four pages keep their copy in `src/data/content.ts`.
- D29 Audit P0s fixed: the NPI and license numbers were removed from 13 tracked `docs/seo/` files, and Search Console figures from 3 tracked docs. Both remain in git history; rewriting history is the owner's call. A test now fails if either comes back.
- D30 "Board certified" rule widened from claims about Dr. Panesar to every use. Two generic lines on the guide and one question on the physician page were reworded to name the American Board of Family Medicine or avoid the phrase.
- D31 `/new-patients` description is 154 characters and keeps the street (an existing test requires it), so it leaves out "South Sacramento" and says "a sliding fee" rather than naming CHCA. The street places the office.
- D32 Elk Grove links. `/` now links inside a sentence. `/new-patients` and `/primary-care-sacramento` keep the existing related-link lists under the paragraph that mentions Elk Grove, with new anchors ("Family doctor near Elk Grove", "Primary care near Elk Grove"): page copy blocks have no inline links, and adding them was not worth a template change.
- D33 21-day on-page freeze. After this branch is deployed, no titles, H1s, descriptions or page copy change for 21 days, except to fix a factual or legal error. It counts from this deploy, not 21 Dec, because `/new-patients` and the Punjabi/Hindi page changed again. Deploy date: (write it here).
- D34 Google Business Profile practitioner listing: only allowed if the clinic has more than one public-facing practitioner. Asked in the owner email; not assumed.

## NEXT

- Owner: work through `DEPLOY_CHECKLIST.md`, then `OFFSITE_CHECKLIST.md`. After deploying, re-run the live audits and re-check on days 7, 14 and 28.
