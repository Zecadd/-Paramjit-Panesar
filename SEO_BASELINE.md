# SEO_BASELINE.md

Sanitized baseline for the December 2026 sprint. Query-level Search Console figures stay in the local, untracked files because this repository is public.

| Item | Value on 13 Dec 2026, before the sprint |
|---|---|
| Tests | 383 passing in 16 files; type check clean |
| Live site | Built from this repository's `main`; repo and live agree |
| Indexable pages | 15, all 200, all self-canonical, all in the sitemap |
| Held pages | `/sports-physical-sacramento` and `/well-child-exam-sacramento` answer 404 until Dr. Panesar reviews them |
| Retired URLs | Aesthetics, testimonials, blog: 410. `/locations` and `/schedule`: 301 |
| Structured data | One `@graph` per page, no `Review`, `aggregateRating` or `priceRange` |
| Analytics | No vendor installed; click events are published inside the page only |
| Search Console | 24-hour sample only, fewer than 100 impressions for most queries. Directional, not evidence of a win or a loss |
| Main gap | The "family doctor" wording for Sacramento ranks far below the "family physician" and "primary care" wording |

Re-check points: day 14 and day 28 after deploy, only on queries with at least 100 impressions.
