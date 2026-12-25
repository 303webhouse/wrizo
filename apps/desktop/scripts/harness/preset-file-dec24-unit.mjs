// A PRESET AS A FILE, BROWSERLESS (PRESETS-B; Fable, Dec 24, wave four 5.3): reorg/backMenu/presetFile.ts bundled with esbuild against a fake browser. No box.
//   ROUND    a Page, a Board and a Project preset written to a file and read back are the preset itself, every field
//   BARE     the file holds its kind, its name and the preset's shape and nothing else: no date, no id, no name of hers
//   REFUSE   what is not a preset, or is past My Presets' own limits, reads as nothing
//   DATA     a key the app does not know is left behind; markup stays plain words; a color or typeface that is not the app's own is left out
//   NAME     the file's name is the preset's, without what a file system will not take
// Run: node scripts/harness/preset-file-dec24-unit.mjs   (from apps/desktop; browserless)
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { srcText, bundleText } from '../global-css.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const DESKTOP = path.resolve(here, '..', '..');
const SRC = path.join(DESKTOP, 'src');
const require = createRequire(path.join(DESKTOP, 'package.json'));
const { build } = createRequire(require.resolve('vite'))('esbuild');
const noCR = (t) => t.replace(/\r\n?/g, '\n');
const J = JSON.stringify;
// the same facts, whatever order their keys stand in
const sorted = (v) => (Array.isArray(v) ? v.map(sorted) : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, sorted(v[k])])) : v);
const same = (a, b) => J(sorted(a)) === J(sorted(b));

const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${!pass && detail ? `  [${(typeof detail === 'string' ? detail : J(detail)).slice(0, 700)}]` : ''}`); };
const WANT = 8;

const map = new Map();
globalThis.CustomEvent = class { constructor(type, init) { this.type = type; this.detail = init && init.detail; } };
globalThis.window = { addEventListener() {}, removeEventListener() {}, dispatchEvent() { return true; }, matchMedia: () => ({ matches: false }) };
globalThis.document = { visibilityState: 'visible', addEventListener() {}, removeEventListener() {}, querySelectorAll: () => [], documentElement: { getAttribute: () => null } };
globalThis.location = { protocol: 'https:', origin: 'https://app.test', href: 'https://app.test/#/', search: '' };
Object.defineProperty(globalThis, 'navigator', { value: { userAgent: 'Mozilla/5.0 Chrome/128' }, configurable: true, writable: true });
globalThis.localStorage = { getItem: (k) => (map.has(k) ? map.get(k) : null), setItem: (k, v) => { map.set(k, String(v)); }, removeItem: (k) => { map.delete(k); }, clear: () => map.clear() };

let M = null;
try {
  const res = await build({
    stdin: { contents: "export * as F from './reorg/backMenu/presetFile'; export * as B from './store/boardPreset'; export * as L from './studio/land/land';", resolveDir: SRC, loader: 'ts' },
    bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent', nodePaths: [path.join(DESKTOP, 'node_modules')],
    external: ['@fontsource/*', '@fontsource-variable/*'],
    plugins: [{ name: 'src', setup(b) { b.onLoad({ filter: /\.ts$/ }, (args) => ({ contents: noCR(bundleText(SRC, path.relative(SRC, args.path).split('\\').join('/'))), loader: 'ts' })); } }],
  });
  M = await import('data:text/javascript;base64,' + Buffer.from(res.outputFiles[0].text).toString('base64'));
} catch (e) { console.log('does not load: ' + String((e && e.message) || e).split('\n').slice(0, 3).join(' ').slice(0, 400)); }

const NAMES = ['ROUND a Page preset', 'ROUND a Board preset, its kinds, lanes and land', 'ROUND a Project preset', 'BARE: the kind, the name and the shape, nothing else', 'REFUSE what is not a preset', 'REFUSE what is past the limits', 'DATA: unknown keys, markup, colors and typefaces', 'NAME: the file is named for the preset'];
if (!M) {
  for (const n of NAMES) ok(n, false, 'no reorg/backMenu/presetFile');
} else {
  const { F, B, L } = M;
  const page = {
    sections: [{ name: 'Opening', level: 0, colour: 'a' }, { level: 1, colour: '#AA3300', form: 'outline' }],
    setup: { margins: 'narrow', lineSpacing: 1.6, pageNumbers: { on: true, placement: 'bottom-right' }, headers: { on: false }, footers: { on: true }, face: { name: 'Lora', generic: 'serif', source: 'bundled' }, size: 12.5 },
    style: 'mla', type: 'story',
    rows: [{ name: 'The hook', level: 0, ask: 'Who wants what?', colour: 'b', section: 0 }, { name: 'The turn', level: 1 }],
  };
  const read = (kind, name, preset) => F.readPresetFile(F.presetFileText(kind, name, preset));
  const heldPage = { kind: 'page', name: 'Three Turns', made: '2026-12-01T00:00:00.000Z', ...page };
  const p = read('page', 'Three Turns', heldPage);
  ok(NAMES[0], !!p && p.kind === 'page' && p.name === 'Three Turns' && same(p.shape, page), p);

  // a Board as the app itself keeps one: lanes, the two People kinds, a kind of her own, a Card tree, a shape and a turn, a drawn land
  const land = L.hold({ shape: 'island', side: 'west', z: new Uint8Array(96 * 60).fill(120) });
  const t = '2026-04-01T00:00:00.000Z';
  const box = (o) => ({ x: 0.1, y: 0.1, w: 0.2, h: 0.1, z: 1, updatedAt: t, ...o });
  const boxes = [
    box({ id: 'm', kind: 'board-meta', boardKind: 'plan', homeView: 'outline', canvasW: 1600, canvasH: 1200, lanes: [{ id: 'l1', title: 'Act One' }, { id: 'l2', title: 'Act Two' }] }),
    box({ id: 'k', kind: 'connection', cardKindDef: { id: 'mine', name: 'Clue', fields: [{ id: 'f1', name: 'Found by', type: 'link', to: 'page' }, { id: 'f2', name: 'Note', type: 'text' }] } }),
    box({ id: 'c1', kind: 'text', text: 'Arrival', laneId: 'l1', color: 'c', prompt: 'What changes?', planHint: 'one line', cardKind: 'mine', seq: 1, cardShape: 'circle', cardTurn: -12, sizedByHand: true }),
    box({ id: 'c2', kind: 'text', text: 'Her own words stay', laneId: 'l1', parentId: 'c1', seq: 2, x: 0.3 }),
  ];
  let made = null;
  try { made = B.shapeFromBoard(boxes, new Set(['c1'])); } catch (e) { console.log('shapeFromBoard: ' + e.message); }
  const boardPreset = made && { ...made, land: { held: land, look: 'ink', view: '3d' } };
  const b = boardPreset && read('board', 'Murder Board', { kind: 'board', name: 'Murder Board', made: t, ...boardPreset });
  ok(NAMES[1], !!b && b.kind === 'board' && b.shape.cards.length === 2 && b.shape.cards[0].title === 'Arrival' && b.shape.kinds.length === 1 && b.shape.lanes.length === 2 && same(b.shape, boardPreset), b ? [b.shape, boardPreset] : made);

  const project = { box: { letters: 'MB', colour: '#41658A' }, pages: [{ name: 'Draft', ...page }, { sections: [{ level: 0 }], rows: [] }], boards: boardPreset ? [{ name: 'Plan', at: 0, links: [1], planOf: 0, joins: [[0, 1]], ...boardPreset }] : [] };
  const j = read('project', 'A Mystery', { kind: 'project', name: 'A Mystery', made: t, ...project });
  ok(NAMES[2], !!j && j.kind === 'project' && same(j.shape, project), j);

  const text = F.presetFileText('page', 'Three Turns', heldPage);
  const file = JSON.parse(text);
  ok(NAMES[3], same(Object.keys(file).sort(), ['kind', 'name', 'preset', 'v', 'wrizo']) && same(Object.keys(file.preset).sort(), ['rows', 'sections', 'setup', 'style', 'type']) && !/"made"|2026-12-01/.test(text), file);

  const wrap = (kind, preset, over = {}) => J({ wrizo: 'preset', v: 1, kind, name: 'X', preset, ...over });
  const good = wrap('page', { sections: [{ level: 0 }], rows: [] });
  const not = {
    nothing: '', words: 'My shopping list', list: '[1,2]', other: J({ name: 'x' }), mark: wrap('page', page, { wrizo: 'story' }), newer: wrap('page', page, { v: 2 }), kind: wrap('series', page),
    noName: wrap('page', page, { name: '  ' }), noShape: J({ wrizo: 'preset', v: 1, kind: 'page', name: 'X' }), empty: wrap('page', { sections: [], rows: [] }), rowsNot: wrap('page', { sections: [], rows: 'all of them' }),
    level: wrap('page', { sections: [{ level: 9 }], rows: [] }), join: wrap('page', { sections: [{ level: 0 }], rows: [{ name: 'a', level: 0, section: 4 }] }),
    ring: wrap('board', { lanes: [], kinds: [], cards: [{ x: 0, y: 0, w: 1, h: 1, parent: 1 }, { x: 0, y: 0, w: 1, h: 1, parent: 0 }] }),
    land: wrap('board', { lanes: [], kinds: [], cards: [], land: { held: 'a coast' } }), far: wrap('board', { lanes: [], kinds: [], cards: [{ x: 1e12, y: 0, w: 1, h: 1 }] }),
    at: wrap('project', { pages: [], boards: [{ lanes: [], kinds: [], cards: [], at: 0 }] }),
  };
  const let1 = Object.entries(not).filter(([, raw]) => F.readPresetFile(raw) !== null).map(([k]) => k);
  ok(NAMES[4], F.readPresetFile(good) !== null && let1.length === 0, let1);

  const long = (n) => 'n'.repeat(n);
  const past = {
    name: wrap('page', page, { name: long(121) }),
    section: wrap('page', { sections: [{ name: long(121), level: 0 }], rows: [] }),
    row: wrap('page', { sections: [{ level: 0 }], rows: [{ name: long(121), level: 0 }] }),
    ask: wrap('page', { sections: [{ level: 0 }], rows: [{ name: 'a', level: 0, ask: long(601) }] }),
    title: wrap('board', { lanes: [], kinds: [], cards: [{ x: 0, y: 0, w: 1, h: 1, title: long(121) }] }),
  };
  const let2 = Object.entries(past).filter(([, raw]) => F.readPresetFile(raw) !== null).map(([k]) => k);
  ok(NAMES[5], let2.length === 0 && F.FILE_MAX === 128 * 1024 && F.readPresetFile(wrap('page', { sections: [{ level: 0 }], rows: [{ name: long(120), level: 0, ask: long(600) }] })) !== null, let2);

  const dirty = '{"wrizo":"preset","v":1,"kind":"page","name":"<img src=x onerror=alert(1)>","preset":{"html":"<script>1</script>","__proto__":{"on":1},"sections":[{"level":0,"colour":"url(https://elsewhere.test/a)","id":"abc"}],'
    + '"setup":{"face":{"name":"x; background:url(https://elsewhere.test)","generic":"serif","source":"named"},"size":14},"rows":[{"name":"<b>bold</b>","level":0,"colour":"red","words":"hers"}]}}';
  const d = F.readPresetFile(dirty);
  const boxed = F.readPresetFile(wrap('project', { box: { letters: 'ab', colour: 'url(https://elsewhere.test)' }, pages: [{ sections: [{ level: 0 }], rows: [] }], boards: [] }));
  ok(NAMES[6], !!d && d.name === '<img src=x onerror=alert(1)>' && same(d.shape, { sections: [{ level: 0 }], setup: { size: 14 }, rows: [{ name: '<b>bold</b>', level: 0 }] }) && ({}).on === undefined && !!boxed && same(boxed.shape.box, { letters: 'ab' }), [d, boxed]);

  ok(NAMES[7], F.presetFileName('Three Turns') === 'Three Turns.wrizo-preset' && F.presetFileName('a/b\\c:d*e?f"g<h>i|j') === 'a b c d e f g h i j.wrizo-preset' && F.presetFileName(' .. ') === 'Preset.wrizo-preset', [F.presetFileName('a/b\\c:d*e?f"g<h>i|j'), F.presetFileName(' .. ')]);
}

const passed = checks.filter((c) => c.pass).length;
const clean = passed === checks.length && checks.length === WANT;
console.log(clean ? `PRESET-FILE-DEC24-UNIT VERIFY: PASS (${checks.length} checks)` : `PRESET-FILE-DEC24-UNIT VERIFY: FAIL - ${checks.length - passed}/${checks.length} failed (${checks.length} of ${WANT} ran)`);
process.exit(clean ? 0 : 1);
