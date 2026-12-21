import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ELK_GROVE_FAQS, HOME_FAQS, INSURANCE_ACCEPTED, INSURANCE_GROUPS, MEDICAL_GROUPS } from '@/data/practice';
import { PAGE_META } from '@/data/pages';
import { BRAND, GEO, OFFICE, OFFICE_HOURS, PHONES, PHYSICIAN_PROFILES, SITE_URL } from '@/data/site';
import { DESCRIPTION_MAX, DESCRIPTION_MIN, TITLE_MAX, TITLE_MIN } from '@/lib/seo-fit';
import { CLINIC_ID, PHYSICIAN_ID, WEBSITE_ID, clinicNode, faqNode, graph, pageGraph, physicianNode, webPageNode, websiteNode } from '@/lib/structured-data';

const PAGES = Object.values(PAGE_META);

describe('page titles and descriptions', () => {
  it.each(PAGES.map((p) => [p.path, p] as const))('%s is inside the length rules', (_path, page) => {
    expect(page.title.length).toBeGreaterThanOrEqual(TITLE_MIN);
    expect(page.title.length).toBeLessThanOrEqual(TITLE_MAX);
    expect(page.description.length).toBeGreaterThanOrEqual(DESCRIPTION_MIN);
    expect(page.description.length).toBeLessThanOrEqual(DESCRIPTION_MAX);
  });

  it('only the home page targets "Family Physician in Sacramento"; the guide holds the "best" search (21 Dec 2026)', () => {
    const targeting = PAGES.filter((p) => p.title.includes('Family Physician in Sacramento'));
    expect(targeting.map((p) => p.path).sort()).toEqual(['/', '/choosing-a-family-doctor-sacramento']);
    expect(PAGES.find((p) => p.path === '/')!.title.toLowerCase()).not.toContain('best');
  });

  it('brand and physician pages carry the brand suffix; the others end in a differentiator (3 Dec 2026)', () => {
    // Google shows the site name above each result, so the payment, language and contact pages spend the suffix on
    // what a searcher compares instead. The head phrase before " | " or ": " is unchanged on every protected page.
    const branded = ['/', '/new-patients', '/family-physician-elk-grove', '/dr-paramjit-panesar-md', '/primary-care-sacramento', '/faq'];
    for (const page of PAGES) {
      // The guide's title needs all 60 characters for the search it names (SEO_PLAN.md, Phase 3), so it has no suffix.
      if (page.path === '/choosing-a-family-doctor-sacramento') continue;
      if (branded.includes(page.path)) expect(page.title.endsWith(`| ${BRAND.name}`), page.path).toBe(true);
      else expect(page.title, page.path).toMatch(/ \| (Open Saturdays|New Patients Welcome|Self-Pay Visits|Apollo Physicians)$|: Medi-Cal, Medicare$/);
    }
    expect(new Set(PAGES.map((p) => p.title)).size).toBe(PAGES.length);
  });
});

describe('verified facts', () => {
  it('lists exactly the insurance the practice confirmed (6 Nov 2026, plus Medi-Cal on 11 Nov 2026), and the medical groups apart from them', () => {
    expect([...INSURANCE_ACCEPTED]).toEqual([
      'Aetna',
      'Anthem Blue Cross',
      'Blue Shield of California',
      'Cigna',
      'Health Net',
      'UnitedHealthcare',
      'Medicare',
      'Medi-Cal',
    ]);
    expect([...MEDICAL_GROUPS]).toEqual(['Sutter Health', 'Hill Physicians', 'Nivano Physicians']);
  });

  it('does not list plans or groups the practice still has to confirm', () => {
    const all = JSON.stringify([INSURANCE_ACCEPTED, INSURANCE_GROUPS]);
    for (const plan of ['Vivant', 'River City', 'Medicaid', 'Brand New Day', 'Imperial', 'Western Health Advantage', 'Molina', 'SCAN']) {
      expect(all).not.toContain(plan);
    }
  });

  it('uses the confirmed phone, address and legal name', () => {
    expect(BRAND.name).toBe('Apollo Physicians');
    expect(BRAND.legalName).toBe('Apollo Physicians Medical Group');
    expect(OFFICE.line).toBe('8191 Timberlake Way, Suite 200, Sacramento, CA 95823');
    expect(PHONES.main.display).toBe('916-236-5800');
  });

  it('publishes the hours the practice confirmed on 11 Nov 2026: Mon-Fri 8:30-5:30, Sat 9:00-2:00', () => {
    expect(OFFICE_HOURS).toEqual([
      { days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], opens: '08:30', closes: '17:30' },
      { days: ['Saturday'], opens: '09:00', closes: '14:00' },
    ]);
  });
});

describe('structured data graph', () => {
  const doc = graph(
    websiteNode(),
    clinicNode(),
    physicianNode(),
    webPageNode({ path: '/', name: 'x', description: 'y', faq: true }),
    faqNode('/', HOME_FAQS),
  );
  const nodes = doc['@graph'] as Record<string, unknown>[];
  const ids = new Set(nodes.map((n) => n['@id']).filter(Boolean));

  it('uses the stable clinic and physician ids', () => {
    expect(ids.has(CLINIC_ID)).toBe(true);
    expect(ids.has(PHYSICIAN_ID)).toBe(true);
    expect(CLINIC_ID).toBe(`${SITE_URL}/#clinic`);
    expect(PHYSICIAN_ID).toBe(`${SITE_URL}/#dr-paramjit-panesar`);
  });

  it('gives every node an absolute @id', () => {
    for (const id of ids) expect(String(id).startsWith(`${SITE_URL}/`), String(id)).toBe(true);
  });

  it('resolves every @id reference inside the document', () => {
    const refs: string[] = [];
    const walk = (value: unknown) => {
      if (Array.isArray(value)) value.forEach(walk);
      else if (value && typeof value === 'object') {
        for (const [key, child] of Object.entries(value)) {
          if (key === '@id' && typeof child === 'string') continue;
          if (key === '@id' || (typeof child === 'object' && child && '@id' in child)) {
            const id = (child as { '@id'?: string })['@id'];
            if (id) refs.push(id);
          }
          walk(child);
        }
      }
    };
    walk(nodes);
    expect(refs.length).toBeGreaterThan(0);
    for (const ref of refs) expect(ids.has(ref), `unresolved ${ref}`).toBe(true);
  });

  it('gives the clinic the confirmed fields and no unconfirmed ones', () => {
    const clinic = clinicNode();
    expect(clinic['@type']).toBe('MedicalClinic');
    expect(clinic.name).toBe('Apollo Physicians');
    expect(clinic.legalName).toBe('Apollo Physicians Medical Group');
    expect(clinic.telephone).toBe('+19162365800');
    expect(clinic.medicalSpecialty).toBe('https://schema.org/PrimaryCare');
    expect(clinic.geo).toEqual({ '@type': 'GeoCoordinates', latitude: GEO.latitude, longitude: GEO.longitude });
    expect(clinic.isAcceptingNewPatients).toBe(true);
    expect(clinic).not.toHaveProperty('priceRange');
    expect(clinic.paymentAccepted).toBe('Health insurance, self-pay');
    expect(JSON.stringify(clinic.areaServed)).toContain('Elk Grove');
    // Hours confirmed by the practice on 11 Nov 2026 (item 6).
    expect(clinic.openingHoursSpecification).toEqual([
      { '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], opens: '08:30', closes: '17:30' },
      { '@type': 'OpeningHoursSpecification', dayOfWeek: ['Saturday'], opens: '09:00', closes: '14:00' },
    ]);
    for (const field of [
      'identifier',
      'sameAs',
      'openingHours',
      'knowsLanguage',
      'hospitalAffiliation',
      'aggregateRating',
      'review',
    ]) {
      expect(clinic).not.toHaveProperty(field);
    }
  });

  it('never uses the invalid FamilyPractice specialty value', () => {
    expect(JSON.stringify(nodes)).not.toContain('FamilyPractice');
  });

  it('keeps the physician profiles on the physician', () => {
    const physician = physicianNode();
    expect(physician.sameAs).toEqual([...PHYSICIAN_PROFILES]);
    expect(PHYSICIAN_PROFILES.length).toBeGreaterThan(0);
    expect(physician).not.toHaveProperty('identifier');
    expect(physician.worksFor).toEqual({ '@id': CLINIC_ID });
  });

  it('puts the office inside plausible Sacramento coordinates', () => {
    expect(GEO.latitude).toBeGreaterThan(38.3);
    expect(GEO.latitude).toBeLessThan(38.7);
    expect(GEO.longitude).toBeGreaterThan(-121.7);
    expect(GEO.longitude).toBeLessThan(-121.2);
  });

  it('mirrors each FAQ page one for one', () => {
    const faq = faqNode('/', HOME_FAQS) as { mainEntity: unknown[] };
    expect(faq.mainEntity).toHaveLength(HOME_FAQS.length);
    const elk = faqNode('/family-physician-elk-grove', ELK_GROVE_FAQS) as { mainEntity: unknown[] };
    expect(elk.mainEntity).toHaveLength(ELK_GROVE_FAQS.length);
  });

  it('builds WebPage nodes that link the site, the entity, the FAQ and the breadcrumb', () => {
    const page = webPageNode({ path: '/family-physician-elk-grove', name: 'n', description: 'd', breadcrumb: true, faq: true }) as Record<string, unknown>;
    expect(page['@id']).toBe(`${SITE_URL}/family-physician-elk-grove#webpage`);
    expect(page.isPartOf).toEqual({ '@id': WEBSITE_ID });
    expect(page.about).toEqual({ '@id': CLINIC_ID });
    expect(page.breadcrumb).toEqual({ '@id': `${SITE_URL}/family-physician-elk-grove#breadcrumb` });
    expect(page.hasPart).toEqual({ '@id': `${SITE_URL}/family-physician-elk-grove#faq` });
    const profile = webPageNode({ path: '/dr-paramjit-panesar', name: 'n', description: 'd', type: 'ProfilePage', about: 'physician' }) as Record<string, unknown>;
    expect(profile['@type']).toBe('ProfilePage');
    expect(profile.mainEntity).toEqual({ '@id': PHYSICIAN_ID });
  });

  it('marks the Elk Grove page as written for Elk Grove, the contact page as a ContactPage, and the cities as Californian', () => {
    const nodes = (key: 'elkGrove' | 'contact' | 'home') => (pageGraph({ key }) as { '@graph': Record<string, unknown>[] })['@graph'];
    const pageOf = (key: 'elkGrove' | 'contact' | 'home') => nodes(key).find((n) => String(n['@id']).endsWith('#webpage'))!;
    expect(pageOf('elkGrove').spatialCoverage).toEqual({ '@type': 'City', name: 'Elk Grove', containedInPlace: { '@type': 'State', name: 'California' } });
    expect(pageOf('home').spatialCoverage).toBeUndefined();
    expect(pageOf('contact')['@type']).toBe('ContactPage');
    // The office address stays in Sacramento on every page, including the Elk Grove page.
    const clinic = nodes('elkGrove').find((n) => n['@id'] === CLINIC_ID)!;
    expect((clinic.address as Record<string, unknown>).addressLocality).toBe('Sacramento');
    const cities = (clinic.areaServed as Record<string, unknown>[]).filter((n) => n['@type'] === 'City');
    expect(cities.map((c) => c.name)).toEqual(['Sacramento', 'Elk Grove']);
    for (const c of cities) expect(c.containedInPlace).toEqual({ '@type': 'State', name: 'California' });
  });
});

describe('source tree is free of the previous organisation', () => {
  const FORBIDDEN = [
    'CHCA',
    'chcahealth',
    'Community Health Centers',
    '559-220-9380',
    'Fresno',
    'Merced',
    'Mariposa',
    'Gustine',
    'Turlock',
    'Livingston',
    'Chowchilla',
    'Salida',
    'Amandeep',
    'drparamjitpanesar',
  ];

  function files(dir: string): string[] {
    return readdirSync(dir).flatMap((name) => {
      const path = join(dir, name);
      return statSync(path).isDirectory() ? files(path) : [path];
    });
  }

  it('contains none of the previous clinic names or domains', () => {
    const hits: string[] = [];
    for (const file of files('src').filter((f) => /\.(ts|tsx|css|mjs)$/.test(f) && !f.includes('__tests__'))) {
      const text = readFileSync(file, 'utf8');
      // The owner asked (18 Nov 2026) for online booking to go to chcahealth.org. That URL lives only in BOOKING_URL.
      const checked = file.replace(/\\/g, '/').endsWith('src/data/site.ts') ? text.replace(/BOOKING_URL: string \| null = 'https:\/\/www\.chcahealth\.org\/'/, '') : text;
      for (const word of FORBIDDEN) if (checked.includes(word)) hits.push(`${file}: ${word}`);
    }
    expect(hits).toEqual([]);
  });

  it('makes no unverified claims in the copy', () => {
    // Medi-Cal and Nivano were confirmed on 11 Nov 2026 (client-confirmations.md, item 23), so they left this list.
    const UNVERIFIED = ['Medicaid', 'Vivant', 'Rivercity','River City', 'female', 'Wikidata', 'Brand New Day', 'Western Health Advantage', 'telehealth', 'walk-in', '24/7', 'bilingual', 'Spanish'];
    const hits: string[] = [];
    for (const file of files('src/data').concat(files('src/app'), files('src/components'))) {
      const text = readFileSync(file, 'utf8');
      for (const word of UNVERIFIED) if (text.toLowerCase().includes(word.toLowerCase())) hits.push(`${file}: ${word}`);
    }
    expect(hits).toEqual([]);
  });
});
