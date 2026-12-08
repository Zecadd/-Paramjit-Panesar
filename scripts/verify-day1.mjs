/** Run from the repository with Node 22+ and Chrome or Edge: node scripts/verify-day1.mjs */
import assert from 'node:assert/strict';
import { spawn, execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { createServer } from 'node:net';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';
import htmlParser from 'next/dist/compiled/node-html-parser/index.js';

const SITE = 'https://www.apollophysicians.com';
const PHONE = 'tel:+19162365800';
const BOOK = 'https://www.chcahealth.org/';
const BASE_COMMIT = '5392f938e1455752cc0520206ab438d9baa59541';
const ROOT = fileURLToPath(new URL('..', import.meta.url));
const NEXT = join(ROOT, 'node_modules', 'next', 'dist', 'bin', 'next');
const HOST = '127.0.0.1';
const WIDTHS = [390, 768, 1024, 1265, 1280, 1440];
const HEADER_PAGES = ['/', '/dr-paramjit-panesar-md'];
const LEGACY = [
  ['/service/hydrafacial', 410],
  ['/schedule', 301, '/new-patients'],
  ['/locations', 301, '/contact'],
];

// SHA-256 of canonical, title, description, H1, first paragraph after H1, and parsed JSON-LD.
// Captured from the live Day 0 HTML on December 7, 2026. Verification runs offline against this snapshot.
const DAY_ZERO = new Map([
  ['/', '901f78926c5225c7dc6602120fca797b88c694736ef269920c9228204f3c5817'],
  ['/new-patients', '5405cf6d480b9ad0e34d89d6b188c0075debd707316853e16f96c6849ec5ee6e'],
  ['/annual-physical-sacramento', 'fdcd0dfde0d13a548a985a05e5ef931f783ba7f5e576ab500f52e2becd4db75e'],
  ['/family-physician-elk-grove', 'c030ada877fb4e6e5e92d73d7aa77bae6141e5c0c20cefd2658da70e193dd095'],
  ['/dr-paramjit-panesar-md', '6077734b97970ce8e0243748619e175508d02284ce0c2476b6a73656716d92d3'],
  ['/services', '272be2e272a7848ceabb0a50611c87766d9e380ae7b757f5134f83fd94259df1'],
  ['/insurance-accepted', 'd26e9ecbed93aa728fa6e102ae2928ee3ada52f5c0e5aa246407dfd62733daed'],
  ['/medicare-doctor-sacramento', 'f5bcd057705f2cbec2be650b952293423747700f559fd968d99176ac3a44565c'],
  ['/doctor-without-insurance-sacramento', 'e0bde7cdda0127a871f4f56b93dfd16abb82075588388e2e04aa30c45ee832fb'],
  ['/medi-cal-doctor-sacramento', 'd116ef0201913617a86eaa40d6db359fa3d409738972a6e22263741cac4b18d8'],
  ['/nivano-physicians-doctor-sacramento', 'a6d99486eb17bf48244bdda15fd8a166516b0dbdde1df428556a0f09c988e7b0'],
  ['/punjabi-hindi-speaking-doctor-sacramento', '2f8c5cdb1bd413e4b4b842c23f5f425c2a5187055ef6255a6f64fb924b5abc5d'],
  ['/choosing-a-family-doctor-sacramento', '2f72dc2efcb032916dca161889eef6225910220d764e3d08628f621afd903698'],
  ['/contact', '2a7b1c70dda7baf29ac3dd6f919e6f8da775f5d5e82477cc4cab4248bfb4da79'],
  ['/faq', 'f3fcc4030897544f6847e003ccaa0d0f8e234cdad527b3b679c42b1599e6a65e'],
]);

const DAY_ONE_SCOPE = ['src/components/layout/Header.tsx', 'src/app/globals.css',
  '.gitignore', 'scripts/verify-day1.mjs'];

const DAY_ONE_CHECKS = [
  ['Production build', 'Not run'],
  ['Header overflow and CTA hit targets', 'Not run'],
  ['Sitemap status and self-canonicals', 'Not run'],
  ['Legacy responses and redirect hops', 'Not run'],
  ['Legacy paths absent from links and discovery files', 'Not run'],
  ['Git diff and protected content', 'Not run'],
  ['CTA destinations across all routes', 'Not run'],
  ['Separate call and booking tap events', 'Not run'],
];

async function check(results, name, run) {
  try {
    results.set(name, `PASS — ${await run()}`);
    return true;
  } catch (error) {
    results.set(name, `FAIL — ${error.message}`);
    return false;
  }
}

function next(args, stdio) {
  return spawn(process.execPath, [NEXT, ...args], {
    cwd: ROOT,
    env: { ...process.env, NEXT_TELEMETRY_DISABLED: '1' },
    stdio,
  });
}

async function build() {
  const exitCode = await new Promise((resolve, reject) => {
    const child = next(['build'], 'inherit');
    child.once('error', reject);
    child.once('exit', resolve);
  });
  assert.equal(exitCode, 0, 'next build failed');
  return 'next build completed';
}

async function availablePort() {
  const server = createServer();
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, HOST, resolve);
  });
  const { port } = server.address();
  await new Promise((resolve) => server.close(resolve));
  return port;
}

async function until(read, description, timeout = 15000) {
  const deadline = Date.now() + timeout;
  while (Date.now() < deadline) {
    const value = await read();
    if (value) return value;
    await delay(100);
  }
  throw new Error(`Timed out waiting for ${description}`);
}

function get(url, options) {
  return fetch(url, { redirect: 'manual', signal: AbortSignal.timeout(10000), ...options });
}

async function readRoutes(base) {
  const response = await get(`${base}/sitemap.xml`);
  assert.equal(response.status, 200, 'sitemap.xml');
  const sitemap = await response.text();
  const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
  const routes = await Promise.all(urls.map(async (url) => {
    const path = new URL(url).pathname;
    const page = await get(`${base}${path}`);
    return { url, path, status: page.status, doc: htmlParser.parse(await page.text()) };
  }));
  return { sitemap, routes };
}

function assertSitemap(routes) {
  assert.deepEqual(routes.map(({ path }) => path).sort(), [...DAY_ZERO.keys()].sort());
  for (const { url, path, status, doc } of routes) {
    assert.equal(status, 200, path);
    assert.equal(url, path === '/' ? SITE : `${SITE}${path}`, path);
    const canonicals = doc.querySelectorAll('link[rel="canonical"]');
    assert.equal(canonicals.length, 1, `${path} canonical count`);
    assert.equal(canonicals[0].getAttribute('href'), url, `${path} canonical`);
  }
  return '15/15 routes return 200 with self-canonicals';
}

async function assertLegacy(base) {
  for (const [path, status, target] of LEGACY) {
    const response = await get(`${base}${path}`);
    assert.equal(response.status, status, path);
    const location = response.headers.get('location');
    if (target) {
      assert.ok(location, `${path} has no Location header`);
      assert.equal(new URL(location, base).href, `${base}${target}`, path);
      assert.equal((await get(`${base}${target}`)).status, 200, `${path} redirect is not one hop`);
    } else {
      assert.equal(location, null, `${path} unexpectedly redirects`);
    }
  }
  return '410 for Hydrafacial, one 301 hop each for schedule and locations';
}

async function assertNoLegacyLinks(base, sitemap, routes) {
  const names = ['/llms.txt', '/llms-full.txt'];
  const llms = await Promise.all(names.map(async (name) => {
    const response = await get(`${base}${name}`);
    assert.equal(response.status, 200, name);
    return response.text();
  }));
  const legacyPath = /\/(?:service\/hydrafacial|schedule|locations)(?![\w-])/i;
  for (const [name, content] of [['/sitemap.xml', sitemap], ...names.map((name, i) => [name, llms[i]])]) {
    assert.ok(!legacyPath.test(content), name);
  }
  for (const { path, doc } of routes) {
    for (const link of doc.querySelectorAll('a[href]')) {
      const url = new URL(link.getAttribute('href'), `${SITE}${path}`);
      if (url.origin === SITE || url.origin === base || url.origin === 'https://apollophysicians.com') {
        assert.ok(!legacyPath.test(decodeURIComponent(url.pathname)), `${path} links to ${url.pathname}`);
      }
    }
  }
  return 'sitemap, both LLM files and all 15 routes are clean';
}

const clean = (text) => text.trim().replace(/\s+/g, ' ');

function assertProtectedContent(routes, additionalFiles, updatedFingerprints) {
  const changed = execFileSync('git', ['diff', '--name-only', BASE_COMMIT, '--'], {
    cwd: ROOT, encoding: 'utf8',
  }).trim().split('\n').filter(Boolean);
  const scope = new Set([...DAY_ONE_SCOPE, ...additionalFiles]);
  for (const file of changed) assert.ok(scope.has(file.trim()), `Unexpected changed file: ${file}`);

  for (const { path, doc } of routes) {
    const intro = doc.querySelector('main').querySelectorAll('h1,p');
    const heading = intro.findIndex((el) => el.tagName === 'H1');
    assert.ok(heading >= 0, `Missing H1 on ${path}`);
    const values = [
      doc.querySelector('link[rel="canonical"]').getAttribute('href'),
      clean(doc.querySelector('title').text),
      doc.querySelector('meta[name="description"]').getAttribute('content'),
      clean(intro[heading].text),
      clean(intro.slice(heading + 1).find((el) => el.tagName === 'P').text),
      doc.querySelectorAll('script[type="application/ld+json"]').map((el) => JSON.parse(el.rawText)),
    ];
    const expected = updatedFingerprints.get(path) ?? DAY_ZERO.get(path);
    assert.equal(createHash('sha256').update(JSON.stringify(values)).digest('hex'), expected, path);
  }
  if (updatedFingerprints.size) {
    if (updatedFingerprints.size === routes.length) return 'All 15 pages match the protected content and approved entity graph';
    return `allowed files only, ${routes.length - updatedFingerprints.size} unchanged pages and ${updatedFingerprints.size} approved updates match`;
  }
  return 'allowed files only, all 15 HTML fingerprints match Day 0';
}

function assertDestinations(routes) {
  let calls = 0;
  let bookings = 0;
  for (const { path, doc } of routes) {
    const before = [calls, bookings];
    for (const link of doc.querySelectorAll('a[href]')) {
      const href = link.getAttribute('href');
      const label = clean(link.text);
      if (/^tel:/i.test(href) || /^(?:call (?:us|now|\d)|916-236-5800)/i.test(label)) {
        assert.equal(href, PHONE, `${path}: ${label}`);
        assert.ok(label.includes('916-236-5800'), `${path}: invalid phone display: ${label}`);
        calls++;
      }
      if (/chcahealth\.org/i.test(href) || /^(?:book online|schedule (?:a|an|your)\b)/i.test(label)) {
        assert.equal(href, BOOK, `${path}: ${label}`);
        bookings++;
      }
    }
    assert.ok(calls > before[0] && bookings > before[1], `${path}: incomplete CTA coverage`);
  }
  return `${calls} phone links and ${bookings} direct CHCA links across 15 pages`;
}

async function openBrowser() {
  const binary = [
    process.env.CHROME_PATH,
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
    '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  ].find((path) => path && existsSync(path));
  assert.ok(binary, 'Install Chrome/Edge or set CHROME_PATH');
  const profile = await mkdtemp(join(tmpdir(), 'apollo-verify-day1-'));
  const child = spawn(binary, ['--headless=new', '--disable-gpu', '--no-first-run',
    '--remote-debugging-port=0', `--user-data-dir=${profile}`, 'about:blank'], { stdio: 'ignore' });
  let spawnError;
  child.once('error', (error) => { spawnError = error; });
  let socket;
  async function close() {
    socket?.close();
    child.kill();
    // profile is the exact, dedicated directory allocated by mkdtemp above.
    await rm(profile, { recursive: true, force: true, maxRetries: 5 }).catch(() => {});
  }
  try {
    const port = await until(async () => {
      if (spawnError) throw spawnError;
      if (child.exitCode !== null) throw new Error(`Headless browser exited (${child.exitCode})`);
      const value = await readFile(join(profile, 'DevToolsActivePort'), 'utf8').catch(() => '');
      return value.split('\n')[0];
    }, 'headless browser');
    const target = await (await get(`http://${HOST}:${port}/json/new?about:blank`, { method: 'PUT' })).json();
    socket = new WebSocket(target.webSocketDebuggerUrl);
    await new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error('DevTools socket timed out')), 10000);
      socket.addEventListener('open', () => { clearTimeout(timer); resolve(); }, { once: true });
      socket.addEventListener('error', () => {
        clearTimeout(timer);
        reject(new Error('DevTools socket failed'));
      }, { once: true });
    });
    let nextId = 0;
    const commands = new Map();
    socket.addEventListener('message', ({ data }) => {
      const message = JSON.parse(data);
      commands.get(message.id)?.(message);
    });
    function send(method, params = {}) {
      return new Promise((resolve, reject) => {
        const id = ++nextId;
        const timer = setTimeout(() => {
          commands.delete(id);
          reject(new Error(`DevTools command timed out: ${method}`));
        }, 10000);
        commands.set(id, ({ error, result }) => {
          clearTimeout(timer);
          commands.delete(id);
          if (error) reject(new Error(`${method}: ${error.message}`));
          else resolve(result);
        });
        socket.send(JSON.stringify({ id, method, params }));
      });
    }
    return { send, close };
  } catch (error) {
    await close();
    throw error;
  }
}

async function evaluate(browser, probe, ...args) {
  const { result, exceptionDetails } = await browser.send('Runtime.evaluate', {
    expression: `(${probe})(${args.map((arg) => JSON.stringify(arg)).join(',')})`,
    returnByValue: true,
    awaitPromise: true,
  });
  if (exceptionDetails) throw new Error(exceptionDetails.exception?.description ?? exceptionDetails.text);
  return result.value;
}

async function visit(browser, url) {
  const navigation = await browser.send('Page.navigate', { url });
  assert.ok(!navigation.errorText, navigation.errorText);
  await until(() => evaluate(browser, (expected) => (
    location.href === expected && document.readyState === 'complete' && !!document.querySelector('main h1')
  ), url), url);
}

async function assertHeader(base, browser) {
  const failures = [];
  for (const path of HEADER_PAGES) {
    await visit(browser, `${base}${path}`);
    for (const width of WIDTHS) {
      await browser.send('Emulation.setDeviceMetricsOverride', {
        width, height: 900, deviceScaleFactor: 1, mobile: false,
      });
      const sample = await evaluate(browser, async (phone, booking) => {
        await document.fonts.ready;
        await new Promise((resolve) => requestAnimationFrame(resolve));
        const viewport = document.documentElement;
        const nav = document.querySelector('header nav[aria-label="Primary"]');
        const actions = [phone, booking].map((href) => {
          const link = nav.querySelector(`a[href="${href}"]`);
          if (!link) return false;
          const bounds = link.getBoundingClientRect();
          const hit = document.elementFromPoint(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2);
          const expectedText = href === phone ? '916-236-5800' : 'Book online';
          return link.innerText.includes(expectedText) && getComputedStyle(link).visibility === 'visible' &&
            bounds.width >= 44 && bounds.height >= 44 && bounds.left >= 0 && bounds.top >= 0 &&
            bounds.right <= viewport.clientWidth && bounds.bottom <= innerHeight && link.contains(hit);
        });
        return { innerWidth, clientWidth: viewport.clientWidth, scrollWidth: viewport.scrollWidth, actions };
      }, PHONE, BOOK);
      console.log(`${path} ${width}px: client ${sample.clientWidth}px, scroll ${sample.scrollWidth}px, call ${sample.actions[0]}, book ${sample.actions[1]}`);
      if (sample.innerWidth !== width || sample.scrollWidth > sample.clientWidth || !sample.actions.every(Boolean)) {
        failures.push(`${path} at ${width}px`);
      }
    }
  }
  assert.deepEqual(failures, [], `Layout failures: ${failures.join(', ')}`);
  return '12/12 viewport checks, both CTAs visible and clickable';
}

async function assertEvents(base, browser) {
  const placements = new Set();
  let taps = 0;
  for (const path of ['/', '/dr-paramjit-panesar-md']) {
    await visit(browser, `${base}${path}`);
    const probe = (phone, booking) => {
      const actual = [];
      const expected = [];
      const collect = (event) => actual.push(event.detail);
      const preventNavigation = (event) => event.preventDefault();
      window.addEventListener('apollo:track', collect);
      document.addEventListener('click', preventNavigation, true);
      try {
        for (const link of document.querySelectorAll(`a[href="${phone}"],a[href="${booking}"]`)) {
          expected.push({
            name: link.getAttribute('href') === phone ? 'call_click' : 'booking_click',
            placement: link.closest('[data-placement]')?.getAttribute('data-placement') ?? 'page',
            path: location.pathname,
          });
          link.click();
        }
      } finally {
        document.removeEventListener('click', preventNavigation, true);
        window.removeEventListener('apollo:track', collect);
      }
      return { actual, expected };
    };
    const { actual, expected } = await until(async () => {
      const sample = await evaluate(browser, probe, PHONE, BOOK);
      return sample.actual.length ? sample : null;
    }, `tap events for ${path}`);
    assert.deepEqual(actual, expected, path);
    actual.forEach(({ placement }) => placements.add(placement));
    taps += actual.length;
  }
  assert.deepEqual([...placements].sort(), ['footer', 'header', 'hero', 'mobile_bar', 'page']);
  return `${taps} verified browser events with separate names, paths and CTA locations`;
}

async function verify(check, additionalFiles, updatedFingerprints, additionalChecks, baseUrl) {
  if (!baseUrl && !await check('Production build', build)) return;
  const port = baseUrl ? null : await availablePort();
  const base = baseUrl ?? `http://${HOST}:${port}`;
  const server = port ? next(['start', '-H', HOST, '-p', String(port)], 'inherit') : null;
  let browser;
  try {
    await until(async () => (await get(`${base}/sitemap.xml`).catch(() => null))?.ok, 'local production server');
    const routesPromise = readRoutes(base);
    await Promise.all([
      check('Sitemap status and self-canonicals', async () => assertSitemap((await routesPromise).routes)),
      check('Legacy responses and redirect hops', () => assertLegacy(base)),
      check('Legacy paths absent from links and discovery files', async () => {
        const { sitemap, routes } = await routesPromise;
        return assertNoLegacyLinks(base, sitemap, routes);
      }),
      check('Git diff and protected content', async () => (
        assertProtectedContent((await routesPromise).routes, additionalFiles, updatedFingerprints)
      )),
      check('CTA destinations across all routes', async () => assertDestinations((await routesPromise).routes)),
      (async () => {
        const browserPromise = openBrowser();
        await check('Header overflow and CTA hit targets', async () => {
          browser = await browserPromise;
          return assertHeader(base, browser);
        });
        await check('Separate call and booking tap events', async () => assertEvents(base, await browserPromise));
      })(),
    ]);
    for (const [name, run] of additionalChecks) {
      await check(name, async () => run({ base, browser, evaluate, visit, widths: WIDTHS, ...await routesPromise }));
    }
  } finally {
    server?.kill();
    await browser?.close();
  }
}

function isDirectRun(url) {
  return process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === url;
}

export async function verifyDay1({ additionalFiles = [], updatedFingerprints = new Map(), additionalChecks = [], baseUrl } = {}) {
  const checks = DAY_ONE_CHECKS.filter(([name]) => !baseUrl || name !== 'Production build');
  const results = new Map([...checks, ...additionalChecks.map(([name]) => [name, 'Not run'])]);
  try {
    await verify((name, run) => check(results, name, run), additionalFiles, updatedFingerprints, additionalChecks, baseUrl);
  } catch (error) {
    console.error(error);
  }
  console.table(Object.fromEntries(results));
  return [...results.values()].some((status) => !status.startsWith('PASS')) ? 1 : 0;
}

if (isDirectRun(import.meta.url)) {
  let release;
  if (process.argv.includes('--day4')) {
    const { day2Regression } = await import('./verify-day2.mjs');
    const { day3Regression } = await import('./verify-day3.mjs');
    const { day4Regression } = await import('./verify-day4.mjs');
    release = { ...day4Regression, additionalFiles: [...day2Regression.additionalFiles, ...day3Regression.additionalFiles, ...day4Regression.additionalFiles] };
  } else if (process.argv.includes('--day3')) {
    const { day2Regression } = await import('./verify-day2.mjs');
    const { day3Regression } = await import('./verify-day3.mjs');
    release = { ...day2Regression, additionalFiles: [...day2Regression.additionalFiles, ...day3Regression.additionalFiles] };
  } else if (process.argv.includes('--day2')) {
    release = (await import('./verify-day2.mjs')).day2Regression;
  }
  process.exitCode = await verifyDay1(release);
}
