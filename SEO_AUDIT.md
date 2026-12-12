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
