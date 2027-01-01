// EXPORT: HER WORLD IN ONE FILE (next-wave-brief-dec24.md section 4). A Project with a World (a Map with its land, People and Houses, Places, a Timeline, her Rules, and a Plan that is not her world).
//   WP1  her Page's Export window offers "Your World" beside the name; a Page of a Project without one does not
//   WP2  her Boards in order, all ticked, each with its count; the Plan is not among them
//   WP3  the one line over the button
//   WP4  Word: her Boards in order under the world's name, names and lines, the Map, the family chart and her pictures inside; nothing of the Tutor's, the Plan or her #tags
//   WP5  Web page: the same, every picture inside the file
//   WP6  PDF: the sheet draws the world's name, and the file is a PDF
//   WP7  an unticked Board stays out of the file
//   WP8  Escape closes to the same Page, its words and its caret
//   WP9  the Folder of Notes: a folder to each Board, a note to each Card with her lines as front matter and joins as [[links]], her pictures beside them, _wrizo.json; nothing of the Tutor's, the Plan or her #tags
//   WP10 brought back through Import a Folder of Notes, it is the same world: a new Project of the same Boards, Cards, places, kinds, lines, joins across Boards, land, drawing and pictures
//   WP11 a note she changed outside brings its words, and its marks stay on the words that are left
//   WP12 a person she kept from Silhouettes goes out in their note's properties, with their picture beside hers; _wrizo.json holds nothing of it
//   WP13 brought back, the Portrait keeps the same Silhouette, and the count of pictures is hers alone
//   WP0  every page and control was reached
// Run: node scripts/harness/world-pack-live-dec24.mjs (from apps/desktop, after pnpm build:web; or Actions)
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const require = createRequire(import.meta.url);
const DESKTOP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const { build } = createRequire(require.resolve('vite'))('esbuild');
const res = await build({ stdin: { contents: "export { hold, roll, W, H, SEA } from './studio/land/land';", resolveDir: path.join(DESKTOP, 'src'), loader: 'ts' }, bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent' });
const land = await import('data:text/javascript;base64,' + Buffer.from(res.outputFiles[0].text).toString('base64'));

const J = (v) => JSON.stringify(v);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const NAMES = ['WP1', 'WP2', 'WP3', 'WP4', 'WP5', 'WP6', 'WP7', 'WP8', 'WP9', 'WP10', 'WP11', 'WP12', 'WP13', 'WP0'];
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass ? '' : `  ${J(detail).slice(0, 900)}`}`); };
const FRAMES = process.env.WS_FRAMES || (process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'frames') : '');
const AT = '2026-12-24T01:00:00.000Z';
function unzip(b) {
  const out = {};
  for (let at = 0; at + 30 < b.length && b.readUInt32LE(at) === 0x04034b50;) {
    const size = b.readUInt32LE(at + 18), n = b.readUInt16LE(at + 26), x = b.readUInt16LE(at + 28);
    out[b.slice(at + 30, at + 30 + n).toString()] = b.slice(at + 30 + n + x, at + 30 + n + x + size);
    at += 30 + n + x + size;
  }
  return out;
}
// the same, whatever order its keys were written in
const canon = (v) => (Array.isArray(v) ? v.map(canon) : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, canon(v[k])])) : v);
// the first Cards that differ, for the report of a failure
const differs = (a, b) => Object.keys(a.boards).flatMap((k) => { const x = a.boards[k].boxes, y = b.boards[k]?.boxes ?? []; return x.map((bx, i) => (J(canon(bx)) === J(canon(y[i] ?? null)) ? null : [k, canon(bx), canon(y[i] ?? null)])).filter(Boolean); }).slice(0, 2);
const inOrder = (text, words) => words.every((w, i) => text.indexOf(w) >= 0 && (i === 0 || text.indexOf(w) > text.indexOf(words[i - 1])));

// a coast with two places on dry land
const rolled = land.roll('coast', 9);
const z = (u, v) => rolled.z[Math.min(land.H - 1, Math.max(0, Math.floor((v / 0.625) * land.H))) * land.W + Math.min(land.W - 1, Math.max(0, Math.floor(u * land.W)))];
const dry = (x, y) => { for (let r = 0; r < 0.6; r += 0.012) for (let a = 0; a < 16; a += 1) { const u = x + r * Math.cos((a * Math.PI) / 8), v = y + r * Math.sin((a * Math.PI) / 8); if (u > 0.08 && u < 0.92 && v > 0.08 && v < 0.55 && z(u, v) >= land.SEA + 4) return { x: +u.toFixed(3), y: +v.toFixed(3) }; } return { x, y }; };
const HELD = land.hold(rolled), VARN = dry(0.62, 0.36), FORD = dry(0.3, 0.2);

const card = (id, i, text, extra = {}) => ({ id, kind: 'text', x: 40, y: 40 + i * 120, w: 240, h: 100, z: i + 1, text, ...extra });
const def = (id, name, fields) => ({ id: `kind-${id}`, kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 0, cardKindDef: { id, name, fields } });
const f = (id, name, type = 'text', to) => ({ id, name, type, ...(to ? { to } : {}) });
const PERSON = def('person', 'Person', [f('parent', 'Parent', 'link', 'person'), f('partner', 'Partner', 'link', 'person'), f('house', 'House', 'link', 'house'), f('born', 'Born'), f('portrait', 'Portrait', 'link'), f('bio', 'Biography', 'link', 'page')]);
const HOUSE = def('house', 'House', [f('crest', 'Crest', 'link'), f('seat', 'Seat', 'link')]);
const PLACE = def('studio-place', 'Place', [f('size', 'Size'), f('picture', 'Picture', 'link')]);
const on = (b, e = 'ppl') => ({ e, b });

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const until = (cond, label, timeout = 20000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
  const unreached = [];
  const at = (sel) => ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return r.width ? { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) } : null; })()`);
  const press = async (sel, wait = 700) => { const p = await at(sel); if (!p) { unreached.push(sel); return false; } await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(wait); return true; };
  const frame = async (name) => { if (!FRAMES) return; const shot = await app.cdp('Page.captureScreenshot', { format: 'png' }); const data = shot.data ?? shot.result?.data; fs.mkdirSync(FRAMES, { recursive: true }); fs.writeFileSync(path.join(FRAMES, `${name}.png`), Buffer.from(data, 'base64')); };
  const fresh = async () => {
    await ev('window.__was = 1; null');
    await app.reload();
    return until("!window.__was && document.readyState === 'complete' && typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoFiles && !!localStorage.getItem('wz.owner')", 'a new document, signed in', 45000);
  };
  const written = async (type, label) => {
    if (!(await until(`window.__blobs.some((b) => b.type.startsWith(${J(type)}))`, label, 30000))) return null;
    return Buffer.from(await ev(`(async () => { const b = window.__blobs.filter((x) => x.type.startsWith(${J(type)})).pop(); const bytes = new Uint8Array(await b.arrayBuffer()); let s = ''; for (let i = 0; i < bytes.length; i += 4096) s += String.fromCharCode(...bytes.subarray(i, i + 4096)); return btoa(s); })()`), 'base64');
  };
  const openWindow = async () => { if (!(await ev("!!document.querySelector('[data-export-window]')"))) { await app.keyCombo('e', { shift: true }); await sleep(900); } return until("!!document.querySelector('[data-export-window] [data-export-way=\"docx\"]')", 'the window', 10000); };
  const toWorld = async () => { if (!(await openWindow())) unreached.push('window'); await press('[data-export-scope-pick="world"]', 900); return until("!!document.querySelector('[data-export-window] [data-export-world] [data-export-board]')", 'her world', 15000); };
  const picture = (color) => ev(`(async () => { const k = document.createElement('canvas'); k.width = 400; k.height = 300; const g = k.getContext('2d'); g.fillStyle = '#C5CBD3'; g.fillRect(0, 0, 400, 300); g.fillStyle = ${J(color)}; g.beginPath(); g.arc(200, 110, 60, 0, 7); g.fill(); g.fillRect(130, 180, 140, 120); const blob = await new Promise((r) => k.toBlob(r, 'image/png')); const a = await window.wrizoFiles.addFile(new File([blob], 'p.png', { type: 'image/png' })); return a && a.ok ? a.ref : 'file:none'; })()`);

  const give = async (dir) => {
    const doc = await app.cdp('DOM.getDocument', { depth: -1 });
    const node = await app.cdp('DOM.querySelector', { nodeId: doc.root?.nodeId ?? doc.result.root.nodeId, selector: '[data-folder-input]' });
    const nodeId = node.nodeId ?? node.result?.nodeId;
    if (!nodeId) { unreached.push('the folder input'); return; }
    await app.cdp('DOM.setFileInputFiles', { nodeId, files: [dir] });
  };
  const store = () => ev(`(() => { window.wrizoFlushNow(); const read = (k) => { try { return JSON.parse(localStorage.getItem(k) || '[]'); } catch { return []; } }; return { entries: read('writer-studio-journal-entries'), projects: read('writer-studio-projects'), drawers: read('writer-studio-drawers') }; })()`);
  const sizeOf = (ref) => ev(`(async () => { const u = await window.wrizoFiles.fileUrl(${J(ref)}); if (!u) return 'gone'; return (await (await fetch(u)).arrayBuffer()).byteLength; })()`);
  // a Project's Boards, each as what it keeps, with the ids of other Boards said by their names and a picture by its size
  const worldAs = async (s, drawer) => {
    const sets = new Set(s.projects.filter((p) => p.drawerId === drawer && !p.deletedAt).map((p) => p.id));
    const boards = s.entries.filter((e) => sets.has(e.projectId) && e.pageType === 'board' && !e.deletedAt);
    const nameOf = new Map(s.entries.map((e) => [e.id, e.text]));
    const sizes = new Map();
    for (const b of boards) for (const x of b.boxes ?? []) if (x.file && !sizes.has(x.file)) sizes.set(x.file, await sizeOf(x.file));
    const box = (x) => { const { updatedAt, ...rest } = x; void updatedAt;
      if (rest.fields) rest.fields = Object.fromEntries(Object.entries(rest.fields).map(([k, v]) => [k, typeof v === 'string' || !v.b ? v : { e: nameOf.get(v.e), b: v.b }]));
      if (rest.file) rest.file = `picture ${sizes.get(rest.file)}`;
      return rest; };
    const links = boards.flatMap((b) => (b.pageLinks ?? []).filter((l) => !l.deletedAt).map((l) => [b.text, l.aBoxId, nameOf.get(l.bEntryId), l.bBoxId].join('/'))).sort();
    return { boards: Object.fromEntries(boards.map((b) => [b.text, { boxes: (b.boxes ?? []).filter((x) => !x.deletedAt).map(box).sort((a, c) => String(a.id).localeCompare(String(c.id))), strokes: b.strokes ?? null }])), links };
  };
  const put = (dir, files) => { for (const [name, data] of Object.entries(files)) { const to = path.join(dir, name); fs.mkdirSync(path.dirname(to), { recursive: true }); fs.writeFileSync(to, data); } };
  const bringBack = async (dir) => {
    await ev("location.hash = '#/import-notes'; null");
    if (!(await until("!!document.querySelector('[data-folder-input]')", 'the import window', 30000))) { unreached.push('import window'); return null; }
    await sleep(500);
    await give(dir);
    if (!(await until("!!document.querySelector('[data-folder-go]')", 'the plan', 30000))) { unreached.push('the plan'); return null; }
    await sleep(400);
    const rows = await ev("[...document.querySelectorAll('[data-folder-world] > li')].map((l) => [l.dataset.folderLine, l.querySelector('b').textContent])");
    const title = await ev("document.querySelector('[data-folder-makes] [data-folder-line=\"project\"] em')?.textContent");
    await frame('world-back-plan-machina-1366');
    await press('[data-folder-go]', 200);
    if (!(await until("!!document.querySelector('[data-folder-done]')", 'brought back', 30000))) { unreached.push('done'); return null; }
    await sleep(500);
    await frame('world-back-done-machina-1366');
    await ev("document.querySelector('[data-import-window] [data-file-close]')?.click(); true");   // (EXPORT, Dec 27: the import stands in a window over her page, so it is closed before going on)
    await ev("location.hash = '#/'; null");
    await sleep(600);
    return { rows, title };
  };

  await app.emulateDpr(1, 2560, 1250);
  await ev("location.hash = '#/'; null"); await sleep(400);
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); null");
  await fresh();
  // no file server answers here: her pictures stay on the device, as they do when she has no connection
  await ev("const real = window.fetch.bind(window); window.fetch = (u, o) => (String(u && u.url ? u.url : u).includes('/api/file') ? Promise.reject(new TypeError('offline')) : real(u, o)); null");
  const maren = await picture('#3A424B'), crest = await picture('#6B4F2A'), fen = await picture('#3F5A44');
  const PEOPLE = [PERSON, HOUSE,
    card('maren', 0, 'Maren Vell\nHarbourmaster of Varn.', { cardKind: 'person', fields: { born: '389', house: on('vell'), portrait: on('photo') } }),
    card('jory', 1, 'Jory Vell', { cardKind: 'person', fields: { parent: on('maren'), house: on('vell'), born: '411' } }),
    card('oda', 2, 'Oda Fen', { cardKind: 'person', fields: { partner: on('maren') } }),
    card('vell', 3, 'House Vell', { cardKind: 'house', fields: { crest: on('seal') } }),
    card('photo', 4, '', { file: maren }), card('seal', 5, '', { file: crest })];
  const SPOTS = [PLACE, card('fen', 0, 'The Fen\nReeds to the horizon.', { cardKind: 'studio-place', fields: { picture: { e: 'spots', b: 'reeds' } } }), card('reeds', 1, '', { file: fen })];
  const MAP = [{ id: 'mm', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, boardKind: 'map', updatedAt: AT, land: { held: HELD, at: AT, look: 'ink' } }, PLACE,
    { ...card('varn', 0, 'Varn #harbour', { cardKind: 'studio-place', fields: { size: 'town' } }), ...VARN, w: 0.1, h: 0.05 }, { ...card('ford', 1, 'Orrin’s Ford', { cardKind: 'studio-place' }), ...FORD, w: 0.1, h: 0.05 },
    { ...card('cold', 2, 'THE COLD SEA #scale'), x: 0.08, y: 0.55, w: 0.2, h: 0.05 }];
  const TIME = [card('flood', 0, 'The flood takes the mill', { fields: { when: 'Year 412' } })];
  const RULES = [card('tithe', 0, 'The Tithe\nSalt is owed at midwinter. #law', { textMarks: [{ start: 18, end: 22, b: true }] }), card('said', 1, 'What the Tutor said of salt', { talk: true })];
  const PLAN = [{ id: 'pm', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, boardKind: 'plan' }, card('act', 0, 'Act one of the plan')];
  await ev(`(() => { const W = window; const p = W.wrizoCreateProject('Salt Road', 'creative'); const pid = p.id ?? p; const q = W.wrizoCreateProject('Loose Pages', 'creative'); const qid = q.id ?? q;
    // her Project is a Drawer; each of these stands in one
    W.wrizoSetProjectDrawer(pid, W.wrizoCreateDrawer('Salt Road').id); W.wrizoSetProjectDrawer(qid, W.wrizoCreateDrawer('Loose Pages').id);
    const mk = (row, i, project) => W.wrizoCreateJournalPage({ createdAt: '2026-04-01T00:00:0' + i + '.000Z', origin: 'project', source: 'page', projectId: project ?? pid, ...row });
    mk({ id: 'ch-1', text: 'Maren waited for Jory by the hook.', orderIndex: 0, pageType: 'manuscript' }, 0);
    mk({ id: 'ppl', pageType: 'board', text: 'People and Houses', boxes: ${J(PEOPLE)} }, 1);
    mk({ id: 'spots', pageType: 'board', text: 'Places', boxes: ${J(SPOTS)} }, 2);
    mk({ id: 'map', pageType: 'board', text: 'The Salt Road', boxes: ${J(MAP)} }, 3);
    mk({ id: 'time', pageType: 'board', text: 'Timeline', boxes: ${J(TIME)} }, 4);
    mk({ id: 'rules', pageType: 'board', text: 'Rules', boxes: ${J(RULES)} }, 5);
    mk({ id: 'plan', pageType: 'board', text: 'The Plan', boxes: ${J(PLAN)} }, 6);
    mk({ id: 'lone', text: 'A Page with no world.', orderIndex: 0, pageType: 'manuscript' }, 7, qid);
    W.wrizoPatchEntry('map', { strokes: [{ points: Array.from({ length: 16 }, (_, i) => ({ x: ${VARN.x} + (${FORD.x} - ${VARN.x}) * i / 15, y: ${VARN.y} + (${FORD.y} - ${VARN.y}) * i / 15 })), tip: 'pen', nib: 'fine' }] });
    // a line she drew from Oda on one Board to the Fen on another
    W.wrizoPatchEntry('ppl', { pageLinks: [{ id: 'pl-oda', aEntryId: 'ppl', aBoxId: 'oda', bEntryId: 'spots', bBoxId: 'fen', createdAt: '${AT}', updatedAt: '${AT}' }] });
    W.wrizoFlushNow(); return true; })()`);
  await ev("window.wrizoTheme?.set('machina'); window.machina2Clock?.('23:00'); window.__blobs = []; const keep = URL.createObjectURL.bind(URL); URL.createObjectURL = (b) => { const u = keep(b); if (b instanceof Blob) window.__blobs.push(b); return u; }; HTMLAnchorElement.prototype.click = function () {}; null");

  // a Page with no world first
  await ev("location.hash = '#/page/lone'; null");
  if (!(await until("!!document.querySelector('.ProseMirror, .editor-page, [contenteditable=\"true\"]') && !document.querySelector('.wz-splash')", 'the lone page', 60000))) unreached.push('lone page');
  await sleep(900); await openWindow(); await sleep(600);
  const lone = await ev("!!document.querySelector('[data-export-window]') && !document.querySelector('[data-export-scope]')");
  await press('[data-export-window] [data-export-close]', 600);

  await ev("location.hash = '#/page/ch-1'; null");
  if (!(await until("!!document.querySelector('[contenteditable=\"true\"]') && !document.querySelector('.wz-splash')", 'the chapter', 60000))) unreached.push('chapter');
  await sleep(900);
  await ev("(() => { const e = document.querySelector('[contenteditable=\"true\"]'); e.focus(); const s = getSelection(); s.selectAllChildren(e); s.collapseToEnd(); return null; })()");
  const before = await ev("({ hash: location.hash, words: document.querySelector('[contenteditable=\"true\"]').textContent })");
  await openWindow();
  const offered = await ev("!!document.querySelector('[data-export-window] [data-export-scope-pick=\"world\"]')");
  ok('WP1 her Page offers Your World; a Page of a Project with none does not', offered && lone, { offered, lone });
  await toWorld();

  const listed = await ev("[...document.querySelectorAll('[data-export-window] [data-export-board]')].map((li) => [li.getAttribute('data-export-board'), li.getAttribute('data-sort'), li.querySelector('[data-export-count]')?.textContent, li.querySelector('input').checked])");
  const sum = await ev("document.querySelector('[data-export-window] .wz-export-sum')?.textContent");
  // SUCCESSOR (FIX, Jan 1: L137 calls a Card a Note). The old line:
  //> ok('WP2 the Boards in order, all ticked, each with its count; the Plan is not among them', J(listed) === J([['map', 'map', '2 Cards', true], ['ppl', 'people', '4 Cards', true], ['spots', 'places', '1 Card', true], ['time', 'timeline', '1 Card', true], ['rules', 'other', '1 Card', true]]) && sum === '9 Cards', { listed, sum });
  ok('WP2 the Boards in order, all ticked, each with its count; the Plan is not among them', J(listed) === J([['map', 'map', '2 Notes', true], ['ppl', 'people', '4 Notes', true], ['spots', 'places', '1 Note', true], ['time', 'timeline', '1 Note', true], ['rules', 'other', '1 Note', true]]) && sum === '9 Notes', { listed, sum });
  const line = await ev("(() => { const s = document.querySelector('[data-export-window] [data-export-secrets]'), g = document.querySelector('[data-export-window] [data-export-go]'); return s && g ? { text: s.textContent, over: s.getBoundingClientRect().bottom <= g.getBoundingClientRect().top, shown: s.getBoundingClientRect().height > 0 } : null; })()");
  ok('WP3 the one line over the button', line && line.text === 'Everything on these Boards goes in, secrets too.' && line.over && line.shown, line);
  await until("!!document.querySelector('[data-export-window] [data-export-sheet=\"docx\"] img[src]')", 'the sheet', 30000);
  await sleep(1200);
  // the sheet shows the file's beginning as far as a drawn page holds, past the Map's own drawing: the Map's second place is on it
  const wordSheet = await ev("document.querySelector('[data-export-window] [data-export-sheet=\"docx\"]')?.innerText ?? ''");
  await frame('world-word-machina-2560');

  await press('[data-export-window] [data-export-go]', 400);
  const docx = await written('application/vnd.openxmlformats', 'the Word file');
  const zipped = docx ? unzip(docx) : {};
  const xml = zipped['word/document.xml']?.toString('utf8') ?? '';
  const words = xml.replace(/<[^>]+>/g, '');
  const media = Object.keys(zipped).filter((n) => n.startsWith('word/media/'));
  ok('WP4 Word: the world\'s name, its Boards in order, names and lines, the Map, the chart and her pictures, and the sheet shows past the Map; nothing of the Tutor\'s, the Plan or her #tags',
    inOrder(words, ['Salt Road', 'Orrin', 'People and Houses', 'Maren Vell', 'Born: 389', 'Harbourmaster of Varn.', 'Jory Vell', 'Parent: Maren Vell', 'Oda Fen', 'Connected To: The Fen', 'Reeds to the horizon.', 'Year 412', 'The Tithe', 'midwinter'])
    && media.length === 5 && !words.includes('Tutor') && !words.includes('Act one') && !words.includes('#') && !xml.includes('\u0003') && /<w:b\/>[^]{0,200}owed/.test(xml)
    && /Orrin.s Ford/.test(wordSheet),
    { words: words.slice(0, 600), media, sheet: wordSheet.slice(0, 200) });

  await press('[data-export-way="html"] .wz-export-pick', 900);
  await press('[data-export-window] [data-export-go]', 400);
  const web = (await written('text/html', 'the web page'))?.toString('utf8') ?? '';
  const heads = [...web.matchAll(/<h2>([^<]*)<\/h2>/g)].map((m) => m[1]);
  ok('WP5 Web page: the same Boards in order, every picture inside the file, the chart drawn',
    J(heads) === J(['The Salt Road', 'People and Houses', 'Places', 'Timeline', 'Rules']) && (web.match(/data:image\/jpeg;base64,/g) ?? []).length === 4 && web.includes('<svg') && !web.includes('file:') && !web.includes('data-fig-file') && !web.includes('\u0003') && !web.includes('#harbour') && web.includes('<strong>owed</strong>'),
    { heads, images: (web.match(/data:image/g) ?? []).length, bytes: web.length });

  await press('[data-export-way="pdf"] .wz-export-pick', 900);
  await until("!!document.querySelector('[data-export-window] svg[data-export-sheet=\"pdf\"] image')", 'the PDF sheet', 30000);
  await sleep(900);
  await frame('world-pdf-machina-2560');
  const sheetText = await ev("document.querySelector('[data-export-window] svg[data-export-sheet=\"pdf\"]')?.textContent ?? ''");
  await press('[data-export-window] [data-export-go]', 400);
  const pdf = await written('application/pdf', 'the PDF');
  ok('WP6 PDF: the sheet draws her world and not the Page, and the file is a PDF', sheetText.includes('Salt Road') && sheetText.includes('The Salt Road') && !sheetText.includes('waited for Jory') && !!pdf && pdf.slice(0, 5).toString() === '%PDF-', { sheetText: sheetText.slice(0, 200), bytes: pdf?.length });

  await ev('window.__blobs = []; null');
  await press('[data-export-window] [data-export-board="rules"] input', 700);
  const after = await ev("document.querySelector('[data-export-window] .wz-export-sum')?.textContent");
  await press('[data-export-way="html"] .wz-export-pick', 900);
  await press('[data-export-window] [data-export-go]', 400);
  const fewer = (await written('text/html', 'the web page again'))?.toString('utf8') ?? '';
  // SUCCESSOR (FIX, Jan 1: L137 calls a Card a Note). The old line:
  //> ok('WP7 an unticked Board stays out', after === '8 Cards' && fewer.includes('Timeline') && !fewer.includes('Tithe'), { after, has: fewer.includes('Tithe') });
  ok('WP7 an unticked Board stays out', after === '8 Notes' && fewer.includes('Timeline') && !fewer.includes('Tithe'), { after, has: fewer.includes('Tithe') });

  // the folder: rules back in
  await press('[data-export-window] [data-export-board="rules"] input', 700);
  await press('[data-export-way="md"] .wz-export-pick', 900);
  await until("!!document.querySelector('[data-export-sheet=\"md\"] [data-export-folder]')", 'the folder sheet', 15000);
  await sleep(700);
  await frame('world-folder-machina-2560');
  await ev('window.__blobs = []; null');
  await press('[data-export-window] [data-export-go]', 400);
  const zip = await written('application/zip', 'the folder');
  const files = zip ? unzip(zip) : {};
  const names = Object.keys(files).sort();
  const md = (n) => files[n]?.toString('utf8') ?? '';
  const side = files['_wrizo.json'] ? JSON.parse(md('_wrizo.json')) : null;
  const allText = names.filter((n) => n.endsWith('.md')).map(md).join('\n');
  ok('WP9 the Folder of Notes: a note to each Card in a folder to each Board, lines as front matter, joins as [[links]], pictures and _wrizo.json; nothing of the Tutor\'s, the Plan or her #tags',
    J(names.filter((n) => n.endsWith('.md'))) === J(['People and Houses/House Vell.md', 'People and Houses/Jory Vell.md', 'People and Houses/Maren Vell.md', 'People and Houses/Oda Fen.md', 'Places/The Fen.md', 'Rules/The Tithe.md', 'The Salt Road/Orrin’s Ford.md', 'The Salt Road/THE COLD SEA.md', 'The Salt Road/Varn.md', 'Timeline/The flood takes the mill.md'])
    && names.filter((n) => n.startsWith('Pictures/')).length === 3 && !!side && side.boards.length === 5 && side.links.length === 1
    && /^---\nHouse: "\[\[House Vell\]\]"\nBorn: "389"\n---\n/.test(md('People and Houses/Maren Vell.md')) && md('People and Houses/Oda Fen.md').includes('Connected To: [[The Fen]]') && md('Places/The Fen.md').includes('Connected To: [[Oda Fen]]')
    && md('Rules/The Tithe.md').includes('**owed**') && !allText.includes('Tutor') && !allText.includes('Act one') && !/#(law|harbour|scale)/.test(allText),
    { names, maren: md('People and Houses/Maren Vell.md'), oda: md('People and Houses/Oda Fen.md') });

  await app.emulateDpr(1, 1366, 768);
  await sleep(900);
  await frame('world-folder-machina-1366');
  await press('[data-export-way="docx"] .wz-export-pick', 900);
  await sleep(1500);
  await frame('world-word-machina-1366');
  for (const theme of ['plateau', 'flux', 'nomad']) { await ev(`window.wrizoTheme?.set(${J(theme)}); null`); await sleep(1500); await frame(`world-word-${theme}-1366`); }
  await ev("window.wrizoTheme?.set('machina'); null"); await sleep(800);
  for (const type of ['rawKeyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type, key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27, nativeVirtualKeyCode: 27 });
  await sleep(900);
  const closed = await ev("({ window: !!document.querySelector('[data-export-window]'), hash: location.hash, words: document.querySelector('[contenteditable=\"true\"]')?.textContent, caret: !!document.activeElement?.closest?.('[contenteditable=\"true\"]') })");
  ok('WP8 Escape closes to the same Page, its words and its caret', !closed.window && closed.hash === before.hash && closed.words === before.words && closed.caret, { closed, before });

  // the folder she downloaded, brought back
  const one = fs.mkdtempSync(path.join(os.tmpdir(), 'wz-world-'));
  put(path.join(one, 'Salt Road World'), files);
  const was = await store();
  const came = await bringBack(path.join(one, 'Salt Road World'));
  const now = await store();
  const home = was.drawers.find((d) => d.name === 'Salt Road');
  const back = now.drawers.find((d) => d.name === 'Salt Road 2' && !d.deletedAt);
  const a = home ? await worldAs(now, home.id) : null, b = back ? await worldAs(now, back.id) : null;
  if (a) { delete a.boards['The Plan']; a.boards.Rules.boxes = a.boards.Rules.boxes.filter((x) => !x.talk); for (const bd of Object.values(a.boards)) for (const x of bd.boxes) if (x.text !== undefined) x.text = x.text.replace(/ #(law|harbour)\b/g, ''); }
  ok('WP10 brought back through the import, it is the same world', !!came && J(came.rows) === J([['project', '1'], ['boards', '5'], ['cards', '9'], ['links', '1'], ['pictures', '3']]) && came.title === 'Project · Salt Road 2' && !!a && !!b && J(canon(a)) === J(canon(b)),
    { came, links: [a?.links, b?.links], boards: [a && Object.keys(a.boards), b && Object.keys(b.boards)], diff: a && b ? differs(a, b) : null });

  // the same folder with one note she changed outside
  const two = fs.mkdtempSync(path.join(os.tmpdir(), 'wz-world-'));
  put(path.join(two, 'Salt Road World'), { ...files, 'Rules/The Tithe.md': Buffer.from(md('Rules/The Tithe.md').replace('midwinter.', 'midwinter and at midsummer.')) });
  await bringBack(path.join(two, 'Salt Road World'));
  const then = await store();
  const third = then.drawers.find((d) => d.name === 'Salt Road 3' && !d.deletedAt);
  const c = third ? await worldAs(then, third.id) : null;
  const tithe = c?.boards.Rules?.boxes.find((x) => x.id === 'tithe');
  ok('WP11 a note she changed outside brings its words, and its marks stay on their words', !!tithe && /at midwinter and at midsummer\.$/.test(tithe.text) && (tithe.textMarks ?? []).some((m) => m.b && tithe.text.slice(m.start, m.end) === 'owed'), { tithe });
  // a person she kept from the Silhouettes tray, in their Portrait
  const SIL = { e: '', sil: { v: 1, face: 'plain', hair: 'locs', beard: 'none', hat: 'none', build: 'tall', clothes: 'cloak', item: 'none', colours: { set: 'Harbor Fog', skin: '#BB895D', hair: '#211C1A' } } };
  await ev(`(() => { window.wrizoFlushNow(); const e = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === 'ppl'); window.wrizoPatchEntry('ppl', { boxes: e.boxes.map((b) => (b.id === 'jory' ? { ...b, fields: { ...b.fields, portrait: ${J(SIL)} } } : b)) }); return true; })()`);
  await app.emulateDpr(1, 2560, 1250);
  await ev("location.hash = '#/page/ch-1'; null");
  if (!(await until("!!document.querySelector('[contenteditable=\"true\"]') && !document.querySelector('.wz-splash')", 'the chapter again', 60000))) unreached.push('chapter again');
  await sleep(900); await toWorld(); await sleep(600);
  await press('[data-export-way="md"] .wz-export-pick', 900);
  await until("!!document.querySelector('[data-export-sheet=\"md\"] [data-export-folder]')", 'the folder sheet again', 15000);
  await ev('window.__blobs = []; null');
  await press('[data-export-window] [data-export-go]', 400);
  const zip2 = await written('application/zip', 'the folder with the kept person');
  const files2 = zip2 ? unzip(zip2) : {};
  const jory = files2['People and Houses/Jory Vell.md']?.toString('utf8') ?? '';
  const png = files2['Pictures/Jory Vell (Silhouette).png'];
  const side2 = files2['_wrizo.json']?.toString('utf8') ?? '';
  // the picture itself: a PNG with ink on white
  const drawnPng = png ? await ev(`(async () => { const i = await createImageBitmap(await (await fetch('data:image/png;base64,${png.toString('base64')}')).blob()); const k = document.createElement('canvas'); k.width = i.width; k.height = i.height; const g = k.getContext('2d'); g.drawImage(i, 0, 0); const d = g.getImageData(0, 0, k.width, k.height).data; let ink = 0, white = 0; for (let a = 0; a < d.length; a += 4) { if (d[a] > 250 && d[a + 1] > 250 && d[a + 2] > 250) white++; else if (d[a + 3] > 200) ink++; } return { w: i.width, h: i.height, ink: ink / (k.width * k.height), white: white / (k.width * k.height) }; })()`) : null;
  ok('WP12 a kept Silhouette goes out in the person\'s note, with its picture beside hers; _wrizo.json holds nothing of it',
    /\nSilhouette:\n  - "face: plain"\n  - "hair: locs"\n/.test(jory) && jory.includes('"colors: Harbor Fog"') && jory.includes('![[Pictures/Jory Vell (Silhouette).png]]')
    && !!png && png.slice(0, 4).toString('hex') === '89504e47' && !!drawnPng && drawnPng.h >= 1000 && drawnPng.ink > 0.05 && drawnPng.white > 0.3
    && !!side2 && !/"sil"|Harbor Fog|BB895D|locs/.test(side2) && Object.keys(files2).filter((n) => n.startsWith('Pictures/')).length === 4,
    { jory, names: Object.keys(files2), drawnPng });
  if (png && FRAMES) { fs.mkdirSync(FRAMES, { recursive: true }); fs.writeFileSync(path.join(FRAMES, 'world-silhouette.png'), png); }

  const three = fs.mkdtempSync(path.join(os.tmpdir(), 'wz-world-'));
  put(path.join(three, 'Salt Road World'), files2);
  const came2 = await bringBack(path.join(three, 'Salt Road World'));
  const after2 = await store();
  const fourth = after2.drawers.find((d) => d.name === 'Salt Road 4' && !d.deletedAt);
  const k = fourth ? await worldAs(after2, fourth.id) : null;
  const joryBack = k?.boards['People and Houses']?.boxes.find((x) => x.id === 'jory');
  ok('WP13 brought back, the Portrait keeps the same Silhouette, and the pictures counted are hers alone',
    !!joryBack && J(canon(joryBack.fields?.portrait)) === J(canon(SIL)) && !!came2 && came2.rows.some((r) => r[0] === 'pictures' && r[1] === '3'),
    { portrait: joryBack?.fields?.portrait, rows: came2?.rows });
  ok('WP0 every page and control was reached', unreached.length === 0, unreached);
});

const failed = NAMES.filter((n) => !checks.some((c) => c.name.startsWith(n + ' ') && c.pass));
console.log(failed.length ? `\nWORLD-PACK-LIVE VERIFY: FAIL - ${failed.length}/${NAMES.length} failed` : `\nWORLD-PACK-LIVE VERIFY: PASS (${NAMES.length} checks)`);
process.exit(failed.length ? 1 : 0);
