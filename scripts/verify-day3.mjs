/** Verify Day 3 patient paths and modules together with the earlier sprint locks. */
import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';

const SITE = 'https://www.apollophysicians.com';
const PHONE = 'tel:+19162365800';
const BOOK = 'https://www.chcahealth.org/';
const OFFICE = '8191 Timberlake Way, Suite 200, Sacramento, CA 95823';
const PROFILE = '/dr-paramjit-panesar-md';
const ELK_GROVE = '/family-physician-elk-grove';
const INSURANCE = '/insurance-accepted';
const MEDICARE = '/medicare-doctor-sacramento';
const MEDI_CAL = '/medi-cal-doctor-sacramento';
const NIVANO = '/nivano-physicians-doctor-sacramento';
const SELF_PAY = '/doctor-without-insurance-sacramento';
const LANGUAGES = '/punjabi-hindi-speaking-doctor-sacramento';

const LINK_MATRIX = [
  ['/', '/services', 'family medicine services in Sacramento'],
  ['/services', PROFILE, 'Meet Dr. Paramjit Panesar'],
  [PROFILE, '/services', 'family medicine services in Sacramento'],
  [PROFILE, '/contact', 'Directions to the South Sacramento office'],
  ['/', ELK_GROVE, 'Family physician near Elk Grove'],
  [ELK_GROVE, '/contact', 'Directions to our Sacramento office'],
  [INSURANCE, MEDICARE, 'Original Medicare visits'],
  [INSURANCE, MEDI_CAL, 'Medi-Cal PCP assignment'],
  [INSURANCE, NIVANO, 'Choosing a PCP through Nivano Physicians'],
  [MEDICARE, INSURANCE, 'Check your exact plan and network'],
  [MEDI_CAL, INSURANCE, 'Check your exact plan and network'],
  [NIVANO, INSURANCE, 'Check your exact plan and network'],
  ['/new-patients', SELF_PAY, 'How to arrange a self-pay visit'],
  ['/services', SELF_PAY, 'How to arrange a self-pay visit'],
  [INSURANCE, SELF_PAY, 'Seeing a doctor without insurance'],
  [PROFILE, LANGUAGES, 'Family medicine in Punjabi and Hindi'],
  [LANGUAGES, '/new-patients', 'How to prepare for your first visit'],
  ['/new-patients', '/faq', 'Questions about your first visit'],
  ['/faq', INSURANCE, 'Apollo Physicians insurance page', '#faq p'],
  ['/faq', SELF_PAY, 'self-pay visit', '#faq p'],
  ['/faq', '/services', 'telemedicine visits', '#faq p'],
  ['/faq', '/contact', 'contact page', '#faq p'],
];

// Only these additions may be disregarded when comparing the six Day 2 pages' link destinations.
// The homepage changes anchor text on its existing Elk Grove link, and the insurance self-pay link already existed.
const APPROVED_DAY2_PAGE_ADDITIONS = LINK_MATRIX.filter(([source, target]) => (
  source === PROFILE || (source === INSURANCE && target !== SELF_PAY) ||
  source === MEDICARE || source === NIVANO || source === LANGUAGES
));

const MODULES = new Map([
  ['/services', '#service-summary'],
  [ELK_GROVE, '#getting-here'],
  [INSURANCE, '#plan-verification'],
  [MEDICARE, '#plan-verification'],
  [MEDI_CAL, '#plan-verification'],
  [NIVANO, '#plan-verification'],
  [SELF_PAY, '#self-pay-estimate'],
  [LANGUAGES, '#language-visit'],
  ['/faq', '#first-visit-checklist'],
]);

export const day3Regression = {
  additionalFiles: [
    ...[...MODULES.keys(), PROFILE, '/new-patients'].map((path) => `src/app${path}/page.tsx`),
    'src/components/home/HomeSections.tsx',
    'src/components/page/ContentPage.tsx',
    'src/components/page/FaqList.tsx',
    'src/components/page/OfficePhoneLink.tsx',
    'src/components/page/PlanVerificationTable.tsx',
    'scripts/verify-day3.mjs',
  ],
  approvedNewLinks: APPROVED_DAY2_PAGE_ADDITIONS,
};

const clean = (text) => text.trim().replace(/\s+/g, ' ');
const textOf = (node) => clean(node.text);

async function checkContextualLinks({ base, routes }) {
  const pages = new Map(routes.map(({ path, doc }) => [path, doc]));
  for (const [source, target, label, scope = 'main'] of LINK_MATRIX) {
    const links = pages.get(source).querySelectorAll(`${scope} a[href]`);
    assert.ok(links.some((a) => a.getAttribute('href') === target && textOf(a) === label), `${source} → ${target}: ${label}`);
  }

  const targets = new Set();
  for (const { path, doc } of routes) {
    for (const link of doc.querySelectorAll('a[href]')) {
      const url = new URL(link.getAttribute('href'), `${SITE}${path}`);
      if ([SITE, base, 'https://apollophysicians.com'].includes(url.origin)) {
        targets.add(url.pathname + url.search);
      }
    }
  }
  await Promise.all([...targets].map(async (target) => {
    const response = await fetch(`${base}${target}`, { redirect: 'manual', signal: AbortSignal.timeout(10000) });
    assert.equal(response.status, 200, target);
  }));
  return `18 exact anchors and 4 in-answer FAQ links. ${targets.size} internal targets return 200.`;
}

function checkModules({ routes }) {
  const modules = new Map();
  const pages = new Map(routes.map(({ path, doc }) => [path, doc]));
  for (const [path, selector] of MODULES) {
    const module = pages.get(path).querySelector(`main ${selector}`);
    assert.ok(module, `${path}: missing ${selector}`);
    modules.set(path, module);
  }

  const services = modules.get('/services');
  const answers = services.querySelectorAll('dl dd');
  assert.equal(answers.length, 5);
  for (const answer of answers) {
    assert.ok(textOf(answer).includes(OFFICE));
    assert.ok(textOf(answer).includes('Dr. Paramjit Panesar, MD'));
    assert.ok(answer.querySelector(`a[href="${PHONE}"]`));
  }
  for (const phrase of ['Annual physicals and preventive care', 'School and sports physicals', 'Vaccinations', 'diabetes and high blood pressure', 'California telemedicine']) {
    assert.ok(textOf(services).includes(phrase), phrase);
  }
  assert.ok(services.querySelector('dl a[href="/annual-physical-sacramento"]'));

  const elk = modules.get(ELK_GROVE);
  const elkRows = elk.querySelectorAll('tbody tr');
  assert.deepEqual(elkRows.map((row) => textOf(row.querySelector('th'))), ['95624', '95757', '95758']);
  for (const row of elkRows) {
    const cell = row.querySelectorAll('td').at(-1);
    assert.ok(textOf(cell).startsWith(OFFICE));
    const directions = new URL(cell.querySelector('a[href]').getAttribute('href'));
    assert.equal(directions.searchParams.get('destination'), OFFICE);
    assert.ok(directions.searchParams.get('origin').includes(textOf(row.querySelector('th'))));
  }
  assert.match(textOf(elk), /one office, in South Sacramento/);
  assert.match(textOf(elk.querySelector('caption')), /depends on your starting point and traffic/);
  assert.doesNotMatch(textOf(elkRows[1]), /\d+ minutes/i);
  for (const path of MODULES.keys()) {
    const main = pages.get(path).querySelector('main');
    const sections = main.querySelectorAll('h1,h2,h3,address');
    for (const section of sections) assert.doesNotMatch(textOf(section), /\b(?:our|the|a) Elk Grove (?:office|clinic|location)\b|\b\d+ [\w ]+, Elk Grove, CA \d{5}\b/i);
  }

  const planNames = new Map([
    [INSURANCE, ['Original Medicare', 'Medicare Advantage', 'Medi-Cal managed-care plans', 'IPA assignment (Nivano Physicians)']],
    [MEDICARE, ['Original Medicare', 'Medicare Advantage']],
    [MEDI_CAL, ['Medi-Cal managed-care plans']],
    [NIVANO, ['IPA assignment (Nivano Physicians)']],
  ]);
  const planRows = [];
  for (const [path, names] of planNames) {
    const table = modules.get(path).querySelector('table');
    assert.deepEqual(table.querySelectorAll('thead th').map(textOf), ['What to check', 'Whom to contact', 'What to bring'], path);
    const rows = table.querySelectorAll('tbody tr');
    assert.deepEqual(rows.map((row) => textOf(row.querySelector('th strong'))), names, path);
    for (const row of rows) {
      assert.equal(row.querySelectorAll('td').length, 2, path);
      planRows.push(textOf(row));
    }
  }
  assert.equal(new Set(planRows).size, planRows.length, 'Plan tables must contain tailored rows');

  const selfPay = modules.get(SELF_PAY);
  assert.equal(selfPay.querySelectorAll('ol li').length, 3);
  assert.ok(selfPay.querySelector(`ol li:first-child a[href="${PHONE}"]`));
  assert.match(textOf(selfPay), /estimate.*standard visit.*separately.*labs, vaccines.*payment/i);
  assert.doesNotMatch(textOf(pages.get(SELF_PAY).querySelector('main')), /\$\s*\d|\b\d+(?:\.\d+)?\s*(?:USD|dollars?)\b/i);

  const language = modules.get(LANGUAGES);
  assert.equal(language.querySelectorAll('dl dt').length, 3);
  assert.equal(language.querySelectorAll('ol li').length, 3);
  assert.ok(textOf(language).includes(OFFICE));
  assert.match(textOf(language), /Dr\. Paramjit Panesar, MD.*English, Punjabi and Hindi/s);
  assert.doesNotMatch(textOf(language), /front desk.*speaks|multilingual staff/i);

  const firstVisit = modules.get('/faq');
  assert.equal(firstVisit.querySelectorAll('ul li').length, 4);
  assert.match(textOf(firstVisit), /insurance plan and network.*self-pay.*photo ID.*insurance card/s);
  assert.ok(textOf(firstVisit).includes(OFFICE));
  assert.ok(firstVisit.querySelector(`a[href="${PHONE}"]`));
  assert.ok(firstVisit.querySelector(`a[href="${BOOK}"]`));
  return '6 module types on 9 routes with clinic facts verified';
}

async function checkResponsiveModules({ base, browser, evaluate, visit, widths }) {
  assert.ok(browser, 'Headless browser unavailable');
  const failures = [];
  for (const [path, selector] of MODULES) {
    await visit(browser, `${base}${path}`);
    for (const width of widths) {
      await browser.send('Emulation.setDeviceMetricsOverride', {
        width, height: width === 390 ? 844 : 900, deviceScaleFactor: 1, mobile: false,
      });
      const sample = await evaluate(browser, async (moduleSelector) => {
        await document.fonts.ready;
        await new Promise((resolve) => requestAnimationFrame(resolve));
        const root = document.documentElement;
        const module = document.querySelector(moduleSelector);
        const bounds = module.getBoundingClientRect();
        const table = module.querySelector('table');
        const wrapper = table?.parentElement;
        const tableFits = !wrapper || wrapper.scrollWidth <= wrapper.clientWidth ||
          (getComputedStyle(wrapper).overflowX === 'auto' && wrapper.tabIndex === 0);
        return {
          width: innerWidth, scroll: root.scrollWidth, client: root.clientWidth,
          moduleFits: bounds.left >= 0 && bounds.right <= root.clientWidth,
          tableFits,
        };
      }, selector);
      if (sample.width !== width || sample.scroll > sample.client || !sample.moduleFits || !sample.tableFits) {
        failures.push(`${path} ${width}px (${sample.scroll}/${sample.client}px)`);
      }
    }
  }
  assert.deepEqual(failures, [], `Overflow: ${failures.join(', ')}`);
  return `${MODULES.size * widths.length} checks. Pages fit and wide tables scroll within their own wrapper.`;
}

async function checkModuleTaps({ base, browser, evaluate, visit }) {
  assert.ok(browser, 'Headless browser unavailable');
  let count = 0;
  for (const [path, selector] of MODULES) {
    if (path === ELK_GROVE) continue;
    await visit(browser, `${base}${path}`);
    const expectedCount = path === '/services' ? 5 : path === '/faq' ? 2 : 1;
    const sample = await evaluate(browser, async (moduleSelector, phone, book) => {
      const links = [...document.querySelector(moduleSelector).querySelectorAll(`a[href="${phone}"], a[href="${book}"]`)];
      const expected = links.map((link) => ({
        name: link.getAttribute('href') === phone ? 'call_click' : 'booking_click',
        placement: 'page',
        path: location.pathname,
      }));
      const actual = [];
      const collect = (event) => actual.push(event.detail);
      const preventNavigation = (event) => event.preventDefault();
      document.addEventListener('click', preventNavigation, true);
      window.addEventListener('apollo:track', collect);
      try {
        const deadline = Date.now() + 2500;
        while (actual.length === 0 && Date.now() < deadline && links.length) {
          links.forEach((link) => link.click());
          if (!actual.length) await new Promise((resolve) => setTimeout(resolve, 100));
        }
      } finally {
        document.removeEventListener('click', preventNavigation, true);
        window.removeEventListener('apollo:track', collect);
      }
      return { actual, expected };
    }, selector, PHONE, BOOK);
    assert.equal(sample.expected.length, expectedCount, `${path} module CTA count`);
    assert.deepEqual(sample.actual, sample.expected, `${path} module tap events`);
    count += sample.actual.length;
  }
  return `${count} new module calls and CHCA taps emit the existing events`;
}

export async function verifyDay3({ additionalFiles = [], additionalChecks = [], ...options } = {}) {
  const { verifyDay2 } = await import('./verify-day2.mjs');
  return verifyDay2({
    ...day3Regression,
    ...options,
    additionalFiles: [...day3Regression.additionalFiles, ...additionalFiles],
    additionalChecks: [
      ['Day 3 contextual link matrix and target responses', checkContextualLinks],
      ['Day 3 modules and claims', checkModules],
      ['Day 3 responsive overflow', checkResponsiveModules],
      ['Day 3 module tap events', checkModuleTaps],
      ...additionalChecks,
    ],
  });
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const release = process.argv.includes('--day4') ? (await import('./verify-day4.mjs')).day4Regression : undefined;
  process.exitCode = await verifyDay3(release);
}
