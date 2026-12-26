# GEO/AEO hardening, 3 Dec 2026

Branch `seo/geo-aeo-hardening-2026-12-03`, based on `main` at 0784d9c. This was prompted by Search Console AI-feature data for 24 to 30 Nov 2026: most AI-surfaced pages were shown but not clicked. Search Console figures are kept in the private plan, not in this public repository.

Check it with `npm run build && npm start`, then `npm run verify:seo-geo` (defaults to http://localhost:3000; pass another base URL as the argument).

## 1. The "Application error" on /punjabi-hindi-speaking-doctor-sacramento

**Cause: deploy skew, made worse by page copy in the shared layout chunk.** The page had no bug of its own. The problem was a browser tab (or a cached render) from an older deploy asking for JavaScript chunks that the newer deploy no longer serves.

- The root layout's client components pulled in the whole page registry. `Header` imported `MAIN_NAV`, which imports `PAGE_META`. `ClickTracker` imported `analytics.ts`, which also imports `PAGE_META`. Every title or description edit therefore changed the hash of `chunks/app/layout-*.js`, the chunk every page needs. Before: 26,362 bytes, with page copy in it. After: 9,643 bytes, with none.
- On the live site, the chunk URLs named in older HTML return 404.
- **Reproduced against the original `main` build:** load /contact, then click through to the Punjabi page while that page's chunk returns 404. The result was `ChunkLoadError: Loading chunk 106 failed`, then the exact text "Application error: a client-side exception has occurred". The new build reloads once and renders the page. This scenario is now a permanent check in `scripts/verify-seo-geo.mjs`.
- Not proven: exactly how Googlebot reached that state. On a fresh page load with a missing chunk, the original build left the server HTML in place unhydrated and showed no error. The soft-navigation path is the reproduction we have.

**Fix**

| Change | File |
|---|---|
| Nav links and known paths are passed as props from the server layout, so no client chunk carries page copy | `src/app/layout.tsx`, `Header.tsx`, `ClickTracker.tsx`, `src/lib/analytics.ts` |
| Inline script reloads the page once (per path, per tab) when a `/_next/static/` script fails | `src/app/layout.tsx` (`CHUNK_RECOVERY`) |
| `error.tsx` reloads once on `ChunkLoadError`, otherwise shows the phone number and address instead of Next's bare text | `src/app/error.tsx`, `src/app/global-error.tsx` |
| Test: no client component imports `pages`, `navigation`, `content` or `practice` | `src/__tests__/geo-hardening.test.ts` |

**Known limit:** if the layout chunk is missing *and* the one-time reload has already been used, the root error boundary shows the fallback (phone and address) rather than the unhydrated server HTML. That case needs a deploy whose own chunks are missing. **Recommended:** turn on Vercel Skew Protection (Project → Settings → Advanced), which keeps each client on its own deployment's assets.

## 2. Legacy URLs and NAP

| URL | Before | Now |
|---|---|---|
| `/locations`, `/locations/*` | 301 to `/` | 301 to `/contact` |
| `/schedule` | 301 to `/new-patients` | unchanged |
| `/service/hydrafacial` and the other discontinued aesthetics URLs | 410 | unchanged |
| `/service/pediatrics`, `/service/chronic-disease-management`, `/service/mental-health`, `/service/womens-health`, `/provider/*`, `/pay-now` | 404 | unchanged; on hold until the client says which service lines still exist (TODO_VERIFY) |

The hours now come from one place: `OFFICE_HOURS` in `src/data/site.ts`. `HOURS_SENTENCE` is built from it, and a test fails if any other source file writes a time by hand. The legacy number 916-824-3278 appears nowhere on the site, and the verify script checks every page for it.

## 3. Structured data and AI files

- The MedicalClinic node gets `description` and `disambiguatingDescription`: "...not affiliated with Apollo Hospitals in India." The clinic-level `sameAs` is left out while `CLINIC_PROFILES` is empty.
- A FAQ item can be `schema: false`. It is still shown on the page but left out of FAQPage, so each question is marked up on one page only (enforced by test). The home page keeps its visible summary answers about location, insurance, Elk Grove, Dr. Panesar and new patients; the spoke pages own the markup. Duplicate hours and location FAQs were removed from the content pages.
- `llms.txt` has a disambiguation line, a geographic scope, and a "cite for" note per live page. `llms-full.txt` adds the disambiguation line under its header.
- `robots.txt` now names `Claude-Web` with the other AI agents (policy unchanged: allow all).

## 4. Page changes

- Quick facts appear on the home page only. A row of badges (new patients, Saturday hours, languages, first-visit checklist) under each hero links to the page that proves each one. The footer has the hours and the disambiguation line.
- Insurance page: "Look up your plan". All five plan types (commercial, Medicare, Medi-Cal, medical group/IPA, self-pay) render in the server HTML, with filter buttons on the client and the next step for each. No prices.
- Physician page: a Care team section. It lists Dr. Panesar now; the other clinicians appear only once named (TODO_VERIFY).
- Punjabi/Hindi page: a slot for native-script welcome lines with `lang="pa"` and `lang="hi"`. It renders nothing until filled (TODO_VERIFY).
- The "two other providers" line is gone from the direct answers and the home FAQ.
- Meta descriptions are 150 to 155 characters (`DESCRIPTION_MAX` is now 155). Titles changed on nine pages. Old titles, for rollback (old descriptions: `git show 0784d9c:src/data/pages.ts`):

| Page | Old title | New title |
|---|---|---|
| annualPhysical | Annual Physical in Sacramento, CA \| Apollo Physicians | Annual Physical in Sacramento, CA \| Open Saturdays |
| services | Family Medicine Services in Sacramento \| Apollo Physicians | Family Medicine Services in Sacramento \| Open Saturdays |
| insurance | Insurance & Payment Options, Sacramento \| Apollo Physicians | Insurance & Payment Options, Sacramento: Medi-Cal, Medicare |
| medicare | Medicare Family Doctor in Sacramento \| Apollo Physicians | Medicare Family Doctor in Sacramento \| New Patients Welcome |
| selfPay | Doctor Without Insurance in Sacramento \| Apollo Physicians | Doctor Without Insurance in Sacramento \| Self-Pay Visits |
| mediCal | Medi-Cal Doctor in South Sacramento \| Apollo Physicians | Medi-Cal Doctor in South Sacramento \| New Patients Welcome |
| nivano | Nivano Physicians Doctor, Sacramento \| Apollo Physicians | Nivano Physicians Doctor, Sacramento \| New Patients Welcome |
| languages | Punjabi/Hindi-Speaking Doctor Sacramento \| Apollo Physicians | Punjabi/Hindi-Speaking Doctor Sacramento \| Open Saturdays |
| contact | Contact and Directions in Sacramento \| Apollo Physicians | Contact and Directions in Sacramento \| Open Saturdays |

Six of these are protected pages: annual physical, insurance, self-pay, Nivano, Punjabi/Hindi and contact. Their pins in `src/__tests__/protected-pages.test.ts` were updated on purpose. Slugs, H1s and live status are unchanged; only the part after " | " or ": " changed. Home, new patients, Elk Grove and the physician page keep their titles. If a changed page loses position within two to four weeks of being recrawled, restore its old title from the table above.

## 5. TODO_VERIFY: needs the client

| # | Item | Where | Publishes when |
|---|---|---|---|
| 1 | Google Business Profile CID 1496030574359273550: confirm ownership (client-confirmations item 33) and fix its Saturday hours | `CLINIC_PROFILES`, `src/data/site.ts` | URL added to the list |
| 2 | Yelp still shows 916-824-3278; YellowPages and other listings to check | same | after the phone is corrected |
| 3 | Healthgrades listing not checked | same | after checking |
| 4 | NPI: owner said not to publish | same | only if that changes |
| 5 | Names, credentials and languages of the two other clinicians (item 17) | `OTHER_CLINICIANS`, `src/data/practice.ts` | slot filled |
| 6 | Native Punjabi (Gurmukhi) and Hindi (Devanagari) welcome lines, written or checked by Dr. Panesar | `NATIVE_GREETINGS`, `src/data/practice.ts` | slot filled |
| 7 | Who operates the office and its link to the online booking provider (item 40). Until then the site does not say "independent" | `DISAMBIGUATION`, `src/data/site.ts` | client answers |
| 8 | Self-pay prices | not published anywhere | client supplies a price list |
| 9 | Which `/service/*` and `/provider/*` URLs still match a real service (404 now) | `next.config.mjs` | client answers; then 301 or 410 |
| 10 | Staff (not just Dr. Panesar) languages: the clinic schema has no `availableLanguage` | `src/lib/structured-data.ts` | client confirms |
| 11 | Exact Medicare Advantage and Medi-Cal plan names | `src/data/content.ts` (insurance) | client confirms |

## 6. Search Console and Bing, after deploy

1. URL Inspection → Test live URL → Request indexing for `/punjabi-hindi-speaking-doctor-sacramento` first. Confirm the rendered HTML shows the H1 and no "Application error". Then do the same for the other changed pages: insurance, Medicare, Medi-Cal, Nivano, self-pay, new patients and annual physical.
2. Sitemaps → resubmit `https://www.apollophysicians.com/sitemap.xml` (15 canonical URLs).
3. Inspect `/locations` and `/schedule` to confirm the 301s. If the old pages still show in results with the old phone, use the Removals tool's "Outdated content" request.
4. Bing Webmaster Tools: URL Submission for the same pages, resubmit the sitemap, and run URL Inspection on the Punjabi page.
5. Compare the AI-feature report for the week after deploy against 24 to 30 Nov 2026, by page and by country (watch the non-US share).
