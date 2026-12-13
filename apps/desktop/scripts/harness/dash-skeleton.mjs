// dash-skeleton.mjs - THE OWNER DASHBOARD'S SKELETON (ops/dash-ui-skeleton/): eight screens drawn with made-up numbers, light and dark (Fable, Dec 13, 2:45 am, taken over by NOMAD at 2:59 am).
// A browserless check (it reads the skeleton's files and renders every screen in plain Node; no browser, no box turn). Run: node apps/desktop/scripts/harness/dash-skeleton.mjs
//   K1  the folder holds index.html, style.css, render.js, app.js, a README and ONE fixture file per screen (S0 to S7)
//   K2  every screen renders, light and dark: its title, the "MADE-UP NUMBERS" ribbon, nothing undefined
//   K3  the numbers on screen are the fixtures' (change a fixture, the screen follows)
//   K4  the colours are the ruled tables, light and dark, and no pure black
//   K5  the three corrections of Dec 12: S6 has no "timed out" and says "stopped by a daily limit"; a hidden big side reads "14 or more of 18"; S4's themes tile names its group
//   K6  the strict floor, as the screens apply it (S2 and S4)
//   K7  nothing a writer can reach: not under apps/ or packages/, not named by the app's build, no package of its own
//   K8  nothing leaves the page: no network call, sign-in code, address, cookie or database
//   K9  light and dark follow the device, with the one switch at the rail's foot; its choice kept in the browser only
//   K10 the rail: seven numbered items in order, the open one marked, and its two foot lines
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import vm from 'node:vm';

const root = fileURLToPath(new URL('../../../../', import.meta.url));
const dir = path.join(root, 'ops', 'dash-ui-skeleton');
const checks = [];
const ok = (name, fn) => {
  let pass = false, detail = '';
  try { const r = fn(); pass = r === true; if (r !== true) detail = String(r); } catch (e) { detail = `threw: ${e && e.message ? e.message : e}`; }
  checks.push({ name, pass, detail });
};
const TOTAL = 10;
const read = (f) => readFileSync(path.join(dir, f), 'utf8');
const SCREENS = ['s0', 's1', 's2', 's3', 's4', 's5', 's6', 's7'];
const TITLES = { s0: 'Wrizo · Owner', s1: 'This Week', s2: 'Coming Back', s3: 'Writing', s4: 'Doors', s5: 'First Steps', s6: 'Upkeep', s7: 'Support and Access' };
const FILES = ['index.html', 'style.css', 'render.js', 'app.js', 'README.md', ...SCREENS.map((s) => `fixtures/${s}.js`)];

// a fresh page's worth of scripts: the fixtures, then render.js, in one sandbox (they are classic scripts: they write to globalThis.DASH)
const load = () => {
  const ctx = vm.createContext({ console });
  for (const f of [...SCREENS.map((s) => `fixtures/${s}.js`), 'render.js']) vm.runInContext(read(f), ctx, { filename: f });
  return ctx;
};
const view = (ctx, id, theme) => vm.runInContext(`DASH.render.view(${JSON.stringify(id)}, ${JSON.stringify(theme)})`, ctx);
const clean = (html) => html.replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&#39;|&rsquo;/g, '’').replace(/\s+/g, ' ');

ok('K1 the folder holds index.html, style.css, render.js, app.js, a README and one fixture file for each of the eight screens', () => {
  const missing = FILES.filter((f) => !existsSync(path.join(dir, f)));
  return missing.length === 0 ? true : `missing: ${missing.join(', ')}`;
});

ok('K2 every screen renders, light and dark, with its title and the MADE-UP NUMBERS ribbon, and nothing undefined', () => {
  const ctx = load();
  const bad = [];
  for (const id of SCREENS) for (const theme of ['light', 'dark']) {
    const text = clean(view(ctx, id, theme));
    if (!text.includes(TITLES[id])) bad.push(`${id}/${theme}: no title`);
    if (!/MADE-UP NUMBERS/.test(text)) bad.push(`${id}/${theme}: no ribbon`);
    if (/undefined|NaN|\[object|null/.test(text)) bad.push(`${id}/${theme}: ${(/undefined|NaN|\[object|null/.exec(text) || [''])[0]} on screen`);
  }
  return bad.length === 0 ? true : bad.join('; ');
});

ok('K3 the numbers on screen are the fixtures\' (change a fixture and the screen follows)', () => {
  const ctx = load();
  const before1 = clean(view(ctx, 's1', 'light')), before6 = clean(view(ctx, 's6', 'light'));
  vm.runInContext('DASH.fixtures.s1.accounts.open = 77; DASH.fixtures.s6.storage.gb = 9.4;', ctx);
  const after1 = clean(view(ctx, 's1', 'light')), after6 = clean(view(ctx, 's6', 'light'));
  const one = / 32 /.test(before1) && / 77 /.test(after1) && !/ 32 /.test(after1);
  const six = /1\.8/.test(before6) && /9\.4/.test(after6) && !/1\.8/.test(after6);
  return one && six ? true : JSON.stringify({ one, six });
});

const LIGHT = { room: '#F3F3F0', card: '#FFFFFF', rail: '#ECECE7', line: '#E2E2DC', line2: '#CFCFC8', big: '#1E2226', body: '#3B4148', quiet: '#6B7178', blue: '#2F6596', red: '#A2423D', hatch: '#C9CDD2', hatchOn: '#F3F3EE', green: '#3E7B57' };
const DARK = { room: '#1A1D21', card: '#22262B', rail: '#1E2125', line: '#30353C', line2: '#454C54', big: '#E6E8EB', body: '#C3C8CE', quiet: '#969DA5', blue: '#82B2DF', red: '#EC8D85', hatch: '#4F565E', hatchOn: '#272B30', green: '#7EC39B' };
ok('K4 the colours are the ruled tables, light and dark, and no pure black', () => {
  const css = read('style.css').toUpperCase();
  const missing = [];
  for (const [set, table] of [['light', LIGHT], ['dark', DARK]]) for (const [k, hex] of Object.entries(table)) if (!css.includes(hex)) missing.push(`${set}.${k} ${hex}`);
  const black = /#000(?:000)?\b|\bBLACK\b|RGBA?\(\s*0\s*,\s*0\s*,\s*0/.test(css);
  return missing.length === 0 && !black ? true : JSON.stringify({ missing, black });
});

ok('K5 S6 has no "timed out" and says "stopped by a daily limit"; a hidden big side reads "14 or more of 18"; S4\'s themes tile names its group', () => {
  const ctx = load();
  const six = clean(view(ctx, 's6', 'light')), four = clean(view(ctx, 's4', 'light'));
  const floors = vm.runInContext(`[DASH.render.floorLabel(17, 18), DASH.render.floorLabel(3, 18), DASH.render.floorLabel(0, 18), DASH.render.floorLabel(11, 18), DASH.render.floorLabel(20, 22), DASH.render.floorLabel(4)]`, ctx);
  const sixOk = !/timed out/i.test(six) && /stopped by a daily limit/.test(six) && /\b9\b/.test(six);
  const floorOk = JSON.stringify(floors) === JSON.stringify(['14 or more of 18', 'under 5', 'none', '11', '18 or more of 22', 'under 5']);
  const themes = /Themes this week[^]*?of the 22 who wrote/i.test(four);
  return sixOk && floorOk && themes ? true : JSON.stringify({ sixOk, floors, themes });
});

ok('K6 the strict floor, as S2 and S4 apply it: October hides every count, November\'s big side reads "10 or more of 14", a true 0 reads "none"', () => {
  const ctx = load();
  const two = clean(view(ctx, 's2', 'light')), four = clean(view(ctx, 's4', 'light'));
  const october = /October 9 joined[^]*?under 5 of 9[^]*?under 5 of 9[^]*?under 5 of 9/.test(two);
  const november = /November 14 joined[^]*?10 or more of 14/.test(two) && /8 of 14/.test(two) && /6 of 14/.test(two);
  const december = /December so far 6 joined[^]*?2 or more of 6[^]*?Too soon to count[^]*?Too soon to count/.test(two);
  const doors = /14 or more of 18/.test(four) && /18 or more of 22/.test(four) && /Ink Studio\s+none/.test(four) && /Split Screen\s+none/.test(four);
  const noBigUnder = !/Pages\s+under 5/.test(four) && !/Projects\s+under 5/.test(four);
  return october && november && december && doors && noBigUnder ? true : JSON.stringify({ october, november, december, doors, noBigUnder });
});

ok('K7 nothing a writer can reach: not under apps/ or packages/, not named by the app\'s build, no package of its own', () => {
  const walk = (d) => readdirSync(d).flatMap((n) => { const p = path.join(d, n); return statSync(p).isDirectory() ? walk(p) : [p]; });
  const own = walk(dir).map((p) => path.relative(dir, p).replace(/\\/g, '/'));
  const pkg = own.filter((f) => /(^|\/)(package\.json|package-lock\.json|pnpm-lock\.yaml|node_modules)/.test(f));
  const named = [];
  const scan = (d, depth) => { for (const n of readdirSync(d)) { if (n === 'node_modules' || n === 'dist-web' || n === 'dist' || n.startsWith('.')) continue; const p = path.join(d, n); const s = statSync(p); if (s.isDirectory()) { if (depth < 4) scan(p, depth + 1); } else if (/\.(json|mjs|cjs|js|ts|tsx|html|toml)$/.test(n) && s.size < 400000 && !p.includes(`${path.sep}harness${path.sep}`) && !p.includes(`${path.sep}frames${path.sep}`)) { if (readFileSync(p, 'utf8').includes('dash-ui-skeleton')) named.push(path.relative(root, p).replace(/\\/g, '/')); } } };
  for (const top of ['apps', 'packages']) if (existsSync(path.join(root, top))) scan(path.join(root, top), 0);
  for (const f of ['package.json', 'railway.json']) if (existsSync(path.join(root, f)) && readFileSync(path.join(root, f), 'utf8').includes('dash-ui-skeleton')) named.push(f);
  return pkg.length === 0 && named.length === 0 && own.length > 0 ? true : JSON.stringify({ pkg, named, files: own.length });
});

ok('K8 nothing leaves the page: no network call, sign-in code, address, cookie or database', () => {
  const walk = (d) => readdirSync(d).flatMap((n) => { const p = path.join(d, n); return statSync(p).isDirectory() ? walk(p) : [p]; });
  const hits = [];
  for (const p of walk(dir)) {
    if (!/\.(js|html|css)$/.test(p)) continue;
    const text = readFileSync(p, 'utf8').replace(/http:\/\/www\.w3\.org\/2000\/svg/g, '');
    for (const [name, re] of [
      ['network', /\bfetch\s*\(|XMLHttpRequest|WebSocket|EventSource|sendBeacon|\bimport\s*\(|<link[^>]+href=["']https?:|<script[^>]+src=["']https?:|@import|url\(\s*["']?https?:/],
      ['a web address', /https?:\/\//],
      ['an email address', /[\w.+-]+@[\w-]+\.[a-z]{2,}/i],
      ['a cookie', /document\.cookie/],
      ['a database or secret', /DATABASE_URL|postgres(?:ql)?:|process\.env|sessionStorage|indexedDB|Authorization|Bearer /i],
      ['sign-in code', /navigator\.credentials|PublicKeyCredential|webauthn/i],
    ]) if (re.test(text)) hits.push(`${path.basename(p)}: ${name}`);
  }
  const keys = [...read('app.js').matchAll(/localStorage\.(?:get|set|remove)Item\(\s*['"]([^'"]+)['"]/g)].map((m) => m[1]);
  const only = keys.length > 0 && keys.every((k) => k === 'dash-skeleton-theme');
  return hits.length === 0 && only ? true : JSON.stringify({ hits, keys });
});

ok('K9 light and dark follow the device, with the one switch at the rail\'s foot; its choice is kept in the browser only', () => {
  const css = read('style.css'), app = read('app.js');
  const ctx = load();
  const light = view(ctx, 's1', 'light'), dark = view(ctx, 's1', 'dark');
  const follows = /prefers-color-scheme:\s*dark/.test(css) && /:root:not\(\[data-theme\]\)/.test(css) && /matchMedia\(\s*['"]\(prefers-color-scheme: dark\)['"]\s*\)/.test(app);
  const sw = (h) => /<button[^>]*role="switch"[^>]*data-theme-switch/.test(h) && (h.match(/role="switch"/g) || []).length === 1;
  const states = /aria-checked="false"/.test(light) && /aria-checked="true"/.test(dark) && />Light</.test(light) && />Dark</.test(dark) && /Follows your device until you switch/.test(light);
  const kept = /localStorage\.setItem\(\s*['"]dash-skeleton-theme['"]/.test(app) && !/cookie/i.test(app);
  return follows && sw(light) && sw(dark) && states && kept ? true : JSON.stringify({ follows, one: sw(light), states, kept });
});

ok('K10 the rail: seven numbered items in order, the open one marked, and its two foot lines', () => {
  const ctx = load();
  const html = view(ctx, 's3', 'light');
  const items = [...html.matchAll(/<a [^>]*class="nav-item[^"]*"[^>]*>([^]*?)<\/a>/g)].map((m) => clean(m[1]).trim());
  const want = ['1 This Week', '2 Coming Back', '3 Writing', '4 Doors', '5 First Steps', '6 Upkeep', '7 Support and Access'];
  const marked = [...html.matchAll(/<a [^>]*aria-current="page"[^>]*>([^]*?)<\/a>/g)].map((m) => clean(m[1]).trim());
  const text = clean(html);
  const foot = /Counts only\. No names, no words\./.test(text) && /No downloads/.test(text);
  return JSON.stringify(items) === JSON.stringify(want) && marked.length === 1 && marked[0] === '3 Writing' && foot ? true : JSON.stringify({ items, marked, foot });
});

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.detail ? `  [${c.detail}]` : ''}`);
const passed = checks.filter((c) => c.pass).length;
console.log(passed === checks.length && checks.length === TOTAL ? `DASH-SKELETON VERIFY: PASS (${TOTAL} checks)` : `DASH-SKELETON VERIFY: FAIL (${checks.length - passed} of ${checks.length})`);
process.exit(passed === checks.length && checks.length === TOTAL ? 0 : 1);
