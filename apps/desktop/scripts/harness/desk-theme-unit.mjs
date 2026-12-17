// MOBILE-B (Dec 3) - THE PHONE FOLLOWS HER DESK'S THEME, THE DESK'S HALF. RED FIRST: written before src/store/deskTheme.ts existed.
// Nick, Dec 3: "A: follow my desk". NEW SAVED DATA, as placed in the report of Dec 3, 1:09 am: one account fact `deskTheme: { id, at }` in users.prefs. No column, no server change. The desk writes it when she
// picks a theme (and once if the account has none); only the phone reads it.
//   DT-PICK    her pick on the desk becomes the fact; the next pick replaces it
//   DT-ONCE    an account with no fact gets this desk's chosen theme once, only after the account has answered
//   DT-NONE    a device where no theme was ever chosen writes nothing
//   DT-KEPT    a theme the account already holds is never written over by this device's own
//   DT-SAVED   the fact is saved whatever the reorg's switch (switchless), in the preferences the account already keeps
//   DT-WEAR    wearing a theme (the phone) applies it and saves no theme on the device
//   DT-WIRED   the desk's entry loads the bridge; nothing of the phone does
//   DT-SIT     Flux's one sitting (store/fluxSitting.ts) is not her desk's theme: neither the pick nor the once-only write saves it; a theme she picks herself during it is saved (Fable, Dec 3, 6:14 am)
//   DT-BACK    (FIX, from MOBILE-B's edge 1) a later open puts her earlier theme back without saving it again: a pick she made on a second desk in between stands
//   DT-GOOD    (FIX, edge 2) when the server says Flux is hers for good while she wears it, Flux is saved as her desk's theme, once; on another theme nothing is saved; a later pick of Flux in that tab is saved
//   DT-EARNED  CONTROL: a later open where the server says she has earned Flux puts her back in it, and saves it
// Browserless. Run: node scripts/harness/desk-theme-unit.mjs   (from apps/desktop)
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const DESKTOP = path.resolve(here, '..', '..');
const SRC = path.join(DESKTOP, 'src');
const require = createRequire(path.join(DESKTOP, 'package.json'));
const { build } = createRequire(require.resolve('vite'))('esbuild');

if (!fs.existsSync(path.join(SRC, 'store', 'deskTheme.ts'))) {
  console.log('FAIL src/store/deskTheme.ts does not exist yet\n\n0/7 pass\nDESK-THEME VERIFY: FAIL (0 checks run)');
  process.exit(1);
}

const bundled = await build({
  stdin: { contents: ["export * as theme from './store/theme';", "export * as prefs from './reorg/prefsSaved';", "export * as sit from './store/fluxSitting';", "import './store/deskTheme';"].join('\n'), resolveDir: SRC, loader: 'ts' },
  bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent',
  nodePaths: [path.join(DESKTOP, 'node_modules')],
  loader: { '.css': 'empty', '.png': 'empty', '.svg': 'empty', '.woff2': 'empty' },
  define: { 'import.meta.env.DEV': 'false', 'import.meta.env.PROD': 'true', 'import.meta.env.MODE': '"production"' },
});
const code = bundled.outputFiles[0].text;

const map = new Map();
const storage = { getItem: (k) => (map.has(k) ? map.get(k) : null), setItem: (k, v) => { map.set(k, String(v)); }, removeItem: (k) => { map.delete(k); }, clear: () => map.clear(), key: (i) => [...map.keys()][i] ?? null, get length() { return map.size; } };
globalThis.window = { addEventListener() {}, removeEventListener() {}, dispatchEvent() {}, localStorage: storage, location: { hash: '', search: '' }, setTimeout, clearTimeout };
globalThis.document = { visibilityState: 'visible', addEventListener() {}, removeEventListener() {}, querySelectorAll: () => [], querySelector: () => null, documentElement: { getAttribute: () => null, setAttribute() {}, removeAttribute() {} } };
globalThis.location = { protocol: 'https:', origin: 'https://app.test', href: 'https://app.test/', search: '', hash: '' };
globalThis.localStorage = storage;
const tab = new Map();   // this tab's session
globalThis.sessionStorage = { getItem: (k) => (tab.has(k) ? tab.get(k) : null), setItem: (k, v) => { tab.set(k, String(v)); }, removeItem: (k) => { tab.delete(k); } };
Object.defineProperty(globalThis, 'navigator', { value: { userAgent: 'Mozilla/5.0 Chrome/128' }, configurable: true, writable: true });

// the stand-in account: GET answers what it holds, PUT keeps what it is given
const world = { remote: null, puts: 0, unlock: null };
globalThis.fetch = async (url, o = {}) => {
  if (String(url).includes('theme-unlock')) return world.unlock ? { ok: true, status: 200, json: async () => world.unlock } : { ok: false, status: 503, json: async () => ({}) };
  if (o.method === 'PUT') { world.remote = JSON.parse(o.body).prefs; world.puts += 1; }
  return { ok: true, status: 200, json: async () => ({ prefs: world.remote }) };
};

let n = 0;
/** A desk freshly opened: its storage holds `keys`, the account holds `remote`. */
async function open(keys = {}, remote = null) {
  map.clear();
  tab.clear();
  for (const [k, v] of Object.entries(keys)) map.set(k, v);
  world.remote = remote; world.puts = 0; world.unlock = null;
  n += 1;
  return import('data:text/javascript;base64,' + Buffer.from(`${code}\n// desk ${n}`).toString('base64'));
}
const fact = (m) => m.prefs.getPref('deskTheme');

const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail });
const scenario = async (name, fn) => { try { const [pass, detail] = await fn(); ok(name, pass, detail); } catch (e) { ok(name, false, 'the check threw: ' + (e && e.message || e)); } };

await scenario('DT-PICK her pick on the desk becomes the account fact, and the next pick replaces it', async () => {
  const m = await open();
  m.theme.setTheme('flux');
  const a = fact(m)?.id;
  m.theme.setTheme('machina');
  const b = fact(m)?.id;
  await m.prefs.syncPrefs();
  return [a === 'flux' && b === 'machina' && world.remote?.deskTheme?.id === 'machina', JSON.stringify({ a, b, account: world.remote?.deskTheme?.id })];
});
await scenario('DT-ONCE an account with no theme gets this desk\'s chosen one, only after the account has answered', async () => {
  const m = await open({ 'wrizo-theme': 'machina' });
  const before = fact(m);
  await m.prefs.syncPrefs();
  return [!before && fact(m)?.id === 'machina' && world.remote?.deskTheme?.id === 'machina', JSON.stringify({ before, after: fact(m)?.id, account: world.remote?.deskTheme?.id })];
});
await scenario('DT-NONE a device where no theme was ever chosen writes nothing', async () => {
  const m = await open();
  await m.prefs.syncPrefs();
  return [!fact(m) && !world.remote?.deskTheme && !map.has('wrizo-theme'), JSON.stringify({ fact: fact(m), account: world.remote })];
});
await scenario('DT-KEPT a theme the account already holds is never written over by this device\'s own', async () => {
  const m = await open({ 'wrizo-theme': 'machina' }, { deskTheme: { id: 'flux', at: '2026-12-01T10:00:00.000Z' } });
  await m.prefs.syncPrefs();
  return [fact(m)?.id === 'flux' && world.remote?.deskTheme?.id === 'flux' && world.puts === 0, JSON.stringify({ fact: fact(m)?.id, account: world.remote?.deskTheme?.id, puts: world.puts })];
});
await scenario('DT-SAVED the fact is saved whatever the reorg switch, in the preferences the account already keeps', async () => {
  const m = await open();
  m.theme.setTheme('plateau');
  const kept = JSON.parse(map.get(m.prefs.PREFS_KEY) ?? '{}').deskTheme?.id;
  return [m.prefs.SWITCHLESS.has('deskTheme') && kept === 'plateau', JSON.stringify({ switchless: m.prefs.SWITCHLESS.has('deskTheme'), kept })];
});
await scenario('DT-WEAR wearing a theme applies it and saves no theme on the device', async () => {
  const m = await open({ 'wrizo-theme': 'plateau' });
  m.theme.wearTheme('flux');
  return [m.theme.getTheme() === 'flux' && map.get('wrizo-theme') === 'plateau', JSON.stringify({ worn: m.theme.getTheme(), key: map.get('wrizo-theme') })];
});
await scenario('DT-WIRED the desk\'s entry loads the bridge, and nothing of the phone does', async () => {
  const main = fs.readFileSync(path.join(SRC, 'main.tsx'), 'utf8');
  const phone = fs.readdirSync(path.join(SRC, 'mobile')).filter((f) => /store\/deskTheme['"]/.test(fs.readFileSync(path.join(SRC, 'mobile', f), 'utf8')));
  return [/^import '\.\/store\/deskTheme';/m.test(main) && phone.length === 0, JSON.stringify({ phone })];
});

await scenario("DT-SIT Flux's one sitting is never saved as her desk's theme, and a theme she picks herself during it is", async () => {
  const m = await open({ 'wrizo-theme': 'machina' }, { deskTheme: { id: 'machina', at: '2026-12-01T10:00:00.000Z' } });
  await m.prefs.syncPrefs();
  m.sit.startFluxSitting();
  await m.prefs.syncPrefs();
  const sitting = { worn: m.theme.getTheme(), fact: fact(m)?.id, account: world.remote?.deskTheme?.id };
  m.theme.setTheme('plateau');
  const picked = fact(m)?.id;
  const m2 = await open({ 'wrizo-theme': 'machina' });   // an account that holds no theme yet
  m2.sit.startFluxSitting();
  await m2.prefs.syncPrefs();
  const none = { fact: fact(m2)?.id ?? null, account: world.remote?.deskTheme?.id ?? null };
  return [sitting.worn === 'flux' && sitting.fact === 'machina' && sitting.account === 'machina' && picked === 'plateau' && !none.fact && !none.account, JSON.stringify({ sitting, picked, none })];
});

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const stamped = (id) => ({ deskTheme: { id, at: '2026-12-02T10:00:00.000Z' } });
const sat = (from) => ({ 'wrizo-theme': 'flux', 'wrizo-flux-sitting': JSON.stringify({ from }) });   // a device that took the sitting, opened again in a new tab
// PARKED (NOMAD, Dec 16: Nomad is open for everyone, so a device takes 'nomad'; the fall-back to Machina is now a device that said ?nomad=0). The old scenario, verbatim:
/*
await scenario("DT-BACK a later open puts her earlier theme back without saving it: the pick from her second desk stands", async () => {
  const got = [];
  for (const from of ['machina', 'nomad']) {   // 'nomad' is a theme this device no longer takes: the fall-back to Machina is a putting-back too
    const m = await open(sat(from), stamped('plateau'));
    m.sit.endFluxSittingAtBoot();
    await wait(20);
    await m.prefs.syncPrefs();
    got.push({ from, worn: m.theme.getTheme(), fact: fact(m)?.id, account: world.remote?.deskTheme?.id });
  }
  return [got.every((g) => g.worn === 'machina' && g.fact === 'plateau' && g.account === 'plateau'), JSON.stringify(got)];
});
*/
await scenario("DT-BACK a later open puts her earlier theme back without saving it: the pick from her second desk stands (Nomad open: worn as Nomad; a device that said ?nomad=0 falls back to Machina)", async () => {
  const got = [];
  // [the theme she sat from, what this device keeps, what she wears after]
  for (const [from, keys, want] of [['machina', {}, 'machina'], ['nomad', {}, 'nomad'], ['nomad', { 'wrizo-nomad': '0' }, 'machina']]) {
    const m = await open({ ...sat(from), ...keys }, stamped('plateau'));
    m.sit.endFluxSittingAtBoot();
    await wait(20);
    await m.prefs.syncPrefs();
    got.push({ from, off: !!keys['wrizo-nomad'], want, worn: m.theme.getTheme(), fact: fact(m)?.id, account: world.remote?.deskTheme?.id });
  }
  return [got.every((g) => g.worn === g.want && g.fact === 'plateau' && g.account === 'plateau'), JSON.stringify(got)];
});
await scenario("DT-GOOD Flux is saved as her desk's theme once the server says it is hers for good, only while she wears it", async () => {
  const m = await open({ 'wrizo-theme': 'machina' }, stamped('machina'));
  await m.prefs.syncPrefs();
  m.sit.startFluxSitting();
  m.sit.noteFluxForGood();
  const first = fact(m);
  await wait(20);
  m.sit.noteFluxForGood();
  const again = fact(m);
  await m.prefs.syncPrefs();
  const account = world.remote?.deskTheme?.id;
  m.theme.setTheme('plateau');
  m.theme.setTheme('flux');
  const repicked = fact(m)?.id;
  const other = await open({ 'wrizo-theme': 'machina' }, stamped('machina'));
  await other.prefs.syncPrefs();
  other.sit.startFluxSitting();
  other.theme.setTheme('plateau');   // she went back to another theme inside the sitting
  other.sit.noteFluxForGood();
  const elsewhere = fact(other)?.id;
  return [first?.id === 'flux' && again?.at === first?.at && account === 'flux' && repicked === 'flux' && elsewhere === 'plateau', JSON.stringify({ first, again, account, repicked, elsewhere })];
});
await scenario('DT-EARNED CONTROL: a later open where she has earned Flux puts her back in it and saves it', async () => {
  const m = await open(sat('machina'), stamped('plateau'));
  world.unlock = { open: { flux: true } };
  m.sit.endFluxSittingAtBoot();
  await wait(60);
  await m.prefs.syncPrefs();
  return [m.theme.getTheme() === 'flux' && fact(m)?.id === 'flux' && world.remote?.deskTheme?.id === 'flux', JSON.stringify({ worn: m.theme.getTheme(), fact: fact(m)?.id, account: world.remote?.deskTheme?.id })];
});

const bad = checks.filter((c) => !c.pass);
for (const c of checks) console.log((c.pass ? 'PASS ' : 'FAIL ') + c.name + (c.detail ? '  [' + c.detail + ']' : ''));
console.log(`\n${checks.length - bad.length}/${checks.length} pass`);
console.log(`DESK-THEME VERIFY: ${bad.length ? 'FAIL' : 'PASS'} (${checks.length} checks)`);
process.exit(bad.length ? 1 : 0);
