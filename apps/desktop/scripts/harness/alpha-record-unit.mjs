// SUPERSEDED IN PART (POLISH, Dec 13: Title Case on buttons, "Download Everything"; Fable, 6:55 am, item 2). The line stood as: 151: ... said.includes('"Download everything"') ... (line number before this header). The live line carries the new word.
// TRUST Q5 - THE ALPHA RECORD, THE APP'S HALF (Nick ruled Q5 A, Dec 1; Fable accepted the plan Dec 2, 10:24 pm): nothing leaves the device without her yes; only door words are ever sent; the card and the switch are hers only if
// she is invited; and the Privacy notice says what the code does. BROWSERLESS: the real store/alphaRecord.ts, alphaDoors.ts, legalText.ts and legalFacts.ts are transpiled and run; fetch and the timer are stand-ins.
//   B1  not on (not invited, not asked, said no): nothing is ever sent
//   B2  on: nothing at once; one request a minute after the first door; never sooner than a minute after the last; at most 100 doors a request
//   B3  the page hidden: what is waiting is sent at once
//   B4  only the listed doors are queued, and the list is the server's list, word for word
//   B5  signing out, or another account signing in, drops what was waiting and what was known; a late answer for the one before is ignored
//   B6  her yes or no is posted as exactly {yes}; what she is told comes from the server; "no" drops the queue before the server answers; a failure says so and changes nothing
//   B7  nothing of it is stored on the device
//   B8  the doors are wired: each rail place when it opens (not when it closes), each New door when it is pressed or opened by key
//   B9  the card and the switch: only for an invited writer; the card never takes focus, links the notice in a new tab and waits while she free-writes; the words are the accepted ones, with no number of writers, and declared
//   B10 the Privacy notice says what is kept, what is not, how to stop it and when it ends, and "no analytics" carries the exception; the table really holds only the door and the day
//   B11 the card names Settings by the rail's own word (a {place} in the sentence), so a theme that calls it something else says that
// Mutants (each asserted to have LANDED and to turn its own check red): MB1 a door noted without her yes; MB2 sent at once; MB3 any word queued; MB4 sign-out keeps the queue; MB5 the notice's section dropped.
// Run: node scripts/harness/alpha-record-unit.mjs   (from apps/desktop)
import fs from 'node:fs';
import { createRequire } from 'node:module';

const doorValue = (f, k) => new RegExp(`export const ${k}(?:: boolean)? = true`).test(fs.readFileSync(new URL(`../../src/${f}`, import.meta.url), 'utf8'));
const DOORS = { '../reorg/backMenu/notesDoor': { NOTES_DOOR_ON: doorValue('reorg/backMenu/notesDoor.ts', 'NOTES_DOOR_ON') }, './fileItDoor': { FILE_IT_ON: doorValue('store/fileItDoor.ts', 'FILE_IT_ON') }, './questionsDoor': { QUESTIONS_ON: doorValue('store/questionsDoor.ts', 'QUESTIONS_ON') } };   // TRUST, Dec 24: the notice reads its two doors; and the third, the three buttons that only ask (Fable, the L119 join)
const require = createRequire(import.meta.url);
const ts = require('typescript');
const lf = (s) => s.split('\r\n').join('\n');
const rd = (url) => (fs.existsSync(url) ? lf(fs.readFileSync(url, 'utf8')) : null);
const srcD = (rel) => rd(new URL(`../../src/${rel}`, import.meta.url));
const srcR = (rel) => rd(new URL(`../../../../${rel}`, import.meta.url));
const TS_OPTS = { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } };
function load(text, stubs = {}) {
  const out = ts.transpileModule(text, TS_OPTS).outputText;
  const m = { exports: {} };
  new Function('require', 'module', 'exports', out)((p) => { if (p in stubs) return stubs[p]; throw new Error('unstubbed import ' + p); }, m, m.exports);
  return m.exports;
}
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail });
const J = (v) => JSON.stringify(v);
const tick = async () => { for (let i = 0; i < 8; i++) await Promise.resolve(); };

// a stand-in server and clock
function rig(state = { invited: true, asked: true, on: true }, { failConsent = false, holdLoad = false } = {}) {
  const sent = []; let now = 0; const timers = new Map(); let id = 0; let server = { ...state }; let release = null;
  const reply = (body, okv = true) => ({ ok: okv, status: okv ? 200 : 500, json: async () => body });
  const deps = {
    fetch: async (url, init = {}) => {
      sent.push({ url, method: init.method ?? 'GET', body: init.body ? JSON.parse(init.body) : null, init, at: now });
      if (url === '/api/alpha') { if (holdLoad) await new Promise((r) => { release = r; }); return reply({ ...server }); }
      if (url === '/api/alpha/consent') { if (failConsent) return reply({}, false); server = { invited: true, asked: true, on: JSON.parse(init.body).yes }; return reply({ ...server }); }
      return reply({});
    },
    setTimer: (fn, ms) => { id += 1; timers.set(id, { fn, due: now + ms }); return id; },
    clearTimer: (h) => { timers.delete(h); },
  };
  const advance = async (ms) => {
    const end = now + ms;
    for (;;) {
      const next = [...timers].filter(([, t]) => t.due <= end).sort((a, b) => a[1].due - b[1].due)[0];
      if (!next) break;
      timers.delete(next[0]); now = next[1].due; next[1].fn(); await tick();
    }
    now = end; await tick();
  };
  return { deps, sent, advance, events: () => sent.filter((s) => s.url === '/api/alpha/events'), release: () => release && release(), setServer: (s) => { server = s; } };
}

const recordSrc = srcD('store/alphaRecord.ts'); const doorsSrc = srcD('store/alphaDoors.ts');
const factsSrc = srcD('store/legalFacts.ts'); const textSrc = srcD('store/legalText.ts');
const react = { useSyncExternalStore: () => null };
let Doors = null;
const mk = (text) => load(text, { react, './alphaDoors': Doors, './legalRoutes': load(srcD('store/legalRoutes.ts')) });
let R0 = null; let loadError = '';
try { Doors = load(doorsSrc); R0 = mk(recordSrc); } catch (e) { loadError = String(e.message).slice(0, 160); }

const LABELS = {
  B1: 'B1 not on: nothing is ever sent',
  B2: 'B2 on: once a minute at most, 100 doors at most',
  B3: 'B3 the page hidden: what is waiting goes at once',
  B4: 'B4 only the listed doors, the same list as the server',
  B5 : 'B5 sign-out or another account drops everything',
  B6: 'B6 yes or no is posted as {yes}; no drops the queue; a failure changes nothing',
};

async function suite(M) {
  const out = {};
  const run = async (k, fn) => { try { out[k] = await fn(); } catch (e) { out[k] = { pass: false, detail: 'THREW ' + String(e.message).slice(0, 160) }; } };
  const start = async (state, opts) => { const r = rig(state, opts); const s = M.createAlphaStore(r.deps); s.signIn('u1'); await tick(); return { r, s }; };
  await run('B1', async () => {
    const got = [];
    for (const st of [{ invited: false, asked: false, on: false }, { invited: true, asked: false, on: false }, { invited: true, asked: true, on: false }]) {
      const { r, s } = await start(st); s.note('new:blank'); s.note('rail:trash'); s.hidden(); await r.advance(600_000); got.push(r.events().length);
    }
    const out0 = rig(); const s0 = M.createAlphaStore(out0.deps); s0.note('new:blank'); s0.hidden(); await out0.advance(600_000);
    const { r, s } = await start(); s.note('new:blank'); await r.advance(61_000);   // and with her yes it does send, so the zeros above mean something
    return { pass: got.every((n) => n === 0) && out0.sent.length === 0 && r.events().length === 1, detail: J({ got, signedOut: out0.sent.length, whenOn: r.events().length }) };
  });
  await run('B2', async () => {
    const { r, s } = await start();
    s.note('new:blank'); s.note('rail:plan'); const atOnce = r.events().length;
    await r.advance(59_000); const before = r.events().length;
    await r.advance(2_000); const first = r.events().map((e) => e.body);
    s.note('rail:trash'); await r.advance(59_000); const soon = r.events().length;
    await r.advance(2_000); const gap = r.events().length === 2 ? r.events()[1].at - r.events()[0].at : null;
    for (let i = 0; i < 250; i++) s.note('rail:journal'); await r.advance(300_000);
    const sizes = r.events().map((e) => e.body.doors.length);
    const gaps = r.events().slice(1).map((e, i) => e.at - r.events()[i].at);
    const shape = r.events().every((e) => e.method === 'POST' && J(Object.keys(e.body)) === J(['doors']) && e.init.keepalive === true);
    return { pass: atOnce === 0 && before === 0 && J(first) === J([{ doors: ['new:blank', 'rail:plan'] }]) && soon === 1 && gap >= 60_000 && sizes.every((n) => n <= 100) && gaps.every((g) => g >= 60_000) && shape, detail: J({ atOnce, before, first, soon, gap, sizes, gaps, shape }) };
  });
  await run('B3', async () => {
    const { r, s } = await start(); s.note('new:work'); s.hidden(); await tick(); const now = r.events().length; await r.advance(120_000); s.hidden(); await tick();
    return { pass: now === 1 && r.events().length === 1, detail: J({ now, after: r.events().length }) };
  });
  await run('B4', async () => {
    const { r, s } = await start();
    for (const d of ['new:guide', 'My secret chapter title', 'rail:../x', '', 'NEW:BLANK', 'rail:theme']) s.note(d);
    await r.advance(61_000);
    const doors = r.events()[0]?.body.doors;
    const server = /ALPHA_DOORS = \[([\s\S]*?)\]/.exec(srcR('apps/server/src/alphaDoors.ts') || '')?.[1].match(/'[^']+'/g)?.map((x) => x.slice(1, -1)) ?? [];
    const same = J([...Doors.ALPHA_DOORS]) === J(server) && server.every((d) => /^(new|rail):[a-z-]+$/.test(d));
    return { pass: J(doors) === J(['new:guide', 'rail:theme']) && same, detail: J({ doors, same, n: server.length }) };
  });
  await run('B5', async () => {
    const a = await start(); a.s.note('new:blank'); a.s.signIn(null); await a.r.advance(600_000); a.s.hidden(); await tick();
    const afterOut = { events: a.r.events().length, state: a.s.get() };
    const b = await start(); b.s.note('new:blank'); b.r.setServer({ invited: false, asked: false, on: false }); b.s.signIn('u2'); await tick(); await b.r.advance(600_000);
    const c = rig({ invited: true, asked: true, on: true }, { holdLoad: true }); const sc = M.createAlphaStore(c.deps); sc.signIn('u1'); await tick(); sc.signIn(null); c.release(); await tick();
    return { pass: afterOut.events === 0 && !afterOut.state.invited && !afterOut.state.on && b.r.events().length === 0 && !b.s.get().on && !sc.get().invited, detail: J({ afterOut, other: b.r.events().length, late: sc.get() }) };
  });
  await run('B6', async () => {
    const a = await start({ invited: true, asked: false, on: false }); const y = await a.s.answer(true); const sa = a.s.get();
    const post = a.r.sent.find((x) => x.url === '/api/alpha/consent');
    const b = await start(); b.s.note('new:blank'); const pending = b.s.answer(false); const during = b.s.get().on; b.s.note('rail:trash'); b.s.hidden(); await pending; await b.r.advance(600_000);
    const c = await start({ invited: true, asked: false, on: false }, { failConsent: true }); const f = await c.s.answer(true);
    return { pass: y === 'ok' && sa.asked && sa.on && J(post.body) === J({ yes: true }) && post.method === 'POST' && during === false && b.r.events().length === 0 && f === 'failed' && !c.s.get().on && !c.s.get().asked, detail: J({ y, sa, during, sentAfterNo: b.r.events().length, f, c: c.s.get() }) };
  });
  return out;
}

const NEW_KEYS = ['alphaCardAsk', 'alphaCardYes', 'alphaCardNo', 'alphaCardFailed', 'settingsShareDoors', 'settingsShareDoorsNote'];
const CARD = 'Help us learn how Wrizo is used? You are one of the invited writers. If you say yes, Wrizo notes which doors you open, and on which days, so we can see what helps and what gets in the way. It never notes what you write or the names of anything you make. You can turn this off in Settings at any time, and that deletes what we have. When the Alpha ends, all of it is deleted.';

// the notice, run from its real text
function notice(text) {
  const F = load(factsSrc); const T = load(text, { './legalFacts': F, ...DOORS });
  const section = T.PRIVACY.sections.find((s) => s.heading === 'The Alpha record');
  const said = section ? section.body.join('\n') : '';
  const all = [...T.PRIVACY.intro, ...T.PRIVACY.sections.flatMap((s) => s.body)].join('\n');
  const w = {
    section: !!section,
    asksFirst: /asks you once/.test(said) && /Nothing is noted unless you say yes/.test(said),
    what: /which door it was and the day/.test(said) && /side rail/.test(said) && /something new/.test(said),
    never: /never keep your words, a title, the name of anything you make, or anything about your device in this record/.test(said),
    stop: said.includes('"Share which doors I open"') && /Turning it off deletes what we have, at once/.test(said),
    end: /When the Alpha ends, all of it is deleted/.test(said) && said.includes('"Download Everything"') && /removed when your account is removed/.test(said),
    // PARKED (Dec 30: the dashboard goes live, Nick 4:49 pm), the old line verbatim:
    //   exception: /no analytics except the Alpha record described below/.test(all) && !/no analytics, and/.test(all),
    exception: /no analytics except those totals and the Alpha record described below/.test(all) && !/no analytics, and/.test(all),
    // PARKED (Dec 4: the notice changed again when Nick ruled DeepSeek named), the old line verbatim:
    //   dated: T.PRIVACY.updated === 'Last changed: December 3, 2026',
    // SUCCESSOR:
    // PARKED (Dec 6: the notice gained the sentence about words written before signing in), the Dec 4 line verbatim:
    //   dated: T.PRIVACY.updated === 'Last changed: December 4, 2026',
    // SUCCESSOR:
    // PARKED (Dec 15: the notice gained sentences 4, 6 and 7, Nick's yes of 2:03 pm), the Dec 6 line verbatim:
    //   dated: T.PRIVACY.updated === 'Last changed: December 6, 2026',
    // SUCCESSOR:
    // PARKED (Dec 16: Studio's sentence 12 goes up in train two, and the date moves with it; Fable, Dec 16, 4:14 am), the Dec 15 line verbatim:
    //   dated: T.PRIVACY.updated === 'Last changed: December 15, 2026',
    // SUCCESSOR:
  // SUPERSEDED (TRUST, Dec 23: the Continuity Check turns on; the notice is dated December 24). The original, verbatim:
  //>dated: T.PRIVACY.updated === 'Last changed: December 16, 2026',
    // SUCCESSOR (CHAT 1, Dec 31, at L134; the old line, verbatim):
    //> dated: T.PRIVACY.updated === 'Last changed: December 24, 2026',
    // SUCCESSOR (Fable, Jan 1, L138: the day moves with every release that changes the notice, so the check reads the one place it is written; the old line, verbatim):
    //> dated: T.PRIVACY.updated === 'Last changed: December 31, 2026',
    dated: /^Last changed: [A-Z][a-z]+ \d{1,2}, 20\d\d$/.test(T.PRIVACY.updated) && new Date(`${T.PRIVACY.updated.slice(14)} 12:00 UTC`).toISOString().slice(0, 10) >= '2026-12-31',
  };
  return { pass: Object.values(w).every(Boolean), detail: J(w) };
}

if (!R0) {
  for (const n of Object.values(LABELS)) ok(n, false, 'store/alphaDoors.ts or alphaRecord.ts missing: ' + loadError);
  for (const n of ['B7 nothing stored on the device', 'B8 the doors are wired', 'B9 the card and the switch', 'B10 the notice says what the code does', 'B11 the card takes the rail\'s own word for Settings', 'MB1 (mutant) a door noted without her yes (LANDED)', 'MB2 (mutant) sent at once (LANDED)', 'MB3 (mutant) any word queued (LANDED)', 'MB4 (mutant) sign-out keeps the queue (LANDED)', 'MB5 (mutant) the notice\'s section dropped (LANDED)']) ok(n, false, 'files missing');
} else {
  const R = await suite(R0);
  for (const k of Object.keys(LABELS)) ok(LABELS[k], R[k].pass, R[k].detail);

  const stored = /localStorage|sessionStorage|indexedDB|document\.cookie/.test(recordSrc + (srcD('components/AlphaCard.tsx') || ''));
  ok('B7 nothing of it is stored on the device', !stored, J({ stored }));

  const rail = srcD('reorg/ReorgRail.tsx') || ''; const doors = srcD('reorg/doors/NewDoors.tsx') || ''; const doorData = srcD('reorg/doors/doorData.ts') || '';
  const newIds = /DOORS: readonly DoorId\[\] = \[([^\]]*)\]/.exec(doorData)?.[1].match(/'[^']+'/g)?.map((x) => 'new:' + x.slice(1, -1)) ?? [];
  const listNew = [...Doors.ALPHA_DOORS].filter((d) => d.startsWith('new:'));
  const railIds = [...Doors.ALPHA_DOORS].filter((d) => d.startsWith('rail:')).map((d) => d.slice(5));
  const wired = {
    sameNew: J(newIds) === J(listNew),
    railIdsExist: railIds.every((id) => new RegExp(`id: '${id}'`).test(rail)),
    railBoth: (rail.match(/if \(open !== d\.id\) noteDoor\(`rail:\$\{d\.id\}`\)/g) || []).length === 1 && /if \(open !== f\.id\) noteDoor\(`rail:\$\{f\.id\}`\)/.test(rail),
    newPress: /const press = \(d: DoorId\) => \{\n\s*if \(!isListed\(d\) \|\| open !== d\) noteDoor\(`new:\$\{d\}`\);/.test(doors),
    newKey: /if \(open !== d\) noteDoor\(`new:\$\{d\}`\); openDoor\(d\)/.test(doors),
  };
  ok('B8 the doors are wired: a rail place when it opens, a New door when pressed or opened by key', Object.values(wired).every(Boolean), J(wired));

  const app = srcD('App.tsx') || ''; const card = srcD('components/AlphaCard.tsx') || ''; const panel = srcD('components/cascade/SettingsPanel.tsx') || '';
  const shows = [
    R0.showAlphaCard({ invited: true, asked: false, on: false }, '/page/x'),
    R0.showAlphaCard({ invited: true, asked: true, on: false }, '/page/x'),
    R0.showAlphaCard({ invited: false, asked: false, on: false }, '/page/x'),
    R0.showAlphaCard({ invited: true, asked: false, on: false }, '/'),
    R0.showAlphaCard({ invited: true, asked: false, on: false }, '/privacy'),
  ];
  const wchrome = srcD('store/lexicon/canonical/chrome.ts') || ''; const terms = srcD('store/lexicon/terms.ts') || ''; const declared = srcR('docs/cleanup/c13-10c-new.txt') || '';
  const word = (k) => new RegExp(`^\\s*${k}:\\s*'((?:[^'\\\\]|\\\\.)*)',?\\s*$`, 'm').exec(wchrome)?.[1];
  const c = {
    shows: J(shows) === J([true, false, false, false, false]),
    mounted: /<AlphaCard \/>/.test(app),
    noFocus: !/autoFocus|\.focus\(/.test(card) && /onMouseDown=\{\(e\) => e\.preventDefault\(\)\}/.test(card) && /aria-modal="false"/.test(card),
    link: /href="#\/privacy" target="_blank" rel="noopener"/.test(card),
    quiet: /useWriteQuiet\(\)/.test(card),
    portal: /createPortal\(/.test(card),
    switchOnlyInvited: /\{alpha\.invited && \(/.test(panel) && /role="switch" data-share-doors aria-checked=\{alpha\.on \? 'true' : 'false'\}/.test(panel),
    words: (word('alphaCardAsk') || '').replace('{place}', 'Settings') === CARD && word('alphaCardYes') === 'Yes, help' && word('alphaCardNo') === 'No thanks' && word('settingsShareDoors') === 'Share which doors I open',
    noNumber: !/twelve|\b12\b|one of (a )?few/i.test(word('alphaCardAsk') || ''),
    declared: NEW_KEYS.every((k) => new RegExp(`'${k}'`).test(terms) && !!word(k) && new RegExp(`^${k}=`, 'm').test(declared)),
  };
  ok('B9 the card and the switch: invited only, no focus taken, the accepted words with no number, declared', Object.values(c).every(Boolean), J(c));
  // B11: the card names Settings by the rail's own word, whatever a theme calls it (flux-v2 LX2b found the word written into the sentence)
  const place = {
    slot: (word('alphaCardAsk') || '').split('{place}').length === 2 && !/settings/i.test(word('alphaCardAsk') || 'settings'),
    filled: /t\('alphaCardAsk'\)\.replace\('\{place\}', \(\) => t\('stripSettings'\)\)/.test(card),
  };
  ok('B11 the card takes the rail\'s own word for Settings', Object.values(place).every(Boolean), J(place));

  const migrate = srcR('apps/server/src/migrate.ts') || '';
  const table = /create table if not exists alpha_events \(([\s\S]*?)\n\s*\)[`;]/.exec(migrate)?.[1] ?? '';
  const only = J(table.split('\n').map((l) => l.trim().split(' ')[0]).filter(Boolean)) === J(['id', 'user_id', 'door', 'at']) && /\bat date not null/.test(table);
  const n = notice(textSrc);
  ok('B10 the notice says what is kept, what is not, how to stop and when it ends; the table holds only the door and the day', n.pass && only, `${n.detail} table ${only}`);

  const mut = async (name, from, to, key) => {
    if (!recordSrc.includes(from)) { ok(name, false, 'mutation point not found: ' + from.slice(0, 60)); return; }
    const RM = await suite(mk(recordSrc.split(from).join(to)));
    ok(name, RM[key] && RM[key].pass === false, J({ turnedRed: key, detail: String(RM[key] && RM[key].detail).slice(0, 120) }));
  };
  await mut('MB1 (mutant) a door is noted without her yes: B1 turns red (LANDED)', '!state.on || ', '', 'B1');
  await mut('MB2 (mutant) doors are sent at once: B2 turns red (LANDED)', 'ALPHA_SEND_EVERY_MS);', '0);', 'B2');
  await mut('MB3 (mutant) any word is queued: B4 turns red (LANDED)', '!listed.has(door)', 'door.length === 0', 'B4');
  await mut('MB4 (mutant) sign-out keeps the queue and the state: B5 turns red (LANDED)', 'drop(); set(NONE);', '', 'B5');
  const cut = textSrc.replace("heading: 'The Alpha record'", "heading: 'Something else'");
  ok('MB5 (mutant) the notice\'s section is dropped: B10 turns red (LANDED)', cut !== textSrc && notice(cut).pass === false, '');
}

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.detail ? `  [${String(c.detail).slice(0, 320)}]` : ''}`);
const passed = checks.filter((c) => c.pass).length;
console.log(passed === checks.length ? `\nALPHA-RECORD-UI VERIFY: PASS (${checks.length} checks)` : `\nALPHA-RECORD-UI VERIFY: FAIL - ${checks.length - passed}/${checks.length} failed`);
process.exit(passed === checks.length ? 0 : 1);
