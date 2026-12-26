import { describe, expect, it, vi } from 'vitest';
import sitemap from '@/app/sitemap';
import robots from '@/app/robots';
import { PAGE_META, isLive, type PageKey } from '@/data/pages';
import { ACCEPTING_NEW_PATIENTS, INSURANCE_ACCEPTED, LANGUAGES_SENTENCE, MEDICAL_GROUPS, WHY_FAMILIES_CHOOSE } from '@/data/practice';
import { BOOKING_URL, DIRECTIONS_URL, DISAMBIGUATION, OFFICE, OFFICE_HOURS, PHONES, absoluteUrl } from '@/data/site';
import { buildEvent, classifyLink, emitEvent, registerAnalyticsSink } from '@/lib/analytics';
import { formatHoursRow } from '@/lib/content-utils';
import { GA4_CONFIG, ga4ClickSink, sendPageView, sendVital } from '@/lib/ga4';
import { buildLlmsTxt } from '@/lib/llms';
import { buildLlmsFullTxt } from '@/lib/llms-full';
import { hrefs, renderSitePage, tagTexts, textLines, toText } from './helpers/site-html';

/** Checks on the finished HTML of every page (SEO_PLAN.md, Phase 2). */

const KEYS = (Object.keys(PAGE_META) as PageKey[]).filter((key) => isLive(PAGE_META[key]));
const PAGES = KEYS.map(renderSitePage);
const home = PAGES.find((p) => p.key === 'home')!;
const LLMS = { '/llms.txt': buildLlmsTxt(), '/llms-full.txt': buildLlmsFullTxt() };
const each = PAGES.map((page) => [page.path, page] as const);

describe('home page (P2-1 to P2-3)', () => {
  it('has the chosen title and a description with the phone number, within length', () => {
    expect(home.title).toBe('Family Doctor & Physician in Sacramento | Apollo Physicians');
    expect(home.title.length).toBeLessThanOrEqual(60);
    expect(home.description.length).toBeGreaterThanOrEqual(150);
    expect(home.description.length).toBeLessThanOrEqual(160);
    for (const fact of ['Sacramento', 'Dr. Panesar', 'Medicare', PHONES.main.display]) expect(home.description).toContain(fact);
    expect(home.description).not.toMatch(/Saturday/); // closed Saturdays since 18 Dec 2026
  });

  it('has one H1 and says "family doctor in Sacramento" in the first 100 words', () => {
    expect(tagTexts(home.html, 'h1')).toEqual(['Family Physician in Sacramento, CA']);
    expect(home.text.split(' ').slice(0, 100).join(' ')).toMatch(/family doctor(?: in)? sacramento/i);
  });

  it('shows Quick Facts from the shared data', () => {
    const block = /<section[^>]*aria-labelledby="quick-facts-heading"[\s\S]*?<\/section>/.exec(home.html)?.[0] ?? '';
    const text = toText(block);
    for (const value of [OFFICE.line, PHONES.main.display, LANGUAGES_SENTENCE, ...(OFFICE_HOURS ?? []).map(formatHoursRow), ...INSURANCE_ACCEPTED]) {
      expect(text).toContain(value);
    }
    expect(hrefs(block)).toEqual(expect.arrayContaining([`tel:${PHONES.main.tel}`, DIRECTIONS_URL]));
  });

  it('gives 5 or 6 reasons families choose the practice', () => {
    const block = /<section id="why-families-choose"[\s\S]*?<\/section>/.exec(home.html)?.[0] ?? '';
    expect(tagTexts(block, 'h2')).toEqual(['Why families choose Apollo Physicians']);
    expect(tagTexts(block, 'h3')).toEqual(WHY_FAMILIES_CHOOSE.map((r) => r.title));
    expect(WHY_FAMILIES_CHOOSE.length).toBeGreaterThanOrEqual(5);
    expect(WHY_FAMILIES_CHOOSE.length).toBeLessThanOrEqual(6);
  });
});

describe.each(each)('structured data on %s (P2-4)', (_path, page) => {
  const doc = page.jsonLd.map((block) => JSON.parse(block) as { '@graph': Record<string, unknown>[] });
  const nodes = doc.flatMap((d) => d['@graph']);

  it('is one graph with unique ids, and every reference resolves', () => {
    expect(doc).toHaveLength(1);
    const ids = nodes.map((n) => n['@id']);
    expect(new Set(ids).size).toBe(ids.length);
    const refs: unknown[] = [];
    JSON.stringify(nodes, (_key, value: unknown) => {
      if (value && typeof value === 'object' && Object.keys(value).join() === '@id') refs.push((value as { '@id': string })['@id']);
      return value;
    });
    expect(refs.length).toBeGreaterThan(0);
    for (const ref of refs) expect(ids).toContain(ref);
  });

  it('carries the shared address, phone, hours and the non-affiliation note, and no rating, review or price', () => {
    const clinic = nodes.find((n) => n['@type'] === 'MedicalClinic')!;
    expect(clinic.telephone).toBe(PHONES.main.tel);
    expect(clinic.address).toMatchObject({ streetAddress: OFFICE.street, addressLocality: OFFICE.city, addressRegion: OFFICE.state, postalCode: OFFICE.postalCode });
    expect((clinic.openingHoursSpecification as { opens: string; closes: string }[]).map(({ opens, closes }) => [opens, closes])).toEqual(OFFICE_HOURS!.map((r) => [r.opens, r.closes]));
    expect(clinic.disambiguatingDescription).toBe(DISAMBIGUATION);
    expect(page.jsonLd.join()).not.toMatch(/aggregateRating|"Review"|priceRange|"Offer"|makesOffer/);
  });
});

describe('canonicals, sitemap and phone links (P2-5, P2-6)', () => {
  it.each(each)('%s has its own absolute canonical and is indexable', (path, page) => {
    expect(page.metadata.alternates?.canonical).toBe(absoluteUrl(path));
    expect(page.metadata.robots).toEqual({ index: true, follow: true });
  });

  it('lists exactly those canonicals in the sitemap, which robots.txt names', () => {
    expect(sitemap().map((e) => e.url).sort()).toEqual(PAGES.map((p) => p.metadata.alternates?.canonical).sort());
    expect(robots().sitemap).toBe(absoluteUrl('/sitemap.xml'));
  });

  it.each(each)('every phone link on %s dials the one number', (_path, page) => {
    const tel = hrefs(page.html).filter((h) => h.startsWith('tel:'));
    expect(tel.length).toBeGreaterThan(0);
    expect(new Set(tel)).toEqual(new Set(['tel:+19162365800']));
  });
});

describe('new patients claim follows the owner flag (P2-7)', () => {
  const CLAIM = /accepting new patients|new patients (?:are )?welcome|welcomes new patients/i;

  it.each(each)('%s', (_path, page) => {
    const claims = CLAIM.test(toText(page.html)) || CLAIM.test(page.description);
    expect(claims).toBe(ACCEPTING_NEW_PATIENTS);
    expect(page.jsonLd.join()).toContain(`"isAcceptingNewPatients":${ACCEPTING_NEW_PATIENTS}`);
  });
});

describe('call and booking clicks reach Google Analytics without personal data (P2-8)', () => {
  it('sends click_call and click_book with the page path and the place on the page, and nothing else', () => {
    const gtag = vi.fn();
    const detach = registerAnalyticsSink(ga4ClickSink(gtag));
    for (const href of [`tel:${PHONES.main.tel}`, BOOKING_URL]) {
      const event = buildEvent(classifyLink(href), 'mobile_bar', '/', ['/']);
      if (event) emitEvent(event);
    }
    detach();
    expect(gtag.mock.calls).toEqual([
      ['event', 'click_call', { page_path: '/', placement: 'mobile_bar' }],
      ['event', 'click_book', { page_path: '/', placement: 'mobile_bar' }],
    ]);
  });

  it('keeps advertising features off and reports web vitals as integers', () => {
    expect(GA4_CONFIG).toEqual({ send_page_view: false, allow_google_signals: false, allow_ad_personalization_signals: false });
    const gtag = vi.fn();
    sendVital(gtag, { name: 'CLS', value: 0.0123, rating: 'good' }, '/');
    expect(gtag.mock.calls[0]?.[2]).toMatchObject({ page_path: '/', value: 12 });
  });

  it('replaces the address and referrer Google would add by itself, so no query string is sent with any event', () => {
    const gtag = vi.fn();
    sendPageView(gtag, 'https://www.apollophysicians.com', '/contact', 'https://example.com/?name=Jane&symptom=x');
    expect(gtag.mock.calls).toEqual([
      ['set', { page_location: 'https://www.apollophysicians.com/contact', page_referrer: 'https://example.com' }],
      ['event', 'page_view', { page_path: '/contact' }],
    ]);
  });

  it('loads no Google script in a build without NEXT_PUBLIC_GA_ID', () => {
    expect(home.html).not.toMatch(/googletagmanager/);
  });
});

const GROUP = /Sutter|Hill Physicians|Nivano/;

describe('medical groups are never shown as insurers (gate S3, P2-10)', () => {
  it('names the groups this test looks for', () => {
    for (const name of MEDICAL_GROUPS) expect(name).toMatch(GROUP);
  });

  it.each(each)('%s keeps them out of titles, H1, meta tags and structured data', (_path, page) => {
    const { openGraph, twitter } = page.metadata;
    const head = [page.title, page.description, JSON.stringify(openGraph), JSON.stringify(twitter), ...tagTexts(page.html, 'h1')].join('\n');
    const graph = (JSON.parse(page.jsonLd[0]!) as { '@graph': { '@type': unknown }[] })['@graph'];
    if (page.key === 'nivano') {
      // The page about the Nivano network may name it here, and only it.
      expect(head).not.toMatch(/Sutter|Hill Physicians/);
      const rest = graph.filter((n) => !['MedicalWebPage', 'WebPage', 'BreadcrumbList'].includes(String(n['@type'])));
      expect(JSON.stringify(rest)).not.toMatch(GROUP);
      expect(JSON.stringify(graph)).not.toMatch(/Sutter|Hill Physicians/);
    } else {
      expect(head).not.toMatch(GROUP);
      expect(page.jsonLd.join()).not.toMatch(GROUP);
    }
  });

  it.each(each)('%s says "network" or "medical group" wherever it names one', (_path, page) => {
    const lines = textLines(page.html.replace(/<h1[\s\S]*?<\/h1>|<head>[\s\S]*?<\/head>/g, '')).filter((line) => GROUP.test(line));
    expect(lines.filter((line) => !/network|medical group/i.test(line))).toEqual([]);
    if (lines.length) expect(toText(page.html)).toMatch(/confirm your plan/i);
  });

  it.each(Object.entries(LLMS))('%s does the same', (_name, text) => {
    const lines = text.split('\n').filter((line) => GROUP.test(line));
    expect(lines.length).toBeGreaterThan(0);
    expect(lines.filter((line) => !/network|medical group/i.test(line))).toEqual([]);
    expect(text).toMatch(/confirm your plan/i);
  });
});

describe('no price on any surface (gate S4, P2-11)', () => {
  it.each([...PAGES.map((p) => [p.path, p.html + p.description] as const), ...Object.entries(LLMS)])('%s', (_name, text) => {
    expect(text).not.toMatch(/\$\d/);
  });
});
