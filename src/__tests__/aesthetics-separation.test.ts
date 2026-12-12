import { describe, expect, it } from 'vitest';
// @ts-expect-error next.config.mjs ships no types.
import nextConfig from '../../next.config.mjs';
import { MAIN_NAV } from '@/data/navigation';
import { PAGE_META, isLive, type PageKey } from '@/data/pages';
import { hrefs, renderSitePage, tagTexts } from './helpers/site-html';

/**
 * SEO_PLAN.md, Phase 4. The two aesthetics pages the plan describes do not exist: the services were retired and their URLs
 * answer 410 (SEO_PROGRESS.md, D2). So P4-2 and P4-4 have no page to test. If one is ever added, the first test fails.
 */

const AESTHETICS = ['/service/hydrafacial', '/service/injectables'];
const TERMS = /hydrafacial|filler|injectable|botox/i;
const PAGES = (Object.keys(PAGE_META) as PageKey[]).filter((key) => isLive(PAGE_META[key])).map(renderSitePage);

describe('aesthetics stay apart from family medicine', () => {
  it('has no aesthetics page: both URLs answer 410', async () => {
    const rewrites = (await nextConfig.rewrites!()) as { source: string; destination: string }[];
    for (const path of AESTHETICS) {
      expect(Object.values(PAGE_META).map((p) => p.path as string)).not.toContain(path);
      expect(rewrites.find((r) => r.source === path)?.destination).toBe('/gone');
    }
  });

  it('links to neither from the primary navigation, the home page or any other page (P4-1)', () => {
    for (const path of AESTHETICS) {
      expect(MAIN_NAV.map((l) => l.href)).not.toContain(path);
      for (const page of PAGES) expect(hrefs(page.html), page.path).not.toContain(path);
    }
  });

  it('uses no aesthetics term in the title or H1 of a family medicine page (P4-3)', () => {
    for (const page of PAGES) expect([page.title, ...tagTexts(page.html, 'h1')].join(' '), page.path).not.toMatch(TERMS);
  });
});
