# SEO_AUDIT.md

December 2026 sprint. Sanitized summary; raw tool output stays in the untracked `reports/` folder.

## 1. Reality check (Phase 0)

Stack confirmed from the code: Next.js 14 App Router, static pages, `buildMetadata()` for metadata, `app/sitemap.ts`, `app/robots.ts`, `redirects()` and `rewrites()` in `next.config.mjs`, `next/image`. Not in use: `next/font` (the site uses system fonts, so there is no font to load) and `next/script` (no third-party scripts).

| Feature | Verdict | What exists | Action |
|---|---|---|---|
| Quick Facts | IMPROVE | Home page `<dl>` from shared data | Add directions; split plans from medical groups |
| FAQ | IMPROVE | Every page; text and schema come from one array | Split medical groups from insurers; keep the copy that ranks |
| ABMS link | KEEP | `abms.org/verify-certification/` on home, physician, guide, Elk Grove, FAQ | Check that it resolves |
| Click-to-load map | KEEP | Nothing is requested from Google until the button is pressed | None |
| Sticky Call/Book bar | IMPROVE | Phones only, reserved space, 44px targets | Raise targets to 48px |
| GA4 events | MISSING | Vendor-neutral click events; no GA4 | Add `click_call` and `click_book`, loaded only when a GA4 ID is set |
| JSON-LD graph | KEEP | One linked graph per page | Keep medical-group names out |
| Sitemap | KEEP | Live canonical pages, real `lastmod` | Update dates for changed pages |
| robots.txt | KEEP | Allows everything; names the AI agents | None (gate S7) |
| `/llms.txt` and `/llms-full.txt` | IMPROVE | Generated from page data | Gate S3 wording |
| OG/Twitter tags | IMPROVE | One 1200x630 image per page | Regenerate images for changed titles |
| Canonicals | KEEP | Absolute and self-referencing | None |
| Redirects | KEEP | 301s in one map, no chains | None. The bare domain answers 308 at the host, before this map |
| "Why families choose" block | MISSING | | Add |
| 911 note on every page | IMPROVE | Health pages only | Shared component everywhere |
| Reviews section | REMOVE | Links to a Google Maps search | Hide until there are real reviews and a review URL (gate S2) |
## 2. Page-by-page audit (live site, 13 Dec 2026)

Widths are estimates (Arial 20px; about 580px shows in desktop results). Words are `<main>` text. Every page: one H1, absolute self-canonical, `index, follow`, no image without `alt`, no broken internal link, no redirect chain. "Links in" counts pages that link from their main content.

| URL | Title (chars / px) | H1 | Meta description (chars) | Words | Schema (besides WebSite, MedicalClinic, Physician) | Links in / out | Closest page (overlap) |
|---|---|---|---|---|---|---|---|
| `/` | Family Physician in Sacramento, CA \| Apollo Physicians (54 / 517) | Family Physician in Sacramento, CA | 137 | 1389 | WebPage, FAQPage | 14 / 9 | `/family-physician-elk-grove` (0.10) |
| `/family-physician-elk-grove` | Family Physician Near Elk Grove, CA \| Apollo Physicians (55 / 522) | Family Physician Near Elk Grove, CA | 150 | 1560 | WebPage, FAQPage, BreadcrumbList | 8 / 14 | `/` (0.10) |
| `/dr-paramjit-panesar-md` | Dr. Paramjit Panesar, Family Doctor \| Apollo Physicians (55 / 509) | Dr. Paramjit Panesar, MD | 144 | 711 | ProfilePage, FAQPage, BreadcrumbList | 14 / 8 | `/contact` (0.08) |
| `/new-patients` | Doctor Accepting New Patients Sacramento \| Apollo Physicians (60 / 577) | Doctor Accepting New Patients in Sacramento | 151 | 981 | WebPage, FAQPage, BreadcrumbList | 14 / 10 | `/contact` (0.08) |
| `/insurance-accepted` | Insurance & Payment Options, Sacramento: Medi-Cal, Medicare (59 / 577) | Insurance and Payment Options | 139 | 1423 | WebPage, FAQPage, BreadcrumbList | 14 / 11 | `/nivano-physicians-doctor-sacramento` (0.08) |
| `/annual-physical-sacramento` | Annual Physical in Sacramento, CA \| Open Saturdays (50 / 487) | Annual Physical in Sacramento | 150 | 887 | MedicalWebPage, FAQPage, BreadcrumbList | 3 / 7 | `/doctor-without-insurance-sacramento` (0.08) |
| `/medi-cal-doctor-sacramento` | Medi-Cal Doctor in South Sacramento \| New Patients Welcome (58 / 567) | Medi-Cal Doctor in South Sacramento | 150 | 926 | MedicalWebPage, FAQPage, BreadcrumbList | 2 / 9 | `/nivano-physicians-doctor-sacramento` (0.29) |
| `/medicare-doctor-sacramento` | Medicare Family Doctor in Sacramento \| New Patients Welcome (59 / 580) | Medicare Doctor in Sacramento | 147 | 1031 | MedicalWebPage, FAQPage, BreadcrumbList | 2 / 8 | `/medi-cal-doctor-sacramento` (0.18) |
| `/nivano-physicians-doctor-sacramento` | Nivano Physicians Doctor, Sacramento \| New Patients Welcome (59 / 580) | Nivano Physicians Doctor in Sacramento | 144 | 809 | MedicalWebPage, FAQPage, BreadcrumbList | 2 / 8 | `/medi-cal-doctor-sacramento` (0.29) |
| `/choosing-a-family-doctor-sacramento` | Compare Family Physicians in Sacramento \| Apollo Physicians (59 / 576) | How to Compare Family Physicians in Sacramento | 152 | 1014 | WebPage, FAQPage, BreadcrumbList | 2 / 8 | `/faq` (0.06) |
| `/punjabi-hindi-speaking-doctor-sacramento` | Punjabi/Hindi-Speaking Doctor Sacramento \| Open Saturdays (57 / 560) | Punjabi and Hindi Speaking Family Doctor in Sacramento | 152 | 809 | WebPage, FAQPage, BreadcrumbList | 14 / 8 | `/dr-paramjit-panesar-md` (0.06) |
| `/doctor-without-insurance-sacramento` | Doctor Without Insurance in Sacramento \| Self-Pay Visits (56 / 520) | Doctor Without Insurance in Sacramento | 154 | 844 | MedicalWebPage, FAQPage, BreadcrumbList | 6 / 8 | `/medicare-doctor-sacramento` (0.17) |
| `/contact` | Contact and Directions in Sacramento \| Open Saturdays (53 / 508) | Contact Apollo Physicians in Sacramento | 154 | 583 | ContactPage, FAQPage, BreadcrumbList | 14 / 7 | `/dr-paramjit-panesar-md` (0.08) |
| `/services` | Family Medicine Services in Sacramento \| Open Saturdays (55 / 538) | Family Medicine Services in Sacramento | 152 | 751 | MedicalWebPage, FAQPage, BreadcrumbList | 5 / 9 | `/doctor-without-insurance-sacramento` (0.07) |
| `/faq` | Family Doctor Questions, Sacramento \| Apollo Physicians (55 / 528) | Family Doctor Questions in Sacramento | 153 | 629 | WebPage, FAQPage, BreadcrumbList | 1 / 9 | `/contact` (0.06) |
| `/locations` | No page: 301 to `/contact` | n/a | n/a | n/a | n/a | 0 / n/a | n/a |
| `/schedule` | No page: 301 to `/new-patients` | n/a | n/a | n/a | n/a | 0 / n/a | n/a |
| `/service/immunizations` | No page: 301 to `/services` | n/a | n/a | n/a | n/a | 0 / n/a | n/a |
| `/service/hydrafacial` | No page: 410 Gone (retired service) | n/a | n/a | n/a | n/a | 0 / n/a | n/a |
| `/service/injectables` | No page: 410 Gone (retired service) | n/a | n/a | n/a | n/a | 0 / n/a | n/a |
| `/service/mental-health` | No page: 404 (service never confirmed) | n/a | n/a | n/a | n/a | 0 / n/a | n/a |

### Meta descriptions, H2 outlines and link anchors

- **`/`**
  - Description: See Dr. Paramjit Panesar for family medicine in South Sacramento. Check insurance or self-pay options, book online, or call 916-236-5800.
  - H2: Quick facts / Family doctor and primary care in South Sacramento / Family medicine and primary care services / Your family physician in Sacramento / Insurance we accept / Areas we serve / Find the office / Patient reviews / Frequently asked questions
  - Anchors in: Home; Apollo Physicians in Sacramento
- **`/family-physician-elk-grove`**
  - Description: Family doctor for Elk Grove, CA, about 12 minutes away at 8191 Timberlake Way, Suite 200, Sacramento. Open Saturdays, Punjabi and Hindi. 916-236-5800.
  - H2: Getting here from Elk Grove / A board-certified family physician for Elk Grove patients / Family medicine and primary care for Elk Grove patients / Elk Grove ZIP codes and nearby areas / How do I choose a family doctor in Elk Grove? / Booking from Elk Grove / Insurance and payment for Elk Grove patients / Elk Grove questions
  - Anchors in: Family physician for Elk Grove patients; family physician near Elk Grove, CA; Family physician near Elk Grove, CA; Family physician near Elk Grove
- **`/dr-paramjit-panesar-md`**
  - Description: Meet Dr. Paramjit Panesar at Apollo Physicians in South Sacramento. See his training, languages, and office location. Call 916-236-5800 to book.
  - H2: Credentials and training / Care team at Apollo Physicians / Check the board certification yourself / Questions about Dr. Paramjit Panesar / Related
  - Anchors in: Dr. Paramjit Panesar, MD; About Dr. Paramjit Panesar, MD; Read Dr. Panesar's profile; Meet Dr. Paramjit Panesar
- **`/new-patients`**
  - Description: Accepting new patients, with Saturday hours, at 8191 Timberlake Way, Suite 200, Sacramento. Medicare, most Medi-Cal and major plans. Call 916-236-5800.
  - H2: Plan your first visit / How to become a new patient / What to bring to your first visit / Paying for your first visit / Switching to Dr. Panesar from another doctor / Who can become a patient / Finding the office / Frequently asked questions / Next steps
  - Anchors in: Accepting new patients; First-visit checklist; New patients; become a new patient; Accepted; How to switch to Dr. Panesar
- **`/insurance-accepted`**
  - Description: Check insurance and payment options at Apollo Physicians. Have your exact plan and network name ready and call 916-236-5800 before booking.
  - H2: Verify your plan before booking / Plan verification before your visit / Look up your plan / How to confirm your plan / Self-pay doctor visits without insurance / If your plan is not on the list / Verify your plan / Frequently asked questions / Sources and references / Next steps
  - Anchors in: See the insurance page; Insurance accepted; Insurance and payment options; All insurance and payment options; insurance accepted; insurance page
- **`/annual-physical-sacramento`**
  - Description: Annual physicals with a board-certified family doctor at 8191 Timberlake Way, Suite 200, Sacramento. Saturday visits, Medicare accepted. 916-236-5800.
  - H2: What is an annual physical? / What happens at the visit / What to bring / School and sports physicals / How often should I get one? / Insurance and cost / Frequently asked questions / Sources and references / Medical review / Next steps
  - Anchors in: annual physical; Annual physical; What to expect at your annual physical
- **`/medi-cal-doctor-sacramento`**
  - Description: Most Medi-Cal plans accepted in South Sacramento. Steps to make Dr. Panesar your Medi-Cal primary doctor, what to bring, Saturday hours. 916-236-5800.
  - H2: Plan verification before your visit / Medi-Cal at Apollo Physicians / How to choose Dr. Panesar as your Medi-Cal doctor / Documents to bring / Not enrolled in Medi-Cal yet? / Your doctor / For Elk Grove patients with Medi-Cal / Finding the office / Verify your plan / Frequently asked questions / Sources and references / Medical review / Next steps
  - Anchors in: Medi-Cal doctor in South Sacramento, for Elk Grove members; Medi-Cal PCP assignment; Medi-Cal patients
- **`/medicare-doctor-sacramento`**
  - Description: See Apollo Physicians’ Original Medicare visit guidance and what to bring. For Medicare Advantage, call 916-236-5800 to confirm your specific plan.
  - H2: Plan verification before your visit / Original Medicare at Apollo Physicians / If you have a Medicare Advantage plan / How to become a patient / Documents to bring / Your doctor / For Elk Grove patients with Medicare / Finding the office / Verify your plan / Frequently asked questions / Sources and references / Medical review / Next steps
  - Anchors in: Medicare doctor in Sacramento, for Elk Grove patients with Medicare; Original Medicare visits; Medicare patients
- **`/nivano-physicians-doctor-sacramento`**
  - Description: Ask your Nivano plan how to select Dr. Paramjit Panesar as your primary care doctor in South Sacramento. Call 916-236-5800 to confirm your plan.
  - H2: Plan verification before your visit / What is Nivano Physicians? / How to choose Dr. Panesar through Nivano Physicians / Documents to bring / Your doctor / For Elk Grove patients in the Nivano Physicians network / Finding the office / Verify your plan / Frequently asked questions / Medical review / Next steps
  - Anchors in: Nivano Physicians network, for Elk Grove patients; Choosing a PCP through Nivano Physicians; Nivano Physicians patients
- **`/choosing-a-family-doctor-sacramento`**
  - Description: Compare family physicians in Sacramento: board certification, insurance, languages, hours and reviews, with Apollo Physicians' facts. Call 916-236-5800.
  - H2: What to compare, and how to check it / Family physician, primary care physician or internist? / Reading patient reviews / Questions to ask when you call / Book with Apollo Physicians / Frequently asked questions / Sources and references / Next steps
  - Anchors in: how to choose a family doctor; how to choose a family doctor in Sacramento
- **`/punjabi-hindi-speaking-doctor-sacramento`**
  - Description: Dr. Paramjit Panesar speaks Punjabi, Hindi, and English at Apollo Physicians in South Sacramento. Call 916-236-5800 and tell us your preferred language.
  - H2: Request your preferred visit language / See a doctor in Punjabi or Hindi / Trained in Punjab, India and in the United States / A primary care doctor for the whole family / How to book a visit in Punjabi or Hindi / Insurance and cost / Where the office is / Frequently asked questions / Sources and references / Next steps
  - Anchors in: Doctor speaks English, Punjabi and Hindi; Family medicine in Punjabi and Hindi; Dr. Panesar speaks English, Punjabi and Hindi
- **`/doctor-without-insurance-sacramento`**
  - Description: No insurance? See a board-certified family doctor in South Sacramento as a self-pay patient. Saturday hours, book online, what to ask first. 916-236-5800.
  - H2: What to ask for a self-pay estimate / How self-pay visits work / How to become a patient / Documents to bring / Getting health coverage / Your doctor / For Elk Grove patients without insurance / Finding the office / Frequently asked questions / Sources and references / Medical review / Next steps
  - Anchors in: Doctor without insurance, with self-pay visits; self-pay visit; Seeing a doctor without insurance; How to arrange a self-pay visit
- **`/contact`**
  - Description: Apollo Physicians, 8191 Timberlake Way, Suite 200, Sacramento, CA 95823, next to Highway 99. Open Saturdays. Directions from Elk Grove. Call 916-236-5800.
  - H2: Our office / Getting here / Areas we serve / Frequently asked questions / Next steps
  - Anchors in: Open Sat 9:00 am to 2:00 pm; Contact and directions; Directions and contact details; Directions to the South Sacramento office; Directions to our Sacramento office; See directions
- **`/services`**
  - Description: Physicals, vaccinations, and diabetes and blood pressure care in South Sacramento. Saturday hours and telemedicine across California. Call 916-236-5800.
  - H2: Services and how to book / What is family medicine? / Our services / Getting started / Frequently asked questions / Medical review / Next steps
  - Anchors in: family medicine services in Sacramento; family medicine services; telemedicine visits; Services
- **`/faq`**
  - Description: Common questions about Apollo Physicians in Sacramento: new patients, insurance, hours, telemedicine, location and Dr. Panesar. Please call 916-236-5800.
  - H2: First-visit checklist / Family medicine, internal medicine and pediatrics / Frequently asked questions / Sources and references / Next steps
  - Anchors in: Questions about your first visit

## 3. Keyword map and cannibalization

One primary intent per URL.

| URL | Primary intent | Action |
|---|---|---|
| `/` | family doctor sacramento; family physician sacramento | Title moves to "Family Doctor"; H1 keeps "Family Physician" |
| `/family-physician-elk-grove` | family doctor elk grove | Keep. Add "family doctor" to the opening; keep verified routes only |
| `/dr-paramjit-panesar-md` | Dr. Panesar by name | Keep |
| `/new-patients` | new patients: how to register | Keep. No head term in title or H1 |
| `/insurance-accepted` | which plans the office takes | Split plans from medical groups |
| `/annual-physical-sacramento` | annual physical sacramento | Keep. Sports-form detail moves to its own page when approved |
| `/medi-cal-doctor-sacramento` | medi-cal doctor sacramento | Keep |
| `/medicare-doctor-sacramento` | medicare doctor sacramento | Keep |
| `/nivano-physicians-doctor-sacramento` | nivano network doctor sacramento | Keep; "confirm your plan" note. Reduce overlap with the Medi-Cal page |
| `/choosing-a-family-doctor-sacramento` | best family physician in sacramento; how to choose | Title and H1 move to "How to Choose" |
| `/punjabi-hindi-speaking-doctor-sacramento` | punjabi/hindi speaking doctor sacramento | Keep |
| `/doctor-without-insurance-sacramento` | doctor without insurance sacramento | Keep |
| `/contact` | clinic location and directions (takes the Locations role) | Keep |
| `/services` | family medicine services hub | Keep title as a services hub, not a "family doctor" page |
| `/faq` | general questions | Title drops the "family doctor" head term |
| `/primary-care-sacramento` (new) | primary care physician/doctor sacramento | Create. Home stops being the only page for "primary care" |
| `/sports-physical-sacramento` (held) | sports physical sacramento | Stays 404 until the doctor review is recorded |
| `/well-child-exam-sacramento` (held) | well-child exam | Not in the plan; stays held |

| Conflict | Pages | Fix |
|---|---|---|
| "family physician / family doctor sacramento" | `/`, guide (title and H1 both say "Family Physicians in Sacramento"), `/faq` (title and H1 say "Family Doctor Questions") | Guide becomes "How to Choose..."; FAQ title becomes a practice FAQ; `/` keeps the head term |
| "primary care sacramento" | `/` and the new page | New page owns it; home keeps one section and links to it |
| "family medicine sacramento" | `/services`, `/` | Services stays a hub page; its H1 describes services |
| "annual / school / sports physical" | `/annual-physical-sacramento`, `/services` | Services links down; the physical page owns the term |
| Insurance | `/insurance-accepted` and three plan pages | Hub lists and links; each plan page owns one plan type |

## 4. Orphans and click depth

No orphans. Every page is in the header or footer, so depth from home is 1. In-content links are the weak spot: `/faq` (1 page links to it), and `/choosing-a-family-doctor-sacramento`, `/medi-cal-doctor-sacramento`, `/medicare-doctor-sacramento`, `/nivano-physicians-doctor-sacramento` and `/annual-physical-sacramento` (2 to 3 each). Home does not link to the four payment pages from its main content.

## 5. Schema

Every page carries one JSON-LD graph that parses, with resolved `@id` references and no duplicates (also covered by existing tests). Types fit the pages. No ratings, reviews, prices or offers. Gap: the home FAQPage and some insurance answers list the medical groups with the insurers (gate S3).

## 6. Speed baseline (live site)

Lighthouse 13.8 mobile, lab, 13 Dec 2026. Median of 3 for the first three rows (Elk Grove: 2 valid runs), single run for the rest.

| URL | Perf | A11y | Best practices | SEO | LCP | TBT | CLS |
|---|---|---|---|---|---|---|---|
| `/` | 89 | 100 | 100 | 100 | 1.1 s | 171 ms | 0 |
| `/choosing-a-family-doctor-sacramento` | 91 | 100 | 100 | 100 | 1.2 s | 56 ms | 0 |
| `/family-physician-elk-grove` | 90 | 100 | 100 | 100 | 1.2 s | 65 ms | 0 |
| `/dr-paramjit-panesar-md` | 91 | 100 | 100 | 100 | 0.9 s | 82 ms | 0 |
| `/new-patients` | 91 | 100 | 100 | 100 | 1.2 s | 64 ms | 0 |
| `/insurance-accepted` | 89 | 100 | 100 | 100 | 1.1 s | 149 ms | 0 |
| `/services` | 91 | 100 | 100 | 100 | 1.0 s | 85 ms | 0 |

The performance score is held down by Speed Index (about 10 s), which comes from the test machine: its antivirus intercepts HTTPS and delayed the first byte by about 6 s. `curl` from the same machine gets the first byte normally. Field data (CrUX, INP): not available. The free PageSpeed endpoint refused the request (shared daily quota used up) and no API key is set.

## 7. Gate-hygiene inventory (before the fixes)

| Surface | Sutter / Hill / Nivano mentions |
|---|---|
| `/insurance-accepted` | 25 |
| `/nivano-physicians-doctor-sacramento` | 23 |
| `/` | 12 |
| `/new-patients` | 8 |
| `/family-physician-elk-grove`, `/medicare-doctor-sacramento` | 4 each |
| `/annual-physical-sacramento`, `/choosing-a-family-doctor-sacramento`, `/punjabi-hindi-speaking-doctor-sacramento` | 3 each |
| `/llms.txt` / `/llms-full.txt` | 14 / 67 |
| All other pages | 0 |

- Dollar amounts: none on any surface.
- Superiority words ("the best", "#1", "top-rated"): none on any surface.
- Distance and drive-time claims: 12 minutes (6.6 and 6.8 miles, Elk Grove), 0.4 mile and 9-minute walk (Methodist Hospital). All have records in `src/data/local-facts.ts`. An unsourced "6.2 miles" was removed in Phase 0.

## 8. Skill audits (13 Dec 2026)

The `claude-seo` plugin's scripts did not run ("runtime is not ready, run setup"), and the plan does not allow setup commands. Its checklists were applied by hand with `curl`, Node, Lighthouse and web search.

| Skill | Result |
|---|---|
| `seo-technical` | Server-rendered pages, HTTPS with HSTS, security headers present (no Content-Security-Policy), real 404s, no blocked search bot. The bare domain answers 308 at the host. IndexNow not set up |
| `seo-geo` + `seo-geo-aeo` | Every page opens with a direct answer; the physician, credentials and sources are named. Gaps: listings elsewhere disagree with the site (see below); `/llms.txt` has no Markdown links. Full mode chosen; the Word/PDF export was skipped because it installs a global package |
| `seo-sxo` | See section 9 |
| `seo-flow` | Content gaps: a primary-care page, a sports-physical page, "family doctor" wording on the home page, how-to-choose wording in the guide |
| `seo-plan` | Agrees with the plan's order of work. No separate plan file made |
| `seo-images` | One photo, 68 KB, served as AVIF/WebP with a size hint and priority. Share images are about 310 KB each, acceptable for 1200x630 PNG. More real photos (building, front desk, doctor) would help; owner's task |
| `seo-competitor-pages` | Analysis only: results are directories and health-system location pages. No comparison page made |
| `seo-backlinks` | The link-graph script did not run. Search shows mostly doctor directories, so citations are the main off-site lever |
| `seo-agentic` | Lighthouse agentic browsing: 2 of 3 counted audits pass (accessibility tree, layout shift). `/llms.txt` fails because it contains no Markdown links. Audit modes only |
| `local-seo-audit` | Run as a checklist. Findings go to `OFFSITE_CHECKLIST.md` |

Off-site findings:

- Google's index still holds pages of the old website (`/about`, `/contact-us`, old service pages) with an old phone number, old hours and old prices. Those URLs now answer 301 or 410, so they need recrawling, not code.
- An old agency staging copy of the site also appears in search with a different suite and phone. It is now suspended, but the result should be removed.
- Directories disagree on hours (some say closed on Saturday) and phone.

## 9. Search results check (`seo-sxo`)

US web search, 13 Dec 2026. The tool returns organic results only: no Local Pack, AI Overview or "People also ask".

| Query | What ranks | Fit |
|---|---|---|
| family doctor sacramento | About 12 of 16 results are doctor directories; the rest are health-system and clinic location pages | The home page is the right type (a clinic's own page), but directories dominate. The Local Pack and accurate directory listings matter as much as the page |
| best family physician in sacramento | Almost all are directory lists sorted by rating or distance | A "how to choose" guide is a different type from a list. It is the honest format for a practice, with a lower ceiling. No ranking claims will be added to chase it |
| punjabi speaking family doctor sacramento | Individual doctor profiles | Good fit; content that names the languages and the doctor is the right match |

Keyword map: no change.

## 10. Top 15 fixes, by impact for effort

1. Split plans from medical groups on every surface (S3).
2. Home title to "Family Doctor"; phrase added to the opening.
3. Guide retitled to "How to Choose...".
4. Home meta description: 137 characters, needs 150 to 160.
5. "Check the board certification" link: it now lands on a general page. Use the public lookup at certificationmatters.org.
6. New `/primary-care-sacramento` page.
7. Google Business Profile, reviews and citations (owner).
8. Correct old phone, suite and hours in directories; request recrawl of old URLs (owner).
9. Call and booking events in GA4, loaded only when an ID is set.
10. Home links to every hub and payment page.
11. Sticky bar targets from 44 to 48px.
12. 911 note on every page.
13. "Why families choose Apollo Physicians" block.
14. Hide the reviews section until real reviews exist.
15. `/llms.txt` in Markdown-link form.
