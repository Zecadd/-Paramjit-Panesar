# CHANGELOG.md

SEO sprint, branch `seo/sprint-2026-12`. Locked items (titles, openings, JSON-LD, `/llms.txt`) are listed with the old value, the new value and the reason. Nothing here is deployed until the owner deploys it (`DEPLOY_CHECKLIST.md`).

## Phase 2: home page and technical (13 Dec 2026)

### Titles, H1s and openings

| Page | Item | Old | New | Reason |
|---|---|---|---|---|
| `/` | Title | Family Physician in Sacramento, CA \| Apollo Physicians | Family Doctor in Sacramento, CA \| Apollo Physicians | See the note below |
| `/` | Opening (50 words) | "... Dr. Paramjit Panesar, MD, sees new patients for preventive visits and ongoing care. If you need to check insurance or ask about paying without insurance, call ..." | "... If you need a family doctor in Sacramento, Dr. Paramjit Panesar, MD, sees new patients for preventive visits and ongoing care. Call ... to check your insurance or ask about paying without it, or book a visit online." | The opening never said "family doctor in Sacramento" |
| `/` | Meta description | "See Dr. Paramjit Panesar for family medicine in South Sacramento. Check insurance or self-pay options, book online, or call ..." (137 characters) | "Need a family doctor in Sacramento? Dr. Panesar is accepting new patients. Medicare, most Medi-Cal and major plans, Saturday hours. Call ..." (150 to 160) | Leads with the intent and adds Saturday hours and insurance |
| `/medicare-doctor-sacramento` | Title | Medicare Family Doctor in Sacramento \| New Patients Welcome | Medicare Doctor in Sacramento, CA \| New Patients Welcome | It contained the home page's head term |
| `/faq` | Title | Family Doctor Questions, Sacramento \| Apollo Physicians | Common Patient Questions, Sacramento \| Apollo Physicians | Same reason |
| `/faq` | H1 | Family Doctor Questions in Sacramento | Common Questions from Sacramento Patients | Same reason |
| `/dr-paramjit-panesar-md` | Opening and meta description | "He speaks ...", "his training" | "Dr. Panesar speaks ...", "the doctor's training" | The practice never supplied the doctor's pronouns |
| `/nivano-physicians-doctor-sacramento` | Opening | "through Nivano Physicians" | "through the Nivano Physicians network" | Gate S3 |

Home title note (13 Dec 2026): Home title changed from the live "Family Physician in Sacramento, CA | Apollo Physicians". Reason: Search Console (10 to 11 Dec 2026) shows "family doctor sacramento" far below the "physician" terms while the live title and targeting use "physician". The H1 stays "Family Physician in Sacramento, CA" so "physician" terms keep an on-page anchor. Risk: the home page already ranks for several terms; the change is one word, so roll back by restoring the old title. Re-check at day 14 and 28. (The exact positions are in the local `SEO_PLAN.md`, because this repository is public.)

### Content and gates

- **Medical groups (gate S3).** Sutter Health, Hill Physicians and Nivano Physicians left the insurer list. They now sit in a separate "Medical groups and networks" line with "Please confirm your plan with our office". No mention was deleted from page copy. Their names left the JSON-LD (FAQ entries included), meta descriptions, share tags and titles; only the Nivano page keeps its own name there. `VERIFY.md` lists every mention.
- **Home page.** New section "Why families choose Apollo Physicians" (6 points, each from the shared facts), a directions row and a medical-groups row in Quick Facts, and links to the Medicare, Medi-Cal, Nivano, self-pay, languages and FAQ pages.
- **Board certification link.** Was a general ABMS page; now the public lookup at certificationmatters.org.
- **`ACCEPTING_NEW_PATIENTS`** flag in `src/data/practice.ts` drives the schema, Quick Facts, badges, hero and footer.

### Technical

- **`/llms.txt`.** Key pages are now Markdown links, medical groups have their own line. **`/llms-full.txt`** follows the page copy.
- **Analytics.** Google Analytics 4 adapter (`click_call`, `click_book`, `click_directions`, page views, web vitals) that loads nothing unless `NEXT_PUBLIC_GA_ID` is set. Advertising features are off, no query string is sent, and Do Not Track and Global Privacy Control are honoured.
- **Environment variables.** `NEXT_PUBLIC_BOOKING_URL`, `NEXT_PUBLIC_GBP_MAPS_URL`, `NEXT_PUBLIC_GOOGLE_REVIEW_URL`, `NEXT_PUBLIC_GA_ID`. Unset, the site behaves as before.
- **Sticky bar.** Buttons are at least 48px tall and the phone number stays on one line.
- **Share images** redrawn for `/`, `/medicare-doctor-sacramento` and `/faq` to match their titles.
- **Tests.** `site-html.test.ts` checks the finished HTML of every page. Pins updated on purpose for the changes above: home title, plan list, `/llms.txt` link format, 48px bar.
- The old `scripts/verify-day*.mjs` scripts compare the live site with November and early December copy, so they will report these changes as differences.

## Phase 3: stronger pages (13 Dec 2026)

### Titles, H1s and openings

| Page | Item | Old | New | Reason |
|---|---|---|---|---|
| `/choosing-a-family-doctor-sacramento` | Title | Compare Family Physicians in Sacramento \| Apollo Physicians | How to Choose the Best Family Physician in Sacramento | Names the search it answers. The only place the site says "best" |
| same | H1 | How to Compare Family Physicians in Sacramento | How to Choose a Family Doctor in Sacramento | Plan wording |
| same | Opening | "To compare family physicians in Sacramento, check five things: ..." | "To choose a family doctor in Sacramento, check five things: ..." | Matches the H1 |
| same | Meta description | "Compare family physicians in Sacramento: ..." | "To choose a family doctor in Sacramento, check board certification, ..." | Answer first |
| same | Breadcrumb, footer label | Compare family physicians | Choosing a family doctor; How to choose a family doctor | Match the H1 |

### New and changed

- **New page `/primary-care-sacramento`**: what to book, naming Dr. Panesar as a PCP, referrals by plan type, "Neighborhoods we serve" (Florin, Valley Hi, Meadowview) and 5 FAQs. In the sitemap, footer, `/llms.txt` and home page.
- **Guide**: sources from the National Institute on Aging and Medicare.gov.
- **911 note**: one shared component at the end of every page (was on health pages only).
- **Home**: the "Looking for a family doctor near you in South Sacramento?" line is gone, because the opening now says it.
- **`/services`**: "his credentials" is now "the doctor's credentials".
- **`/sports-physical-sacramento`** (still held, answers 404): school form section and two sources added for the doctor's review.
- **Tests**: `site-content.test.ts` covers uniqueness, FAQs, the 911 note, similarity, word floor, citations, wording, distances and held pages. The superiority-word test exempts the guide's exact title and nothing else.

## Phase 4: aesthetics kept apart (13 Dec 2026)

- No page changed. `/service/hydrafacial` and `/service/injectables` are retired and keep answering 410.
- **Tests**: `aesthetics-separation.test.ts` keeps those URLs out of every link, and their terms out of every title and H1.

## Phase 5: links, reviews, checks and handoff (13 Dec 2026)

- **Reviews (home page).** The "Patient reviews" block, which only linked to Google, is gone. A new section shows real reviews from `data/reviews.json` and stays hidden while that file is empty. "Leave a Google review" appears only when `NEXT_PUBLIC_GOOGLE_REVIEW_URL` is set.
- **`/insurance-accepted` meta description:** "at Apollo Physicians" is now "at Apollo Physicians in Sacramento" (it was 139 characters, under the site's own minimum).
- **Analytics.** Every event now sends the bare page address and the referring site only. Without this, Google's script would add the full address, query string included.
- **Tests and scripts.** `linking-and-reviews.test.ts` covers links, footer and reviews. `verify-seo-geo.mjs` also runs axe on every page. `crawl-check.mjs --external` lists outbound links.
- **New files.** `DEPLOY_CHECKLIST.md`, `OFFSITE_CHECKLIST.md`.

## Home title restored (21 Dec 2026)

- `/` title is back to `Family Physician in Sacramento, CA | Apollo Physicians`, and its share image to the matching headline. The owner made "family physician in sacramento" the main target, and the home page already ranked for the "physician" wording. "Family doctor in Sacramento" stays in the meta description and the opening paragraph. "Best" stays on the guide only (California B&P §651 risk, and the two pages would compete). This replaces the Phase 2 title change, which was never deployed.

## Merged with main: CHCA transition (21 Dec 2026)

`main` gained the owner's 18 Dec 2026 facts: new hours (closed Saturday and Sunday), CHCA owning and running the clinic, a new coverage list, a site-wide notice and an interpreter line. They now replace this branch's older facts.

- **Coverage.** Medicare, Medi-Cal and dual-eligible plans, plus CHCA's sliding-fee discount. Nivano Physicians is shown only as a medical group (gate S3). Sutter Health, Hill Physicians and the commercial plans are gone everywhere.
- **Saturday removed.** The home meta description ("Saturday hours") and the "Why families choose" points ("Saturday hours", "six major health plans") were rewritten. The titles from `main` already used weekday wording.
- **`/insurance-accepted` meta description.** It no longer lists Nivano with the insurers.
- **Sitemap dates** moved to 18 Dec 2026, because hours and coverage changed on every page.

## Self-pay, care models, corridors and credential links (22 Dec 2026)

| Page | Item | Old | New | Reason |
|---|---|---|---|---|
| `/doctor-without-insurance-sacramento` | Opening | "sees patients without insurance, with Dr. ..." | "sees uninsured, self-pay and cash-pay patients for primary care with Dr. ... You can ask for a written estimate before the visit ..." | One page answers self-pay and cash-pay searches |
| same | Meta description | "No insurance? See a board-certified family doctor ..." | "Self-pay and cash-pay visits with a board-certified family doctor ..." | Same reason. The title is pinned by a test and did not change |
| `/insurance-accepted` | Opening, meta description | Mentioned visits without insurance | Insurance only | The page competed with the self-pay page |
| `/choosing-a-family-doctor-sacramento` | Opening | "... Apollo Physicians lists its own answer to each below ..." | Adds "Then decide whether a large health system or a local office suits you." | Introduces the new comparison table |
| All | JSON-LD, clinic | No CHCA site | `containedInPlace`: CHCA's clinic, whose `parentOrganization` is CHCA | CHCA owns the clinic; it is not the parent of Apollo Physicians |
| All | JSON-LD, `areaServed` | Sacramento, Elk Grove and neighborhoods | Adds Land Park, Greenhaven, West Sacramento, Galt and Wilton as `Place` | Same office, no new pages |
| `/llms.txt` | Areas, self-pay, scope | | Highway routes, Good Faith Estimate line, one-office scope | Follows the pages |

- **New on the self-pay page:** sliding-fee section (CHCA uses family size and household income), first cash-pay visit steps, call and booking buttons under the estimate checklist, one FAQ. The Good Faith Estimate wording follows CMS.
- **Insurance page:** the "without insurance" FAQ moved out; the self-pay page answers it.
- **Credential links:** the home and physician pages link to the board certification lookup and Doximity. The NPI stays unpublished (owner instruction).
- **Fix:** every page printed `telephone=no`, because Next.js writes "no" for any `formatDetection` value. The setting is gone.
- **Routes** in `src/data/local-facts.ts` were checked with OSRM. No minutes or miles are printed for the new areas.
- No test was changed. `scripts/verify-apollo-pivot.mjs` fails the same 64 checks as before this work: it still expects the hours and payment text from before 18 Dec 2026.
- **New file:** `docs/seo/40hr-sprint-runbook-2026-12-22.md`.

## Home page as the family physician hub (22 Dec 2026)

| Page | Item | Old | New | Reason |
|---|---|---|---|---|
| `/dr-paramjit-panesar-md` | Opening | "practices family medicine at Apollo Physicians ..." | Starts "is a family physician in Sacramento, CA, board certified by the American Board of Family Medicine." | Names the specialty and city first. The H1 is pinned by a test and did not change |
| same | Line above the H1 | "Family physician at Apollo Physicians" | "Board-certified family physician in Sacramento, CA (American Board of Family Medicine)" | Same reason |
| same | Areas of focus | Three fields of medicine | Adds the reviewed service list and "trained to care for patients of all ages" | Shows the scope of care |
| All | JSON-LD, physician | No job title | `jobTitle`: "Family physician" | Matches the page |

- **Links to the home page** with descriptive text: services, new patients, primary care, choosing guide, contact and FAQ. The physician page's existing link now says "a Sacramento family medicine office".
- **Links from the home page:** clearer text for the primary care page and the choosing guide.
- **Booking:** the mobile bar, Quick facts and FAQ links to CHCA now open a new tab with `rel="noopener noreferrer"`, like every other booking link.
- **Not added, no approved source:** years in practice, and thyroid or cholesterol care.
- Reviews stay hidden (`data/reviews.json` is empty). The two held pages still answer 404. No existing test was changed.

## US and California advertising rules (22 Dec 2026)

- **"Board certified" now names the board.** Cal. Bus. & Prof. Code § 651 allows the term only with the certifying board's full name in the same statement. Pages, FAQs and home page cards either name the American Board of Family Medicine or say "family physician". The new `board-certified-wording.test.ts` checks this.
- **Meta descriptions** for home, annual physical, physician, Medicare, self-pay, languages and well-child: the short form is gone, since there is no room for the board's name.
- **"Affordable" removed** from the insurance page's link to the self-pay page.
- **Held pages:** the sports physical and well-child text also names the board now. Both stay at 404, and the second clinical review should read the new wording.
- **Checked, no change needed:** reviews file empty, no rating markup, no ad or session-recording code, map loads only on request, analytics off without `NEXT_PUBLIC_GA_ID`.
- **Runbook:** new section 7, a legal checklist for the owner and counsel.

## Home title names both words (26 Dec 2026)

- `/` title: `Family Doctor & Physician in Sacramento | Apollo Physicians` (was `Family Physician in Sacramento, CA | Apollo Physicians`). Owner's choice: searchers use "family doctor" far more often than "family physician", and the owner's main target is "family physician in sacramento". The H1 stays "Family Physician in Sacramento, CA". Share image regenerated. Roll back by restoring the old title.

## On-page sprint (26 Dec 2026)

- `/new-patients`: the opening answer and a new first FAQ answer "Which primary care doctors are accepting new patients in Sacramento?". The description now leads with new primary care patients.
- `/punjabi-hindi-speaking-doctor-sacramento`: one sentence and one FAQ for Indian and South Asian families in Sacramento and Elk Grove, built only from the languages Dr. Panesar speaks and the LanguageLine service. New description.
- Elk Grove links: `/` links "family doctor near Elk Grove" inside a sentence. `/new-patients` and `/primary-care-sacramento` use new link text.
- "Board certified" now always names the American Board of Family Medicine, generic advice included (guide FAQ, physician page question). The test checks every use.
- Public repository: removed the NPI and license numbers from tracked docs, and Search Console figures from three tracked docs. A test blocks both.
- Sitemap `lastmod` set to 2026-12-26 for the six pages changed today. `llms.txt` and `llms-full.txt` are built from the same data, so they follow automatically.
- Checklists: an ordered 10-minute deploy and cleanup list, US-filtered rechecks, a 21-day on-page freeze, and the listing priority order with the Google listing split.

## Audit fixes (26 Dec 2026)

- CI: pull requests and pushes to `main` now run the type check, tests and lint; the Vercel deploy runs only after they pass.
- JSON-LD: `<` is now really escaped as `\u003c` (the old code replaced `<` with itself). Test added.
- Removed five stale check scripts (`verify-day1` to `verify-day4`, `verify-apollo-pivot`) that expected the pre-18 Dec hours and titles. `verify-seo-geo` and `crawl-check` cover the current site.
- `/service/primary-care` now redirects to `/primary-care-sacramento` instead of `/`.
- Removed the unused `zod` dependency and the unused `fitTitle` / `fitDescription` helpers.
