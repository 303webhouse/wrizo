// THE KIT IN PIECES, AND TODAY AS ONE WORLD (INK; Fable, Dec 27, 4:28 and 4:31 am; the kit's PAGE-CHANGES.txt).
//   PC1 a Board with one person of The Court: their face shows, and of the worlds' files only The Court's was fetched
//   PC2 the window brings the rest and walks them in; The Drawing Room is offered, and there is no word 'Everywhere'
//   PC3 Today is one world: of its throws, a third are dealt from the first Today and the others from everywhere
//   PC4 nobody waits: with no world's file to be had, the window still walks people of Today in (Fable, Dec 27, 5:30 am)
// Run: node scripts/harness/faces-pieces-dec27.mjs (from apps/desktop, after the web build).
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const here = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(here, '..', '..'), SRC = path.join(ROOT, 'src');
const esbuild = createRequire(createRequire(path.join(ROOT, 'package.json')).resolve('vite'))('esbuild');
const built = await esbuild.build({ stdin: { contents: "import './people/cast.js'; export * from './studio/faces/walk'; export { faceValue } from './store/keptPerson'; export { dress } from './people/figure.js'; export { roll } from './people/core.js';", resolveDir: SRC, loader: 'ts' }, bundle: true, write: false, format: 'esm', platform: 'neutral', logLevel: 'silent' });
const F = await import('data:text/javascript;base64,' + Buffer.from(built.outputFiles[0].text).toString('base64'));
const FRAMES = process.env.WS_FRAMES || (process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'frames') : '');
const J = JSON.stringify, sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const checks = [], EXPECTED = 4;
const ok = (name, pass, got) => { checks.push(pass); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass ? '' : `  -- ${J(got).slice(0, 900)}`}`); };

const T = '2026-04-01T00:00:00.000Z';
const boxes = [{ id: 'kind-person', kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 0, updatedAt: T, cardKindDef: { id: 'person', name: 'Person', fields: [{ id: 'portrait', name: 'Portrait', type: 'link' }] } },
  { id: 'haru', kind: 'text', x: 0.1, y: 0.2, w: 0.3, h: 0.2, z: 1, text: 'Haru', cardKind: 'person', updatedAt: T, fields: { portrait: F.faceValue(F.someone(67, { age: 0.28 }, 'court')) } }];

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const until = (cond, label, timeout = 20000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
  const frame = async (n) => { if (!FRAMES) return; const shot = await app.cdp('Page.captureScreenshot', { format: 'png' }); fs.mkdirSync(FRAMES, { recursive: true }); fs.writeFileSync(path.join(FRAMES, `faces-pieces-${n}.png`), Buffer.from(shot.data, 'base64')); };
  const fetched = () => ev("performance.getEntriesByType('resource').map((e) => (/\\/(world-[a-z]+)-[^/]*\\.js$/.exec(e.name) || [])[1]).filter(Boolean)");

  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); null");
  await app.reload(); await until("typeof window.wrizoCreateJournalPage === 'function'", 'the seams', 40000);
  await ev("window.wrizoTheme.set('machina'); history.replaceState(null, '', '/?reorg=1#/'); null");
  await app.reload(); await until("typeof window.wrizoCreateJournalPage === 'function'", 'the seams again', 40000);
  await until("!document.querySelector('.wz-splash')", 'splash gone');
  await ev(`window.wrizoCreateJournalPage(${J({ id: 'pc', pageType: 'board', text: 'People', boxes, createdAt: T, origin: 'loose', source: 'page' })}); window.wrizoFlushNow(); null`);
  await ev('performance.clearResourceTimings(); null');
  await ev("location.hash = '#/page/pc'; null");
  const shown = await until("!!document.querySelector('[data-box-id=\"haru\"] [data-bc-face=\"person\"] svg[data-face] image')", 'the face on the Card', 30000);
  await sleep(1500);
  const first = await fetched();
  ok('PC1: a Board with one person of The Court: their face shows, and of the worlds\' files only The Court\'s was fetched', shown && J([...new Set(first)]) === J(['world-court']), { shown, first });
  await frame('board-machina-1366');

  await ev("Math.random = () => 0.4321; null");
  // she presses the Card once, then asks Find
  const at = await ev("(() => { const r = document.querySelector('[data-box-id=\"haru\"]').getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; })()");
  for (const type of ['mousePressed', 'mouseReleased']) await app.cdp('Input.dispatchMouseEvent', { type, x: at[0], y: at[1], button: 'left', clickCount: 1 });
  await sleep(500);
  await app.keyCombo('k'); const findUp = await until("!!document.querySelector('[data-find-q]')", 'Find', 8000);
  await app.cdp('Input.insertText', { text: 'faces' }); await sleep(900);
  const listed = await ev("[...document.querySelectorAll('[data-find-row]')].slice(0, 3).map((x) => x.getAttribute('data-find-row'))");
  await app.key('Enter');
  const walked = await until("!!document.querySelector('[data-faces-window] [data-faces-person]')", 'the window', 30000);
  await sleep(1200);
  const all = [...new Set(await fetched())].sort();
  const chips = await ev("[...document.querySelectorAll('[data-faces-world]')].map((x) => x.textContent)");
  ok('PC2: the window brings the rest and walks them in; The Drawing Room is offered, and there is no word Everywhere', walked && listed[0] === 'faces' && all.length >= 7 && chips.includes('The Drawing Room') && !chips.some((c) => /everywhere/i.test(c)), { all, chips, findUp, listed });
  await frame('walk-machina-1366');

  // no world's file to be had: the walk stands all the same, dealt from what came with the window
  await app.key('Escape'); await sleep(400);
  await app.cdp('Network.enable'); await app.cdp('Network.setBlockedURLs', { urls: ['*world-*'] });
  await app.reload(); await until("typeof window.wrizoCreateJournalPage === 'function'", 'the seams once more', 40000);
  await ev("window.wrizoCreateJournalPage({ id: 'pg', text: 'Ada came in.', source: 'page', origin: 'loose', createdAt: '2026-04-01T00:00:00.000Z' }); window.wrizoFlushNow(); null");
  await ev("location.hash = '#/page/pg'; null"); await until("!!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", 'the page', 60000); await sleep(1500);
  await app.keyCombo('k'); await until("!!document.querySelector('[data-find-q]')", 'Find', 8000);
  await app.cdp('Input.insertText', { text: 'faces' }); await sleep(900); await app.key('Enter');
  const stood = await until("!!document.querySelector('[data-faces-window] [data-faces-person]')", 'the window with no worlds', 30000);
  await sleep(900);
  const alone = await ev("({ deck: document.querySelector('.wz-faces-walkbox')?.getAttribute('data-faces-deck'), n: document.querySelectorAll('[data-faces-person]').length })");
  ok('PC4: nobody waits: with no world\'s file to be had, the window still walks people of Today in', stood && alone.deck === 'today' && alone.n >= 9, alone);
  await app.cdp('Network.setBlockedURLs', { urls: [] });

  // the clothes of each throw are the deal of the world its place in the line gives
  const dealt = (seed, world) => F.dress(seed, world, { age: F.roll(seed, { world }).age }).top;
  const off = Array.from({ length: 90 }, (_, seed) => seed).filter((seed) => F.someone(seed, {}, 'today').top !== dealt(seed, seed % 3 === 0 ? 'today' : 'everywhere'));
  const differ = Array.from({ length: 90 }, (_, seed) => seed).filter((seed) => seed % 3 !== 0 && dealt(seed, 'today') !== dealt(seed, 'everywhere')).length;
  ok('PC3: Today is one world: every third throw is dealt from the first Today, the others from everywhere', F.worlds().includes('today') && !F.worlds().includes('everywhere') && off.length === 0 && differ >= 30, { off: off.slice(0, 6), differ });
});
const fails = checks.filter((c) => !c).length + (checks.length === EXPECTED ? 0 : 1);
console.log(fails ? `\nFACES-PIECES VERIFY: FAIL - ${fails}/${EXPECTED} failed` : `\nFACES-PIECES VERIFY: PASS (${checks.length} checks)`);
process.exit(fails ? 1 : 0);
