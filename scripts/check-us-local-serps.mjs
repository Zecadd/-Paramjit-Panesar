// Reproduce Google searches as a patient in Sacramento 95823 or Elk Grove 95758 sees them, from any country.
//
//   node scripts/check-us-local-serps.mjs              print uule URLs + DevTools Sensors coordinates (no network)
//   node scripts/check-us-local-serps.mjs --live       also capture live results through DataForSEO
//                                                       (needs DATAFORSEO_LOGIN / DATAFORSEO_PASSWORD; ~88 paid calls)
//   node scripts/check-us-local-serps.mjs --self-test  check the uule encoding
//
// Live output goes to docs/raw-exports/ (gitignored). Record the Pacific time of every capture: Ads and the Local Pack
// change between Sacramento business hours (8:30 AM-5:30 PM PT = 10:00 PM-7:00 AM IST) and the Sacramento night.
import assert from 'node:assert/strict';
import { mkdirSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const DOMAIN = 'apollophysicians.com';

export const LOCATIONS = [
  // Office pin (Suite 200). Canonical name is the Google Ads geotarget used by uule.
  { id: 'sac-95823', label: 'Sacramento 95823 (office)', canonical: '95823,California,United States', lat: 38.46019, lng: -121.41317 },
  // shortcut: approximate ZIP centroid (Laguna, west Elk Grove); replace with a patient-relevant pin if intake shows one.
  { id: 'eg-95758', label: 'Elk Grove 95758', canonical: '95758,California,United States', lat: 38.4247, lng: -121.4393 },
];

export const KEYWORDS = [
  ['core', 'family physician in sacramento'],
  ['core', 'best family physician in sacramento'],
  ['core', 'family physician in elk grove'],
  ['core', 'best family physician in elk grove'],
  ['self-pay', 'affordable self pay doctor South Sacramento'],
  ['self-pay', 'cash pay primary care clinic Sacramento'],
  ['insurance', 'Cigna primary care doctor Sacramento'],
  ['insurance', 'Blue Shield of California doctor Sacramento 95823'],
  ['insurance', 'Health Net primary care doctor Sacramento'],
  ['insurance', 'Aetna family doctor Sacramento'],
  ['insurance', 'Aetna family doctor Elk Grove'],
  ['insurance', 'Anthem Blue Cross primary care physician Sacramento'],
  ['insurance', 'Sutter Health primary care doctor South Sacramento'],
  ['catchment', 'primary care doctor near West Sacramento'],
  ['catchment', 'family doctor Land Park Sacramento'],
  ['catchment', 'primary care doctor near Wilton CA'],
  ['catchment', 'family physician near Galt CA'],
  ['catchment', 'family doctor near Rancho Cordova'],
  ['catchment', 'primary care doctor near Carmichael CA'],
  ['catchment', 'family doctor near Natomas Sacramento'],
  ['control', 'family doctor near me'],
  ['control', 'apollo physicians sacramento'],
];

const UULE_KEYS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';

/** uule v2: Google's location override from a Google Ads canonical location name. */
export function uule(canonical) {
  assert.ok(canonical.length < UULE_KEYS.length, 'canonical name too long for uule v2');
  return `w+CAIQICI${UULE_KEYS[canonical.length]}${Buffer.from(canonical, 'utf8').toString('base64')}`;
}

export function searchUrl(keyword, location) {
  const params = new URLSearchParams({ q: keyword, gl: 'us', hl: 'en', pws: '0', num: '10' });
  // uule contains "+" that must stay literal, so it is appended unencoded.
  return `https://www.google.com/search?${params}&uule=${uule(location.canonical)}`;
}

const pacificNow = () => new Date().toLocaleString('en-US', { timeZone: 'America/Los_Angeles', dateStyle: 'medium', timeStyle: 'short' });

function isSacramentoBusinessHours(date = new Date()) {
  const parts = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: 'America/Los_Angeles', weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' })
    .formatToParts(date).map(({ type, value }) => [type, value]));
  const minutes = Number(parts.hour) * 60 + Number(parts.minute);
  return !['Sat', 'Sun'].includes(parts.weekday) && minutes >= 510 && minutes < 1050;
}

function printManual() {
  console.log(`Pacific time now: ${pacificNow()} (${isSacramentoBusinessHours() ? 'Sacramento business hours' : 'outside Sacramento business hours'})\n`);
  console.log('Manual check: use a clean Chrome profile (or Incognito), signed out. In DevTools > More tools > Sensors,');
  console.log('set Location to the coordinates below, then open each URL. Repeat with device toolbar on for mobile.\n');
  for (const location of LOCATIONS) {
    console.log(`## ${location.label}  ·  Sensors: ${location.lat}, ${location.lng}  ·  uule=${uule(location.canonical)}`);
    for (const [tier, keyword] of KEYWORDS) console.log(`[${tier}] ${keyword}\n  ${searchUrl(keyword, location)}`);
    console.log('');
  }
}

/** Reduce one DataForSEO advanced SERP to the four surfaces that matter: Ads, Local Pack, organic, AI Overview. */
export function summarize(items = []) {
  const isApollo = (url = '', title = '') => url.includes(DOMAIN) || /apollo physicians/i.test(title);
  const organic = items.filter((item) => item.type === 'organic');
  const pack = items.filter((item) => item.type === 'local_pack');
  const aio = items.filter((item) => item.type === 'ai_overview');
  const aioRefs = aio.flatMap((item) => [...(item.references ?? []), ...(item.items ?? []).flatMap((sub) => sub.references ?? [])]);
  return {
    paidAds: items.filter((item) => item.type === 'paid').length,
    localPack: pack.map((item) => item.title),
    localPackApollo: pack.findIndex((item) => isApollo(item.url, item.title)) + 1 || null,
    organicApollo: organic.find((item) => isApollo(item.url))?.rank_group ?? null,
    organicApolloUrl: organic.find((item) => isApollo(item.url))?.url ?? null,
    organicTop3: organic.slice(0, 3).map((item) => item.domain),
    aiOverview: aio.length > 0,
    aiOverviewCitesApollo: aioRefs.some((ref) => isApollo(ref.url)),
  };
}

async function captureLive() {
  const { DATAFORSEO_LOGIN: login, DATAFORSEO_PASSWORD: password } = process.env;
  assert.ok(login && password, 'Set DATAFORSEO_LOGIN and DATAFORSEO_PASSWORD to capture live results.');
  const auth = `Basic ${Buffer.from(`${login}:${password}`).toString('base64')}`;
  const capturedAt = new Date();
  const rows = [];
  for (const location of LOCATIONS) {
    for (const device of ['desktop', 'mobile']) {
      for (const [tier, keyword] of KEYWORDS) {
        const body = [{ keyword, language_code: 'en', device, os: device === 'mobile' ? 'android' : 'windows',
          location_coordinate: `${location.lat},${location.lng},5000`, depth: 20 }];
        const response = await fetch('https://api.dataforseo.com/v3/serp/google/organic/live/advanced', {
          method: 'POST', headers: { Authorization: auth, 'Content-Type': 'application/json' }, body: JSON.stringify(body),
        });
        const json = await response.json().catch(() => ({}));
        const task = json.tasks?.[0];
        const ok = response.ok && task?.status_code === 20000;
        rows.push({ location: location.id, device, tier, keyword, ok, error: ok ? null : (task?.status_message ?? `HTTP ${response.status}`),
          ...(ok ? summarize(task.result?.[0]?.items) : {}) });
        console.log(`${location.id} ${device.padEnd(7)} ${ok ? 'ok ' : 'ERR'} ${keyword}`);
      }
    }
  }
  mkdirSync('docs/raw-exports', { recursive: true });
  const file = `docs/raw-exports/us-serps-${capturedAt.toISOString().replace(/[:.]/g, '-')}.json`;
  writeFileSync(file, JSON.stringify({ capturedAt: capturedAt.toISOString(), pacific: pacificNow(),
    sacramentoBusinessHours: isSacramentoBusinessHours(capturedAt), rows }, null, 2));
  console.table(rows.map(({ location, device, keyword, paidAds, organicApollo, localPackApollo, aiOverviewCitesApollo, error }) => (
    { location, device, keyword, ads: paidAds, organic: organicApollo, pack: localPackApollo, aio: aiOverviewCitesApollo, error })));
  console.log(`Saved ${file}`);
}

function selfTest() {
  const code = uule('Sacramento,California,United States');
  assert.equal(code.slice(0, 10), 'w+CAIQICIj'); // 35 characters → key "j"
  assert.equal(Buffer.from(code.slice(10), 'base64').toString(), 'Sacramento,California,United States');
  assert.equal(KEYWORDS.length, 22);
  const summary = summarize([
    { type: 'paid' }, { type: 'local_pack', title: 'Apollo Physicians', url: `https://www.${DOMAIN}/` },
    { type: 'organic', rank_group: 5, url: `https://www.${DOMAIN}/`, domain: DOMAIN },
    { type: 'ai_overview', references: [{ url: `https://www.${DOMAIN}/insurance-accepted` }] },
  ]);
  assert.deepEqual([summary.paidAds, summary.localPackApollo, summary.organicApollo, summary.aiOverviewCitesApollo], [1, 1, 5, true]);
  assert.equal(isSacramentoBusinessHours(new Date('2026-12-08T17:30:00Z')), true); // Tue 9:30 AM PT
  assert.equal(isSacramentoBusinessHours(new Date('2026-12-08T03:30:00Z')), false); // Mon 7:30 PM PT
  console.log('self-test passed');
}

if (import.meta.url === `file:///${process.argv[1]?.replace(/\\/g, '/').replace(/^\//, '')}`) {
  if (process.argv.includes('--self-test')) selfTest();
  else if (process.argv.includes('--live')) await captureLive();
  else printManual();
}
