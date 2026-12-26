// EXPORT: A SCRIPT WITH ITS STORYBOARD, LIVE (Fable, next wave three, part 6, 1). Machina; a screenplay whose Project has a Storyboard made from it, and one with none. Real presses.
//   L1  the PDF ways offer "With Its Storyboard", off, and the preview holds no picture
//   L2  Fountain and Final Draft offer no such switch
//   L3  on: the preview shows the frames, each with its line under it
//   L4  the PDF: one picture for every frame, three to a row, after its scene's words, inside the margins
//   L5  off again: the PDF holds no picture
//   L6  nothing is kept: she closes and opens the window and the switch is off
//   L7  a screenplay with no Storyboard shows no switch
//   L8  her script and her Board are as they were
//   L0  every page and control was reached
// Run: node scripts/harness/export-win-script-board-live-dec24.mjs (from apps/desktop, after pnpm build:web; or Actions)
import fs from 'node:fs';
import path from 'node:path';

Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const J = (v) => JSON.stringify(v);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const NAMES = ['L1', 'L2', 'L3', 'L4', 'L5', 'L6', 'L7', 'L8', 'L0'];
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass ? '' : `  ${J(detail).slice(0, 900)}`}`); };
const FRAMES = process.env.WS_FRAMES || (process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'frames') : '');

const el = (id, t, text) => ({ id, t, text });
const scene = (id, head, body) => ({ id, heading: el(id, 'scene', head), body });
const SCRIPT = { v: 1, scenes: [
  scene('s1', 'INT. LIGHTHOUSE - NIGHT', [el('a1', 'action', 'The lamp turns.'), el('a2', 'action', 'Maren counts the hulls.'), el('c1', 'character', 'maren'), el('d1', 'dialogue', 'Seven. There were eight.'), el('a3', 'action', 'She takes the tide book.'), el('a4', 'action', 'The key is gone.')]),
  scene('s2', 'EXT. HARBOUR - DAWN', [el('a5', 'action', 'Gulls on the empty slip.')]),
] };
const LINES = [['INT. LIGHTHOUSE - NIGHT', 'The lamp turns.'], ['INT. LIGHTHOUSE - NIGHT', 'Maren counts the hulls.'], ['INT. LIGHTHOUSE - NIGHT', 'She takes the tide book.'], ['INT. LIGHTHOUSE - NIGHT', 'The key is gone.'], ['EXT. HARBOUR - DAWN', 'Gulls on the empty slip.']];
// the Board as Board This Scene lays it: heading card, frame, her line, one group each; the frames drawn on, so a picture can be told
const stroke = (pts) => ({ points: pts.map(([x, y]) => ({ x, y, p: 0.5 })) });
const BOARD = [{ id: 'm', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, boardKind: 'storyboard', homeView: 'open' }, ...LINES.flatMap(([head, line], i) => {
  const x = 0.02 + (i % 4) * 0.24, y = 0.05 + Math.floor(i / 4) * 0.34, groupId = `g${i}`;
  return [{ id: `h${i}`, kind: 'text', x, y, w: 0.22, h: 0.07, z: i * 3 + 1, groupId, text: head, sourceEntryId: 'sc-1' },
    { id: `f${i}`, kind: 'ink', sheet: 'frame', x, y: y + 0.08, w: 0.22, h: 0.124, z: i * 3 + 2, groupId, strokes: [stroke([[0.05, 0.4], [0.95, 0.4]]), stroke([[0.15 + 0.15 * i, 0.1], [0.15 + 0.15 * i, 0.4]])] },
    { id: `l${i}`, kind: 'text', x, y: y + 0.21, w: 0.22, h: 0.09, z: i * 3 + 3, groupId, text: line }];
})];

/** The PDF's pages, each with its pictures (where each is drawn). */
function pdfPages(b) {
  const s = b.toString('latin1'), objects = new Map(Array.from(s.matchAll(/(\d+) 0 obj\n([\s\S]*?)\nendobj/g), (m) => [+m[1], m[2]]));
  return [...objects.values()].filter((o) => o.startsWith('<< /Type /Page /Parent')).map((o) => {
    const c = objects.get(+(o.match(/\/Contents (\d+) 0 R/) || [])[1]) ?? '';
    return Array.from(c.matchAll(/q ([\d.]+) 0 0 ([\d.]+) ([\d.-]+) ([\d.-]+) cm \/Im\d+ Do Q/g), (m) => ({ w: +m[1], h: +m[2], x: +m[3], y: +m[4] }));
  });
}

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const until = (cond, label, timeout = 20000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
  const unreached = [];
  const at = (sel) => ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return r.width ? { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) } : null; })()`);
  const press = async (sel, wait = 700) => { const p = await at(sel); if (!p) { unreached.push(sel); return false; } await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(wait); return true; };
  const frame = async (name) => { if (!FRAMES) return; const shot = await app.cdp('Page.captureScreenshot', { format: 'png' }); const data = shot.data ?? shot.result?.data; fs.mkdirSync(FRAMES, { recursive: true }); fs.writeFileSync(path.join(FRAMES, `${name}.png`), Buffer.from(data, 'base64')); };
  const keep = (name, bytes) => { if (!FRAMES) return; fs.mkdirSync(FRAMES, { recursive: true }); fs.writeFileSync(path.join(FRAMES, name), bytes); };
  const fresh = async () => {
    await ev('window.__was = 1; null');
    await app.reload();
    return until("!window.__was && document.readyState === 'complete' && typeof window.wrizoCreateJournalPage === 'function' && !!localStorage.getItem('wz.owner')", 'a new document, signed in', 45000);
  };
  const spy = () => ev(`window.__blobs = []; HTMLAnchorElement.prototype.click = function () {};
    if (!window.__kept) { window.__kept = URL.createObjectURL.bind(URL); URL.createObjectURL = (b) => { const u = window.__kept(b); if (b instanceof Blob) window.__blobs.push(b); return u; }; } null`);
  const goto = async (id) => {
    await ev(`location.hash = '#/page/${id}'; null`);
    if (!(await until(`location.hash.includes(${J('/page/' + id)}) && !!document.querySelector('.script-sheet .script-el') && !document.querySelector('.wz-splash')`, `the script ${id}`, 60000))) unreached.push(`page ${id}`);
    await sleep(1200);
    await spy();
  };
  const chord = async () => { await app.keyCombo('e', { shift: true }); await sleep(900); return until("!!document.querySelector('[data-export-window] [data-export-sheet=\"pdf\"]')", 'the window and its preview', 30000); };
  const escape = async () => {
    for (const type of ['rawKeyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type, key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27, nativeVirtualKeyCode: 27 });
    await sleep(700);
  };
  const state = () => ev(`(() => { const d = document.querySelector('[data-export-window]'); const s = d?.querySelector('[data-switch="exportWithStoryboard"]'); const svg = d?.querySelector('[data-export-sheet="pdf"]');
    return { way: d?.getAttribute('data-way') ?? null, on: s ? s.getAttribute('aria-checked') : null, label: s ? s.textContent.trim() : null, images: svg ? svg.querySelectorAll('image').length : -1,
      captions: svg ? [...svg.querySelectorAll('text')].filter((t) => t.getAttribute('font-size') === '9').map((t) => t.textContent) : [] }; })()`);
  const out = async (way) => {
    await ev('window.__blobs.length = 0; null');
    await press(`[data-export-quick="${way}"]`, 400);
    if (!(await until("window.__blobs.some((b) => b.type.startsWith('application/pdf'))", `${way} written`, 40000))) { unreached.push(`${way} file`); return Buffer.alloc(0); }
    const got = await ev(`(async () => { const b = window.__blobs.filter((x) => x.type.startsWith('application/pdf')).pop(); const a = new Uint8Array(await b.arrayBuffer()); let s = ''; for (let i = 0; i < a.length; i += 0x8000) s += String.fromCharCode(...a.subarray(i, i + 0x8000)); return btoa(s); })()`);
    return Buffer.from(got || '', 'base64');
  };
  const rows = () => ev(`(() => { window.wrizoFlushNow(); const all = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]'); return JSON.stringify([all.find((e) => e.id === 'sc-1')?.script ?? null, all.find((e) => e.id === 'story')?.boxes ?? null]); })()`);

  await app.emulateDpr(1, 2560, 1250);
  await ev("location.hash = '#/'; null"); await sleep(400);
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); null");
  await fresh();
  await ev(`(() => { const W = window; const d = W.wrizoCreateDrawer('The Eighth Hull'); const p = W.wrizoCreateBinder('The Eighth Hull', 'book', d.id ?? d); const pid = p.id ?? p;
    const mk = (row, i) => W.wrizoCreateJournalPage({ createdAt: '2026-04-01T00:00:0' + i + '.000Z', origin: 'project', source: 'page', ...row });
    mk({ id: 'sc-1', pageType: 'script', text: 'The Eighth Hull', projectId: pid, orderIndex: 0, script: ${J(SCRIPT)} }, 0);
    mk({ id: 'story', pageType: 'board', text: 'Storyboard', projectId: pid, boxes: ${J(BOARD)} }, 1);
    mk({ id: 'sc-2', pageType: 'script', text: 'No Pictures', origin: 'loose', script: ${J({ v: 1, scenes: [scene('z1', 'INT. ROOM - DAY', [el('z2', 'action', 'She waits.')])] })} }, 2);
    W.wrizoPatchEntry('story', { pageLinks: [{ id: 'link-1', bEntryId: 'sc-1', createdAt: '2026-04-01T00:00:00.000Z' }] });
    W.wrizoFlushNow(); return true; })()`);
  await ev("window.wrizoTheme.set('machina'); window.machina2Clock?.('23:00'); null");
  await fresh();

  await goto('sc-1');
  const before = await rows();
  await chord();
  const a = await state();
  await frame('export-script-board-off-machina-2560');
  ok('L1', a.way === 'pdf-script' && a.on === 'false' && a.label === 'With Its Storyboard' && a.images === 0, a);

  await press('[data-export-way="fountain"] .wz-export-pick', 700);
  const f = await ev("({ way: document.querySelector('[data-export-window]')?.getAttribute('data-way'), sw: !!document.querySelector('[data-export-window] [data-switch=\"exportWithStoryboard\"]') })");
  await press('[data-export-way="fdx"] .wz-export-pick', 700);
  const g = await ev("({ way: document.querySelector('[data-export-window]')?.getAttribute('data-way'), sw: !!document.querySelector('[data-export-window] [data-switch=\"exportWithStoryboard\"]') })");
  await press('[data-export-way="pdf-script"] .wz-export-pick', 700);
  ok('L2', f.way === 'fountain' && !f.sw && g.way === 'fdx' && !g.sw && (await state()).on === 'false', { f, g });

  await press('[data-export-window] [data-switch="exportWithStoryboard"]', 500);
  await until("document.querySelectorAll('[data-export-window] [data-export-sheet=\"pdf\"] image').length >= 5", 'the frames in the preview', 30000);
  const b = await state();
  await frame('export-script-board-on-machina-2560');
  ok('L3', b.on === 'true' && b.images === 5 && J(b.captions) === J(LINES.map((l) => l[1])), b);

  const withIt = await out('pdf-script');
  keep('export-script-board.pdf', withIt);
  const pages = pdfPages(withIt), pics = pages.flat();
  const tops = new Map(); for (const p of pics) { const k = (p.y + p.h).toFixed(1); tops.set(k, (tops.get(k) ?? 0) + 1); }
  ok('L4', pics.length === 5 && [...tops.values()].join() === '3,1,1' && pics.every((p) => p.x >= 107.9 && p.x + p.w <= 540.1 && p.y >= 71.9 && p.y + p.h <= 720.1) && withIt.toString('latin1').split('/Filter /DCTDecode').length - 1 === 5, { pages: pages.map((p) => p.length), pics });

  await press('[data-export-window] [data-switch="exportWithStoryboard"]', 700);
  await until("document.querySelectorAll('[data-export-window] [data-export-sheet=\"pdf\"] image').length === 0", 'the frames gone', 30000);
  const without = await out('pdf-script');
  ok('L5', (await state()).on === 'false' && pdfPages(without).flat().length === 0 && without.toString('latin1').split('/DCTDecode').length === 1, { images: pdfPages(without).flat().length });

  await press('[data-export-window] [data-switch="exportWithStoryboard"]', 700);
  await escape();
  await chord();
  const again = await state();
  ok('L6', again.on === 'false' && again.images === 0, again);

  // the other sizes and rooms, with the switch on, for the eye
  await press('[data-export-window] [data-switch="exportWithStoryboard"]', 700);
  await until("document.querySelectorAll('[data-export-window] [data-export-sheet=\"pdf\"] image').length >= 5", 'on again', 30000);
  await app.emulateDpr(1, 1366, 768); await sleep(900);
  await frame('export-script-board-on-machina-1366');
  for (const room of ['arbor', 'flux', 'nomad']) { await ev(`window.wrizoTheme.set(${J(room === 'arbor' ? 'plateau' : room)}); null`); await sleep(1200); await frame(`export-script-board-on-${room}-1366`); }
  await ev("window.wrizoTheme.set('machina'); window.machina2Clock?.('23:00'); null");
  await escape();
  const after = await rows();
  ok('L8', after === before, { same: after === before });

  await goto('sc-2');
  await chord();
  const none = await state();
  ok('L7', none.on === null && none.way === 'pdf-page' && none.images === 0, none);
  await escape();

  ok('L0', unreached.length === 0, unreached);
});

for (const n of NAMES) if (!checks.some((c) => c.name === n)) ok(n, false, 'not reached');
const failed = NAMES.filter((n) => checks.some((c) => c.name === n && !c.pass));
console.log(failed.length ? `\nEXPORT-WIN-SCRIPT-BOARD-LIVE-DEC24 VERIFY: FAIL - ${failed.length}/${NAMES.length} failed` : `\nEXPORT-WIN-SCRIPT-BOARD-LIVE-DEC24 VERIFY: PASS (${NAMES.length} checks)`);
process.exit(failed.length ? 1 : 0);
