// FACES, KEEP AND THE PLACES (INK; Fable's cast\brief.md, sections 3, 5 and 6). Machina, seeded through the seams; real presses. A Person Card whose words say bald and fifty.
// (Fable, Dec 31: no Board shows the die to a writer any more. 'wrizo-die' = '1' is a builder's key that shows it, so that what is in the tray stays checked here; that no writer sees it is import-board-dec31's to say.)
//   FK1  the Card's Faces row: the first ones who walk in are near what the Card says; their name and first line stand under the large one
//   FK2  Keep: the window shuts and the Portrait holds the names of the parts, the age, the build and the mood, and nothing else
//   FK3  one Ctrl + Z takes it back
//   FK4  kept again, then the app read again: the same face, drawn on the Card and on the Board
//   FK5  the Character screen draws them, and its mark opens Faces
//   FK6  from the tray's mark, no Card open: Keep as a New Person makes their Card; the window stays with Kept and Undo, and Undo takes the Card away
//   FK7  a Board of two hundred people with faces opens in the time one without takes (a half more and 400 ms at most), and the faces come after
// Run: node scripts/harness/faces-keep-dec26.mjs (from apps/desktop, after the web build). WS_FRAMES=<dir> writes its pictures.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
Object.assign(process.env, { WS_REORG: '1', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const esbuild = createRequire(createRequire(path.join(ROOT, 'package.json')).resolve('vite'))('esbuild');
const built = await esbuild.build({ stdin: { contents: "export { faceValue } from './store/keptPerson'; export { someone } from './studio/faces/walk';", resolveDir: path.join(ROOT, 'src'), loader: 'ts' }, bundle: true, write: false, format: 'esm', platform: 'neutral', logLevel: 'silent' });
const F = await import('data:text/javascript;base64,' + Buffer.from(built.outputFiles[0].text).toString('base64'));
const FRAMES = process.env.WS_FRAMES || (process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'frames') : '');
const J = JSON.stringify, sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const checks = [], EXPECTED = 7;
const ok = (name, pass, got) => { checks.push(pass); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass ? '' : `  -- ${J(got).slice(0, 900)}`}`); };
const T = '2026-04-01T00:00:00.000Z';
const NAMES = ['head', 'hair', 'hairInk', 'beard', 'brows', 'eyes', 'iris', 'nose', 'mouth', 'ear', 'skin', 'coat', 'top', 'bottom', 'shoes', 'held', 'pose', 'posture', 'chair', 'mood', 'extras', 'age', 'weight', 'v'];

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const until = (cond, label, timeout = 20000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
  const frame = async (n) => { if (!FRAMES) return; const shot = await app.cdp('Page.captureScreenshot', { format: 'png' }); fs.mkdirSync(FRAMES, { recursive: true }); fs.writeFileSync(path.join(FRAMES, `faces-${n}.png`), Buffer.from(shot.data, 'base64')); };
  const press = async (sel, wait = 700) => {
    const at = await ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return r.width ? { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) } : null; })()`);
    if (!at) return false;
    await app.mouseMove(at.x, at.y); await app.mouseDown(at.x, at.y); await sleep(40); await app.mouseUp(at.x, at.y); await sleep(wait);
    return true;
  };
  const stored = () => ev("(() => { const b = (JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === 'board-cast')?.boxes ?? []).filter((x) => !x.deletedAt); return { ilse: b.find((x) => x.id === 'ilse')?.fields?.portrait ?? null, others: b.filter((x) => x.kind === 'text' && x.id !== 'ilse').map((x) => ({ id: x.id, portrait: x.fields?.portrait ?? null })) }; })()");
  const flush = async () => { await sleep(2600); await ev('window.wrizoFlushNow?.(); null'); await sleep(300); };   // the Board saves on its own clock first (the Silhouettes checks' wait)
  const board = async () => { await ev("location.hash = '#/'; null"); await sleep(300); await ev("location.hash = '#/page/board-cast'; null"); await until("!!document.querySelector('[data-box-id=\"ilse\"]')", 'the Board'); await sleep(900); };
  const openCard = async () => {
    const at = await ev("(() => { const r = document.querySelector('[data-box-id=\"ilse\"]').getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + 14) }; })()");
    await app.doubleClick(at.x, at.y);
    await until("!!document.querySelector('.board-popup-backdrop [role=\"dialog\"]')", 'the Card'); await sleep(900);
  };
  const windowUp = () => until("!!document.querySelector('[data-faces-window] [data-faces-person]')", 'the window', 20000);
  const card = (id, words, extra = {}) => ({ id, kind: 'text', x: 0.1, y: 0.1, w: 0.2, h: 0.1, z: 1, text: words, updatedAt: T, ...extra });
  const def = (id, name, fields = []) => ({ id: `kind-${id}`, kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 0, updatedAt: T, cardKindDef: { id, name, fields } });
  const boxes = [def('person', 'Person', [{ id: 'portrait', name: 'Portrait', type: 'link' }]), card('ilse', 'Brother Ilse\nA bald man of fifty who keeps the bees.', { cardKind: 'person' })];

  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-die','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); null");
  await app.reload();
  await until("typeof window.wrizoCreateJournalPage === 'function'", 'the seams', 40000);
  await until("!document.querySelector('.wz-splash')", 'splash gone');
  await ev("window.wrizoTheme.set('machina'); null"); await sleep(400);
  await ev(`window.wrizoCreateJournalPage(${J({ id: 'board-cast', pageType: 'board', text: 'People', boxes, createdAt: T, origin: 'loose', source: 'page' })}); window.wrizoFlushNow(); null`);
  await sleep(400);

  await board(); await openCard();
  await press('.board-popup-backdrop [data-faces-row]', 900); await windowUp(); await sleep(900);
  const walk = await ev("[...document.querySelectorAll('[data-faces-person]')].map((x) => x.getAttribute('aria-label'))");
  await frame('card-walk-machina-1366');
  await press('[data-faces-person="1"]', 900);
  const said = await ev("document.querySelector('[data-faces-said]')?.textContent ?? null");
  ok('FK1: the first ones who walk in are near what the Card says; their name and first line under the large one', walk.length >= 9 && walk.every((l) => l.includes('Bald Crown')) && said === 'Brother IlseA bald man of fifty who keeps the bees.', { walk: walk.slice(0, 3), said });
  await frame('card-one-machina-1366');

  await press('[data-faces-keep="here"]', 900); await flush();
  const shut = await ev("!document.querySelector('[data-faces-window]')");
  const kept = (await stored()).ilse;
  ok('FK2: Keep: the window shuts and the Portrait holds the names, the age, the build and the mood, and nothing else', shut && !!kept && kept.e === '' && J(Object.keys(kept).sort()) === J(['e', 'face']) && Object.keys(kept.face).every((k) => NAMES.includes(k)) && kept.face.v === 1 && kept.face.hair === 'bald', { shut, kept });

  await app.keyCombo('z'); await sleep(700); await flush();
  const back = (await stored()).ilse;
  ok('FK3: one Ctrl + Z takes it back', back === null, { back });

  await press('.board-popup-backdrop [data-faces-row]', 900); await windowUp(); await sleep(900);
  await press('[data-faces-person="1"]', 900); await press('[data-faces-keep="here"]', 900); await flush();
  const again = (await stored()).ilse;
  await app.reload(); await until("typeof window.wrizoCreateJournalPage === 'function'", 'the seams again', 40000);
  await board();
  const after = (await stored()).ilse;
  const onBoard = await until("!!document.querySelector('[data-box-id=\"ilse\"] [data-face] image')", 'the face on the Board', 15000);
  await openCard();
  const onCard = await until("!!document.querySelector('.board-popup-backdrop svg.wz-kept[data-face] image')", 'the face on the Card', 15000);
  ok('FK4: kept, then the app read again: the same face, on the Card and on the Board', !!again && J(again) === J(after) && onBoard && onCard, { again, after, onBoard, onCard });
  await frame('card-kept-machina-1366');
  await press('.board-popup-done', 900);

  await ev("location.hash = '#/who/board-cast/ilse'; null");
  const figure = await until("!!document.querySelector('[data-who-figure=\"kept\"] ~ img[data-face], [data-who-figure=\"kept\"][data-face], img.wz-who-picture[data-face]')", 'the Character screen', 20000);
  await sleep(900); await frame('who-machina-1366');
  await press('[data-who-faces]', 900);
  const opened = await windowUp();
  await app.key('Escape'); await sleep(500);
  ok('FK5: the Character screen draws them, and its mark opens Faces', figure && opened, { figure, opened });

  await board();
  await press('[data-dice-mark]', 900);
  await press('[data-dice-tool="faces"]', 900); await windowUp(); await sleep(900);
  await press('[data-faces-person="0"]', 900);
  const label = await ev("document.querySelector('[data-faces-keep]')?.getAttribute('data-faces-keep') ?? null");
  await press('[data-faces-keep="new"]', 900); await flush();
  const made = (await stored()).others.filter((x) => x.portrait?.face);
  const stays = await ev("({ up: !!document.querySelector('[data-faces-window]'), kept: !!document.querySelector('[data-faces-kept]') })");
  await frame('world-kept-machina-1366');
  await press('[data-faces-undo]', 900); await flush();
  const gone = (await stored()).others.filter((x) => x.portrait?.face);
  ok('FK6: no Card open: Keep as a New Person makes their Card; the window stays, and Undo takes it away', label === 'new' && made.length === 1 && stays.up && stays.kept && gone.length === 0, { label, made: made.length, stays, gone: gone.length });

  // two hundred people: the clock with faces and without, the same Board otherwise
  const many = (id, faces) => ({ id, pageType: 'board', text: id, createdAt: T, origin: 'loose', source: 'page', boxes: [def('person', 'Person', [{ id: 'portrait', name: 'Portrait', type: 'link' }]),
    ...Array.from({ length: 200 }, (_, i) => ({ id: id + '-' + i, kind: 'text', x: 0.01 + (i % 4) * 0.245, y: 0.02 + Math.floor(i / 4) * 0.11, w: 0.22, h: 0.09, z: 1, updatedAt: T, text: 'Person ' + i, cardKind: 'person', ...(faces ? { fields: { portrait: F.faceValue(F.someone(i * 7 + 3, {})) } } : {}) }))] });
  await ev("location.hash = '#/'; null"); await sleep(400);
  await ev(`window.wrizoCreateJournalPage(${J(many('board-plain', false))}); window.wrizoCreateJournalPage(${J(many('board-many', true))}); window.wrizoFlushNow(); null`);
  await sleep(600);
  const clock = async (id) => { await ev("location.hash = '#/'; null"); await sleep(1500); return ev(`new Promise((res) => { const t0 = performance.now(); location.hash = '#/page/${id}'; const tick = () => { if (document.querySelectorAll('[data-box-id^="${id}-"]').length >= 200) requestAnimationFrame(() => res(Math.round(performance.now() - t0))); else if (performance.now() - t0 > 20000) res(20000); else requestAnimationFrame(tick); }; tick(); })`); };
  await clock('board-plain'); await clock('board-many');   // once each first, so neither pays for code that loads only once
  const plain = [await clock('board-plain'), await clock('board-plain'), await clock('board-plain')].sort((a, b) => a - b)[1];
  const withFaces = [await clock('board-many'), await clock('board-many'), await clock('board-many')].sort((a, b) => a - b)[1];
  const came = await until("document.querySelectorAll('[data-box-id^=\"board-many-\"] [data-face] image').length >= 150", 'the faces', 30000);
  const count = await ev("document.querySelectorAll('[data-box-id^=\"board-many-\"] [data-face] image').length");
  console.log(`      clock: 200 without ${plain} ms, with faces ${withFaces} ms; drawn ${count}`);
  ok('FK7: two hundred people with faces open in the time without takes, and the faces come after', plain < 20000 && withFaces <= plain * 1.5 + 400 && came, { plain, withFaces, count });
}, process.env.WR_DIST ? { dist: path.resolve(process.env.WR_DIST) } : undefined);
const fails = checks.filter((c) => !c).length + (checks.length === EXPECTED ? 0 : 1);
console.log(fails ? `\nFACES-KEEP VERIFY: FAIL - ${fails}/${EXPECTED} failed` : `\nFACES-KEEP VERIFY: PASS (${checks.length} checks)`);
process.exit(fails ? 1 : 0);
