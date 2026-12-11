import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import * as tls from 'node:tls';

// Day 3 protected HTML fingerprints with only the two approved physician schema changes applied.
const FINGERPRINTS = new Map([
  ['/annual-physical-sacramento','704d24782a3d7deff48d8541e01be94c33b36f37aaa6f7ed87227e046147fe6f'],
  ['/choosing-a-family-doctor-sacramento','0b55214aeab65b63377dd3ecaff1ea89cc739a99e2309dad8fb6084a4916c422'],
  ['/contact','126b28356f83ea53ef79f70c37e0f2eda575de2b7cbd34635186ff820675da1e'],
  ['/doctor-without-insurance-sacramento','fb3d86cd4d513d96c9e604bfff9ca85c048eb6273f5b048153ff330f74a31ad4'],
  ['/dr-paramjit-panesar-md','9d4184db89e9b2243b0496446ba8e37c96246d5b11f0910662232e2465eebe85'],
  ['/family-physician-elk-grove','5e084a8c66d29b0a0af494a9f5b7ed47c78646aba65443f9a9cd53429e381908'],
  ['/faq','962c3840f994a11a894bcd90a1ae2e08285d23b5b27cd4e1152aa2194a2cdb1d'],
  ['/','4b8bc57499a28f9e4e745ac7ba676017800d8116819775fceac1cfb7ecae23f8'],
  ['/insurance-accepted','805366204740a59519daa69159ed0c9583d9d4c4feb92a7edfddd14791b212e2'],
  ['/medi-cal-doctor-sacramento','6680e98a09f05df454b17302b7900fa150663cd8a7adad68356cd1fd0e5b72dd'],
  ['/medicare-doctor-sacramento','d965a25db97f9730405a945b7fa968f899da7b2fe8e72bee2721c78a39d4dd0b'],
  ['/new-patients','b492260d790bb8cadcbff859cc660ef60bc4d061dfb77b41cdfa06d58be3e95e'],
  ['/nivano-physicians-doctor-sacramento','6549f54c266cf1828c2e10605ca30aa67e9c146b7d95f211e8a67d7e36a63fb3'],
  ['/punjabi-hindi-speaking-doctor-sacramento','fa423cb7ea12faa1ee31e92a44932ebd9175cd7efdaa03663d3409432c488d8f'],
  ['/services','2e7212f7d1c1ce29a9a15d2be2cb1229ba789da65e465308128197893d811aa7'],
]);

const SITE = 'https://www.apollophysicians.com';
const CLINIC = `${SITE}/#clinic`;
const PHYSICIAN = `${SITE}/#dr-paramjit-panesar`;
const WEBSITE = `${SITE}/#website`;
const BOOKING = 'https://www.chcahealth.org/';
const ROOT = fileURLToPath(new URL('..', import.meta.url));

export const day4Regression = {
  additionalFiles: ['scripts/verify-day4.mjs', 'scripts/check-us-local-serps.mjs', 'src/data/visit-guidance.ts', 'src/lib/llms-guidance.ts', 'src/data/content.ts',
    'src/lib/llms.ts', 'src/lib/llms-full.ts', 'src/lib/structured-data.ts'],
  updatedFingerprints: FINGERPRINTS,
  updatedDiscovery: new Map([
    ['/llms.txt', '6d3e6952f3b552829bb48c8336b4c12efa6be918282a7935c6071de2a25258da'],
    ['/llms-full.txt', '68411b92f405ecb9ac68294d16219d5dff0b28fca566bed262f5c9e57b8cda14'],
  ]),
};

function checkGraph({ routes }) {
  const canonicalUrls = new Set(routes.map(({ url }) => url));
  const claimedQuestions = new Set();
  for (const { path, url, doc } of routes) {
    const scripts = doc.querySelectorAll('script[type="application/ld+json"]');
    assert.equal(scripts.length, 1, `${path} JSON-LD script count`);
    const payload = JSON.parse(scripts[0].rawText);
    assert.equal(payload['@context'], 'https://schema.org', path);
    const nodes = new Map(payload['@graph'].map((node) => [node['@id'], node]));
    const pageId = `${path === '/' ? `${url}/` : url}#webpage`;
    assert.equal(nodes.size, payload['@graph'].length, `${path} duplicate node`);
    for (const id of [CLINIC, PHYSICIAN, WEBSITE, pageId]) assert.ok(nodes.has(id), `${path} missing ${id}`);
    for (const node of nodes.values()) {
      for (const value of Object.values(node)) {
        const values = Array.isArray(value) ? value : [value];
        for (const ref of values) {
          if (ref?.['@id']) assert.ok(nodes.has(ref['@id']), `${path} unresolved ${ref['@id']}`);
        }
      }
    }
    const clinic = nodes.get(CLINIC);
    const doctor = nodes.get(PHYSICIAN);
    const webpage = nodes.get(pageId);
    assert.equal(nodes.get(WEBSITE)['@type'], 'WebSite', path);
    assert.equal(nodes.get(WEBSITE).publisher['@id'], CLINIC, path);
    assert.equal(clinic['@type'], 'MedicalClinic', path);
    assert.equal(clinic.name, 'Apollo Physicians', path);
    assert.equal(clinic.telephone, '+19162365800', path);
    assert.deepEqual([clinic.address.streetAddress, clinic.address.addressLocality, clinic.address.addressRegion, clinic.address.postalCode],
      ['8191 Timberlake Way, Suite 200', 'Sacramento', 'CA', '95823'], path);
    for (const name of ['South Sacramento', 'Elk Grove', ...['95823', '95828', '95624', '95757', '95758'].map((zip) => `ZIP code ${zip}`)]) {
      assert.ok(clinic.areaServed.some((area) => area.name === name), `${path} ${name}`);
    }
    assert.equal(clinic.sameAs, undefined, 'Clinic profile approval pending');
    assert.deepEqual(clinic.openingHoursSpecification.map(({ dayOfWeek, opens, closes }) => [dayOfWeek, opens, closes]), [
      [['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], '08:30', '17:30'], [['Saturday'], '09:00', '14:00'],
    ], path);
    assert.deepEqual(doctor['@type'], ['Physician', 'Person'], path);
    assert.equal(doctor.url, `${SITE}/dr-paramjit-panesar-md`, path);
    assert.deepEqual(doctor.knowsLanguage, ['English', 'Punjabi', 'Hindi'], path);
    assert.equal(doctor.hasCredential, undefined, path);
    assert.equal(doctor.worksFor['@id'], CLINIC, path);
    assert.equal(clinic.employee['@id'], PHYSICIAN, path);
    assert.equal(webpage.isPartOf['@id'], WEBSITE, path);
    assert.equal(webpage.url, url, path);
    if (path === '/dr-paramjit-panesar-md') {
      assert.equal(webpage['@type'], 'ProfilePage');
      assert.equal(webpage.mainEntity['@id'], PHYSICIAN);
      assert.ok(doc.querySelector('main a[href="https://www.abms.org/verify-certification/"]'));
    } else {
      const types = path === '/' ? ['WebPage'] : path === '/contact' ? ['ContactPage'] : ['WebPage', 'MedicalWebPage'];
      assert.ok(types.includes(webpage['@type']), path);
      assert.equal(webpage.about['@id'], CLINIC, path);
    }
    if (path !== '/') {
      const crumb = nodes.get(webpage.breadcrumb['@id']);
      assert.equal(crumb['@type'], 'BreadcrumbList', path);
      assert.ok(crumb.itemListElement.every(({ item }) => canonicalUrls.has(item)), path);
      assert.equal(crumb.itemListElement.at(-1).item, url, path);
    }
    const faq = [...nodes.values()].find((node) => node['@type'] === 'FAQPage');
    if (!faq) continue;
    assert.equal(webpage.hasPart['@id'], faq['@id'], path);
    assert.equal(faq.isPartOf['@id'], pageId, path);
    const visible = new Map(doc.querySelectorAll('main #faq h3').map((heading) => [heading.text, heading.nextElementSibling?.text]));
    for (const question of faq.mainEntity) {
      assert.equal(visible.get(question.name), question.acceptedAnswer.text, `${path}: ${question.name}`);
      assert.ok(!claimedQuestions.has(question.name), `FAQ claimed by multiple pages: ${question.name}`);
      claimedQuestions.add(question.name);
    }
  }
  return `15 valid, connected graphs and ${claimedQuestions.size} unique FAQs matching visible text.`;
}

async function checkDiscovery({ base, routes }) {
  const approved = new Set(routes.map(({ url }) => url));
  const snippets = new Set(['/', '/dr-paramjit-panesar-md', '/insurance-accepted', '/punjabi-hindi-speaking-doctor-sacramento', '/nivano-physicians-doctor-sacramento', '/medicare-doctor-sacramento']);
  const modules = ['Services and how to book', 'Getting here from Elk Grove', 'Plan verification before your visit', 'What to ask for a self-pay estimate', 'Request your preferred visit language', 'First-visit checklist'];
  const moduleCopy = [
    ['/services', '#service-summary dt, #service-summary dd p:first-child'],
    ['/family-physician-elk-grove', '#getting-here caption, #getting-here tbody td:nth-child(2)'],
    ...['/insurance-accepted', '/medicare-doctor-sacramento', '/medi-cal-doctor-sacramento', '/nivano-physicians-doctor-sacramento']
      .map((path) => [path, '#plan-verification tbody td']),
    ['/doctor-without-insurance-sacramento', '#self-pay-estimate li'],
    ['/punjabi-hindi-speaking-doctor-sacramento', '#language-visit dd, #language-visit li'],
    ['/faq', '#first-visit-checklist li:nth-child(-n+2)'],
  ];
  for (const file of ['/llms.txt', '/llms-full.txt']) {
    const response = await fetch(`${base}${file}`, { signal: AbortSignal.timeout(10000) });
    assert.equal(response.status, 200, file);
    const body = await response.text();
    const prefix = file === '/llms.txt' ? '- ' : 'URL: ';
    const lines = body.split('\n').filter((line) => line.startsWith(prefix + SITE));
    const listed = lines.map((line) => line.slice(prefix.length).split(/\s/)[0]);
    assert.deepEqual(listed.sort(), [...approved].sort(), file);
    assert.doesNotMatch(body, /\/(?:service\/hydrafacial|schedule|locations)(?![\w-])|\$\s*\d|\b(?:our|the|a) Elk Grove (?:office|clinic|location)\b/i, file);
    for (const expected of ['916-236-5800', BOOKING, ...modules]) assert.ok(body.includes(expected), `${file}: ${expected}`);
    for (const { path, doc } of routes.filter(({ path }) => snippets.has(path))) {
      assert.ok(body.includes(doc.querySelector('main h1').nextElementSibling.text), `${file}: ${path} opening`);
    }
    for (const [path, selector] of moduleCopy) {
      const elements = routes.find((route) => route.path === path).doc.querySelectorAll(selector);
      assert.ok(elements.length, `${path}: missing ${selector}`);
      for (const element of elements) {
        const text = element.text.trim().replace(/\s+/g, ' ');
        assert.ok(body.includes(text), `${file} differs from ${path}: ${text}`);
      }
    }
  }
  return 'Both files list the 15 canonicals, exact openings, six module types and approved destinations.';
}

function checkGitHygiene() {
  const git = (...args) => execFileSync('git', args, { cwd: ROOT, encoding: 'utf8' }).trim();
  const baseline = 'docs/seo-sprint-baseline.md';
  assert.equal(git('check-ignore', '--', baseline), baseline);
  assert.equal(git('ls-files', '--', baseline), '');
  assert.equal(git('diff', '--cached', '--name-only', '--', baseline), '');
  return 'Private baseline is ignored, untracked and unstaged.';
}

function checkVitest() {
  const outcome = JSON.parse(execFileSync(process.execPath, ['node_modules/vitest/vitest.mjs', 'run', '--reporter=json'], { cwd: ROOT, encoding: 'utf8' }));
  assert.ok(outcome.success);
  assert.ok(outcome.numTotalTests >= 383);
  assert.equal(outcome.numPassedTests, outcome.numTotalTests);
  assert.equal(outcome.numPendingTests, 0);
  assert.equal(outcome.numTodoTests, 0);
  return `${outcome.numPassedTests} tests passed with zero skipped.`;
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const requested = process.argv.find((arg) => arg.startsWith('--base-url='));
  let baseUrl;
  if (requested) {
    assert.ok(requested.slice('--base-url='.length), 'Supply a base URL');
    const url = new URL(requested.slice('--base-url='.length));
    assert.ok(['http:', 'https:'].includes(url.protocol) && !url.username && !url.password && url.href === `${url.origin}/`, 'Supply a site origin');
    baseUrl = url.origin;
    if (tls.setDefaultCACertificates) tls.setDefaultCACertificates([...tls.getCACertificates('default'), ...tls.getCACertificates('system')]);
    console.log(`Smoke testing ${baseUrl}. Local build and Vitest checks are omitted in this mode.`);
  }
  const { verifyDay3 } = await import('./verify-day3.mjs');
  process.exitCode = await verifyDay3({
    ...day4Regression,
    baseUrl,
    additionalChecks: [
      ...(!baseUrl ? [['Vitest', checkVitest]] : []),
      ['Day 4 entity graph and visible FAQs', checkGraph],
      ['Day 4 LLM discovery parity', checkDiscovery],
      ['Private baseline Git hygiene', checkGitHygiene],
    ],
  });
}
