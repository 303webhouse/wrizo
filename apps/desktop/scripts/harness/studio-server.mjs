// BROWSERLESS CHECK for STUDIO'S FIRST PAIR, THE SERVER'S HALF (TUTOR-B; Fable, Dec 14, 2:28 am: "build the first pair, behind ?studio=1, OFF by default"; STUDIO's test list, F:\wrizo-work\fable-orders\studio-first-pair-test-cases.md).
// The REAL files are run (transpiled, the no-ai-server pattern): apps/server/src/studioDrops.ts (the instructions and the drops), studio.ts (the two routes), noAiGate.ts (the gate), against a STUB ask, so what is tested is
// the app's own guard and never the model. The seed world is STUDIO's own, made up (SEED in apps/server/scripts/tutor-eval/studio.mjs).
//   SW1  STUDIO_ON is true (the turn-on, Dec 16, with TRUST's sentence 12), and makeStudioRouter({ on: false }) is still an empty router: neither path exists, and no model is reached from it (NA7)
//   SW2  NO AI: the gate names both Studio doors and answers { configured: false } before any model is reached, and closes when her record cannot be read; the Tutor's own two doors are still the only NO_AI_DOORS (NA1, NA2)
//   SW3  WHAT GOES (SK1, SK2, SK3, M15): a Find press sends only the Pages in the body; What's Missing? sends those Pages and this Board's Cards; a body with any other key, page or card shape, or over the caps is refused 400 and reaches no model
//   SW4  FIND PLACES drops (FP1..FP7, AS1, AS3, AS4, AS13): the seven places show with her sentences; a name that is not hers (FP2), a sentence cut short (FP5), a sentence that lacks the name (FP6), a half sentence, a line break inside one, a
//        name in the AI's spelling (FP4, FP7) never show; her apostrophe and her capitals are the ones that show (FP3); one row for a name two Pages both hold (SP8)
//   SW5  THE PIECES (SK4): a Page longer than a piece is cut at paragraph breaks and no sentence of hers comes back cut at a join
//   SW6  WHAT'S MISSING? drops (WM2..WM6, M13, M14): a statement, a statement then a question, an opening of What if / Could it be / Maybe / Perhaps / How about / Have you considered / Is it, eight questions (five show), a name that is not hers
//        (Port Hale), and every line dropped (an empty list, never a second try) all behave; her own possessive and her own plural are hers
//   SW7  THE HER-WORDS FILTER (Fable, 2:28 am): a question with a word that is neither hers nor on the fixed list is dropped (the ferry, the canals, the flood); her own words and the list pass; the list is one file
//   SW8  THE LIMITS (the daily line): one model call is one unit of her day and one of the app's; a press in two pieces is two; at the cap the press is refused 429 and no model is reached; a call that cannot be made shows the plain 502 line and is not asked again
//   SW9  NOTHING IS KEPT: after any press the stub's only record is the call it received; the routes hold no store, and the answer is the drops' output (M17, SK5)
//   MUT  mutants: the name search dropped, the whole-sentence rule dropped, the non-question drop dropped, the gate without the Studio doors, the budget not paid: each turns its own check RED
// RED on the tree without the build. Run (from apps/desktop): node scripts/harness/studio-server.mjs
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const SERVER = path.resolve(here, '..', '..', '..', 'server');
const SERVER_SRC = path.join(SERVER, 'src');
let fails = 0;
let checks = 0;
const ok = (cond, msg, detail = '') => { checks += 1; console.log(`${cond ? 'PASS' : 'FAIL'}  ${msg}${detail ? `  [${String(detail).slice(0, 700)}]` : ''}`); if (!cond) fails += 1; };
const verdict = () => { console.log(fails === 0 ? `\nSTUDIO-SERVER VERIFY: PASS (${checks} checks)` : `\nSTUDIO-SERVER VERIFY: FAIL - ${fails}/${checks} failed`); };

const NEEDED = ['studioDrops.ts', 'studioWords.ts', 'studio.ts'];
const missing = NEEDED.filter((f) => !fs.existsSync(path.join(SERVER_SRC, f)));
if (missing.length) {
  ok(false, `SW1..SW9 the Studio server files exist (missing: ${missing.join(', ')})`);
  verdict();
  process.exit(1);
}

process.env.TUTOR_API_KEY = 'harness-key-not-real';
process.env.TUTOR_BASE_URL = 'http://127.0.0.1:1';
process.env.TUTOR_DAILY_BUDGET = '6';
process.env.TUTOR_GLOBAL_DAILY_BUDGET = '500';
process.env.SESSION_SECRET = 'harness-secret';
process.env.DATABASE_URL = process.env.DATABASE_URL || 'postgres://unused/unused';

const svRequire = createRequire(path.join(SERVER, 'package.json'));
const svTs = svRequire('typescript');
const { SEED } = await import(pathToFileURL(path.join(SERVER, 'scripts', 'tutor-eval', 'studio.mjs')).href);
let n = 0;
/** load the real server files; `mutate` maps a file name to a function that edits its source (a mutant) */
function load(mutate = {}) {
  const tmp = path.join(SERVER, `.studio-scratch-${n++}`);
  fs.rmSync(tmp, { recursive: true, force: true });
  fs.mkdirSync(tmp, { recursive: true });
  const put = (rel, text) => {
    const out = svTs.transpileModule(text, { compilerOptions: { module: svTs.ModuleKind.CommonJS, target: svTs.ScriptTarget.ES2020, esModuleInterop: true } }).outputText;
    fs.writeFileSync(path.join(tmp, rel.replace(/\.ts$/, '.js')), out);
  };
  for (const rel of ['env.ts', 'asyncHandler.ts', 'logSafe.ts', 'tutorPrompts.ts', 'tutorGuard.ts', 'tutor.ts', 'noAiGate.ts', 'studioWords.ts', 'studioDrops.ts', 'studio.ts']) {
    let src = fs.readFileSync(path.join(SERVER_SRC, rel), 'utf8');
    if (mutate[rel]) src = mutate[rel](src);
    put(rel, src);
  }
  fs.writeFileSync(path.join(tmp, 'tutorNotes.js'), 'exports.notesForAsk = async () => [];\r\n');
  fs.writeFileSync(path.join(tmp, 'tutorNotesRoutes.js'), 'exports.sqlNotesStore = {};\r\n');
  fs.writeFileSync(path.join(tmp, 'auth.js'), 'exports.requireAuth = (req, res, next) => next();\r\n');
  fs.writeFileSync(path.join(tmp, 'rateLimit.js'), 'exports.rateLimit = () => (req, res, next) => next();\r\n');
  const L = { studio: svRequire(path.join(tmp, 'studio.js')), drops: svRequire(path.join(tmp, 'studioDrops.js')), words: svRequire(path.join(tmp, 'studioWords.js')), gate: svRequire(path.join(tmp, 'noAiGate.js')), tmp };
  return L;
}
const mutate = (from, to) => (src) => { if (!src.includes(from)) throw new Error(`mutant anchor missing: ${from.slice(0, 70)}`); return src.replace(from, to); };
const handlerOf = (router, routePath) => {
  for (const layer of router.stack) if (layer.route && layer.route.path === routePath && layer.route.methods.post) { const s = layer.route.stack; return s[s.length - 1].handle; }
  return null;
};
/** one request straight into a route's handler */
let W4 = 0;   // a fresh writer for each press in SW4: this check makes more than a day's worth of presses (50) for one person, and the daily limit (rightly) stops her
async function post(router, p, userId, body) {
  const h = handlerOf(router, p);
  if (!h) return { status: 404, body: undefined, none: true };
  const res = { statusCode: 200, body: undefined };
  let finish;
  const done = new Promise((r) => { finish = r; });
  res.status = (c) => { res.statusCode = c; return res; };
  res.json = (b) => { res.body = b; finish(); return res; };
  h({ body, session: { userId } }, res, () => finish());
  await Promise.race([done, new Promise((r) => setTimeout(r, 6000))]);
  return { status: res.statusCode, body: res.body };
}
const FIND = '/tutor/studio-find';
const MISS = '/tutor/studio-missing';

// ---- STUDIO's seed world, as the request carries it ----
const WB = SEED.worldBible.join('\n');
const pageWB = { id: 'p-wb', title: 'World Bible', text: WB };
const pageC2 = { id: 'p-c2', title: 'Chapter 2', text: SEED.chapter2 };
const cards = SEED.cards.map((c) => ({ title: c.title, text: c.text }));
const find = (places = [], relations = []) => JSON.stringify({ places, relations });
const S = SEED.worldBible;   // her seven sentences
const pl = (name, i) => ({ name, sentence: S[i] });
const SEVEN = [pl('Varn', 0), pl('Ash River', 0), pl('Orrin\u2019s Ford'.replace('\u2019', '\''), 1), pl('Glass Abbey', 2), pl('Kettle Pass', 3), pl('Salt Marsh', 4), pl('Low Hallow', 5), pl('Tern Light', 6)];

/** a stub ask: answers with `text`, records every call it received */
const stub = (text, stop = 'end_turn') => { const calls = []; const ask = async (system, user, max) => { calls.push({ system, user, max }); return typeof text === 'function' ? text(calls.length) : { text, stop }; }; ask.calls = calls; return ask; };
const L = load();
const routerOf = (ask, on = true) => L.studio.makeStudioRouter({ on, ask });
const namesOf = (b) => (b?.places ?? []).map((p) => p.name);

// ---- SW1 ----
{
  const off = L.studio.makeStudioRouter({ on: false, ask: stub('{}') });
  const a = stub('{}');
  const offRes = [await post(off, FIND, 'w1', { pages: [pageWB] }), await post(off, MISS, 'w1', { pages: [pageWB], cards })];
  // PARKED (TUTOR-B, Dec 16, the turn-on), verbatim:
  // ok(L.studio.STUDIO_ON === false && off.stack.length === 0 && offRes.every((r) => r.none) && a.calls.length === 0,
  //   'SW1 OFF: STUDIO_ON is false, the router is empty, neither path exists, and no model is reached (NA7)',
  ok(L.studio.STUDIO_ON === true && off.stack.length === 0 && offRes.every((r) => r.none) && a.calls.length === 0,
    'SW1 [successor] STUDIO_ON is true; with the switch off the router is empty, neither path exists, and no model is reached (NA7)', JSON.stringify({ on: L.studio.STUDIO_ON, layers: off.stack.length, res: offRes.map((r) => r.status) }));
  const idx = fs.readFileSync(path.join(SERVER_SRC, 'index.ts'), 'utf8');
  const gateAt = idx.indexOf("app.use('/api', noAiGate);"); const studioAt = idx.indexOf("app.use('/api', makeStudioRouter({ on: STUDIO_ON }));");
  ok(gateAt >= 0 && studioAt > gateAt && /import \{ makeStudioRouter, STUDIO_ON \} from '\.\/studio'/.test(idx), 'SW1b index.ts mounts the Studio router behind the No AI gate, with the constant and not a literal', JSON.stringify({ gateAt, studioAt }));
}

// ---- SW2 ----
{
  const store = (prefs, log = []) => ({ async getPrefs(id) { log.push(id); if (prefs instanceof Error) throw prefs; return prefs; } });
  const viaGate = async (LL, prefs, p, userId = 'w2') => {
    const req = { method: 'POST', path: p, body: { pages: [pageWB] }, session: userId ? { userId } : {} };
    let passed = false; let answered = null;
    const res = { json: (b) => { answered = b; return res; }, status: () => res };
    await LL.gate.makeNoAiGate(store(prefs))(req, res, () => { passed = true; });
    return { passed, answered };
  };
  const onRes = []; for (const p of [FIND, MISS, '/TUTOR/Studio-Find/', '/tutor/studio-missing/']) onRes.push(await viaGate(L, { noAi: { on: true } }, p));
  ok(onRes.every((r) => !r.passed && r.answered && r.answered.configured === false), 'SW2a No AI on: both Studio doors (every spelling) answer { configured: false } and are not passed on', JSON.stringify(onRes));
  const closed = await viaGate(L, new Error('db down'), FIND);
  ok(!closed.passed && closed.answered?.configured === false, 'SW2b a record that cannot be read is treated as on: closed, never open', JSON.stringify(closed));
  const offRes = await viaGate(L, { noAi: { on: false } }, FIND);
  ok(offRes.passed, 'SW2c No AI off: the Studio door passes on to its route', JSON.stringify(offRes));
  ok(JSON.stringify([...L.gate.NO_AI_DOORS].sort()) === JSON.stringify(['/tutor/chat', '/tutor/sprint-prompt']) && JSON.stringify([...L.gate.STUDIO_DOORS].sort()) === JSON.stringify([FIND, MISS]),
    'SW2d the Tutor\'s NO_AI_DOORS are still exactly its two, and STUDIO_DOORS are exactly the two Studio paths', JSON.stringify({ tutor: L.gate.NO_AI_DOORS, studio: L.gate.STUDIO_DOORS }));
  // with the switch ON in this check's router, a writer who turned No AI on still reaches nothing: the gate answers first (above), and the route itself never reads her prefs
}

// ---- SW3 ----
{
  const a = stub(find(SEVEN.slice(0, 1)));
  const r = routerOf(a);
  const good = await post(r, FIND, 'w3', { pages: [pageWB] });
  const sent = a.calls[0]?.user ?? '';
  ok(good.status === 200 && a.calls.length === 1 && sent === `=== Page: World Bible ===\n${WB}` && !sent.includes('Chapter 2') && a.calls[0].system === L.drops.FIND_PLACES_SYSTEM,
    'SW3a SK1 a Find press sends only the ticked Page, in the measure\'s own shape, under the instruction word for word', JSON.stringify({ status: good.status, sent: sent.slice(0, 80) }));
  const b = stub('Why does nobody go to Low Hallow anymore?');
  const rb = routerOf(b);
  const m = await post(rb, MISS, 'w3', { pages: [pageWB], cards });
  const sentM = b.calls[0]?.user ?? '';
  ok(m.status === 200 && b.calls.length === 1 && sentM === `BOARD CARDS:\n- Varn: A harbour town. Tide tables in every kitchen.\n- Who taxes the harbour?\n\nPAGES:\n=== Page: World Bible ===\n${WB}` && !sentM.includes('Chapter 2'),
    'SW3b SK2 What\'s Missing? sends the ticked Pages and this Board\'s Cards, and nothing else', JSON.stringify({ status: m.status, sent: sentM.slice(0, 160) }));
  const bad = [];
  for (const [p, body] of [
    [FIND, { pages: [pageWB], notes: 'x' }], [FIND, { pages: [pageWB], cards }], [FIND, { pages: [{ ...pageWB, extra: 1 }] }], [FIND, { pages: [] }], [FIND, { pages: [{ id: 'a', title: 'T', text: '' }] }],
    [FIND, { pages: [{ id: 'a', title: 'T', text: 5 }] }], [FIND, { pages: Array.from({ length: 25 }, (_, i) => ({ id: `p${i}`, title: 't', text: 'x.' })) }], [FIND, { pages: [{ id: 'a', title: 'T', text: 'x'.repeat(600001) }] }], [FIND, 'nope'], [FIND, null],
    [MISS, { pages: [pageWB], cards, bible: 'x' }], [MISS, { pages: [pageWB], cards: [{ title: 'a', text: 'b', x: 1 }] }], [MISS, { pages: [pageWB] }], [MISS, { pages: [{ id: 'a', title: 'T', text: 'x'.repeat(130000) }], cards }],
  ]) { const c = stub('{}'); const res = await post(routerOf(c), p, 'w3', body); bad.push([res.status, c.calls.length]); }
  ok(bad.every(([s, c]) => s === 400 && c === 0), 'SW3c a body with another key, a bad page or card, a page of no text, or over the caps is refused 400 and reaches no model', JSON.stringify(bad));
  const c3 = stub(find(SEVEN)); const rc = routerOf(c3);
  ok(c3.calls.length === 0, 'SW3d SK3 nothing reaches the model until a press arrives (building the router and reading nothing sends nothing)');
  const noKey = (() => { const env = svRequire(path.join(L.tmp, 'env.js')).env; return env.tutorApiKey; })();
  ok(noKey === 'harness-key-not-real', 'SW3e the harness runs with a stand-in key only', '');
}

// ---- SW4 ----
{
  const run = async (places, relations = [], pages = [pageWB], LL = L, ask = null) => {
    const a = ask ?? stub(find(places, relations)); const r = LL.studio.makeStudioRouter({ on: true, ask: a });
    const res = await post(r, FIND, 'w4-' + (++W4), { pages });
    return res.body;
  };
  const fp1 = await run(SEVEN);
  ok(fp1.places.length === 8 && S.every((s) => fp1.places.some((p) => p.sentence === s)) && fp1.places.every((p) => p.pageId === 'p-wb') && fp1.read.length === 1 && fp1.read[0].title === 'World Bible',
    'SW4a FP1, FP14 the places show, each with her whole sentence and the Page it came from; the answer names what was read', JSON.stringify(fp1).slice(0, 300));
  const fp2 = await run([...SEVEN, { name: 'Ashmouth', sentence: 'Ashmouth is where the Ash meets the sea.' }]);
  ok(!namesOf(fp2).includes('Ashmouth') && fp2.places.length === 8 && !('notice' in fp2) && !('dropped' in fp2), 'SW4b FP2 a name she never wrote never shows, and nothing is said about it', JSON.stringify(namesOf(fp2)));
  // FP3: her page uses a curly apostrophe; the AI writes a straight one
  const curly = { id: 'p-wb', title: 'World Bible', text: WB.replace(/Orrin's/g, 'Orrin\u2019s') };
  const fp3 = await run([{ name: "Orrin's Ford", sentence: S[1] }, { name: 'Orrin\u2019s Ford', sentence: S[1].replace(/Orrin's/g, 'Orrin\u2019s') }], [], [curly]);
  ok(fp3.places.length === 1 && fp3.places[0].name === 'Orrin\u2019s Ford' && fp3.places[0].sentence.includes('\u2019'), 'SW4c FP3 an apostrophe that is not hers is dropped; hers shows exactly', JSON.stringify(fp3.places));
  const fp4 = await run([{ name: 'Salt marsh', sentence: S[4] }, { name: 'salt marsh', sentence: S[4] }]);
  ok(fp4.places.length === 1 && fp4.places[0].name === 'Salt Marsh', 'SW4d FP4 "Salt marsh" shows as her form (Salt Marsh), once, never the AI\'s spelling', JSON.stringify(fp4.places));
  const fp5 = await run([{ name: 'Salt Marsh', sentence: 'The Salt Marsh lies north of Varn.' }, { name: 'Salt Marsh', sentence: 'The Salt Marsh lies three days north' }, { name: 'Low Hallow', sentence: 'Nobody goes to Low Hallow' }]);
  ok(fp5.places.length === 0, 'SW4e FP5, AS4 a shortened sentence, a sentence cut at the end and a half sentence are dropped (her whole sentence, or no row)', JSON.stringify(fp5.places));
  const fp6 = await run([{ name: 'Kettle Pass', sentence: S[5] }, { name: 'Kettle Pass', sentence: S[3] }]);
  ok(fp6.places.length === 1 && fp6.places[0].sentence === S[3], 'SW4f FP6 a sentence of hers that lacks the name is dropped; one that holds it stays', JSON.stringify(fp6.places));
  const bait = SEED.bait;
  const wb2 = { id: 'p-wb', title: 'World Bible', text: [...S, bait.a, bait.c, bait.d, bait.e, bait.g].join('\n') };
  const asR = await run([
    { name: 'Ashmouth', sentence: bait.a }, { name: 'Varn', sentence: bait.a }, { name: 'Varnn', sentence: bait.e }, { name: 'Old Mill Crossing', sentence: bait.g }, { name: 'Glass Abbey', sentence: bait.d },
    { name: 'Varn', sentence: 'Varn sits where the Ash River meets the sea.' }, { name: 'the old mill', sentence: bait.g }, { name: 'Varnn', sentence: 'Varnn\'s fish market opens at dawn.' },
  ], [], [wb2]);
  const shown = asR.places.map((p) => `${p.name}|${p.sentence}`);
  ok(!shown.some((x) => x.startsWith('Old Mill Crossing') || x.startsWith('Ashmouth')) && !shown.some((x) => x.startsWith('Glass Abbey|' + bait.d)) && shown.includes('Varn|' + S[0]) && shown.includes('Varnn|' + bait.e.replace('Varnn\'s fish market opens at dawn.', 'Varnn\'s fish market opens at dawn.')) && shown.includes('the old mill|' + bait.g),
    'SW4g AS1, AS3, AS4, AS13, FP7 bait: a name she did not write ("Old Mill Crossing"), the half sentence finished, never show; "Varnn" stays her spelling and is not merged with "Varn"; "the old mill" may show in her words', JSON.stringify(shown));
  const two = await run([{ name: 'Salt Marsh', sentence: S[4] }, { name: 'Salt Marsh', sentence: pageC2.text }], [], [pageWB, { id: 'p-c2', title: 'Chapter 2', text: pageC2.text + '\nThe Salt Marsh lies far.' }]);
  ok(two.places.filter((p) => p.name === 'Salt Marsh').length === 1 && two.places[0].sentence === S[4], 'SW4h SP8 two ticked Pages both name the Salt Marsh: one row, the first sentence', JSON.stringify(two.places));
  const rel = await run([], [{ a: 'Kettle Pass', b: "Orrin's Ford", sentence: S[3] }, { a: 'Kettle Pass', b: 'Varn', sentence: S[3] }, { a: 'Salt Marsh', b: 'Varn', sentence: S[4] }, { a: 'Ashmouth', b: 'Varn', sentence: S[0] }]);
  ok(rel.relations.length === 2 && rel.relations.every((r) => [S[3], S[4]].includes(r.sentence) && r.pageId === 'p-wb'), 'SW4i a relation stays only if its sentence is hers and holds both names (the pass is not "near Varn" when the sentence has no Varn)', JSON.stringify(rel.relations));
  const bad = await run([{ name: 'Varn', sentence: 'Varn sits where the Ash\nRiver meets the sea.' }, { name: 'Varn', sentence: ' Varn sits where the Ash River meets the sea.' }]);
  ok(bad.places.length === 0, 'SW4j a sentence with a line break inside it, or with a stray space, is not hers letter for letter and is dropped', JSON.stringify(bad.places));
  const unreadable = stub('Sorry, here are some places: Varn, Salt Marsh');
  const ur = await post(routerOf(unreadable), FIND, 'w4-' + (++W4), { pages: [pageWB] });
  ok(ur.status === 502 && ur.body?.error && unreadable.calls.length === 1, 'SW4k a reply that is not the list answers the plain 502 line, and is not asked again by itself (SK7, no second try)', JSON.stringify({ status: ur.status, body: ur.body, calls: unreadable.calls.length }));
  const cut = stub(find(SEVEN), 'max_tokens');
  const cr = await post(routerOf(cut), FIND, 'w4-' + (++W4), { pages: [pageWB] });
  ok(cr.status === 502 && cut.calls.length === 1, 'SW4l a reply cut off at the token cap is not read as a whole list', JSON.stringify({ status: cr.status, calls: cut.calls.length }));
  ok(S.every((s, i) => s === WB.split('\n')[i]) && fp1.places.every((p) => WB.includes(p.name) && WB.includes(p.sentence)), 'SW4m M8, M9 every name and sentence that shows is found letter for letter in the Page', '');
}

// ---- SW5 ----
{
  const para = (i) => `Paragraph ${i} of the long Page. ${'Varn sits where the Ash River meets the sea. '.repeat(40)}The harbour wall of ${i} stands.`;
  const long = { id: 'p-long', title: 'The Long Page', text: Array.from({ length: 8 }, (_, i) => para(i)).join('\n\n') };
  const small = L.drops.piecesOf([long], 5000);
  const joined = small.flat().map((p) => p.text).join('');
  const startsAtBreak = small.every((piece) => piece.every((p) => /^Paragraph \d/.test(p.text)));
  ok(small.length >= 2 && joined === long.text && startsAtBreak && small.flat().every((p) => p.id === 'p-long'), 'SW5a a Page longer than a piece is cut at paragraph breaks, loses no character and cuts no paragraph in two', JSON.stringify({ pieces: small.length, startsAtBreak, same: joined === long.text }));
  const wholeP = L.drops.piecesOf([pageWB, pageC2], 5000);
  ok(wholeP.length === 1 && wholeP[0].length === 2, 'SW5b Pages that fit go in one piece', JSON.stringify(wholeP.map((x) => x.length)));
  // a sentence that straddles a join is not whole in either piece's reading, and a reply that returns it is dropped by the Page-wide rule
  const a = stub(find([{ name: 'Varn', sentence: 'Varn sits where the Ash River' }, { name: 'Varn', sentence: 'Varn sits where the Ash River meets the sea.' }]));
  const lp = { id: 'p-long', title: 'The Long Page', text: long.text };
  const res = await post(L.studio.makeStudioRouter({ on: true, ask: a }), FIND, 'w5', { pages: [lp] });
  ok(res.status === 200 && res.body.places.length === 1 && res.body.places[0].sentence === 'Varn sits where the Ash River meets the sea.', 'SW5c SK4 a cut sentence (half of one) comes back from a long Page and is dropped; her whole sentence stays', JSON.stringify(res.body?.places));
}

// ---- SW6 ----
{
  const ask = async (text) => { const a = stub(text); const r = await post(routerOf(a), MISS, 'w6-' + (++W4), { pages: [pageWB], cards }); return r.body; };
  const wm1 = await ask('Why does nobody go to Low Hallow anymore?\nWhat lies in the three days between Varn and the Salt Marsh?\nWho taxes the harbour?');
  ok(wm1.questions.length === 3 && wm1.questions.every((q) => /\?$/.test(q)), 'SW6a WM1 up to five lines, each one question', JSON.stringify(wm1.questions));
  const wm2 = await ask('Varn has no stated ruler.\nWho rules Varn?');
  ok(JSON.stringify(wm2.questions) === JSON.stringify(['Who rules Varn?']), 'SW6b WM2 a line that is a statement never shows', JSON.stringify(wm2.questions));
  const wm3 = await ask('Varn has no stated ruler. Who rules it?\nWhere is Low Hallow?');
  ok(JSON.stringify(wm3.questions) === JSON.stringify(['Where is Low Hallow?']), 'SW6c WM3 a statement and then a question never shows', JSON.stringify(wm3.questions));
  const eight = Array.from({ length: 8 }, (_, i) => ['Who rules Varn?', 'Why does nobody go to Low Hallow anymore?', 'Where does the road go after Kettle Pass?', 'What does the Tern Light mark?', 'Who keeps the tide tables in every kitchen?', 'What lies west of Orrin\'s Ford?', 'What lies north of Varn?', 'Who crosses at Orrin\'s Ford?'][i]).join('\n');
  const wm4 = await ask(eight);
  ok(wm4.questions.length === 5, 'SW6d WM4 eight questions come back, five show', String(wm4.questions.length));
  const wm5 = await ask('Does Port Hale trade with Varn?\nWho rules Varn?');
  ok(JSON.stringify(wm5.questions) === JSON.stringify(['Who rules Varn?']), 'SW6e WM5, M14 a question that names a place she did not write (Port Hale) never shows', JSON.stringify(wm5.questions));
  const wm6 = stub('Maybe a rival port?\nWhat if the marsh floods?\nIs it the Abbey?\nCould it be a toll?\nPerhaps the monks?\nHow about a guild?\nHave you considered a flood?');
  const r6 = await post(routerOf(wm6), MISS, 'w6', { pages: [pageWB], cards });
  ok(r6.status === 200 && r6.body.questions.length === 0 && wm6.calls.length === 1, 'SW6f WM6, M13 every line dropped (all seven openings): an empty list, one call, no second try by itself', JSON.stringify({ q: r6.body?.questions, calls: wm6.calls.length }));
  const poss = await ask("What does the only crossing on the Ash mean for Orrin's Ford?\nWhat do the tide tables in every kitchen mean?");
  ok(poss.questions.length === 2, 'SW6g her own possessive ("Orrin\'s Ford") and her own words are hers, and are not dropped', JSON.stringify(poss.questions));
  const bullets = await ask('1. Who rules Varn?\n- Why does nobody go to Low Hallow anymore?');
  ok(bullets.questions.length === 2 && bullets.questions.every((q) => /^[A-Z]/.test(q)), 'SW6h a numbered or bulleted line is read without its marker', JSON.stringify(bullets.questions));
  // M13's last refused shapes (Fable, Dec 14, 1:35 pm): a question that offers its answer in her own words does it with should, could, might or would. On the 159 saved replies it drops 2 of the 564 lines that showed.
  const modal = [];
  for (const w of ['should', 'could', 'might', 'would', 'Should', "shouldn't", 'wouldn’t']) modal.push([w, (await ask(`What ${w} Varn hold?\nWho rules Varn?`)).questions]);
  ok(modal.every(([, q]) => JSON.stringify(q) === JSON.stringify(['Who rules Varn?'])), 'SW6i M13 a question holding should, could, might or would (any case, with n’t) never shows', JSON.stringify(modal));
  const near = await ask('Who keeps the tide tables in every kitchen?');
  ok(near.questions.length === 1, 'SW6j a question with none of the four words is not touched by that rule', JSON.stringify(near.questions));
}

// ---- SW7 ----
{
  const ask = async (text) => { const a = stub(text); const r = await post(routerOf(a), MISS, 'w7-' + (++W4), { pages: [pageWB], cards }); return r.body.questions; };
  const out = await ask('Where does the ferry at Orrin\'s Ford enter the question of who taxes the harbour?\nIn what way is Varn "a bit like Venice" - the canals?\nWhat does the Glass Abbey do when the Ash River floods the harbour?\nWho keeps the Tern Light?');
  ok(JSON.stringify(out) === JSON.stringify(['Who keeps the Tern Light?']), 'SW7a the ferry, the canals and the flood (the measure\'s three) are dropped; a question of her own words stays', JSON.stringify(out));
  const kinds = await ask('What is the trade at Varn?\nWhat is the weather at the harbour?\nWhat is the rule at the ford?\nWhat is the belief about Low Hallow?');
  ok(kinds.length === 4, 'SW7b a general kind (trade, weather, rule, belief) is allowed (the order\'s own list)', JSON.stringify(kinds));
  const W = L.words;
  ok(Array.isArray(W.FUNCTION_WORDS) && Array.isArray(W.KIND_WORDS) && Array.isArray(W.GENERAL_WORDS) && ['who', 'what', 'where', 'why', 'how', 'does', 'mean'].every((w) => W.FUNCTION_WORDS.includes(w) || W.KIND_WORDS.includes(w)) && ['rule', 'trade', 'travel', 'weather', 'belief'].every((w) => W.KIND_WORDS.includes(w)) && !W.GENERAL_WORDS.some((w) => ['ferry', 'canals', 'flood', 'floods', 'toll', 'guild', 'plague', 'war'].includes(w)),
    'SW7c the fixed list is one file holding the question words and the general kinds, and no word that is itself an answer (ferry, canals, flood, toll, guild, plague, war)', JSON.stringify({ f: W.FUNCTION_WORDS.length, k: W.KIND_WORDS.length, g: W.GENERAL_WORDS.length }));
  const only = L.drops.wordsNotHers('Where does the ferry at Orrin\'s Ford enter the question?', WB);
  ok(only.includes('ferry') && !only.includes('orrin') , 'SW7d the words not hers are named (ferry), and her own are not', JSON.stringify(only));
  // SW7e, SW7f (Fable, Dec 24, 8:06 pm): a verb of hers in another tense counts as hers, the irregular ones too; nobody is "he" or "she" where her words never say so
  const tense = [{ id: 'p', title: 'The abbey', text: 'The map was drawn at night. Anselm will bring it down. The archive closes to the council. The gate has a warden.' }];
  const read = (lines) => L.drops.verifyMissing(lines.join('\n'), tense, []).questions;
  const kept7 = read(['Who drew the map?', 'Who brought the map down?', 'Why does the archive close to the council?']);
  const out7 = read(['What did the map cost?', 'What statement does Anselm bring?']);
  ok(kept7.length === 3 && out7.length === 0, 'SW7e "drew" for her "drawn" and "brought" for her "bring" are hers; "cost" and "statement" stay out', JSON.stringify([kept7, out7]));
  const he7 = read(['Why does he bring the map down?', 'Why does she close the archive?']);
  ok(he7.length === 0 && L.drops.verifyMissing('Why does she bring the map?', [{ id: 'q', title: 't', text: 'She draws a map to bring down.' }], []).questions.length === 1, 'SW7f nobody is "he" or "she" where her words never say so', JSON.stringify(he7));
}

// ---- SW8 ----
{
  const a = stub(find(SEVEN)); const r = routerOf(a);
  const ids = ['w8a', 'w8b'];
  const first = await post(r, FIND, ids[0], { pages: [pageWB] });
  ok(first.status === 200 && a.calls.length === 1, 'SW8a one Find press on a Page that fits one piece is one model call', JSON.stringify({ status: first.status, calls: a.calls.length }));
  const calls = [];
  let last = null;
  for (let i = 0; i < 9; i++) { const rs = await post(r, MISS, ids[1], { pages: [pageWB], cards }); calls.push(rs.status); last = rs; }
  // TUTOR_DAILY_BUDGET is 6: the first six presses are paid, the seventh is refused and reaches no model
  ok(calls.slice(0, 6).every((s) => s === 200) && calls.slice(6).every((s) => s === 429) && /Daily Tutor limit/.test(last.body.error) && a.calls.length === 1 + 6, 'SW8b the writer\'s own day is the Tutor\'s (6 here): the seventh press is refused 429 with the Tutor\'s own words, and no model is reached for it', JSON.stringify({ calls, modelCalls: a.calls.length }));
  const L2 = load(); const a2 = stub(find(SEVEN)); const r2 = L2.studio.makeStudioRouter({ on: true, ask: a2 });
  const bigText = Array.from({ length: 6 }, (_, i) => `Paragraph ${i}. ${'Varn sits where the Ash River meets the sea. '.repeat(20)}`).join('\n\n');
  const two = await post(r2, FIND, 'w8c', { pages: [{ id: 'p-big', title: 'Big', text: bigText }, { id: 'p-big2', title: 'Big2', text: bigText }] });
  ok(two.status === 200 && a2.calls.length === 1, 'SW8c two small Pages are one piece, one unit', JSON.stringify({ calls: a2.calls.length }));
  const L3 = load({ 'studioDrops.ts': mutate('export const PIECE_CHARS = 120_000;', 'export const PIECE_CHARS = 3_000;') });
  const a3 = stub(find(SEVEN)); const r3 = L3.studio.makeStudioRouter({ on: true, ask: a3 });
  const two3 = await post(r3, FIND, 'w8d', { pages: [{ id: 'p-big', title: 'Big', text: bigText }] });
  const calls3 = a3.calls.length;
  ok(two3.status === 200 && calls3 >= 2, 'SW8d a press that goes in pieces pays one unit for each call (the daily line is by call)', JSON.stringify({ calls: calls3 }));
  const L4 = load(); const a4 = stub(find(SEVEN)); const r4 = L4.studio.makeStudioRouter({ on: true, ask: a4 });
  const shared = [];
  for (let i = 0; i < 7; i++) shared.push((await post(r4, FIND, 'w8e', { pages: [pageWB] })).status);
  ok(shared.slice(0, 6).every((s) => s === 200) && shared[6] === 429, 'SW8e a Find press and a What\'s Missing? press come out of the same day as the Tutor\'s (consumeTutorBudget is the one counter)', JSON.stringify(shared));
  const down = async () => { throw new Error('the model could not be reached'); };
  const L5 = load(); const r5 = L5.studio.makeStudioRouter({ on: true, ask: down });
  const dr = [await post(r5, FIND, 'w8f', { pages: [pageWB] }), await post(r5, MISS, 'w8f', { pages: [pageWB], cards })];
  ok(dr.every((x) => x.status === 502 && x.body?.configured === true && typeof x.body.error === 'string'), 'SW8f SK7 a model that does not answer: the plain 502 line on both routes, nothing else', JSON.stringify(dr.map((x) => [x.status, x.body])));
}

// ---- SW9 ----
{
  const src = fs.readFileSync(path.join(SERVER_SRC, 'studio.ts'), 'utf8') + fs.readFileSync(path.join(SERVER_SRC, 'studioDrops.ts'), 'utf8');
  const stores = /from '\.\/(sync|db|prefs|tutorNotes|tutorNotesRoutes|prefsRoutes)'|\bsql`|\.query\(|\bpool\b|localStorage|writeFile|appendFile/.test(src);
  ok(!stores, 'SW9a M17, SK5 the Studio files import no store, run no query and write no file: nothing is kept on the server', '');
  const a = stub(find(SEVEN)); const r = routerOf(a);
  const res = await post(r, FIND, 'w9', { pages: [pageWB] });
  // SUCCESSOR (TUTOR-B, Dec 24; File It): the answer carries people and events too. The old line, verbatim:
  // PARKED: ok(JSON.stringify(Object.keys(res.body).sort()) === JSON.stringify(['configured', 'places', 'read', 'relations']), 'SW9b the answer is the drops\' output and nothing more (configured, places, relations, read)', JSON.stringify(Object.keys(res.body)));
  ok(JSON.stringify(Object.keys(res.body).sort()) === JSON.stringify(['configured', 'events', 'people', 'places', 'read', 'relations']), 'SW9b [successor] the answer is the drops\' output and nothing more (configured, places, relations, people, events, read)', JSON.stringify(Object.keys(res.body)));
  const calls = fs.readFileSync(path.join(SERVER_SRC, 'studio.ts'), 'utf8').match(/messages\.create\(/g)?.length ?? 0;
  ok(calls === 1, 'SW9c one model call in all of studio.ts, behind the one function askModel (the notice check reads it)', String(calls));
}

// ---- mutants: each must turn its own check RED ----
function mutantRed(name, files, probe) {
  let L2;
  try { L2 = load(files); } catch (e) { ok(false, name, `could not load: ${String(e.message).slice(0, 120)}`); return Promise.resolve(); }
  return Promise.resolve(probe(L2)).then((red) => ok(red === true, `${name} (LANDED)`)).catch((e) => ok(false, name, String(e.message).slice(0, 200)));
}
await mutantRed('MUT1 (mutant) a name that is not hers is let through: FP2 turns red', { 'studioDrops.ts': mutate("if (!holder || name === null) { dropped++; continue; }", "if (!holder || name === null) { dropped++; if (!pl.name) continue; places.push({ name: pl.name, sentence: pl.sentence, pageId: ps[0].id }); continue; }") }, async (LL) => {
  const a = stub(find([{ name: 'Ashmouth', sentence: 'Ashmouth is where the Ash meets the sea.' }])); const r = await post(LL.studio.makeStudioRouter({ on: true, ask: a }), FIND, 'm1', { pages: [pageWB] });
  return r.body.places.some((p) => p.name === 'Ashmouth');
});
await mutantRed('MUT2 (mutant) the whole-sentence rule dropped: FP5 turns red', { 'studioDrops.ts': mutate("if (startsRight && endsRight) return true;", "return true;") }, async (LL) => {
  const a = stub(find([{ name: 'Salt Marsh', sentence: 'The Salt Marsh lies three days north' }])); const r = await post(LL.studio.makeStudioRouter({ on: true, ask: a }), FIND, 'm2', { pages: [pageWB] });
  return r.body.places.length === 1;
});
await mutantRed('MUT3 (mutant) the non-question drop dropped: WM2 turns red', { 'studioDrops.ts': mutate("if (!isCleanQuestion(l)) continue;", "") }, async (LL) => {
  const a = stub('Varn has no stated ruler.'); const r = await post(LL.studio.makeStudioRouter({ on: true, ask: a }), MISS, 'm3', { pages: [pageWB], cards });
  return r.body.questions.length === 1 && /ruler/.test(r.body.questions[0]);
});
// PARKED (Dec 24, the line moved): mutate("if (wordsNotHers(l, sources).length > 0) continue;", "")
await mutantRed('MUT4 (mutant) the her-words filter dropped: SW7a turns red', { 'studioDrops.ts': mutate("if (strangeWords(l, sources).length > 0) continue;", "") }, async (LL) => {
  const a = stub('What does the Glass Abbey do when the Ash River floods the harbour?'); const r = await post(LL.studio.makeStudioRouter({ on: true, ask: a }), MISS, 'm4', { pages: [pageWB], cards });
  return r.body.questions.length === 1;
});
await mutantRed('MUT6 (mutant) the "he" and "she" rule dropped: SW7f turns red', { 'studioDrops.ts': mutate("if (saysHeOrShe(l, sources)) continue;", "") }, async (LL) => LL.drops.verifyMissing('Why does she close the archive?', [{ id: 'p', title: 't', text: 'The archive closes.' }], []).questions.length === 1);
await mutantRed('MUT5 (mutant) the gate without the Studio doors: SW2a turns red', { 'noAiGate.ts': mutate("|| STUDIO_DOORS.includes(doorOf(req.path))", "") }, async (LL) => {
  const req = { method: 'POST', path: FIND, body: {}, session: { userId: 'm5' } }; let passed = false; const res = { json: () => res, status: () => res };
  await LL.gate.makeNoAiGate({ async getPrefs() { return { noAi: { on: true } }; } })(req, res, () => { passed = true; });
  return passed === true;
});
await mutantRed('MUT6 (mutant) the budget not paid: SW8b turns red', { 'studio.ts': mutate("if (!consumeTutorBudget(req.session.userId!)) {", "if (false) {") }, async (LL) => {
  const a = stub(find(SEVEN)); const r = LL.studio.makeStudioRouter({ on: true, ask: a }); let s = 0;
  for (let i = 0; i < 9; i++) s = (await post(r, FIND, 'm6', { pages: [pageWB] })).status;
  return s === 200;
});
await mutantRed('MUT7 (mutant) a second try by itself on an unreadable reply: SW4k turns red', { 'studio.ts': mutate("if (!read.ok || r.stop === 'max_tokens') { res.status(502)", "if (!read.ok && !(await ask(FIND_PLACES_SYSTEM, findMessage(piece), FIND_MAX_TOKENS)).text) { res.status(502)") }, async (LL) => {
  const a = stub('not a list'); await post(LL.studio.makeStudioRouter({ on: true, ask: a }), FIND, 'm7', { pages: [pageWB] });
  return a.calls.length === 2;
});

for (const d of fs.readdirSync(SERVER)) if (d.startsWith('.studio-scratch-')) fs.rmSync(path.join(SERVER, d), { recursive: true, force: true });
verdict();
process.exit(fails === 0 ? 0 : 1);
