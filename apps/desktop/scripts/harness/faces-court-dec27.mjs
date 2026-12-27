// FACES, THE COURT AND THE KIT OF L130 (INK; Fable, Dec 27, 2:43 am: a sixth world from the kit's own WORLDS, the thing's own name, nine moods, the row of worlds opens with the chosen one in sight).
//   CT1 the walk offers the kit's six worlds by the kit's names, after Anyone
//   CT2 with The Court chosen, the one she presses wears it: Clothes opens on The Court and the tile they have on carries the garment's own name, as its second line and as the press's title
//   CT3 that second line is never cut: no dots, inside its tile
//   CT4 a dress with a second home (Shanghai about 1925) is offered under Noir too
//   CT5 in a narrow window the row of worlds over the clothes opens with the chosen one in sight
//   CT6 Mood offers nine
//   CT7 whole figures stand at ease, arms down, where no stance is kept (Fable, Dec 27, 3:02 am)
//   CT8 names stand whole; the thing's own name shows only under the one they have on (and the one under the pointer or the keys) (3:13 am)
// Run: node scripts/harness/faces-court-dec27.mjs (from apps/desktop, after the web build). WS_FRAMES=<dir> writes its pictures.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const here = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(here, '..', '..'), SRC = path.join(ROOT, 'src');
const esbuild = createRequire(createRequire(path.join(ROOT, 'package.json')).resolve('vite'))('esbuild');
const built = await esbuild.build({ stdin: { contents: "import './people/cast.js'; export * from './studio/faces/walk';", resolveDir: SRC, loader: 'ts' }, bundle: true, write: false, format: 'esm', platform: 'neutral', logLevel: 'silent' });
const F = await import('data:text/javascript;base64,' + Buffer.from(built.outputFiles[0].text).toString('base64'));
const FRAMES = process.env.WS_FRAMES || (process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'frames') : '');
const J = JSON.stringify, sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const checks = [], EXPECTED = 8;
const ok = (name, pass, got) => { checks.push(pass); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass ? '' : `  -- ${J(got).slice(0, 900)}`}`); };
const SEED = 0.4321;   // the window's first throw, held still so the check knows who walks in

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const until = (cond, label, timeout = 20000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
  const frame = async (n) => { if (!FRAMES) return; const shot = await app.cdp('Page.captureScreenshot', { format: 'png' }); fs.mkdirSync(FRAMES, { recursive: true }); fs.writeFileSync(path.join(FRAMES, `faces-court-${n}.png`), Buffer.from(shot.data, 'base64')); };
  const press = async (x, y) => { for (const type of ['mousePressed', 'mouseReleased']) await app.cdp('Input.dispatchMouseEvent', { type, x, y, button: 'left', clickCount: 1 }); await sleep(350); };
  const pressAt = async (sel) => { const at = await ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; e.scrollIntoView({ block: 'nearest', inline: 'nearest' }); const r = e.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; })()`); if (at) await press(at[0], at[1]); return !!at; };

  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); null");
  await app.reload(); await until("typeof window.wrizoCreateJournalPage === 'function'", 'the seams', 40000);
  await ev("window.wrizoTheme.set('machina'); history.replaceState(null, '', '/?reorg=1#/'); null");
  await app.reload(); await until("typeof window.wrizoCreateJournalPage === 'function'", 'the seams again', 40000);
  await ev("window.wrizoCreateJournalPage({ id: 'ct', text: 'Ada came in.', source: 'page', origin: 'loose', createdAt: '2026-04-01T00:00:00.000Z' }); window.wrizoFlushNow(); null");
  await ev("location.hash = '#/page/ct'; null");
  await until("!!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", 'the page', 60000);
  await sleep(1500);
  await ev(`Math.random = () => ${SEED}; null`);
  await app.keyCombo('k'); await until("!!document.querySelector('[data-find-q]')", 'Find', 8000);
  await app.cdp('Input.insertText', { text: 'faces' }); await sleep(600);
  await app.key('Enter');
  await until("!!document.querySelector('[data-faces-window] [data-faces-person]')", 'the window', 20000);
  await sleep(900);

  const chips = await ev("[...document.querySelectorAll('[data-faces-world]')].map((x) => x.textContent)");
  // SUPERSEDED (Fable, Dec 27, 4:28 and 4:31 am: eight worlds; Today is one world, so 'everywhere' is no word of its own). The former line, verbatim:
  //> ok('CT1: the walk offers the kit\'s six worlds by the kit\'s names, after Anyone', J(chips) === J(['Anyone', 'Today', 'Noir', 'The Road', 'The West', 'Space', 'The Court']), chips);
  // SUPERSEDED (Fable, Dec 27, 5:43 am: Yesterday, the ninth world). The former line, verbatim:
  //> ok('CT1: the walk offers the kit\'s worlds by the kit\'s names, after Anyone', J(chips) === J(['Anyone', 'Today', 'Noir', 'The Road', 'The West', 'Space', 'The Court', 'The Drawing Room']), chips);
  ok('CT1: the walk offers the kit\'s worlds by the kit\'s names, after Anyone', J(chips) === J(['Anyone', 'Today', 'Noir', 'The Road', 'The West', 'Space', 'The Court', 'The Drawing Room', 'Yesterday']), chips);

  await pressAt('[data-faces-world="court"]'); await sleep(1500);
  await frame('walk-1366');
  // somebody grown (a child is not offered the grown dresses)
  const throwNow = F.walkIn(Math.floor(SEED * 1e6) + 1, {}, 15, 'court'), grown = Math.max(0, throwNow.findIndex((w) => w.head !== 'child'));
  await pressAt(`[data-faces-person="${grown}"]`); await sleep(900);
  await pressAt('[data-faces-part="top"]'); await sleep(1500);
  const clothes = await ev("(() => { const open = document.querySelector('[data-faces-sort][aria-pressed=\"true\"]'), on = document.querySelector('[data-faces-pick][aria-pressed=\"true\"]'), note = on?.querySelector('.wz-faces-note'); return { sort: open?.textContent ?? null, pick: on?.getAttribute('data-faces-pick') ?? null, title: on?.getAttribute('title') ?? null, note: note?.textContent ?? null, seen: note ? note.getClientRects().length > 0 : false }; })()");
  ok('CT2: The Court chosen, the one she presses wears it: Clothes opens on The Court and the tile they have on carries the thing\'s own name, as its second line and the press\'s title', clothes.sort === 'The Court' && !!clothes.note && clothes.seen && clothes.title === clothes.note, clothes);
  await frame('clothes-1366');
  const lines = await ev("[...document.querySelectorAll('[data-faces-pick] .wz-faces-note')].map((n) => { const r = n.getBoundingClientRect(), b = n.closest('button').getBoundingClientRect(), s = getComputedStyle(n); return { text: n.textContent, cut: n.scrollWidth > n.clientWidth + 1 || s.textOverflow === 'ellipsis', out: r.bottom > b.bottom + 1 || r.right > b.right + 1 }; })");
  ok('CT3: that second line is never cut: no dots, inside its tile', lines.length >= 5 && lines.every((l) => !l.cut && !l.out), { n: lines.length, bad: lines.filter((l) => l.cut || l.out).slice(0, 4) });

  const wall = await ev("[...document.querySelectorAll('[data-faces-pick]')].map((b) => { const n = b.querySelector('.wz-faces-name'), s = getComputedStyle(n), note = b.querySelector('.wz-faces-note'); return { cut: n.scrollWidth > n.clientWidth + 1 || s.textOverflow === 'ellipsis', note: !!note && getComputedStyle(note).visibility === 'visible', on: b.getAttribute('aria-pressed') === 'true' }; })");
  ok('CT8: names stand whole, and only the one they have on shows its second line', wall.length >= 5 && wall.every((w) => !w.cut) && wall.some((w) => w.on && w.note) && wall.every((w) => w.note === w.on), { n: wall.length, cut: wall.filter((w) => w.cut).length, notes: wall.filter((w) => w.note).length });
  await pressAt('[data-faces-sort="other"]'); await sleep(500);   // (the other worlds' headings stand behind Other Worlds since 6:26)
  await pressAt('[data-faces-sort="noir"]'); await sleep(900);
  const noir = await ev("[...document.querySelectorAll('[data-faces-pick]')].map((b) => [b.getAttribute('data-faces-pick'), b.getAttribute('title')])");
  ok('CT4: a dress with a second home is offered under Noir too', noir.some(([id]) => id === 'qipao') && noir.some(([, title]) => title === 'Qipao, about 1925'), noir.slice(0, 40).map(([id]) => id));
  await pressAt('[data-faces-sort="court"]'); await sleep(600);

  await app.emulateDpr(1, 560, 844); await sleep(900);
  await pressAt('[data-faces-part="coat"]'); await sleep(700);
  await pressAt('[data-faces-part="top"]'); await sleep(900);
  const row = await ev("(() => { const r = document.querySelector('.wz-faces-sorts'), c = r?.querySelector('[aria-pressed=\"true\"]'); if (!r || !c) return null; const a = r.getBoundingClientRect(), b = c.getBoundingClientRect(); return { chip: c.textContent, longer: r.scrollWidth > r.clientWidth, seen: b.left >= a.left - 1 && b.right <= a.right + 1, at: [Math.round(a.left), Math.round(a.right), Math.round(b.left), Math.round(b.right)] }; })()");
  // SUPERSEDED (Fable, Dec 27, 6:26 am: a long row of headings folds: her own world's, Anywhere, then Other Worlds: the row is short now). The former line, verbatim:
  //> ok('CT5: in a narrow window the row of worlds over the clothes opens with the chosen one in sight', !!row && row.chip === 'The Court' && row.longer && row.seen, row);
  ok('CT5: in a narrow window the chosen heading over the clothes is in sight', !!row && row.chip === 'The Court' && row.seen, row);
  await frame('narrow-560');

  await app.emulateDpr(1, 1366, 768); await sleep(700);
  await pressAt('[data-faces-part="mood"]'); await sleep(1200);
  const moods = await ev("[...document.querySelectorAll('[data-faces-pick]')].map((b) => b.getAttribute('data-faces-pick'))");
  ok('CT6: Mood offers nine', J(moods) === J(['null', 'laugh', 'sad', 'angry', 'afraid', 'surprised', 'crying', 'sly', 'proud']), moods);
  await frame('moods-1366');

  await pressAt('[data-faces-look="whole"]'); await sleep(1500);
  const stances = await ev("[...document.querySelectorAll('[data-faces-window] [data-faces-stance]')].map((x) => x.getAttribute('data-faces-stance'))");
  ok('CT7: whole figures stand at ease, arms down, where no stance is kept', stances.length >= 2 && stances.every((s) => s === 'standing'), stances.slice(0, 6));
  await frame('whole-1366');
});
const fails = checks.filter((c) => !c).length + (checks.length === EXPECTED ? 0 : 1);
console.log(fails ? `\nFACES-COURT VERIFY: FAIL - ${fails}/${EXPECTED} failed` : `\nFACES-COURT VERIFY: PASS (${checks.length} checks)`);
process.exit(fails ? 1 : 0);
