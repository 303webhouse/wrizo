// EXPORT: HER MAP SECTION GOES OUT (Fable, Dec 24, 6:36 am). A Doc "Draft One": her Map Section (upright, then Turned) in front of one chapter. Her Map Board holds three places (two her words name), a label she
// lettered and left out, and a Card pinned to it.
//   M1  Before You Export: never a Section with no words; "From Your World: 2 Places. Map as It Stands Today."
//   M2  "Map as It Stands Today" goes to the Map Section, its tools up
//   M3  the window's Word preview shows the picture; its Markdown preview shows the chapter's words
//   M4  Word: the picture across the words' width, before the chapter, named by the map's title only; no "Map" heading, nothing she left out
//   M5  Web page: the picture inside the file, the same
//   M6  PDF: one picture, across the words' width, on the page with the chapter
//   M7  Markdown, Plain Text and Copy Text: her words only, nothing of the Map and no heading for it
//   M8  Copy Formatted carries the picture
//   M9  Publish shows the picture in its place
//   M10 Turned, Word: the picture on its side, on a page of its own
//   M11 Turned, PDF: the Map alone on its page, her words on the next, and the window's Word count says the same pages
//   M0  every page and control was reached
// Run: node scripts/harness/export-win-map-dec24.mjs (from apps/desktop, after pnpm build:web; a box turn)
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const here = path.dirname(fileURLToPath(import.meta.url)), DESKTOP = path.resolve(here, '..', '..'), require = createRequire(path.join(DESKTOP, 'package.json'));
const { build } = createRequire(require.resolve('vite'))('esbuild');
const res = await build({ stdin: { contents: "export { hold, roll } from './studio/land/land';", resolveDir: path.join(DESKTOP, 'src'), loader: 'ts' }, bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent' });
const land = await import('data:text/javascript;base64,' + Buffer.from(res.outputFiles[0].text).toString('base64'));

const J = (v) => JSON.stringify(v);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const NAMES = ['M1', 'M2', 'M3', 'M4', 'M5', 'M6', 'M7', 'M8', 'M9', 'M10', 'M11', 'M0'];
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : J(detail) });
const FRAMES = process.env.WS_FRAMES || (process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'frames') : '');
const AT = '2026-12-24T07:00:00.000Z';
const WORDS = 'They left Varn at dusk and steered for Tern Light.';
const LEFT_OUT = ['MOVE THIS', 'Glass Abbey', 'tides'];
const place = (id, name, x, y, z) => ({ id, kind: 'text', x, y, w: 0.08, h: 0.04, z, cardKind: 'studio-place', text: name });
const BOXES = [
  { id: 'meta', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, boardKind: 'map', land: { held: land.hold(land.roll('coast', 9)), at: '2026-04-01T00:00:00.000Z' } },
  place('varn', 'Varn', 0.62, 0.3, 1), place('tern', 'Tern Light', 0.75, 0.22, 2), place('abbey', 'Glass Abbey', 0.45, 0.18, 3),
  { id: 'pinned', kind: 'text', x: 0.3, y: 0.4, w: 0.1, h: 0.05, z: 9, text: 'ask Dan about tides' },
];
const STROKES = [{ points: [], color: '#000000', width: 2, letter: { kind: 'label', a: { x: 0.2, y: 0.5 }, b: { x: 0.34, y: 0.5 }, text: 'MOVE THIS?', size: 0.02 } }];
const settings = (stands) => ({ name: 'Map', builds: { kind: 'map', board: { id: 'chart', at: AT }, ...(stands ? { stands: { v: stands, at: AT } } : {}) } });

/** A stored zip's files, by name, as bytes. */
function unzip(b) {
  const out = {};
  for (let at = 0; at + 30 <= b.length && b.readUInt32LE(at) === 0x04034b50;) {
    const size = b.readUInt32LE(at + 18), n = b.readUInt16LE(at + 26), x = b.readUInt16LE(at + 28);
    out[b.slice(at + 30, at + 30 + n).toString()] = b.slice(at + 30 + n + x, at + 30 + n + x + size);
    at += 30 + n + x + size;
  }
  return out;
}
/** Word's paragraphs in order, each with its words, whether it starts a page, and the pictures in it (their size in EMU and description). */
function paragraphs(xml) {
  return Array.from(xml.matchAll(/<w:p>([\s\S]*?)<\/w:p>/g), (m) => ({
    words: Array.from(m[1].matchAll(/<w:t(?: [^>]*)?>([^<]*)<\/w:t>/g), (t) => t[1]).join(''),
    style: (m[1].match(/<w:pStyle w:val="([^"]+)"/) || [])[1] ?? '',
    newPage: m[1].includes('<w:pageBreakBefore/>'),
    pictures: Array.from(m[1].matchAll(/<wp:extent cx="(\d+)" cy="(\d+)"\/><wp:docPr id="\d+" name="[^"]*" descr="([^"]*)"/g), (p) => ({ cx: +p[1], cy: +p[2], alt: p[3] })),
  }));
}
/** The PDF's pages, each with its pictures (the size each is drawn at) and whether it has words. */
function pdfPages(b) {
  const s = b.toString('latin1'), objects = new Map(Array.from(s.matchAll(/(\d+) 0 obj\n([\s\S]*?)\nendobj/g), (m) => [+m[1], m[2]]));
  return [...objects.values()].filter((o) => o.startsWith('<< /Type /Page /Parent')).map((o) => {
    const c = objects.get(+(o.match(/\/Contents (\d+) 0 R/) || [])[1]) ?? '';
    return { pictures: Array.from(c.matchAll(/q ([\d.]+) 0 0 ([\d.]+) [\d.-]+ [\d.-]+ cm \/Im\d+ Do Q/g), (m) => ({ w: +m[1], h: +m[2] })), words: c.includes(' Tj ET') };
  });
}
const jpegSize = (dataUrl) => { const b = Buffer.from(dataUrl.slice(dataUrl.indexOf(',') + 1), 'base64'); for (let i = 2; i + 9 < b.length;) { const len = b.readUInt16BE(i + 2); if (b[i + 1] >= 0xc0 && b[i + 1] <= 0xc3) return { w: b.readUInt16BE(i + 7), h: b.readUInt16BE(i + 5) }; i += 2 + len; } return null; };
const none = (s) => LEFT_OUT.every((w) => !s.includes(w));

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
    return until("!window.__was && document.readyState === 'complete' && typeof window.wrizoCreateJournalPage === 'function' && !!localStorage.getItem('wz.owner')", 'a new document, signed in', 45000);
  };
  const spy = () => ev(`window.__dl = []; window.__blobs = []; HTMLAnchorElement.prototype.click = function () { window.__dl.push(this.download); };
    if (!window.__kept) { window.__kept = URL.createObjectURL.bind(URL); URL.createObjectURL = (b) => { const u = window.__kept(b); if (b instanceof Blob) window.__blobs.push(b); return u; }; } null`);
  const goto = async (id) => {
    await ev(`localStorage.setItem('wrizo-mode-page-${id}', 'drafting'); location.hash = '#/page/${id}'; null`);
    if (!(await until(`location.hash.includes(${J('/page/' + id)}) && !!document.querySelector('.wz-sliver') && !document.querySelector('.wz-splash')`, 'the page', 60000))) unreached.push(`page ${id}`);
    await sleep(1200);
    await spy();
  };
  const open = async () => {
    if (!(await ev("!!document.querySelector('[data-export-window]')"))) { await app.keyCombo('e', { shift: true }); await sleep(900); }
    if (!(await until("!!document.querySelector('[data-export-window] [data-export-before]')", 'the window', 10000))) unreached.push('window');
  };
  const shut = async () => { if (await ev("!!document.querySelector('[data-export-window]')")) { await press('[data-export-window] .wz-export-x, [data-export-window] [data-export-close]', 500); if (await ev("!!document.querySelector('[data-export-window]')")) { await ev("document.querySelector('[data-export-window]').focus(); null"); for (const t of ['keyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type: t, key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 }); await sleep(500); } } };
  /** Press a way's own arrow and give back what it wrote, as bytes. */
  const out = async (way, type) => {
    await ev('window.__blobs.length = 0; window.__dl.length = 0; null');
    await press(`[data-export-quick="${way}"]`, 400);
    if (!(await until(`window.__blobs.some((b) => b.type.startsWith(${J(type)}))`, `${way} written`, 40000))) { unreached.push(`${way} file`); return Buffer.alloc(0); }
    const got = await ev(`(async () => { const b = window.__blobs.filter((x) => x.type.startsWith(${J(type)})).pop(); const a = new Uint8Array(await b.arrayBuffer()); let s = ''; for (let i = 0; i < a.length; i += 0x8000) s += String.fromCharCode(...a.subarray(i, i + 0x8000)); return btoa(s); })()`);
    return Buffer.from(got || '', 'base64');
  };
  const word = async () => { const z = unzip(await out('docx', 'application/vnd')); const xml = (z['word/document.xml'] ?? Buffer.alloc(0)).toString('utf8'); return { z, xml, ps: paragraphs(xml) }; };
  const line = (k) => ev(`(() => { const l = document.querySelector('[data-export-window] [data-bx-line="${k}"]'); return l ? l.textContent.replace(/\\s+/g, ' ').trim() : null; })()`);
  const pictureIn = (sel) => ev(`(() => { const i = document.querySelector(${J(sel)}); return i ? { src: i.src.slice(0, 22), w: i.naturalWidth, h: i.naturalHeight, shown: Math.round(i.getBoundingClientRect().width), alt: i.alt } : null; })()`);

  await app.emulateDpr(1, 2560, 1250);
  await ev("location.hash = '#/'; null"); await sleep(400);
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); null");
  await fresh();
  await ev(`(() => { const W = window; const d = W.wrizoCreateDrawer('The Salt Road'); const p = W.wrizoCreateBinder('Draft One', 'book', d.id ?? d); const pid = p.id ?? p;
    const mk = (row, i) => W.wrizoCreateJournalPage({ createdAt: '2026-04-01T00:00:0' + i + '.000Z', origin: 'project', source: 'page', projectId: pid, ...row });
    mk({ id: 'mp', text: '', orderIndex: 0, pageType: 'manuscript' }, 0);
    mk({ id: 'ch-1', text: ${J(WORDS)}, orderIndex: 1, pageType: 'manuscript' }, 1);
    mk({ id: 'chart', pageType: 'board', text: 'Map', boxes: ${J(BOXES)} }, 2);
    W.wrizoPatchEntry('chart', { strokes: ${J(STROKES)} }); W.wrizoPatchEntry('mp', { pageSettings: ${J(settings())} }); W.wrizoFlushNow(); return true; })()`);
  await ev("window.wrizoTheme.set('machina'); null");
  await fresh();
  await goto('ch-1');

  // M1, M2
  await open();
  await sleep(600);
  const bx = { world: await line('world'), empty: await line('emptyParts') };
  ok('M1', bx.empty === null && bx.world === 'From Your World: 2 Places. Map as It Stands Today.', bx);
  await press('[data-export-window] [data-bx-world="map"]', 400);
  const went = await until("location.hash.includes('/page/mp') && !!document.querySelector('.wz-sliver [data-map-shows]')", 'the Map Section', 15000);
  ok('M2', went && !(await ev("!!document.querySelector('[data-export-window]')")), await ev('location.hash'));

  // M3
  await goto('ch-1');
  await open();
  await press('[data-export-way="docx"] .wz-export-pick', 900);
  await until("(() => { const i = document.querySelector('[data-export-window] [data-export-sheet=\"docx\"] figure.wz-map img'); return !!i && i.complete && i.naturalWidth > 0; })()", 'the preview picture', 40000);
  const seen = await pictureIn('[data-export-window] [data-export-sheet="docx"] figure.wz-map img');
  await frame('export-map-word-machina-2560');
  await press('[data-export-way="md"] .wz-export-pick', 900);
  const plainSheet = await ev("document.querySelector('[data-export-window] [data-export-sheet=\"md\"]')?.textContent ?? null");
  ok('M3', !!seen && seen.src === 'data:image/jpeg;base64' && seen.w === 1950 && seen.shown > 200 && seen.alt === 'The Salt Road' && !!plainSheet && plainSheet.includes(WORDS), { seen, plainSheet });

  // M4
  await press('[data-export-way="docx"] .wz-export-pick', 900);
  const w1 = await word();
  const pic = w1.ps.findIndex((p) => p.pictures.length), words = w1.ps.findIndex((p) => p.words.includes('They left Varn'));
  const p1 = w1.ps[pic]?.pictures[0];
  const jpg = w1.z['word/media/image1.jpeg'];
  ok('M4', !!p1 && pic < words && p1.cx === 5943600 && Math.abs(p1.cy / p1.cx - 1201 / 1950) < 0.002 && p1.alt === 'The Salt Road' && !w1.ps.some((p) => p.words === 'Map') && !!jpg && jpg[0] === 0xff && jpg[1] === 0xd8 && none(w1.xml) && !w1.ps[pic].newPage, { pic, words, p1, heads: w1.ps.filter((p) => p.style.startsWith('Heading')).map((p) => p.words) });

  // M5
  const html = (await out('html', 'text/html')).toString('utf8');
  const tag = (html.match(/<figure class="wz-fig wz-map"><img [^>]*>/) || [''])[0];
  const src = (tag.match(/src="([^"]+)"/) || [])[1] ?? '';
  const size = src.startsWith('data:image/jpeg') ? jpegSize(src) : null;
  ok('M5', !!tag && tag.includes('alt="The Salt Road"') && !!size && size.w === 1950 && size.h === 1201 && html.includes('figure.wz-map img{') && !/<h\d>Map<\/h\d>/.test(html) && none(html) && html.indexOf('wz-map"><img') < html.indexOf('They left Varn'), { tag: tag.slice(0, 80), size });

  // M6
  const pdf1 = pdfPages(await out('pdf', 'application/pdf'));
  const on = pdf1.filter((p) => p.pictures.length);
  ok('M6', pdf1.length === 1 && on.length === 1 && on[0].words && on[0].pictures.length === 1 && Math.abs(on[0].pictures[0].w - 468) < 0.6 && on[0].pictures[0].h < on[0].pictures[0].w, pdf1);

  // M7
  const md = (await out('md', 'text/markdown')).toString('utf8'), txt = (await out('txt', 'text/plain')).toString('utf8');
  const copied = await ev("(() => { const c = window.wrizoPublish?.copy('ch-1', 'text', null); return c ? c.plain : null; })()");
  const bare = (s) => !!s && s.includes(WORDS) && !/^(#+ )?Map\s*$/m.test(s) && !s.includes('The Salt Road') && !s.includes('![') && none(s);
  ok('M7', bare(md) && bare(txt) && bare(copied), { md, txt, copied });

  // M8
  await ev("window.__wzLastCopyHtml = ''; null");
  await press('[data-export-window] [data-export-copy="formatted"]', 500);
  await until("(window.__wzLastCopyHtml || '').includes('wz-map')", 'the copy', 30000);
  const clip = await ev("window.__wzLastCopyHtml || ''");
  ok('M8', clip.includes('<figure class="wz-fig wz-map"><img src="data:image/jpeg;base64,') && clip.includes(WORDS) && none(clip), clip.slice(0, 200));

  // M9
  await shut();
  await press('.reorg-top .desk-mode-strip [data-mode-key="publish"]', 900);
  await until("(() => { const i = document.querySelector('[data-reorg-pub] [data-pub-part=\"mp\"] figure.wz-map img'); return !!i && i.complete && i.naturalWidth > 0; })()", 'the picture in Publish', 40000);
  const shownPub = await pictureIn('[data-reorg-pub] [data-pub-part="mp"] figure.wz-map img');
  const emptyPub = await ev("!!document.querySelector('[data-reorg-pub] [data-pub-part=\"mp\"] .reorg-pub-empty')");
  await frame('export-map-publish-machina-2560');
  ok('M9', !!shownPub && shownPub.src === 'data:image/jpeg;base64' && shownPub.w === 1950 && shownPub.shown > 300 && !emptyPub, { shownPub, emptyPub });
  await press('[data-reorg-pub] [data-pub-back]', 700);

  // M10, M11: Turned
  await ev(`window.wrizoPatchEntry('mp', { pageSettings: ${J(settings('turned'))} }); window.wrizoFlushNow(); null`);
  await fresh();
  await goto('ch-1');
  await open();
  await press('[data-export-way="docx"] .wz-export-pick', 900);
  const w2 = await word();
  const k = w2.ps.findIndex((p) => p.pictures.length), p2 = w2.ps[k]?.pictures[0], after = w2.ps.slice(k + 1).find((p) => p.words);
  ok('M10', !!p2 && p2.cy > p2.cx && p2.cy <= 9 * 914400 && p2.cx <= 5943600 && w2.ps[k].newPage && !!after && after.words.includes('They left Varn') && after.newPage && none(w2.xml), { p2, k, after, pictures: w2.ps.filter((p) => p.pictures.length).length });
  const pdf2 = pdfPages(await out('pdf', 'application/pdf'));
  const i = pdf2.findIndex((p) => p.pictures.length);
  await press('[data-export-way="docx"] .wz-export-pick', 900);
  const headSays = `${pdf2.length} Pages`;
  await until(`(document.querySelector('[data-export-window]')?.textContent || '').includes(${J(headSays)})`, 'the count', 20000);
  const head = await ev("(document.querySelector('[data-export-window]')?.textContent || '').match(/(\\d+) Pages? · \\d+ Words/)?.[0] ?? null");
  await frame('export-map-turned-word-machina-2560');
  ok('M11', pdf2.length === 3 && i === 1 && !pdf2[i].words && pdf2[i].pictures[0].h > pdf2[i].pictures[0].w && pdf2[2].words && !!head && head.startsWith(headSays), { pdf2, head });

  await app.emulateDpr(1, 1366, 768);
  await sleep(900);
  await frame('export-map-turned-word-machina-1366');
  ok('M0', unreached.length === 0, unreached);
});

for (const n of NAMES) if (!checks.some((c) => c.name === n)) ok(n, false, 'not reached');
for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  ${c.detail.slice(0, 700)}`}`);
const failed = checks.filter((c) => !c.pass).length;
console.log(failed ? `\nEXPORT-WIN-MAP VERIFY: FAIL (${failed}/${checks.length} failed)` : `\nEXPORT-WIN-MAP VERIFY: PASS (${checks.length} checks)`);
process.exit(failed ? 1 : 0);
