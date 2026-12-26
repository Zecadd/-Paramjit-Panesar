/** Run the Day 2 checks and the Day 1 regression suite on a single local production build. */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { pathToFileURL } from 'node:url';

// Exact copy approved in the Day 2 brief. Keep these expectations independent of the app data.
const APPROVED = [
  {
    path: '/',
    description: 'See Dr. Paramjit Panesar for family medicine in South Sacramento. Check insurance or self-pay options, book online, or call 916-236-5800.',
    opening: 'Apollo Physicians provides family medicine and primary care at 8191 Timberlake Way, Suite 200, in South Sacramento. Dr. Paramjit Panesar, MD, sees new patients for preventive visits and ongoing care. If you need to check insurance or ask about paying without insurance, call 916-236-5800. You can book a visit online.',
    fingerprint: '597d171d1315dd1d184b1002bd9229cf6429fb9264c19d8ebdb14185793222fb',
    internalLinks: '1917e6ad7257773b2d69ddda7b04732b3e5f14ab4a92b81372bf8251ac8ecec8',
  },
  {
    path: '/dr-paramjit-panesar-md',
    description: 'Meet Dr. Paramjit Panesar at Apollo Physicians in South Sacramento. See his training, languages, and office location. Call 916-236-5800 to book.',
    opening: 'Dr. Paramjit Panesar, MD, practices family medicine at Apollo Physicians, 8191 Timberlake Way, Suite 200, Sacramento, CA 95823. He speaks English, Punjabi, and Hindi with patients. The profile explains his training and credentials. Call 916-236-5800 to ask about a first visit, verify your plan, or schedule care at the office.',
    fingerprint: '9d6bbf8a98b60b42b6f73876ee9bd41ebf1de06d8c355b0f5bceaee482fb93b6',
    internalLinks: '38bd3deba4ab5ac6e8a897b27b55f1cc4f6e839c61c32164a10c231b98351144',
  },
  {
    path: '/insurance-accepted',
    description: 'Check insurance and payment options at Apollo Physicians. Have your exact plan and network name ready and call 916-236-5800 before booking.',
    opening: 'Apollo Physicians helps patients check insurance for visits at 8191 Timberlake Way, Suite 200, Sacramento. Have the exact plan and network name from your card ready. Call 916-236-5800 before booking to ask whether the practice can see you under that plan. You can ask how visits without insurance are handled.',
    fingerprint: '1a5d20fb3615b687e79a546cbc931d2450e7a7d41bb0d2cf60215cf8e6d22b97',
    internalLinks: '68e9ac8a72c374e32f7ccec5d6109a52fd549e37bec77bab66ff444a8e972397',
  },
  {
    path: '/punjabi-hindi-speaking-doctor-sacramento',
    description: 'Dr. Paramjit Panesar speaks Punjabi, Hindi, and English at Apollo Physicians in South Sacramento. Call 916-236-5800 and tell us your preferred language.',
    opening: 'Dr. Paramjit Panesar, MD, speaks Punjabi, Hindi, and English with patients at Apollo Physicians in South Sacramento. The practice is at 8191 Timberlake Way, Suite 200. Call 916-236-5800 and say which language you would like to use during your visit. The office can confirm scheduling and help you get ready.',
    fingerprint: '1bc74006be7373b23f3e2658dd15c487bce027f52b543426f07c8839a3afec77',
    internalLinks: '5a817c6ac0bfb20460b8f1cda4b113b38589d1add3c187f86ab86d798f5ddc88',
  },
  {
    path: '/nivano-physicians-doctor-sacramento',
    description: 'Ask your Nivano plan how to select Dr. Paramjit Panesar as your primary care doctor in South Sacramento. Call 916-236-5800 to confirm your plan.',
    opening: 'If your plan assigns primary care through Nivano Physicians, ask your plan whether you can choose Dr. Paramjit Panesar, MD, at Apollo Physicians in South Sacramento. Call 916-236-5800 to confirm your exact plan and ask how to book at 8191 Timberlake Way, Suite 200. Bring your insurance card for verification.',
    fingerprint: '65f9cdd7159d2ea60fa687e6165f9f8700102087c0044274a129c7b147a2c6c1',
    internalLinks: 'd3af1589028441baa11f6942d177673a0803630da86f8820e5c3ec173e4008b5',
  },
  {
    path: '/medicare-doctor-sacramento',
    description: 'See Apollo Physicians’ Original Medicare visit guidance and what to bring. For Medicare Advantage, call 916-236-5800 to confirm your specific plan.',
    opening: 'Apollo Physicians lists Original Medicare for family medicine visits with Dr. Paramjit Panesar, MD, at 8191 Timberlake Way, Suite 200, Sacramento. If you have Medicare Advantage, check your specific plan before booking. Call 916-236-5800 to confirm coverage, ask about a first visit, and check what to bring to the appointment.',
    fingerprint: '4f4b5478e7cef7b3142f84b9a8c18fdbfca544e844710c994f90a13a148a0b13',
    internalLinks: '568a92d613e7aca0149eee4b6525a42170f4375882962e9b0670576f8d940cca',
  },
];

// Captured from the same live Day 0 content pinned in verify-day1.mjs.
const TITLES = new Map([
  ['/','Family Doctor & Physician in Sacramento | Apollo Physicians'],
  ['/new-patients','Doctor Accepting New Patients Sacramento | Apollo Physicians'],
  ['/annual-physical-sacramento','Annual Physical in Sacramento, CA | Open Saturdays'],
  ['/family-physician-elk-grove','Family Physician Near Elk Grove, CA | Apollo Physicians'],
  ['/dr-paramjit-panesar-md','Dr. Paramjit Panesar, Family Doctor | Apollo Physicians'],
  ['/services','Family Medicine Services in Sacramento | Open Saturdays'],
  ['/insurance-accepted','Insurance & Payment Options, Sacramento: Medi-Cal, Medicare'],
  ['/medicare-doctor-sacramento','Medicare Family Doctor in Sacramento | New Patients Welcome'],
  ['/doctor-without-insurance-sacramento','Doctor Without Insurance in Sacramento | Self-Pay Visits'],
  ['/medi-cal-doctor-sacramento','Medi-Cal Doctor in South Sacramento | New Patients Welcome'],
  ['/nivano-physicians-doctor-sacramento','Nivano Physicians Doctor, Sacramento | New Patients Welcome'],
  ['/punjabi-hindi-speaking-doctor-sacramento','Punjabi/Hindi-Speaking Doctor Sacramento | Open Saturdays'],
  ['/choosing-a-family-doctor-sacramento','Compare Family Physicians in Sacramento | Apollo Physicians'],
  ['/contact','Contact and Directions in Sacramento | Open Saturdays'],
  ['/faq','Family Doctor Questions, Sacramento | Apollo Physicians'],
]);

const CONTROLS = new Map([
  ['/contact','5ab10479de53b2606b2918fbf424a0412ff5165f63129dec84e2eb12b9740cd8'],
  ['/family-physician-elk-grove','c62ecdff2b1daa6a2f45baca05a4a5eac19aab0ea8f8a3c212cc08177eae27fb'],
]);

const DISCOVERY_FILES = new Map([
  ['/sitemap.xml','0d5924e950408eb1e9dab895227d3c1b744f4e4f0b58496b8f5ecc8838a8799f'],
  ['/robots.txt','8969c8b686c21df70369b1f8c40ff33a6ac59514743e6082aee0250bfc01210e'],
  ['/llms.txt','2698b5b1311d2926b1a8be196faef3c4c182f56004619421d57eb8538434a9ec'],
  ['/llms-full.txt','6795a316efd215307b29ff4a9b351d563435d43db1a51d7856052635ecab70c6'],
]);

const INSURANCE_PATH = '/insurance-accepted';
const PHONE = 'tel:+19162365800';
const hash = (value) => createHash('sha256').update(value).digest('hex');

export const day2Regression = {
  additionalFiles: [
    ...APPROVED.map(({ path }) => `src/app${path === '/' ? '' : path}/page.tsx`),
    'src/components/home/HomeHero.tsx',
    'src/components/page/ContentPage.tsx',
    'src/components/ui/PageHero.tsx',
    'src/data/search-snippets.ts',
    'src/lib/seo.ts',
    'src/__tests__/aeo-copy.test.ts',
    'src/__tests__/claims-guard.test.ts',
    'scripts/verify-day2.mjs',
  ],
  updatedFingerprints: new Map(APPROVED.map(({ path, fingerprint }) => [path, fingerprint])),
};

function pageParts(doc) {
  const heading = doc.querySelector('main h1');
  return {
    title: doc.querySelector('title'),
    meta: doc.querySelector('meta[name="description"]'),
    heading,
    opening: heading?.nextElementSibling,
  };
}

function assertSnippets({ routes }, approvedNewLinks = []) {
  const pages = new Map(routes.map(({ path, doc }) => [path, doc]));
  for (const { path, description, opening, internalLinks } of APPROVED) {
    const doc = pages.get(path);
    assert.ok(doc, `Missing ${path} from the sitemap`);
    const actual = pageParts(doc);
    assert.equal(actual.meta.getAttribute('content'), description, `${path} description`);
    assert.equal(actual.opening?.tagName, 'P', `${path} opening immediately after H1`);
    assert.equal(actual.opening.text, opening, `${path} opening`);
    assert.equal(actual.opening.text.split(/\s+/).length, 50, `${path} opening word count`);
    const links = doc.querySelectorAll('main a[href]')
      .filter((link) => !approvedNewLinks.some(([source, href, label]) => (
        source === path && href === link.getAttribute('href') && label === link.text.trim()
      )))
      .map((link) => link.getAttribute('href'))
      .filter((href) => href.startsWith('/') || href.startsWith('#'));
    assert.equal(hash(JSON.stringify(links)), internalLinks, `${path} internal links`);
  }
  return approvedNewLinks.length
    ? '6/6 exact descriptions and 50-word openings; all prior internal destinations retained'
    : '6/6 exact descriptions and 50-word openings; internal links match Day 0';
}

function assertTitles({ routes }) {
  assert.equal(routes.length, TITLES.size, 'title lock route count');
  for (const { path, doc } of routes) {
    assert.equal(doc.querySelector('title')?.text, TITLES.get(path), `${path} title`);
  }
  return '15/15 Day 0 titles match exactly';
}

function assertControls({ routes }) {
  for (const [path, fingerprint] of CONTROLS) {
    const route = routes.find((page) => page.path === path);
    assert.ok(route, `Missing comparison control ${path}`);
    const { title, meta, heading, opening } = pageParts(route.doc);
    const raw = [title, meta, heading, opening].map((element) => element.toString());
    assert.equal(hash(JSON.stringify(raw)), fingerprint, path);
  }
  return 'Contact and Elk Grove titles, descriptions, H1s and openings match byte-for-byte';
}

async function assertDiscoveryFiles({ base }, updatedDiscovery = new Map()) {
  await Promise.all([...DISCOVERY_FILES].map(async ([path, baseline]) => {
    const response = await fetch(`${base}${path}`, { signal: AbortSignal.timeout(10000) });
    assert.equal(response.status, 200, path);
    assert.equal(hash(await response.text()), updatedDiscovery.get(path) ?? baseline, path);
  }));
  return updatedDiscovery.size ? 'Sitemap and robots match Day 0. LLM files match the approved Day 4 update.' : 'sitemap, robots and both LLM files match Day 0';
}

async function assertInsuranceBox({ base, browser, evaluate, visit, widths }) {
  assert.ok(browser, 'Headless browser unavailable');
  await visit(browser, `${base}${INSURANCE_PATH}`);
  const failures = [];
  for (const width of widths) {
    await browser.send('Emulation.setDeviceMetricsOverride', {
      width, height: width === 390 ? 844 : 900, deviceScaleFactor: 1, mobile: false,
    });
    const sample = await evaluate(browser, async (phone) => {
      await document.fonts.ready;
      await new Promise((resolve) => requestAnimationFrame(resolve));
      const viewport = document.documentElement;
      const box = document.querySelector('#verify-plan');
      const opening = document.querySelector('main h1')?.nextElementSibling;
      const call = box?.querySelector(`a[href="${phone}"]`);
      if (!box || !call) throw new Error('Missing insurance verification box or call link');
      const bounds = box.getBoundingClientRect();
      const linkBounds = call.getBoundingClientRect();
      const hit = document.elementFromPoint(linkBounds.x + linkBounds.width / 2, linkBounds.y + linkBounds.height / 2);
      const bar = document.querySelector('[data-placement="mobile_bar"]')?.getBoundingClientRect();
      const fold = bar?.height ? bar.top : innerHeight;
      return {
        viewport: innerWidth,
        documentFits: viewport.scrollWidth <= viewport.clientWidth,
        boxFits: bounds.left >= 0 && bounds.right <= viewport.clientWidth && bounds.top >= 0 && bounds.bottom <= fold,
        boxBottom: Math.round(bounds.bottom),
        fold: Math.round(fold),
        callClickable: call.textContent === '916-236-5800' && call.contains(hit),
        afterOpening: opening?.nextElementSibling === box,
        stepCount: box.querySelectorAll('ol > li').length,
        coverage: [...box.querySelectorAll('ol > li:nth-child(2) strong')].map((item) => item.textContent),
      };
    }, PHONE);
    console.log(`${INSURANCE_PATH} ${width}px: checklist ends at ${sample.boxBottom}px, available height ${sample.fold}px`);
    if (sample.viewport !== width || !sample.documentFits || !sample.boxFits || !sample.callClickable || !sample.afterOpening || sample.stepCount !== 3) {
      failures.push(`${width}px`);
    }
    assert.deepEqual(sample.coverage, ['Original Medicare', 'Medicare Advantage', 'Medi-Cal managed-care plans', 'IPA assignment']);
  }
  assert.deepEqual(failures, [], `Checklist visibility or placement failed at ${failures.join(', ')}`);

  const tap = await evaluate(browser, async (phone) => {
    const link = document.querySelector(`#verify-plan a[href="${phone}"]`);
    const preventCall = (event) => event.preventDefault();
    return new Promise((resolve) => {
      const abort = new AbortController();
      const { signal } = abort;
      const timer = setTimeout(() => { abort.abort(); resolve(null); }, 2000);
      document.addEventListener('click', preventCall, { capture: true, signal });
      window.addEventListener('apollo:track', (event) => {
        clearTimeout(timer);
        abort.abort();
        resolve(event.detail);
      }, { once: true, signal });
      link.click();
    });
  }, PHONE);
  assert.deepEqual(tap, { name: 'call_click', placement: 'hero', path: INSURANCE_PATH });
  return '3 steps and verified phone tap, above the fold and within the viewport at 6/6 widths';
}

export async function verifyDay2({ additionalFiles = [], approvedNewLinks = [], additionalChecks = [], updatedFingerprints, updatedDiscovery, baseUrl } = {}) {
  const { verifyDay1 } = await import('./verify-day1.mjs');
  return verifyDay1({
    ...day2Regression,
    updatedFingerprints: updatedFingerprints ?? day2Regression.updatedFingerprints,
    baseUrl,
    additionalFiles: [...day2Regression.additionalFiles, ...additionalFiles],
    additionalChecks: [
      ['Exact Day 2 snippets and openings', (context) => assertSnippets(context, approvedNewLinks)],
      ['Day 0 title lock', assertTitles],
      ['Comparison control lock', assertControls],
      ['Discovery file snapshots', (context) => assertDiscoveryFiles(context, updatedDiscovery)],
      ['Insurance checklist and tap tracking', assertInsuranceBox],
      ...additionalChecks,
    ],
  });
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  let release;
  if (process.argv.includes('--day4')) {
    const { day3Regression } = await import('./verify-day3.mjs');
    const { day4Regression } = await import('./verify-day4.mjs');
    release = { ...day3Regression, ...day4Regression, additionalFiles: [...day3Regression.additionalFiles, ...day4Regression.additionalFiles] };
  } else if (process.argv.includes('--day3')) {
    release = (await import('./verify-day3.mjs')).day3Regression;
  }
  process.exitCode = await verifyDay2(release);
}
