#!/usr/bin/env node
/**
 * Release check for SEO, AEO and GEO, run against a production server:
 *
 *   npm run build && npx next start -p 3100      (in one terminal)
 *   node scripts/verify-seo-geo.mjs [base-url]   (default http://localhost:3100)
 *
 * HTTP checks: every sitemap URL answers 200 with one <h1>, a unique title and description, a canonical on
 * https://www.apollophysicians.com, JSON-LD that parses with resolvable @id references, and no legacy phone or
 * "Saturday closed" text; legacy URLs answer 301 to the right page or 410; robots.txt, sitemap.xml, llms.txt and
 * llms-full.txt answer 200 with the expected content.
 *
 * Browser checks (headless Chrome or Edge over the DevTools protocol; set CHROME_PATH to choose one): every page loads
 * with no console error, no uncaught exception, no "Application error" text and no critical or serious axe accessibility
 * issue, and a deploy-skew simulation (the
 * layout chunk answers 404 once, as it does for HTML saved before a deploy) recovers to the real page.
 *
 * Exits 1 on any failure.
 */

import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const BASE = (process.argv[2] ?? 'http://localhost:3100').replace(/\/$/, '');
const SITE = 'https://www.apollophysicians.com';
const AXE = readFileSync(new URL('../node_modules/axe-core/axe.min.js', import.meta.url), 'utf8');
// The hours before 18 Dec 2026 (8:30 to 5:30, Saturday 9 to 2) are legacy now; closed Saturday and 5:00 p.m. are current.
const LEGACY_NAP = [/916[-. )]*824[-. ]*3278/, /8:30\s*(am|a\.m\.)/i, /5:30\s*(pm|p\.m\.)/i, /Saturday (from )?9/i, /open Saturdays?/i];
const REDIRECTS = {
  '/locations': '/contact',
  '/locations/sacramento': '/contact',
  '/schedule': '/new-patients',
  '/family-physician-sacramento': '/',
  '/dr-paramjit-panesar': '/dr-paramjit-panesar-md',
  '/service/telemedicine': '/services',
  '/content/insurance': '/insurance-accepted',
};
const GONE = ['/service/hydrafacial', '/service/morpheus-8', '/aesthetics', '/blog', '/testimonials'];

const failures = [];
const fail = (where, what) => failures.push(`${where}: ${what}`);
const pass = (line) => console.log(`ok   ${line}`);

const decode = (s) => s.replace(/&amp;/g, '&').replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>');
const one = (html, re) => decode(html.match(re)?.[1] ?? '');

async function get(path, redirect = 'manual') {
  const response = await fetch(`${BASE}${path}`, { redirect });
  return { status: response.status, location: response.headers.get('location'), body: await response.text() };
}

/* ---------------------------------------------------------------- HTTP checks */

async function checkFiles() {
  const robots = await get('/robots.txt');
  if (robots.status !== 200 || !robots.body.includes(`Sitemap: ${SITE}/sitemap.xml`)) fail('/robots.txt', `status ${robots.status} or no sitemap line`);
  for (const agent of ['OAI-SearchBot', 'GPTBot', 'ChatGPT-User', 'PerplexityBot', 'ClaudeBot', 'Claude-Web', 'Applebot-Extended']) {
    if (!robots.body.includes(`User-Agent: ${agent}`)) fail('/robots.txt', `does not name ${agent}`);
  }
  if (/Disallow: \/\s*$/m.test(robots.body)) fail('/robots.txt', 'disallows the whole site for some agent');
  for (const path of ['/llms.txt', '/llms-full.txt']) {
    const file = await get(path);
    if (file.status !== 200) fail(path, `status ${file.status}`);
    if (!file.body.includes('not affiliated with Apollo Hospitals')) fail(path, 'no Apollo Hospitals disambiguation');
    if (!file.body.includes('916-236-5800')) fail(path, 'no phone');
  }
  const sitemap = await get('/sitemap.xml');
  const urls = [...sitemap.body.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  if (sitemap.status !== 200 || urls.length === 0) fail('/sitemap.xml', `status ${sitemap.status}, ${urls.length} URLs`);
  for (const url of urls) if (!url.startsWith(SITE) || (url !== SITE && url.endsWith('/'))) fail('/sitemap.xml', `non-canonical URL ${url}`);
  if (!failures.length) pass(`robots.txt, llms.txt, llms-full.txt, sitemap.xml (${urls.length} URLs)`);
  return urls.map((url) => url.slice(SITE.length) || '/');
}

function checkJsonLd(path, html) {
  const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => m[1]);
  if (!blocks.length) return fail(path, 'no JSON-LD');
  for (const block of blocks) {
    let doc;
    try {
      doc = JSON.parse(block);
    } catch (error) {
      return fail(path, `JSON-LD does not parse: ${error.message}`);
    }
    const nodes = doc['@graph'] ?? [doc];
    const ids = new Set(nodes.map((n) => n['@id']).filter(Boolean));
    for (const node of nodes) if (!node['@type']) fail(path, `JSON-LD node without @type ${node['@id'] ?? ''}`);
    const types = nodes.flatMap((n) => [n['@type']].flat());
    for (const required of ['WebSite', 'MedicalClinic', 'Physician']) if (!types.includes(required)) fail(path, `JSON-LD lacks ${required}`);
    if (!types.some((t) => /WebPage|ProfilePage|ContactPage/.test(t))) fail(path, 'JSON-LD lacks a page node');
    if (path !== '/' && !types.includes('BreadcrumbList')) fail(path, 'JSON-LD lacks BreadcrumbList');
    // Every {"@id": ...} reference must point at a node in the same graph.
    for (const ref of block.matchAll(/\{"@id":"([^"]+)"\}/g)) if (!ids.has(ref[1])) fail(path, `JSON-LD reference to missing ${ref[1]}`);
    const clinic = nodes.find((n) => n['@type'] === 'MedicalClinic');
    if (!clinic?.disambiguatingDescription) fail(path, 'clinic has no disambiguatingDescription');
  }
}

async function checkPages(paths) {
  const titles = new Map();
  const descriptions = new Map();
  const faqQuestions = new Map();
  for (const path of paths) {
    const { status, body } = await get(path);
    if (status !== 200) {
      fail(path, `status ${status}`);
      continue;
    }
    const title = one(body, /<title>([^<]*)<\/title>/);
    const description = one(body, /<meta name="description" content="([^"]*)"/);
    const canonical = one(body, /<link rel="canonical" href="([^"]*)"/);
    const h1s = body.match(/<h1[\s>]/g)?.length ?? 0;
    if (title.length < 50 || title.length > 60) fail(path, `title is ${title.length} characters`);
    if (description.length < 140 || description.length > 155) fail(path, `description is ${description.length} characters`);
    if (titles.has(title)) fail(path, `title duplicates ${titles.get(title)}`);
    if (descriptions.has(description)) fail(path, `description duplicates ${descriptions.get(description)}`);
    titles.set(title, path);
    descriptions.set(description, path);
    if (canonical !== (path === '/' ? SITE : `${SITE}${path}`)) fail(path, `canonical is ${canonical}`);
    if (h1s !== 1) fail(path, `${h1s} <h1> elements`);
    if (body.includes('Application error')) fail(path, '"Application error" in the HTML');
    const visible = body.replace(/<script[\s\S]*?<\/script>/g, '');
    for (const re of LEGACY_NAP) if (re.test(visible)) fail(path, `legacy NAP text ${re}`);
    checkJsonLd(path, body);
    // FAQPage questions must not repeat across pages.
    for (const m of body.matchAll(/"@type":"Question","name":"((?:[^"\\]|\\.)*)"/g)) {
      const seen = faqQuestions.get(m[1]);
      if (seen) fail(path, `FAQPage question also on ${seen}: ${m[1]}`);
      faqQuestions.set(m[1], path);
    }
  }
  pass(`${paths.length} pages: 200, one H1, unique title and description, canonical, JSON-LD, no legacy NAP, unique FAQPage questions`);
}

async function checkLegacy() {
  for (const [from, to] of Object.entries(REDIRECTS)) {
    const { status, location } = await get(from);
    const target = location ? new URL(location, BASE).pathname : null;
    if (status !== 301 && status !== 308) fail(from, `status ${status}, expected 301`);
    else if (target !== to) fail(from, `redirects to ${target}, expected ${to}`);
  }
  for (const path of GONE) {
    const { status } = await get(path);
    if (status !== 410) fail(path, `status ${status}, expected 410`);
  }
  pass(`${Object.keys(REDIRECTS).length} legacy redirects and ${GONE.length} gone URLs`);
}

/* ---------------------------------------------------------------- browser checks (DevTools protocol) */

function findBrowser() {
  return [
    process.env.CHROME_PATH,
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  ]
    .filter(Boolean)
    .find((path) => existsSync(path));
}

async function launch(binary) {
  const profile = mkdtempSync(join(tmpdir(), 'verify-seo-geo-'));
  const child = spawn(binary, ['--headless=new', '--disable-gpu', '--no-first-run', '--remote-debugging-port=0', `--user-data-dir=${profile}`, 'about:blank'], { stdio: 'ignore' });
  const portFile = join(profile, 'DevToolsActivePort');
  for (let i = 0; i < 100 && !existsSync(portFile); i += 1) await new Promise((r) => setTimeout(r, 100));
  const [port] = readFileSync(portFile, 'utf8').split('\n');
  return { port, close: () => (child.kill(), setTimeout(() => rmSync(profile, { recursive: true, force: true }), 500)) };
}

/** A minimal DevTools session on one new tab. */
async function openTab(port) {
  const target = await (await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: 'PUT' })).json();
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => ((ws.onopen = resolve), (ws.onerror = reject)));
  let id = 0;
  const pending = new Map();
  const listeners = [];
  ws.onmessage = (message) => {
    const data = JSON.parse(message.data);
    if (data.id && pending.has(data.id)) {
      pending.get(data.id)(data.result ?? {});
      pending.delete(data.id);
    } else for (const listener of listeners) listener(data);
  };
  const send = (method, params = {}) =>
    new Promise((resolve) => {
      id += 1;
      pending.set(id, resolve);
      ws.send(JSON.stringify({ id, method, params }));
    });
  return {
    send,
    on: (listener) => listeners.push(listener),
    close: async () => {
      ws.close();
      await fetch(`http://127.0.0.1:${port}/json/close/${target.id}`);
    },
  };
}

/** Loads a URL and collects errors until the network has been quiet for a moment. */
async function load(port, url, { failChunkOnce, failAlways, suppressRecovery, axe } = {}) {
  const tab = await openTab(port);
  const errors = [];
  let loads = 0;
  let chunkFailed = false;
  tab.on(async ({ method, params }) => {
    if (method === 'Runtime.exceptionThrown') errors.push(params.exceptionDetails.exception?.description ?? params.exceptionDetails.text);
    if (method === 'Runtime.consoleAPICalled' && params.type === 'error') errors.push(params.args.map((a) => a.value ?? a.description).join(' '));
    if (method === 'Log.entryAdded' && params.entry.level === 'error' && !(chunkFailed && params.entry.url?.includes('/_next/static/'))) errors.push(params.entry.text);
    if (method === 'Page.loadEventFired') loads += 1;
    if (method === 'Fetch.requestPaused') {
      if ((failAlways || !chunkFailed) && failChunkOnce.test(params.request.url)) {
        chunkFailed = true;
        await tab.send('Fetch.fulfillRequest', { requestId: params.requestId, responseCode: 404, body: '' });
      } else await tab.send('Fetch.continueRequest', { requestId: params.requestId });
    }
  });
  await tab.send('Runtime.enable');
  await tab.send('Log.enable');
  await tab.send('Page.enable');
  if (failChunkOnce) await tab.send('Fetch.enable', { patterns: [{ urlPattern: '*/_next/static/*' }] });
  // Control run: mark the one-time reload as already used, so the page behaves as it did before the fix.
  if (suppressRecovery) await tab.send('Page.addScriptToEvaluateOnNewDocument', { source: "sessionStorage.setItem('chunk-reload:'+location.pathname,'1')" });
  await tab.send('Page.navigate', { url });
  for (let i = 0; i < 60 && loads < 1; i += 1) await new Promise((r) => setTimeout(r, 250));
  await new Promise((r) => setTimeout(r, 2500)); // let a reload and hydration finish
  const { result } = await tab.send('Runtime.evaluate', {
    expression: `JSON.stringify({ appError: document.body.innerText.includes('Application error'), fallback: document.body.innerText.includes('did not load completely'), h1: document.querySelector('h1')?.textContent ?? '', reloaded: sessionStorage.getItem('chunk-reload:' + location.pathname) === '1' })`,
    returnByValue: true,
  });
  let violations = [];
  if (axe) {
    await tab.send('Runtime.evaluate', { expression: AXE });
    const run = await tab.send('Runtime.evaluate', {
      expression: `axe.run().then((r) => { if (!r.passes.length) throw new Error('axe ran no rule'); return JSON.stringify(r.violations.filter((v) => v.impact === 'critical' || v.impact === 'serious').map((v) => v.id + ' at ' + v.nodes[0].target)); })`,
      awaitPromise: true,
      returnByValue: true,
    });
    violations = run.exceptionDetails || !run.result?.value ? ['axe did not run'] : JSON.parse(run.result.value);
  }
  await tab.close();
  return { errors, loads, chunkFailed, violations, ...JSON.parse(result.value) };
}

/**
 * Reproduces the indexed "Application error": a client-side navigation to a page whose chunk is gone
 * (an open tab from before a deploy). Before 3 Dec 2026 this rendered Next's bare error text.
 */
async function softNavigation(port, from, to) {
  const tab = await openTab(port);
  const chunk = new RegExp(`/chunks/app${to}/page-`);
  tab.on(async ({ method, params }) => {
    if (method !== 'Fetch.requestPaused') return;
    if (chunk.test(params.request.url)) await tab.send('Fetch.fulfillRequest', { requestId: params.requestId, responseCode: 404, body: '' });
    else await tab.send('Fetch.continueRequest', { requestId: params.requestId });
  });
  await tab.send('Page.enable');
  await tab.send('Fetch.enable', { patterns: [{ urlPattern: '*/_next/static/*' }] });
  await tab.send('Page.navigate', { url: `${BASE}${from}` });
  await new Promise((r) => setTimeout(r, 3000));
  await tab.send('Runtime.evaluate', { expression: `document.querySelector('a[href="${to}"]')?.click()` });
  await new Promise((r) => setTimeout(r, 6000));
  const { result } = await tab.send('Runtime.evaluate', {
    expression: `JSON.stringify({ path: location.pathname, appError: document.body.innerText.includes('Application error'), h1: document.querySelector('h1')?.textContent ?? '' })`,
    returnByValue: true,
  });
  await tab.close();
  return JSON.parse(result.value);
}

async function checkBrowser(paths) {
  const binary = findBrowser();
  if (!binary) return fail('browser', 'no Chrome or Edge found (set CHROME_PATH)');
  const browser = await launch(binary);
  try {
    for (const path of paths) {
      const page = await load(browser.port, `${BASE}${path}`, { axe: true });
      if (page.violations.length) fail(path, `axe: ${page.violations.join(' | ')}`);
      if (page.errors.length) fail(path, `console/page errors: ${page.errors.slice(0, 3).join(' | ')}`);
      if (page.appError) fail(path, '"Application error" after hydration');
      if (!page.h1) fail(path, 'no H1 after hydration');
    }
    pass(`${paths.length} pages hydrate with no console error, no uncaught exception, no "Application error" and no critical or serious axe issue`);

    // Each chunk an old HTML file names; after a deploy any of them can 404.
    const skewPath = '/punjabi-hindi-speaking-doctor-sacramento';
    const CHUNKS = (process.env.SKEW_CHUNKS ?? 'chunks/app/layout-,chunks/app/punjabi-hindi-speaking-doctor-sacramento/page-,chunks/main-app-').split(',');
    for (const chunk of CHUNKS) {
      const pattern = new RegExp(chunk.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
      const control = await load(browser.port, `${BASE}${skewPath}`, { failChunkOnce: pattern, failAlways: true, suppressRecovery: true });
      const outcome = control.appError ? 'Next "Application error" page' : control.fallback ? 'error.tsx fallback (phone and address)' : `page kept (H1 "${control.h1}")`;
      // Control: the old chunk is gone for good (a real deploy), and the one-time reload is switched off.
      console.log(`info deploy-skew control, recovery off, ${chunk} always 404: ${outcome}`);
      const skew = await load(browser.port, `${BASE}${skewPath}`, { failChunkOnce: pattern });
      if (!skew.chunkFailed) fail(`deploy-skew ${chunk}`, 'chunk was never requested');
      else if (!skew.reloaded) fail(`deploy-skew ${chunk}`, 'the one-time reload did not run');
      else if (skew.appError || !skew.h1) fail(`deploy-skew ${chunk}`, `page did not recover (h1 "${skew.h1}")`);
      else pass(`deploy-skew ${chunk} 404 once: page reloaded once and rendered "${skew.h1}"`);
    }

    const nav = await softNavigation(browser.port, '/contact', skewPath);
    if (nav.appError || nav.path !== skewPath || !nav.h1) fail('deploy-skew soft navigation', JSON.stringify(nav));
    else pass(`deploy-skew soft navigation /contact -> ${skewPath} with its chunk gone: reloaded and rendered "${nav.h1}"`);
  } finally {
    browser.close();
  }
}

/* ---------------------------------------------------------------- run */

const paths = await checkFiles();
await checkPages(paths);
await checkLegacy();
await checkBrowser(paths);

if (failures.length) {
  console.error(`\n${failures.length} problem(s):`);
  for (const f of failures) console.error(`FAIL ${f}`);
  process.exit(1);
}
console.log('\nAll SEO/GEO checks passed.');
