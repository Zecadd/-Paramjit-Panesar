import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { ReviewButton, ReviewsSection, type Review } from '@/components/home/Reviews';
import { PAGE_META, isLive, type PageKey } from '@/data/pages';
import { BOOKING_URL, OFFICE, OFFICE_HOURS, PHONES } from '@/data/site';
import { formatHoursRow } from '@/lib/content-utils';
import reviewData from '../../data/reviews.json';
import { hrefs, renderSitePage, toText } from './helpers/site-html';

/** Internal links, the footer card and the reviews section (SEO_PLAN.md, Phase 5). */

const PAGES = (Object.keys(PAGE_META) as PageKey[]).filter((key) => isLive(PAGE_META[key])).map(renderSitePage);
const each = PAGES.map((page) => [page.path, page] as const);
const PATHS = PAGES.map((p) => p.path);
const home = PAGES.find((p) => p.key === 'home')!;

describe('internal links (P5-1, P5-3)', () => {
  it('the body of the home page links to every other page, so click depth is 1', () => {
    const links = hrefs(home.main);
    expect(PATHS.filter((path) => path !== '/' && !links.includes(path))).toEqual([]);
  });

  it.each(each)('%s links to home, booking and the phone, and has no broken internal link', (_path, page) => {
    const links = hrefs(page.html);
    expect(links).toEqual(expect.arrayContaining(['/', BOOKING_URL, `tel:${PHONES.main.tel}`]));
    for (const href of links.filter((h) => h.startsWith('/') || h.startsWith('#'))) {
      const [path, id] = href.split('#') as [string, string?];
      const target = path ? PAGES.find((p) => p.path === path) : page;
      expect(target, href).toBeDefined();
      if (id) expect(target!.html, href).toContain(`id="${id}"`);
    }
  });
});

describe('footer (P5-2)', () => {
  it.each(each)('%s shows the shared name, address, phone and hours as text', (_path, page) => {
    const footer = toText(/<footer[\s\S]*<\/footer>/.exec(page.html)?.[0] ?? '');
    for (const value of ['Apollo Physicians', `${OFFICE.street}, ${OFFICE.city}, ${OFFICE.state} ${OFFICE.postalCode}`, PHONES.main.display, ...OFFICE_HOURS!.map(formatHoursRow)]) {
      expect(footer).toContain(value);
    }
  });
});

describe('reviews (P5-4)', () => {
  const sample: Review = { author: 'Sample', rating: 4, date: '2026-01-02', text: 'Sample text', sourceUrl: 'https://example.com/r' };

  it('hides the section while data/reviews.json is empty, and shows reviews with their source once it is not', () => {
    expect(renderToStaticMarkup(createElement(ReviewsSection, { reviews: [] }))).toBe('');
    expect(home.html.includes('id="reviews"')).toBe(reviewData.length > 0);
    const html = renderToStaticMarkup(createElement(ReviewsSection, { reviews: [sample] }));
    for (const part of ['Sample text', '4 out of 5', 'https://example.com/r']) expect(html).toContain(part);
  });

  it('hides the review button while its link is not set', () => {
    expect(renderToStaticMarkup(createElement(ReviewButton, { url: null }))).toBe('');
    expect(renderToStaticMarkup(createElement(ReviewButton, { url: 'https://example.com/w' }))).toContain('href="https://example.com/w"');
  });

  it('accepts only complete entries with a public source', () => {
    for (const review of reviewData as Review[]) {
      expect(review.author && review.text).toBeTruthy();
      expect([1, 2, 3, 4, 5]).toContain(review.rating);
      expect(review.date).toMatch(/^\d{4}-\d\d-\d\d$/);
      expect(review.sourceUrl).toMatch(/^https:\/\//);
    }
  });
});
