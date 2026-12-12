import { readFileSync } from 'node:fs';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { LOCAL_FACTS } from '@/data/local-facts';
import { PAGE_META, SECOND_CLINICAL_REVIEW, isLive, type PageKey } from '@/data/pages';
import { OTHER_CLINICIANS } from '@/data/practice';
import { BOOKING_URL, PHONES } from '@/data/site';
import { hrefs, renderSitePage, tagTexts, toText, type SitePage } from './helpers/site-html';

/** Content rules for every page, checked on the finished HTML (SEO_PLAN.md, Phase 3). */

const PAGES = (Object.keys(PAGE_META) as PageKey[]).filter((key) => isLive(PAGE_META[key])).map(renderSitePage);
const each = PAGES.map((page) => [page.path, page] as const);
/** Every indexable page except /contact, which the plan leaves out. */
const CONTENT_PAGES = PAGES.filter((page) => page.key !== 'contact');
const eachContent = CONTENT_PAGES.map((page) => [page.path, page] as const);

const duplicates = (values: string[]) => values.filter((value, i) => values.indexOf(value) !== i);

describe('titles, H1s and descriptions (P3-1)', () => {
  it('are unique across every indexable page', () => {
    expect(duplicates(PAGES.map((p) => p.title.toLowerCase()))).toEqual([]);
    expect(duplicates(PAGES.map((p) => tagTexts(p.html, 'h1').join('|').toLowerCase()))).toEqual([]);
    expect(duplicates(PAGES.map((p) => p.description.toLowerCase()))).toEqual([]);
  });

  it.each(each)('%s: one H1, title up to 60 characters, description up to 160', (_path, page) => {
    expect(tagTexts(page.html, 'h1')).toHaveLength(1);
    expect(page.title.length).toBeLessThanOrEqual(60);
    expect(page.description.length).toBeLessThanOrEqual(160);
  });
});

/**
 * Pages that already had more than six answered questions before this sprint. Removing live answers would lose content, and
 * aeo-copy.test.ts requires at least eight on the key pages, so the plan's 4 to 6 is the rule for every other page
 * (SEO_PROGRESS.md, D16).
 */
const MORE_THAN_SIX_FAQS: readonly PageKey[] = ['home', 'newPatients', 'annualPhysical', 'elkGrove', 'panesar', 'insurance', 'chooseDoctor', 'faq'];

const faqCount = (page: SitePage) => tagTexts(/<section id="faq"[\s\S]*?<\/section>/.exec(page.html)?.[0] ?? '', 'h3').length;

describe('FAQs, next steps and the 911 note (P3-2)', () => {
  it.each(eachContent)('%s has enough FAQs and links to home, booking and the phone', (_path, page) => {
    expect(faqCount(page)).toBeGreaterThanOrEqual(4);
    if (!MORE_THAN_SIX_FAQS.includes(page.key)) expect(faqCount(page)).toBeLessThanOrEqual(6);
    expect(hrefs(page.html)).toEqual(expect.arrayContaining(['/', BOOKING_URL, `tel:${PHONES.main.tel}`]));
  });

  it('lists only pages that need the exception', () => {
    expect(PAGES.filter((p) => faqCount(p) > 6 && p.key !== 'contact').map((p) => p.key).sort()).toEqual([...MORE_THAN_SIX_FAQS].sort());
  });

  it.each(each)('%s carries the shared 911 note once', (_path, page) => {
    const notes = page.html.match(/<aside data-boilerplate[^>]*aria-label="Medical emergency note"[\s\S]*?<\/aside>/g) ?? [];
    expect(notes).toHaveLength(1);
    expect(toText(notes[0]!)).toMatch(/not medical advice.*call 911/i);
  });
});

function shingles(text: string): Set<string> {
  const words = text.toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, '').split(/\s+/).filter(Boolean);
  return new Set(words.slice(4).map((_, i) => words.slice(i, i + 5).join(' ')));
}

function jaccard(a: Set<string>, b: Set<string>): number {
  let shared = 0;
  for (const s of a) if (b.has(s)) shared += 1;
  return shared / (a.size + b.size - shared);
}

describe('pages are not copies of each other (P3-3, P3-4)', () => {
  it('measures overlap correctly', () => {
    expect(jaccard(shingles('a b c d e f'), shingles('a b c d e f'))).toBe(1);
    expect(jaccard(shingles('a b c d e f'), shingles('a b c d e g'))).toBeCloseTo(1 / 3);
  });

  it('keeps every pair under 0.30', () => {
    const sets = CONTENT_PAGES.map((p) => shingles(p.text));
    const tooClose = sets.flatMap((a, i) =>
      sets.slice(i + 1).flatMap((b, j) => {
        const score = jaccard(a, b);
        return score >= 0.3 ? [`${CONTENT_PAGES[i]!.path} and ${CONTENT_PAGES[i + 1 + j]!.path}: ${score.toFixed(3)}`] : [];
      }),
    );
    expect(tooClose).toEqual([]);
  });

  /** Path to reason. Each entry also needs a line under DECISIONS in SEO_PROGRESS.md. */
  const WORD_FLOOR_EXCEPTIONS: Record<string, string> = {};

  it.each(eachContent)('%s has at least 500 words of its own', (path, page) => {
    if (!WORD_FLOOR_EXCEPTIONS[path]) expect(page.text.split(' ').length).toBeGreaterThanOrEqual(500);
  });
});

const AUTHORITIES = /^https:\/\/(?:[\w-]+\.)*(?:cdc\.gov|uspreventiveservicestaskforce\.org|aafp\.org|cdph\.ca\.gov|dhcs\.ca\.gov|medicare\.gov|nih\.gov)\//;

describe('health and choosing pages cite an authority (P3-5)', () => {
  it.each(PAGES.filter((p) => ['annualPhysical', 'primaryCare', 'chooseDoctor'].includes(p.key)).map((p) => [p.path, p] as const))('%s', (_path, page) => {
    expect(hrefs(page.main).filter((h) => AUTHORITIES.test(h)).length).toBeGreaterThan(0);
  });
});

const SUPERIORITY = ['the best', '#1', 'number one', 'top-rated', 'top rated', 'best-in-class', 'finest'];
const DISTANCE = /\b\d+(\.\d+)?\s?(minutes?|mins?|miles?|mi)\b/g;

function proseProblems(page: SitePage): string[] {
  const text = toText(page.html.replace(/<head>[\s\S]*?<\/head>|<h([123])\b[\s\S]*?<\/h\1>/g, ' ')).toLowerCase();
  return SUPERIORITY.filter((phrase) => text.includes(phrase));
}

function unrecordedDistances(page: SitePage): string[] {
  const recorded = LOCAL_FACTS.flatMap((fact) => fact.figures).map((f) => f.replace('-', ' '));
  return [...toText(page.html).matchAll(DISTANCE)].map((m) => m[0]).filter((figure) => !recorded.some((r) => r === figure || `${r}s` === figure));
}

describe('wording (P3-6, P3-9, P3-10)', () => {
  it.each(each)('%s has no placeholder, superiority claim or unrecorded distance', (_path, page) => {
    expect(page.html).not.toMatch(/TODO|VERIFY/);
    expect(proseProblems(page)).toEqual([]);
    expect(unrecordedDistances(page)).toEqual([]);
  });
});

describe('pages held back (P3-7)', () => {
  const linked = PAGES.flatMap((p) => hrefs(p.html));

  it('has no separate neighborhood pages: they are a section on the primary care page', () => {
    expect(Object.values(PAGE_META).filter((p) => /family-doctor-(florin|valley-hi|meadowview)/.test(p.path))).toEqual([]);
    expect(linked.filter((h) => /family-doctor-(florin|valley-hi|meadowview)/.test(h))).toEqual([]);
    const primaryCare = PAGES.find((p) => p.key === 'primaryCare')!;
    const section = toText(/<section id="neighborhoods"[\s\S]*?<\/section>/.exec(primaryCare.html)?.[0] ?? '');
    for (const name of ['Florin', 'Valley Hi', 'Meadowview']) expect(section).toContain(name);
  });

  it('publishes nothing about the two providers whose details are missing (gate S5)', () => {
    expect(OTHER_CLINICIANS.filter((c) => c?.name)).toEqual([]);
    expect(Object.values(PAGE_META).filter((p) => p.path.startsWith('/dr-')).map((p) => p.path)).toEqual(['/dr-paramjit-panesar-md']);
  });

  it('links to no page that waits for review', () => {
    for (const meta of Object.values(PAGE_META)) if (!isLive(meta)) expect(linked).not.toContain(meta.path);
  });
});

describe('sports physical page, as it will look after the doctor reviews it', () => {
  let page: SitePage;
  const shipped = SECOND_CLINICAL_REVIEW.reviewedOn;
  beforeAll(() => {
    SECOND_CLINICAL_REVIEW.reviewedOn = '2026-12-12';
    page = renderSitePage('sportsPhysical');
  });
  afterAll(() => {
    SECOND_CLINICAL_REVIEW.reviewedOn = shipped;
  });

  it('meets the same rules', () => {
    expect(faqCount(page)).toBeGreaterThanOrEqual(4);
    expect(faqCount(page)).toBeLessThanOrEqual(6);
    expect(page.text.split(' ').length).toBeGreaterThanOrEqual(500);
    expect(hrefs(page.main).filter((h) => AUTHORITIES.test(h)).length).toBeGreaterThan(0);
    expect(proseProblems(page)).toEqual([]);
    expect(unrecordedDistances(page)).toEqual([]);
    const own = shingles(page.text);
    for (const other of CONTENT_PAGES) expect(jaccard(own, shingles(other.text)), other.path).toBeLessThan(0.3);
  });

  it('ships held back', () => {
    expect(shipped).toBeNull();
    expect(readFileSync('src/app/sports-physical-sacramento/page.tsx', 'utf8')).toContain("assertLive('sportsPhysical')");
  });
});
