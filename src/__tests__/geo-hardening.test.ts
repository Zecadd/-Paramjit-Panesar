import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import robots from '@/app/robots';
import * as content from '@/data/content';
import { PAGE_META, isLive, type PageKey } from '@/data/pages';
import { ELK_GROVE_FAQS, HOME_FAQS, NATIVE_GREETINGS, OTHER_CLINICIANS, PANESAR_DIRECT_ANSWER, PANESAR_FAQS } from '@/data/practice';
import { CLINIC_PROFILES, DISAMBIGUATION, HOURS_SENTENCE, OFFICE_HOURS, absoluteUrl } from '@/data/site';
import { visibleFaqs } from '@/lib/content-utils';
import { buildLlmsTxt } from '@/lib/llms';
import { buildLlmsFullTxt } from '@/lib/llms-full';
import { clinicNode, pageGraph } from '@/lib/structured-data';
import type { FaqItem } from '@/types';

/** Rules added on 3 Dec 2026 (docs/seo/geo-aeo-hardening-2026-12-03.md). */

const files = (dir: string): string[] =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? files(path) : [path];
  });
const SOURCE = files('src').filter((f) => /\.(ts|tsx)$/.test(f) && !f.includes('__tests__'));

const PAGE_FAQS: Record<PageKey, readonly FaqItem[]> = {
  home: HOME_FAQS,
  elkGrove: ELK_GROVE_FAQS,
  panesar: PANESAR_FAQS,
  newPatients: content.NEW_PATIENTS.faqs,
  annualPhysical: content.ANNUAL_PHYSICAL.faqs,
  services: content.SERVICES.faqs,
  insurance: content.INSURANCE.faqs,
  medicare: content.MEDICARE.faqs,
  selfPay: content.SELF_PAY.faqs,
  mediCal: content.MEDI_CAL.faqs,
  nivano: content.NIVANO.faqs,
  languages: content.LANGUAGES_PAGE.faqs,
  sportsPhysical: content.SPORTS_PHYSICAL.faqs,
  wellChild: content.WELL_CHILD.faqs,
  primaryCare: content.PRIMARY_CARE.faqs,
  chooseDoctor: content.CHOOSE_DOCTOR.faqs,
  contact: content.CONTACT.faqs,
  faq: content.FAQ_HUB.faqs,
};

type Graph = { '@graph': { '@type': string | string[]; mainEntity?: { name: string }[] }[] };

describe('FAQPage structured data', () => {
  it('publishes each question on one live page only', () => {
    const owner = new Map<string, string>();
    const clashes: string[] = [];
    for (const key of Object.keys(PAGE_FAQS) as PageKey[]) {
      if (!isLive(PAGE_META[key])) continue;
      const graph = pageGraph({ key, faqs: visibleFaqs(PAGE_FAQS[key]) }) as Graph;
      const faq = graph['@graph'].find((node) => node['@type'] === 'FAQPage');
      for (const q of faq?.mainEntity ?? []) {
        const seen = owner.get(q.name);
        if (seen) clashes.push(`${q.name} (${seen} and ${key})`);
        owner.set(q.name, key);
      }
    }
    expect(clashes).toEqual([]);
  });

  it('keeps hub summaries visible but out of the schema', () => {
    const summaries = HOME_FAQS.filter((f) => f.schema === false).map((f) => f.question);
    expect(summaries.length).toBeGreaterThan(0);
    const graph = pageGraph({ key: 'home', faqs: visibleFaqs(HOME_FAQS) }) as Graph;
    const names = graph['@graph'].find((n) => n['@type'] === 'FAQPage')?.mainEntity?.map((q) => q.name) ?? [];
    for (const q of summaries) expect(names).not.toContain(q);
  });
});

describe('client chunks carry no page copy (deploy-skew fix for the "Application error" page)', () => {
  it('no client component imports the page registry, navigation or content files', () => {
    const client = SOURCE.filter((f) => readFileSync(f, 'utf8').startsWith("'use client'"));
    expect(client.length).toBeGreaterThan(3);
    for (const file of [...client, 'src/lib/analytics.ts']) {
      expect(readFileSync(file, 'utf8'), file).not.toMatch(/from '@\/data\/(pages|navigation|content|practice)'/);
    }
  });

  it('has error boundaries and the one-time chunk reload', () => {
    expect(readFileSync('src/app/error.tsx', 'utf8')).toContain('ChunkLoadError');
    expect(readFileSync('src/app/global-error.tsx', 'utf8')).toContain('<html');
    expect(readFileSync('src/app/layout.tsx', 'utf8')).toMatch(/sessionStorage[\s\S]*location\.reload\(\)/);
  });
});

describe('one source for the hours', () => {
  it('builds the sentence from OFFICE_HOURS', () => {
    expect(OFFICE_HOURS).not.toBeNull();
    expect(HOURS_SENTENCE).toBe('Monday and Tuesday from 8:00 a.m. to 5:00 p.m., Wednesday from 9:00 a.m. to 6:00 p.m. and Thursday and Friday from 8:00 a.m. to 5:00 p.m.');
  });

  it('writes no hours by hand anywhere else', () => {
    for (const file of SOURCE.filter((f) => !f.replace(/\\/g, '/').endsWith('src/data/site.ts'))) {
      expect(readFileSync(file, 'utf8'), file).not.toMatch(/\d:\d\d (a\.m\.|p\.m\.)/);
    }
  });
});

describe('entity disambiguation', () => {
  it('is in the clinic schema, the footer and both llms files', () => {
    expect(clinicNode().disambiguatingDescription).toBe(DISAMBIGUATION);
    expect(DISAMBIGUATION).toMatch(/not affiliated with Apollo Hospitals in India/);
    expect(DISAMBIGUATION).not.toMatch(/independent/i); // CHCA owns and operates the clinic (owner, 18 Dec 2026)
    expect(DISAMBIGUATION).toMatch(/Community Health Centers of America \(CHCA\)/);
    expect(readFileSync('src/components/layout/Footer.tsx', 'utf8')).toContain('{DISAMBIGUATION}');
    expect(buildLlmsTxt()).toContain('not affiliated with Apollo Hospitals');
    expect(buildLlmsFullTxt()).toContain(DISAMBIGUATION);
  });

  it('tells answer engines which page to cite for what', () => {
    const text = buildLlmsTxt();
    const live = Object.values(PAGE_META).filter(isLive);
    for (const page of live) expect(text).toContain(`](${absoluteUrl(page.path)}): cite for`);
    expect(text.match(/: cite for /g)?.length).toBe(live.length);
  });

  it('names Claude-Web in robots.txt with the other AI agents', () => {
    expect(JSON.stringify(robots().rules)).toContain('Claude-Web');
  });
});

describe('TODO_VERIFY slots publish nothing until filled', () => {
  it('adds no clinic sameAs while the list is empty', () => {
    expect(CLINIC_PROFILES).toEqual([]);
    expect(clinicNode()).not.toHaveProperty('sameAs');
  });

  it('names no other clinician and shows no unreviewed translation', () => {
    expect(OTHER_CLINICIANS.every((c) => c === null)).toBe(true);
    expect(NATIVE_GREETINGS).toEqual({ pa: null, hi: null });
  });

  it('keeps the vague "two other providers" line out of the direct answers and the home FAQ', () => {
    expect(PANESAR_DIRECT_ANSWER).not.toMatch(/other providers/);
    expect(HOME_FAQS.map((f) => f.answer).join(' ')).not.toMatch(/other providers/);
  });
});
