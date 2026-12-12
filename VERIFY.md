# VERIFY.md

Facts the site uses, or could use, that someone at the practice still has to check. Claude Code never closes an owner item. Gate numbers refer to `SEO_PLAN.md` section 4 (kept locally, not in this public repository).

## Distance and drive-time claims

Source records live in `src/data/local-facts.ts`. A figure with no record is removed from the site.

| Claim | Origin and destination | Time of day | Source | Date | Status |
|---|---|---|---|---|---|
| 0.4 mile (about a 9-minute walk) | Office to Methodist Hospital of Sacramento, 7500 Hospital Dr, on foot | n/a (distance) | Owner-supplied; also read in Google Maps (`docs/seo/client-confirmations.md`, item 19) | 6 Nov 2026 | VERIFY: live; needs a fresh dated map check with a saved screenshot |
| About 12 minutes by car (6.6 miles) | Elk Grove 95758 to the office, via Laguna Blvd and Franklin Blvd | Not recorded ("leave now", usual traffic) | Google Maps (`client-confirmations.md`, item 20) | 6 Nov 2026 | Live; record exists. VERIFY: re-read at a named time of day |
| About 12 minutes by car (6.8 miles) | Elk Grove 95624 to the office, via Bond Rd and CA-99 North | Not recorded ("leave now", usual traffic) | Google Maps (`client-confirmations.md`, item 20) | 6 Nov 2026 | Live; record exists. VERIFY: re-read at a named time of day |
| 6.2 miles via Bruceville Rd | Elk Grove 95758 to the office | none | none found | none | REMOVED 13 Dec 2026 (no source record); the route name stays |

## Medical group and network mentions (gate S3, PENDING)

The owner still has to confirm the exact plans and networks. Until then these names are never shown as insurers, and each line that names one also says "network" or "medical group". Every place they appear:

| Where | What it says |
|---|---|
| `src/data/practice.ts` `MEDICAL_GROUPS` (the one list) | Sutter Health, Hill Physicians, Nivano Physicians |
| Every page: footer link | "Nivano Physicians network patients" |
| `/` | Hero plan line, Quick Facts row, insurance section, link to the Nivano page, insurance answer in the FAQ |
| `/family-physician-elk-grove` | Hero plan line, link to the Nivano page |
| `/insurance-accepted` | "Medical groups and networks" lookup row, plan check table, how-to-confirm steps, link to the Nivano page, four FAQ answers |
| `/new-patients` | Paying section, switching-doctor section, insurance answer |
| `/medicare-doctor-sacramento` | Medicare Advantage section and answer (Sutter Health, Hill Physicians as example medical groups) |
| `/annual-physical-sacramento`, `/choosing-a-family-doctor-sacramento`, `/punjabi-hindi-speaking-doctor-sacramento` | One "Medical groups and networks" line each |
| `/nivano-physicians-doctor-sacramento` | The whole page, including its title, H1, meta description, WebPage and breadcrumb data |
| `/llms.txt`, `/llms-full.txt` | The same lines as the pages |
| Held pages (not published) | `/sports-physical-sacramento`, `/well-child-exam-sacramento`: one line each |

VERIFY: is the practice contracted with each of the three today, and through which health plans?

## Other items to confirm

| Item | Status |
|---|---|
| `public/images/clinic-interior.jpg` on the home page is a generic clinical interior, marked decorative. Supply a real photo of the office. | VERIFY |
| NPI and California license number: not published, on the owner's instruction (Nov 2026). The plan asks for them as VERIFY items. | VERIFY before any use |
| Names and credentials of the two other providers (gate S5) | VERIFY |
| Punjabi and Hindi welcome lines for the languages page (`NATIVE_GREETINGS`) | VERIFY |
| `/sports-physical-sacramento` (held): Dr. Panesar has to review it before it can go live. Set `SECOND_CLINICAL_REVIEW.reviewedOn` to that date. Confirm the ages seen. | VERIFY |
| Elk Grove Unified athletic clearance (online, before tryouts, physician's office stamp on the form). Read on an Elk Grove Unified school page on 13 Dec 2026; check it again each school year. | VERIFY before the page goes live |
| `https://benefitscal.com/`, linked from the insurance pages: it answered 403 to the link check and to a browser on 13 Dec 2026. Open it from a US connection. | VERIFY |
| Drive times from Florin, Valley Hi and Meadowview. None is published. Supply a route, time of day, source and date for each before any neighborhood page. | VERIFY |
