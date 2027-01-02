// HER MAP FOR THE CHECKS OF MORE LAND (more-land-jan1, more-land-on-jan1, more-land-looks-jan1): her land, two places of hers, and any strips that lie at its sides already, all made here by the app's own code. The map is drawn small in these checks:
// a browser that draws it in software needs about ten seconds a picture at its full size.
process.env.WS_WEBGL = '1';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const DESKTOP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', '..'), require = createRequire(path.join(DESKTOP, 'package.json')), { build } = createRequire(require.resolve('vite'))('esbuild');
const built = await build({ stdin: { contents: "export { roll } from './studio/atlas/roll'; export { actOn } from './studio/atlas/board'; export { howNext, stripOf, stripRivers, withStrip } from './studio/atlas/more'; export { ONE } from './studio/atlas/measure';", resolveDir: path.join(DESKTOP, 'src'), loader: 'ts' }, bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent', define: { 'import.meta.env.DEV': 'false' } });
globalThis.window ??= { addEventListener() {}, removeEventListener() {}, dispatchEvent() { return true; } }; globalThis.localStorage ??= { getItem: () => null, setItem() {}, removeItem() {} };
const m = await import('data:text/javascript;base64,' + Buffer.from(built.outputFiles[0].text).toString('base64'));
export const J = JSON.stringify, AT = '2026-12-01T00:00:00.000Z';

/** Her Board with its map: one plot, or that plot and the strips named, laid one after another. */
export function boardWith(sides = [], { names = ['Saltmere', 'Cold Ford'], also = [] } = {}) {
  const first = m.roll(7, { shape: 'coast', mountains: 0.6, water: 0.5, woods: 0.5 });
  let land = first, sheet = m.ONE, seed = 40;
  for (const side of sides) { seed += 1; const T = m.stripOf(sheet, side), got = m.withStrip(land, sheet, side, m.roll(seed, m.howNext(land.d, sheet, side, seed), T), seed); land = { d: got.land.d, lines: land.lines.concat(m.stripRivers(got.land.d, got.sheet, T, seed)) }; sheet = got.sheet; }
  const bare = { boxes: [{ id: 'ml-meta', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, boardKind: 'map', updatedAt: AT }, { id: 'kind-place', kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 0, updatedAt: AT, cardKindDef: { id: 'place', name: 'Place', fields: [] } }], strokes: [] };
  let n = 0; const kept = m.actOn(bare, { land: land.d, lines: land.lines, sheet }, { now: AT, newId: () => `ml${(n += 1)}`, say: (k) => k });
  // two places of hers, on dry land well inside the first plot
  const dry = (from, to) => { for (let y = 60; y < 150; y += 7) for (let x = from; x < to; x += 7) { const k = (y * 320 + x) * 4; if (first.d[k] > 0.05 && first.d[k] < 0.3) return [x / 200, y / 200]; } return [0.8, 0.5]; };
  const place = (id, text, [x, y], i) => ({ id, kind: 'text', x: x / 1.6, y: (1 - y) / 1.6, w: 0.14, h: 0.06, z: i, seq: i, text, cardKind: 'place', updatedAt: AT });
  return { boxes: [...kept.boxes, place('ml-one', names[0], dry(200, 300), 1), place('ml-two', names[1], dry(40, 140), 2), ...also], strokes: kept.strokes };
}

/** Her Project with that Board and a Page, and the hands these checks use. */
export async function seat(k, sides = [], words = {}) {
  const { app, ev } = k, board = boardWith(sides, words), title = words.title ?? 'The Salt Coast';
  await k.window(1536, 864); await app.emulateMedia([{ name: 'prefers-reduced-motion', value: 'reduce' }]); await k.fresh();
  await ev(`(() => { const d = window.wrizoCreateDrawer('The Salt Road'), set = window.wrizoCreateProject('Salt Road', 'creative'), own = { createdAt: '${AT}', source: 'page', origin: 'project', projectId: set.id }; window.wrizoSetProjectDrawer(set.id, d.id);
    window.wrizoCreateJournalPage({ id: 'ml-page', text: 'The harbour book. Nobody had counted the boats since the spring.', ...own });
    window.wrizoCreateJournalPage({ id: 'ml-map', text: ${J(title)}, pageType: 'board', ...own, boxes: ${J(board.boxes)}, strokes: ${J(board.strokes)} }); window.wrizoFlushNow(); return null; })()`);
  if (!words.full) await app.cdp('Page.addScriptToEvaluateOnNewDocument', { source: 'window.wrizoAtlasSize = { tw: 512, jw: 256, ratio: 0.5 };' });   // (read as the map opens: it must stand there before the app does)
  const h = {
    there: (js, label, timeout = 60000) => app.waitFor(js, { label, timeout }).then(() => true, () => false),
    open: async (theme, tone = 'light') => { await k.go('ml-map', { theme, tone }); const r = await h.there("!!window.wrizoAtlas && window.wrizoAtlas.stage.extent.w > 0 && !!document.querySelector('.wz-atlas-sides')", 'the map'); await sleep(1400); return r; },
    sheet: () => ev("(() => { const s = window.wrizoAtlas.stage.extent; return [s.i0, s.j0, s.cols, s.rows].join(' '); })()"),
    saved: () => ev("(() => { window.wrizoFlushNow?.(); const e = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((v) => v.id === 'ml-map'), r = e.boxes.find((b) => b.kind === 'board-meta').land; return { more: (r.more || []).map((v) => v.at.join(' ')), held: r.held, places: e.boxes.filter((b) => b.cardKind && !b.deletedAt && b.kind === 'text').map((b) => [b.id, b.text, +b.x.toFixed(4), +b.y.toFixed(4)]) }; })()"),
    wait: (say) => h.there(`(() => { const s = window.wrizoAtlas?.stage.extent; return s && [s.i0, s.j0, s.cols, s.rows].join(' ') === '${say}' && !document.querySelector('[data-atlas-again][disabled]'); })()`, say, 45000),
    marks: () => ev("[...document.querySelectorAll('[data-atlas-grow]')].filter((e) => !e.hidden && e.getClientRects().length).map((e) => ({ side: e.dataset.atlasGrow, name: e.getAttribute('aria-label') || e.textContent.trim(), r: (({ left, top, right, bottom }) => [left, top, right, bottom].map(Math.round))(e.getBoundingClientRect()) }))"),
    middle: async () => { const p = await k.at('.wz-atlas canvas'); await app.mouseMove(...p); await sleep(250); },
    press: async (side) => { const q = await k.at(`[data-atlas-grow=${side}]`); if (!q) return false; await app.mouseMove(q[0] - 2, q[1]); await sleep(200); await k.press(q, 300); return true; },
    at: (id) => ev(`(() => { const v = window.wrizoAtlas.things().find((t) => t.id === '${id}'); return v ? [+v.x.toFixed(4), +v.y.toFixed(4)] : null; })()`),
    on: (x, y) => ev(`(() => { const r = document.querySelector('.wz-atlas canvas').getBoundingClientRect(), q = window.wrizoAtlas.stage.screen(${x}, ${y}, 0); return [Math.round(r.left + q[0]), Math.round(r.top + q[1])]; })()`),
    tool: async (name) => { await ev(`document.querySelector('[data-atlas-tool=${name}]')?.click(); null`); await sleep(500); },
    row: () => ev("(() => { const t = document.querySelector('.wz-atlas-tray[data-tray=added]'); return t && t.getClientRects().length ? [...t.querySelectorAll('button')].map((b) => b.textContent.trim()) : null; })()"),
    undo: async () => { await h.middle(); await k.key('z', 'KeyZ', 90, 2, 1200); },
  };
  return h;
}
