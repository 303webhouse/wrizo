// FACES, THE WINDOW WITH NO CARD (INK; Fable's cast\brief.md, sections 3, 4 and 7).
//   FW1  "faces" in Find lists it first; nine to fifteen walk in, each drawn and each said in one line
//   FW2  she presses one: he stands large, fourteen words, the choices are whole faces and one is hers
//   FW3  a press on what is wrong, on his face, opens that word: nose, eyes, mouth, hair, clothes
//   FW4  she picks another nose: he changes, and only the nose's word wears the mark
//   FW5  Roll: others walk in with that nose; Start Over lets it go
//   FW6  by keyboard: arrows among the choices, Enter takes
//   FW7  Escape shuts it and asks nothing: her caret is back where it stood
//   FW8  nothing of it is in the first file
//   FW9  a second time in one visit: Find's box is empty and the window opens again
//   FW10 the whole figure: its words, its sorts, a choice redraws them
//   FW11 the hair is sorted under small words
//   FW12 the worlds stand in one order in the walk and over the clothes, the open one first (Fable, Dec 26, 10:31 pm)
//   FW13 in the whole figure, the Hats and Hair pictures are head and shoulders, not the figure to the knee
//   FW15 with a part of the face open, its tiles are cut to the face, all alike; Hair stays whole (Fable, Dec 26, 11:36 pm)
//   FW16 those who walk in fill their tiles: their own hair or hat a breath under the edge
//   FW17 the one being changed keeps one place while their hats change
//   FW18 the hat they have on: its own picture shows it on (a second press takes it off)
//   FW14 the chips, the lights and the pictures take each look's own shape: square in Machina, Flux and Nomad, Arbor's small round (Fable, Dec 26, 10:54 pm)
// Run: node scripts/harness/faces-window-dec26.mjs (from apps/desktop, after the web build). WS_FRAMES=<dir> writes its pictures.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const here = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(here, '..', '..'), SRC = path.join(ROOT, 'src');
const esbuild = createRequire(createRequire(path.join(ROOT, 'package.json')).resolve('vite'))('esbuild');
const built = await esbuild.build({ stdin: { contents: "import './people/cast.js'; export * from './studio/faces/walk'; export { places, settle, offers } from './people/cast.js'; export { figurePlaces } from './people/figure.js'; export { WORLDS } from './people/cast.js';", resolveDir: SRC, loader: 'ts' }, bundle: true, write: false, format: 'esm', platform: 'neutral', logLevel: 'silent' });
const F = await import('data:text/javascript;base64,' + Buffer.from(built.outputFiles[0].text).toString('base64'));
const FRAMES = process.env.WS_FRAMES || (process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'frames') : '');
const J = JSON.stringify, sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const checks = [], EXPECTED = 18;
const ok = (name, pass, got) => { checks.push(pass); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass ? '' : `  -- ${J(got).slice(0, 900)}`}`); };
const SEED = 0.4321;   // the window's first throw, held still so the check knows who walks in

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const until = (cond, label, timeout = 20000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
  const frame = async (n) => { if (!FRAMES) return; const shot = await app.cdp('Page.captureScreenshot', { format: 'png' }); fs.mkdirSync(FRAMES, { recursive: true }); fs.writeFileSync(path.join(FRAMES, `faces-${n}.png`), Buffer.from(shot.data, 'base64')); };
  const enter = () => app.typeKeys('\n');   // Enter as a keyboard sends it (app.key sends no character, and a button takes none)
  const press = async (x, y) => { for (const type of ['mousePressed', 'mouseReleased']) await app.cdp('Input.dispatchMouseEvent', { type, x, y, button: 'left', clickCount: 1 }); await sleep(350); };
  const pressAt = async (sel) => { const at = await ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; })()`); if (at) await press(at[0], at[1]); return !!at; };
  const open = async (look) => {
    await app.goto('/');
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); null");
    await app.reload(); await until("typeof window.wrizoCreateJournalPage === 'function'", 'the seams', 40000);
    await ev(`window.wrizoTheme.set(${J(look)}); history.replaceState(null, '', '/?reorg=1#/'); null`);
    await app.reload(); await until("typeof window.wrizoCreateJournalPage === 'function'", 'the seams again', 40000);
    await ev("window.wrizoCreateJournalPage({ id: 'fw', text: 'Ada came in.', source: 'page', origin: 'loose', createdAt: '2026-04-01T00:00:00.000Z' }); localStorage.setItem('wrizo-mode-page-fw', 'drafting'); window.wrizoFlushNow(); null");
    await ev("location.hash = '#/page/fw'; null");
    await until("!!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", 'the page', 60000);
    await sleep(1500);
    // her caret at the end of her line: the editor's first focus sets it at the start by itself, so she focuses, waits, then stands where she means to
    const end = await ev("(() => { const r = document.querySelector('.forward-only-editor .wz-row'); const g = document.createRange(); g.selectNodeContents(r); const all = g.getClientRects(), last = all[all.length - 1]; return last ? [last.right + 4, last.top + last.height / 2] : null; })()");
    if (end) await press(end[0], end[1]);
    await sleep(600);
  };
  const caretAt = () => ev("(() => { const r = document.querySelector('.forward-only-editor .wz-row'), s = getSelection(); if (!r || !s.anchorNode || !r.contains(s.anchorNode)) return null; const g = document.createRange(); g.selectNodeContents(r); g.setEnd(s.anchorNode, s.anchorOffset); return g.toString().length; })()");
  const openFaces = async () => {
    await ev(`Math.random = () => ${SEED}; null`);
    await app.keyCombo('k'); await until("!!document.querySelector('[data-find-q]')", 'Find', 8000);
    await app.cdp('Input.insertText', { text: 'faces' }); await sleep(600);
    const first = await ev("document.querySelector('[data-find-row]')?.getAttribute('data-find-row') ?? null");
    await app.key('Enter');
    await until("!!document.querySelector('[data-faces-window] [data-faces-person]')", 'the window', 20000);
    await sleep(900);
    return first;
  };
  const painted = (sel) => ev(`[...document.querySelectorAll(${J(sel)})].map((c) => { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0, h = 0; for (let i = 3; i < d.length; i += 64) { if (d[i]) n++; h = (h * 31 + d[i - 3] + d[i - 2] * 3 + d[i - 1] * 7) >>> 0; } return { n, h }; })`);

  await app.emulateDpr(1, 1366, 768);
  await open('machina');
  const stood = await caretAt();
  const first = await openFaces();
  const walk = await ev("(() => { const b = document.querySelector('.wz-faces-walkbox'); return { n: document.querySelectorAll('[data-faces-person]').length, lines: [...document.querySelectorAll('[data-faces-person]')].map((x) => x.getAttribute('aria-label')), w: b.clientWidth, h: b.clientHeight }; })()");
  const ink = await painted('[data-faces-person] canvas');
  ok('FW1: "faces" lists it first; nine to fifteen walk in, each drawn and each said in one line', first === 'faces' && walk.n >= 9 && walk.n <= 15 && ink.length === walk.n && ink.every((x) => x.n > 200) && walk.lines.every((l) => l && l.split(', ').length >= 7), { first, walk: { n: walk.n, line: walk.lines[0] }, ink: ink.slice(0, 3) });
  await frame('walk-machina-1366');

  // SUPERSEDED (Fable, Dec 27, 5:30 am: the first throw deals from the worlds already here, which the window says). The former line, verbatim:
  //> const who = F.walkIn(Math.floor(SEED * 1e6), {}, F.howMany(walk.w, walk.h).n)[2];
  const deck = (await ev("document.querySelector('.wz-faces-walkbox').getAttribute('data-faces-deck')")).split(' ');
  const who = F.walkIn(Math.floor(SEED * 1e6), {}, F.howMany(walk.w, walk.h).n, 'any', deck)[2];
  await pressAt('[data-faces-person="2"]');
  await sleep(500);
  const one = await ev("({ view: document.querySelector('[data-faces-window]')?.getAttribute('data-view'), words: document.querySelectorAll('[data-faces-part]').length, part: document.querySelector('[data-faces-part][aria-pressed=\"true\"]')?.getAttribute('data-faces-part'), picks: document.querySelectorAll('[data-faces-pick]').length, mine: document.querySelectorAll('[data-faces-pick][aria-pressed=\"true\"]').length, line: document.querySelector('[data-faces-big]')?.getAttribute('aria-label') })");
  const words = F.partsFor('face', who).length;
  ok('FW2: they stand large, their words, the choices are whole faces and one is hers', one.view === 'one' && one.words === words && words >= 16 && one.part === 'nose' && one.picks >= 4 && one.mine === 1 && one.line === F.say(who), { one, words, want: F.say(who) });
  await frame('one-machina-1366');

  const opened = [];
  for (const [spot, part] of [['eyes', 'eyes'], ['mouth', 'mouth'], ['hair', 'hair'], ['coat', 'top'], ['nose', 'nose']]) {
    const r = await ev("(() => { const b = document.querySelector('[data-faces-big]').getBoundingClientRect(); return [b.x, b.y, b.width, b.height]; })()");
    const stands = await ev("document.querySelector('[data-faces-big]').getAttribute('data-faces-frame')");   // where the large one stands, as the window drew them
    const at = F.places(who, stands ? JSON.parse(stands) : F.frameOf(r[2], r[3]))[spot];
    await press(r[0] + Math.min(at[0], r[2] - 4), r[1] + Math.min(at[1], r[3] - 4));
    opened.push([part, await ev("document.querySelector('[data-faces-part][aria-pressed=\"true\"]')?.getAttribute('data-faces-part')")]);
  }
  ok('FW3: a press on what is wrong, on their face, opens that word', opened.every(([want, got]) => want === got), opened);

  const before = (await painted('[data-faces-big] canvas'))[0];
  const other = await ev("(() => { const b = [...document.querySelectorAll('[data-faces-pick]')].find((x) => x.getAttribute('aria-pressed') !== 'true'); return [b.getAttribute('data-faces-pick'), b.getAttribute('aria-label')]; })()");
  await pressAt(`[data-faces-pick="${other[0]}"]`); await sleep(400);
  const after = (await painted('[data-faces-big] canvas'))[0];
  const marked = await ev("[...document.querySelectorAll('[data-faces-part][data-held]')].map((x) => x.getAttribute('data-faces-part'))");
  const mine = await ev("document.querySelector('[data-faces-pick][aria-pressed=\"true\"]')?.getAttribute('data-faces-pick')");
  ok('FW4: another nose: he changes, and only the nose\'s word wears the mark', before.h !== after.h && J(marked) === J(['nose']) && mine === other[0], { before, after, marked, mine, other });
  await frame('nose-machina-1366');

  await pressAt('[data-faces-roll]'); await sleep(900);
  const rolled = await ev("({ say: document.querySelector('.wz-faces-ask small')?.textContent, lines: [...document.querySelectorAll('[data-faces-person]')].map((x) => x.getAttribute('aria-label')) })");
  await pressAt('[data-faces-over]'); await sleep(900);
  const free = await ev("({ over: !!document.querySelector('[data-faces-over]'), lines: [...document.querySelectorAll('[data-faces-person]')].map((x) => x.getAttribute('aria-label')) })");
  ok('FW5: Roll: others walk in with that nose; Start Over lets it go', rolled.say === 'What you chose stays on all of them.' && rolled.lines.length >= 9 && rolled.lines.every((l) => l.includes(other[1])) && !free.over && !free.lines.every((l) => l.includes(other[1])), { said: rolled.say, nose: other[1], rolled: rolled.lines.slice(0, 2), free: free.lines.slice(0, 2) });

  await ev("document.querySelector('[data-faces-person=\"0\"]').focus(); null");
  await app.key('ArrowRight'); await enter(); await sleep(600);
  await ev("document.querySelector('[data-faces-part=\"hairInk\"]').focus(); null");
  await enter(); await sleep(300);
  await ev("document.querySelector('[data-faces-pick][tabindex=\"0\"]').focus(); null");
  const was = await ev("document.activeElement.getAttribute('data-faces-pick')");
  await app.key('ArrowRight'); await app.key('ArrowRight'); await enter(); await sleep(400);
  const kb = await ev("({ view: document.querySelector('[data-faces-window]')?.getAttribute('data-view'), on: document.querySelector('[data-faces-pick][aria-pressed=\"true\"]')?.getAttribute('data-faces-pick'), focus: document.activeElement?.getAttribute('data-faces-pick') })");
  ok('FW6: by keyboard: arrows among the choices, Enter takes', kb.view === 'one' && !!kb.on && kb.on === kb.focus && kb.on !== was, { was, kb });

  await app.key('Escape'); await sleep(500);
  const shut = await ev("!document.querySelector('[data-faces-window]')");
  await app.typeKeys(' Late.'); await sleep(2800);
  const text = await ev("JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === 'fw')?.text ?? null");
  ok('FW7: Escape shuts it and her caret is back where it stood', stood === 'Ada came in.'.length && shut && text === 'Ada came in. Late.', { stood, shut, text });

  // a second time in one visit: Find's box is empty (nothing of the last asking stays in it) and the window opens again, walking
  await app.keyCombo('k'); await until("!!document.querySelector('[data-find-q]')", 'Find', 8000); await sleep(600);
  const box = await ev("document.querySelector('[data-find-q]')?.value");
  await app.cdp('Input.insertText', { text: 'faces' }); await sleep(600); await app.key('Enter');
  const again = await until("!!document.querySelector('[data-faces-window] [data-faces-person]')", 'the window again', 20000);
  const view = await ev("document.querySelector('[data-faces-window]')?.getAttribute('data-view') ?? null");
  await app.key('Escape'); await sleep(500);
  ok('FW9: a second time in one visit: Find\'s box is empty and the window opens again, walking', box === '' && again && view === 'walk', { box, again, view });

  const html = fs.readFileSync(path.join(ROOT, 'dist-web', 'index.html'), 'utf8');
  const entry = /assets\/(index-[A-Za-z0-9_-]+\.js)/.exec(html)?.[1];
  const head = entry ? fs.readFileSync(path.join(ROOT, 'dist-web', 'assets', entry), 'utf8') : '';
  const all = fs.readdirSync(path.join(ROOT, 'dist-web', 'assets')).filter((f) => f.endsWith('.js')).filter((f) => fs.readFileSync(path.join(ROOT, 'dist-web', 'assets', f), 'utf8').includes('Broken Nose'));
  ok('FW8: nothing of it is in the first file', !!head && !head.includes('Broken Nose') && all.length >= 1, { entry, holding: all });

  // the whole figure, the same person: its words, a long list under its sorts, and a choice redraws them
  await open('machina');
  await openFaces();
  await pressAt('[data-faces-look="whole"]'); await sleep(900);
  const stand = await painted('[data-faces-person] canvas');
  await pressAt('[data-faces-person="1"]'); await sleep(900);
  await pressAt('[data-faces-part="top"]'); await sleep(900);
  const whole = await ev("({ parts: [...document.querySelectorAll('[data-faces-part]')].map((x) => x.getAttribute('data-faces-part')), sorts: [...document.querySelectorAll('[data-faces-sort]')].map((x) => x.textContent), picks: document.querySelectorAll('[data-faces-pick]').length, names: [...document.querySelectorAll('.wz-faces-name')].every((x) => x.textContent.trim()), whole: [...document.querySelectorAll('[data-faces-pick]')].every((b) => b.querySelector('.wz-faces-name').getBoundingClientRect().bottom <= b.getBoundingClientRect().bottom + 1) })");
  await frame('whole-machina-1366');
  const was2 = (await painted('[data-faces-big] canvas'))[0];
  const next = await ev("[...document.querySelectorAll('[data-faces-pick]')].find((x) => x.getAttribute('aria-pressed') !== 'true')?.getAttribute('data-faces-pick') ?? null");
  await pressAt(`[data-faces-pick="${next}"]`); await sleep(500);
  const now2 = (await painted('[data-faces-big] canvas'))[0];
  ok('FW10: the whole figure: its words, a long list under its sorts with a name to each, and a choice redraws them', stand.length >= 8 && stand.every((x) => x.n > 50) && ['top', 'bottom', 'shoes', 'held'].every((p) => whole.parts.includes(p)) && whole.sorts.length >= 3 && whole.picks >= 5 && whole.names && whole.whole && was2.h !== now2.h, { stand: stand.length, whole, was2, now2 });
  const sortsNow = await ev("[...document.querySelectorAll('[data-faces-sort]')].map((x) => x.getAttribute('data-faces-sort'))");
  const worlds = F.worlds().slice(1);
  // SUPERSEDED (Fable, Dec 27, 2:43 am: the worlds come from the kit's WORLDS, The Court among them, so no list here names them). The former line, verbatim:
  //> ok('FW12: the worlds stand in one order in the walk and over the clothes, the open one first', sortsNow.length >= 4 && J(sortsNow) === J(['', ...worlds].filter((w) => sortsNow.includes(w))) && J(F.worlds()) === J(['any', 'today', 'noir', 'road', 'west', 'space'].filter((w) => F.worlds().includes(w))), { sortsNow, walk: F.worlds() });
  // SUPERSEDED (Fable, Dec 27, 4:28 and 4:31 am: eight worlds; Today is one world, so 'everywhere' is no word of its own). The former line, verbatim:
  //> ok('FW12: the worlds stand in one order in the walk and over the clothes, the open one first', sortsNow.length >= 4 && J(sortsNow) === J(['', ...worlds].filter((w) => sortsNow.includes(w))) && J(F.worlds()) === J(['any', ...Object.keys(F.WORLDS)]) && F.worlds().join(' ').startsWith('any today noir road west space'), { sortsNow, walk: F.worlds() });
  // SUPERSEDED (Fable, Dec 27, 5:05 am: Today's long list goes on under At Work, From Everywhere and On the Day, right after Today). The former line, verbatim:
  //> ok('FW12: the worlds stand in one order in the walk and over the clothes, the open one first', sortsNow.length >= 4 && J(sortsNow) === J(['', ...worlds].filter((w) => sortsNow.includes(w))) && J(F.worlds()) === J(['any', ...Object.keys(F.WORLDS).filter((w) => w !== 'everywhere')]) && F.worlds().join(' ').startsWith('any today noir road west space'), { sortsNow, walk: F.worlds() });
  // SUPERSEDED (Fable, Dec 27, 6:26 am: a long row of headings folds: her own world's, Anywhere, then Other Worlds). The former line, verbatim:
  //> ok('FW12: the worlds stand in one order in the walk and over the clothes, the open one first', sortsNow.length >= 4 && J(sortsNow) === J(['', ...worlds].flatMap((w) => (w === 'today' ? [w, 'work', 'lands', 'day'] : [w])).filter((w) => sortsNow.includes(w))) && J(F.worlds()) === J(['any', ...Object.keys(F.WORLDS).filter((w) => w !== 'everywhere')]) && F.worlds().join(' ').startsWith('any today noir road west space'), { sortsNow, walk: F.worlds() });
  await pressAt('[data-faces-sort="other"]'); await sleep(500);
  const rest = await ev("[...document.querySelectorAll('.wz-faces-others [data-faces-sort]')].map((x) => x.getAttribute('data-faces-sort'))");
  const inKit = ['today', 'work', 'lands', 'day', ...worlds.filter((w) => w !== 'today')];
  const own12 = sortsNow.filter((k) => k && k !== 'other');
  ok('FW12: the headings over the clothes: her own world\'s first, then Anywhere, then Other Worlds, which opens the rest in the kit\'s one order', sortsNow.at(-1) === 'other' && sortsNow.includes('') && own12.length >= 1 && rest.length >= 4 && J(rest) === J(inKit.filter((k) => rest.includes(k))) && own12.every((k) => !rest.includes(k)) && J(F.worlds()) === J(['any', ...Object.keys(F.WORLDS).filter((w) => w !== 'everywhere')]), { sortsNow, rest, walk: F.worlds() });
  const cutOf = async (part) => {
    await pressAt(`[data-faces-part="${part}"]`); await sleep(900);
    const box = await ev("(() => { const c = document.querySelector('[data-faces-pick] .wz-faces-pic'); return c ? [c.clientWidth, c.clientHeight] : null; })()");
    const def = F.WHOLE_PARTS.find((p) => p.id === part);
    const k = F.wholeAt(who2, box[0], box[1], def.cut, 'novel').k, tall = -F.figurePlaces(who2, { x: 0, y: 0, k: 1 }).whole[1];
    return { part, box, shown: Math.round((box[1] / (k * tall)) * 100) / 100 };
  };
  const who2 = F.walkIn(Math.floor(SEED * 1e6), {}, 12)[1];
  const cuts = [await cutOf('hats'), await cutOf('hair')];
  await frame('whole-hats-machina-1366');
  ok('FW13: in the whole figure, Hats and Hair show head and shoulders: little over half of their height at most', cuts.every((c) => c.shown <= 0.66), cuts);
  await pressAt('[data-faces-look="face"]'); await sleep(500);
  await pressAt('[data-faces-part="hair"]'); await sleep(900);
  const hair = await ev("[...document.querySelectorAll('[data-faces-sort]')].map((x) => x.getAttribute('data-faces-sort'))");
  ok('FW11: the hair is sorted under small words', hair.length >= 4 && hair.includes('Short') && hair.includes('Long'), hair);
  await app.key('Escape'); await sleep(400);

  const shapes = [];
  for (const [look, want] of [['machina', '0px'], ['flux', '0px'], ['nomad', '0px'], ['plateau', '4px']]) {
    await app.emulateDpr(1, 1366, 768);
    await open(look);
    await openFaces();
    const of = (list) => ev(`(() => ${J(list)}.map((s) => { const e = document.querySelector(s); return [s, e ? getComputedStyle(e).borderTopLeftRadius : null]; }))()`);
    const walking = await of(['[data-faces-world]', '.wz-faces-seg', '[data-faces-light]', '[data-faces-person]']);
    await pressAt('[data-faces-person="1"]'); await sleep(900);
    const one = await of(['[data-faces-part]', '.wz-faces-hint', '[data-faces-big]', '.wz-faces-pic']);
    shapes.push({ look, want, got: [...walking, ...one] });
    await frame(`shape-${look}-1366`);
    await app.key('Escape'); await sleep(400);
  }
  ok('FW14: the chips, the lights and the pictures take each look\'s own shape', shapes.every((s) => s.got.every(([, r]) => r === s.want)), shapes.map((s) => ({ look: s.look, off: s.got.filter(([, r]) => r !== s.want) })));

  // the pictures she chooses from: the part seen, the person filling the tile, one place while the hats change
  await app.emulateDpr(1, 1366, 768);
  await open('machina');
  await openFaces();
  await sleep(900);
  const tops = await ev("[...document.querySelectorAll('[data-faces-person] canvas')].map((c) => { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x += 2) if (d[(y * c.width + x) * 4 + 3]) return Math.round((y / c.height) * 100) / 100; return 1; })");
  ok('FW16: those who walk in fill their tiles: their own hair or hat a breath under the edge', tops.length >= 9 && tops.every((t) => t >= 0.05 && t <= 0.11), tops);
  await frame('fill-machina-1366');
  await pressAt('[data-faces-person="1"]'); await sleep(900);
  const scale = () => ev("[...document.querySelectorAll('[data-faces-pick] .wz-faces-pic')].map((p) => { const f = p.getAttribute('data-faces-frame'); return f ? Math.round((JSON.parse(f).k / p.clientWidth) * 100000) / 100000 : null; })");
  await pressAt('[data-faces-part="nose"]'); await sleep(900);
  const noses = await scale();
  await frame('noses-near-machina-1366');
  await pressAt('[data-faces-part="hair"]'); await sleep(900);
  const hairs = await scale();
  ok('FW15: the face\'s own parts are cut to the face, all alike; hair stays whole', noses.length >= 4 && noses.every((k) => k !== null && k === noses[0]) && hairs.every((k) => k !== null) && noses[0] >= 1.8 * Math.max(...hairs), { nose: noses.slice(0, 3), hair: hairs.slice(0, 3) });   // about twice as near as a whole head
  const at1 = () => ev("document.querySelector('[data-faces-big]')?.getAttribute('data-faces-frame') ?? null");
  await pressAt('[data-faces-part="hats"]'); await sleep(900);
  const stood1 = await at1();
  const hats = await ev("[...document.querySelectorAll('[data-faces-pick]')].filter((x) => x.getAttribute('aria-pressed') !== 'true').map((x) => x.getAttribute('data-faces-pick')).slice(0, 3)");
  const places1 = [stood1];
  for (const h of hats) { await pressAt(`[data-faces-pick="${h}"]`); await sleep(500); places1.push(await at1()); }
  await frame('hats-one-place-machina-1366');
  const onNow = await ev("(() => { const b = document.querySelector('[data-faces-pick][aria-pressed=\"true\"]'); return b ? [b.getAttribute('data-faces-pick'), b.querySelector('.wz-faces-pic')?.getAttribute('data-faces-shows') ?? null] : null; })()");
  ok('FW18: the hat they have on: its own picture shows it on', !!onNow && String(onNow[1] ?? '').split(' ').includes(onNow[0]), { onNow });
  ok('FW17: the one being changed keeps one place while their hats change', !!stood1 && hats.length >= 2 && places1.every((p) => p === stood1), { places: places1 });
  await app.key('Escape'); await sleep(400);

  for (const [look, w, h] of [['flux', 1366, 768], ['plateau', 1920, 1080], ['nomad', 390, 844]]) {
    if (!FRAMES) break;
    await app.emulateDpr(1, w, h);
    await open(look);
    await ev(`Math.random = () => ${SEED}; null`);
    await app.keyCombo('k'); await until("!!document.querySelector('[data-find-q]')", 'Find', 8000);
    await app.cdp('Input.insertText', { text: 'faces' }); await sleep(600); await app.key('Enter');
    if (!(await until("!!document.querySelector('[data-faces-person]')", 'the window', 20000))) continue;
    await sleep(900); await frame(`walk-${look}-${w}`);
    await pressAt('[data-faces-person="2"]'); await sleep(900); await frame(`one-${look}-${w}`);
  }
});
const fails = checks.filter((c) => !c).length + (checks.length === EXPECTED ? 0 : 1);
console.log(fails ? `\nFACES-WINDOW VERIFY: FAIL - ${fails}/${EXPECTED} failed` : `\nFACES-WINDOW VERIFY: PASS (${checks.length} checks)`);
process.exit(fails ? 1 : 0);
