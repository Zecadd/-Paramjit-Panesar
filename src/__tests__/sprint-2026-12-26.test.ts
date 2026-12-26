import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { PHONES } from '@/data/site';
import { decode, renderSitePage, toText } from './helpers/site-html';

/** The three on-page edits of 26 Dec 2026, and the public-repo leaks removed the same day. */

const faqPage = (jsonLd: string[]) =>
  jsonLd
    .map((s) => JSON.parse(s) as { '@graph'?: { '@type': string; mainEntity?: { name: string; acceptedAnswer: { text: string } }[] }[] })
    .flatMap((g) => g['@graph'] ?? [])
    .find((n) => n['@type'] === 'FAQPage');

/** Anchor texts of main-content links to a path (the shared header and footer are outside `main`). */
const anchors = (main: string, path: string) =>
  [...main.matchAll(/<a\b[^>]*\bhref="([^"]*)"[^>]*>([\s\S]*?)<\/a>/g)].filter((m) => decode(m[1] as string) === path).map((m) => toText(m[2] as string));

describe('/new-patients answers "which primary care doctors are accepting new patients"', () => {
  const page = renderSitePage('newPatients');
  const question = 'Which primary care doctors are accepting new patients in Sacramento?';

  it('opens with the answer and shows the question as a visible FAQ', () => {
    expect(page.text).toContain('is accepting new primary care patients at 8191 Timberlake Way');
    expect(page.text).toContain(question);
  });

  it('mirrors that FAQ word for word in the FAQPage JSON-LD', () => {
    const entry = faqPage(page.jsonLd)?.mainEntity?.find((q) => q.name === question);
    expect(entry).toBeDefined();
    expect(page.text).toContain(entry!.acceptedAnswer.text);
  });

  it('has a 150-155 character description with the phone number', () => {
    expect(page.description.length).toBeGreaterThanOrEqual(150);
    expect(page.description.length).toBeLessThanOrEqual(155);
    expect(page.description).toContain(PHONES.main.display);
    expect(page.description).toContain('New primary care patients');
  });
});

describe('/punjabi-hindi-speaking-doctor-sacramento names the families it serves without biography claims', () => {
  const page = renderSitePage('languages');

  it('mentions Indian and South Asian families in the text, the description and one FAQ', () => {
    expect(page.text).toContain('Indian and South Asian families');
    expect(page.description).toContain('Indian and South Asian families');
    expect(page.description).toContain(PHONES.main.display);
    expect(faqPage(page.jsonLd)?.mainEntity?.map((q) => q.name)).toContain('Is there a Punjabi or Hindi speaking family doctor near Elk Grove?');
  });

  it('states no nationality, birthplace or years in practice, and no retired plan or hours', () => {
    expect(page.text).not.toMatch(/\b(born|grew up|native of|Indian-born|immigrant|years of experience|years in practice)\b/i);
    expect(page.text).not.toMatch(/Aetna|Anthem|Blue Shield|Cigna|Health Net|UnitedHealthcare|Sutter|Hill Physicians|8:30|5:30|open Saturday/i);
  });
});

describe('contextual links to /family-physician-elk-grove', () => {
  it.each([
    ['home', 'family doctor near Elk Grove'],
    ['primaryCare', 'Primary care near Elk Grove'],
    ['newPatients', 'Family doctor near Elk Grove'],
  ] as const)('%s links with "%s"', (key, anchor) => {
    expect(anchors(renderSitePage(key).main, '/family-physician-elk-grove')).toContain(anchor);
  });
});

describe('public repository stays free of identifiers and Search Console figures', () => {
  const tracked = execFileSync('git', ['ls-files'], { encoding: 'utf8' }).split('\n').filter((f) => /\.(md|ts|tsx|mjs|txt|json)$/.test(f));
  // The two NPIs and the license number, as SHA-256 prefixes, so this public file does not contain them.
  const ID_HASHES = new Set(['d0d99246d454268c', '6e03669362e0e30b', 'c21bd29e9291a32c', '9c1d32afcd8eec74']);
  const hash = (s: string) => createHash('sha256').update(s).digest('hex').slice(0, 16);
  const hasId = (text: string) => [...text.matchAll(/\b\d{10}\b|\bA ?\d{6}\b/g)].some((m) => ID_HASHES.has(hash(m[0])));
  const metric = /\b\d[\d,]* (impressions|clicks)\b|\d% CTR|CTR (was|of) \d/i;
  const threshold = /(at least|fewer than|about|than|or) (about )?\d+ impressions/i;

  it('has no NPI or license number in any tracked file', () => {
    expect(hash('1' + '982892659')).toBe('d0d99246d454268c');
    expect(tracked.filter((f) => hasId(readFileSync(f, 'utf8')))).toEqual([]);
  });

  it('has no click, impression or CTR figures (thresholds such as "at least 100 impressions" are fine)', () => {
    const hits = tracked.flatMap((f) =>
      readFileSync(f, 'utf8')
        .split('\n')
        .filter((line) => metric.test(line) && !threshold.test(line))
        .map((line) => `${f}: ${line.slice(0, 80)}`),
    );
    expect(hits).toEqual([]);
  });
});
