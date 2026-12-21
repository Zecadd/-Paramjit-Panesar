# DEPLOY_CHECKLIST.md

For whoever deploys branch `seo/sprint-2026-12`. Nothing has been pushed or deployed. What changed is in `CHANGELOG.md`; open facts are in `VERIFY.md`.

## Gate status

Only the owner can clear a gate.

| Gate | Waiting for | Status | What the site does until then |
|---|---|---|---|
| S1 Hours | Dr. Panesar confirms the hours | PENDING | Shows the owner's 18 Dec 2026 hours from `src/data/site.ts` (weekdays, later on Wednesday, closed Saturday and Sunday); no page writes its own |
| S2 Google listings | Who owns the profile, the Maps link and the review link | PENDING | No Google or social links in `sameAs`; no review button; directions go to the address |
| S3 Plans and networks | The exact plans and networks | PENDING | Shows the owner's 18 Dec 2026 list: Medicare, Medi-Cal and dual-eligible plans, plus a sliding-fee discount through CHCA. Nivano Physicians appears only as a medical group, with "confirm your plan". Sutter Health, Hill Physicians and the commercial plans were removed |
| S4 Self-pay prices | A fee sheet | PENDING | No dollar amount anywhere |
| S5 Other two providers | Names and credentials | PENDING | No page, name or schema for them |
| S6 Redirects | A test on the live domain | PENDING | Implemented and unit-tested, **unverified in production** |
| S7 AI training crawlers | Allow or block | PENDING | `robots.txt` not changed |

## Before deploying

- [x] **Booking link.** The owner confirmed on 20 Dec 2026 that "Book online" stays `https://www.chcahealth.org/`, the CHCA home page. No `NEXT_PUBLIC_BOOKING_URL` needed. An earlier check found no booking form on that page, so patients may still need to call.
- [ ] Read the new text on `/`, `/primary-care-sacramento` and `/choosing-a-family-doctor-sacramento`.
- [ ] `npm test`, `npm run typecheck`, `npm run lint`, `npm run build`, `npm run validate:schema` all pass.

Environment variables, all optional. Set them in the hosting dashboard, never in the repository. They are read at build time, so redeploy after a change.

| Variable | Effect | Unset |
|---|---|---|
| `NEXT_PUBLIC_BOOKING_URL` | Where "Book online" goes | The CHCA home page |
| `NEXT_PUBLIC_GBP_MAPS_URL` | Where the directions links go (gate S2) | Maps directions to the address |
| `NEXT_PUBLIC_GOOGLE_REVIEW_URL` | Shows "Leave a Google review" on the home page (gate S2) | No button |
| `NEXT_PUBLIC_GA_ID` | Turns on Google Analytics 4 | No analytics script loads |

**Before setting `NEXT_PUBLIC_GA_ID`:** publish a privacy policy (the site has none) and ask counsel about Google Analytics on a medical site. `docs/seo/analytics-decision.md` advises against it. In GA4, turn off Google signals, and turn off enhanced measurement: it records outbound link addresses and page views a second time.

## Right after deploying

- [ ] `node scripts/verify-seo-geo.mjs https://www.apollophysicians.com` (pages, redirects, 410s, accessibility, browser errors)
- [ ] `node scripts/crawl-check.mjs https://www.apollophysicians.com --external` (links). Open https://benefitscal.com/ by hand: it refused our check
- [ ] Gate S6: check that these answer 301 in one step: `/locations`, `/schedule`, `/service/telemedicine`, `/content/insurance`, and the address without `www`.
- [ ] `/sitemap.xml` lists 16 addresses, including `/primary-care-sacramento`.
- [ ] `/` and `/primary-care-sacramento` pass validator.schema.org.
- [ ] PageSpeed Insights on `/` for mobile. Write down LCP, INP and CLS.
- [ ] Run the GEO/AEO and technical audits again on the live site. Crawl tools only see what is deployed.

## Search Console and Bing

- [ ] Submit `sitemap.xml` again.
- [ ] Request indexing in this order. The daily limit is small, so carry on the next day if needed:
  1. `/`
  2. `/choosing-a-family-doctor-sacramento`
  3. `/primary-care-sacramento`
  4. `/family-physician-elk-grove`
  5. `/dr-paramjit-panesar-md`
  6. `/medicare-doctor-sacramento`
  7. `/insurance-accepted`
  8. `/new-patients`
  9. `/faq`
- [ ] Bing Webmaster Tools: import from Search Console, then submit the sitemap. The site has no IndexNow key; that is optional.

## Re-check on days 7, 14 and 28

Look only at searches with at least 100 impressions.

| Page | Watch | If it gets worse by day 28 |
|---|---|---|
| `/` | "family physician" searches for Sacramento (main target) and "family doctor" searches | The title did not change from the live one, so look at the opening paragraph and meta description first |
| `/` and `/primary-care-sacramento` | Primary care searches: which page shows, and how high | If the new page pulls `/` down, redirect it to `/` with a 301 |
| `/choosing-a-family-doctor-sacramento` | "best family physician" and "how to choose" searches | Restore the old title (`CHANGELOG.md`, Phase 3) |
| `/family-physician-elk-grove` | Elk Grove searches | Title and H1 did not change, so look for another cause first |

## Undo

Redeploy the previous build from the hosting dashboard. Each phase is its own commit, so one phase can also be reverted alone, newest first.
