// SHARE INTO WRIZO, THE PARTS WITHOUT A BROWSER (MOBILE-B; Fable, share-into-wrizo-brief-dec24.md). The helper (public/m/sw.js) is run as it is, with stand-ins for its caches and the network; the companion's taking
// (store/shareHold.ts) is bundled and run on what the helper held. No browser; no turn.
//   U1  one picture, three, words, a link and nothing: each is answered by the helper with the way on, the network is never called, and what is held is exactly what came
//   U2  the companion takes it once: exactly what came, in the order it came, and the holding store is empty after
//   U3  what is older than ten minutes is deleted, not offered
//   U4  the helper does not keep /m/share for no signal, and its tidying leaves the holding store alone
//   M1  a helper that passes the POST on turns U1 red
//   M2  a taking that leaves what it took turns U2 red
// Run:  node apps/desktop/scripts/harness/phone-share-in-unit-dec24.mjs
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const DESKTOP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const require = createRequire(path.join(DESKTOP, 'package.json'));
const { build } = createRequire(require.resolve('vite'))('esbuild');
const checks = [];
const ok = (name, pass, detail = '') => { checks.push(!!pass); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || !detail ? '' : `  [${JSON.stringify(detail).slice(0, 700)}]`}`); };
const HERE = 'https://wrizo.test/m/';

/** Caches as a browser keeps them, as far as these two need. */
function fakeCaches() {
  const stores = new Map();
  const url = (k) => new URL(typeof k === 'string' ? k : k.url, HERE).href;
  const open = async (name) => {
    if (!stores.has(name)) stores.set(name, new Map());
    const m = stores.get(name);
    return { put: async (k, res) => { m.set(url(k), await res.clone().blob().then((b) => ({ blob: b, type: res.headers.get('content-type') }))); }, match: async (k) => { const v = m.get(url(k)); return v ? new Response(v.blob, { headers: { 'content-type': v.type ?? '' } }) : undefined; }, keys: async () => [...m.keys()].map((u) => new Request(u)), delete: async (k) => m.delete(url(k)), add: async () => {} };
  };
  return { stores, open, keys: async () => [...stores.keys()], delete: async (n) => stores.delete(n), match: async () => undefined };
}

const SW = readFileSync(path.join(DESKTOP, 'public', 'm', 'sw.js'), 'utf8');
function helper(source) {
  const handlers = {}, caches = fakeCaches(), net = { calls: 0 };
  const self = { location: new URL('https://wrizo.test/m/sw.js'), addEventListener: (n, f) => { handlers[n] = f; }, skipWaiting: async () => {}, clients: { claim: async () => {} } };
  vm.runInNewContext(source, { self, caches, fetch: async () => { net.calls += 1; return new Response('from the network'); }, URL, Response, Request, FormData, console, Math, Date, JSON });
  const post = async (fill) => {
    const body = new FormData();
    fill(body);
    let answer = null;
    handlers.fetch({ request: new Request('https://wrizo.test/m/share', { method: 'POST', body }), respondWith: (p) => { answer = p; } });
    return answer ? await answer : null;
  };
  return { handlers, caches, net, post };
}

const held = await build({ stdin: { contents: "export * from './store/shareHold';", resolveDir: path.join(DESKTOP, 'src'), loader: 'ts' }, bundle: true, write: false, format: 'esm', logLevel: 'silent' }).then((r) => r.outputFiles[0].text).catch((e) => String(e.message));
const load = async (code) => import(`data:text/javascript;base64,${Buffer.from(code).toString('base64')}`).catch(() => ({}));
const taking = await load(held);

const pic = (n) => new File([new Uint8Array([137, 80, 78, 71, n])], `shot ${n}.png`, { type: 'image/png' });
const CASES = [
  ['one picture', (f) => f.append('pictures', pic(1)), { title: '', text: '', url: '', names: ['shot 1.png'] }],
  ['three pictures', (f) => { for (const n of [1, 2, 3]) f.append('pictures', pic(n)); }, { title: '', text: '', url: '', names: ['shot 1.png', 'shot 2.png', 'shot 3.png'] }],
  ['words', (f) => f.append('text', 'The tide turned at noon.\nNobody saw.'), { title: '', text: 'The tide turned at noon.\nNobody saw.', url: '', names: [] }],
  ['a link', (f) => { f.append('title', 'Tide tables'); f.append('url', 'https://example.test/tides?y=1402#noon'); }, { title: 'Tide tables', text: '', url: 'https://example.test/tides?y=1402#noon', names: [] }],
  ['nothing', () => {}, { title: '', text: '', url: '', names: [] }],
];

async function u1(source) {
  const bad = [];
  for (const [name, fill, want] of CASES) {
    const h = helper(source);
    const res = await h.post(fill);
    const cache = [...(h.caches.stores.get('wz-share-hold') ?? new Map()).keys()];
    const meta = cache.find((k) => k.endsWith('/meta'));
    const got = meta ? await (await (await h.caches.open('wz-share-hold')).match(meta)).json() : null;
    const bytes = [];
    for (const f of got?.files ?? []) bytes.push([...new Uint8Array(await (await (await h.caches.open('wz-share-hold')).match(f.key)).arrayBuffer())][4]);
    // SUPERSEDED (Fable, Dec 24: a form sends a line break as CR LF, so that is what is held where the browser or Node keeps the rule; the taking makes it one again, U2), the old line verbatim:
    //   const same = got && got.title === want.title && got.text === want.text && got.url === want.url && JSON.stringify(got.files.map((f) => f.name)) === JSON.stringify(want.names) && bytes.every((b, i) => b === i + 1);
    const same = got && got.title === want.title && got.text.replace(/\r\n/g, '\n') === want.text && got.url === want.url && JSON.stringify(got.files.map((f) => f.name)) === JSON.stringify(want.names) && bytes.every((b, i) => b === i + 1);
    if (!res || res.status !== 303 || res.headers.get('location') !== 'https://wrizo.test/m/#/share' || h.net.calls !== 0 || !same) bad.push({ name, answered: !!res, status: res?.status, to: res?.headers.get('location'), network: h.net.calls, got });
  }
  return bad;
}
async function u2(mod) {
  const h = helper(SW);
  await h.post((f) => { for (const n of [1, 2]) f.append('pictures', pic(n)); });
  await new Promise((r) => setTimeout(r, 5));
  await h.post((f) => f.append('text', 'second\r\nline'));
  const got = (await mod.takeShared?.(h.caches)) ?? null;
  const again = (await mod.takeShared?.(h.caches)) ?? null;
  const left = [...(h.caches.stores.get('wz-share-hold') ?? new Map()).keys()];
  const names = got?.map((s) => s.files.map((f) => f.name));
  return { good: !!got && JSON.stringify(names) === JSON.stringify([['shot 1.png', 'shot 2.png'], []]) && got[1].text === 'second\nline' && got[0].files[0].type === 'image/png' && again.length === 0 && left.length === 0, got: names, again: again?.length, left };
}

const bad = await u1(SW);
ok('U1 the helper answers each share itself, never the network, and holds exactly what came', bad.length === 0, bad);
const two = await u2(taking);
ok('U2 the companion takes it once, whole and in order, and nothing is left held', two.good, two);

const old = helper(SW);
await old.post((f) => f.append('text', 'stale'));
const later = (await taking.takeShared?.(old.caches, Date.now() + 11 * 60 * 1000)) ?? null;
ok('U3 what is older than ten minutes is deleted, not offered', !!later && later.length === 0 && (old.caches.stores.get('wz-share-hold')?.size ?? 0) === 0, { later, left: old.caches.stores.get('wz-share-hold')?.size });

const tidy = helper(SW);
await tidy.post((f) => f.append('text', 'kept while the helper tidies'));
await tidy.caches.open('wrizo-companion-files-v1');
await tidy.caches.open('an-old-cache');
let done = null;
tidy.handlers.activate?.({ waitUntil: (p) => { done = p; } });
await done;
let kept = null;
tidy.handlers.fetch({ request: new Request('https://wrizo.test/m/share'), respondWith: (p) => { kept = p; } });
ok('U4 /m/share is not kept for no signal, and tidying leaves the holding store alone', kept === null && tidy.caches.stores.has('wz-share-hold') && !tidy.caches.stores.has('an-old-cache'), { kept: kept !== null, stores: [...tidy.caches.stores.keys()] });

const passing = SW.replace('event.respondWith(takeIn(req))', 'void 0');
ok('M1 a helper that passes the POST on turns U1 red', passing !== SW && (await u1(passing)).length > 0);
const leaving = held.replace(/await (\w+)\.delete\(/g, 'await (async () => 0)(');
ok('M2 a taking that leaves what it took turns U2 red', leaving !== held && !(await u2(await load(leaving))).good);

const failed = checks.filter((c) => !c).length + (checks.length === 6 ? 0 : 1);
console.log(`\nPHONE-SHARE-IN-UNIT VERIFY: ${failed ? `FAIL - ${failed}/${checks.length} failed` : `PASS (${checks.length} checks)`}`);
process.exit(failed ? 1 : 0);
