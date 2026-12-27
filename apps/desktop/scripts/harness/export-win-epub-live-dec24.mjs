// EXPORT: AN E-BOOK (.epub), ON THE SCREEN (Fable, Dec 24: "To Read on a Phone or Kindle").
//   E1  This Page's window offers six ways, the e-book between Web Page and Markdown; key 4 chooses it, and one line says what the reader's device sets
//   E2  all six cards and both copies stand with no scroll, at 2560 and at 1366, in the four rooms; each row's two names on one line, each picture clear of its card's top
//   E3  the preview is the book's own first chapter: her Title Page
//   E4  Export writes an .epub under the file's Name
//   E5  the package opens: mimetype first, every part well-formed XML, the manifest whole, every link landing, the chapters in What Goes In's order, the title the Name, the author her Title Page's
//   E6  the contents are the Sections' names; the one with no name is in the book and not in them
//   E7  her marks, the quote, the list, the verse, the table and the chart (a picture of its own) stand in the chapter
//   E8  notes open where pressed: footnotes end their chapter, numbered on; an endnote stands at the book's end with the way back
//   E9  her Family Tree is a picture of its own, described by its names
//   E10 a dash bullet's style is whole in the web page too
//   E11 a number pressed in the preview takes her nowhere
//   E12 Escape returns to the very same page, and a second export keeps the book's id
//   E13 her own picture, a portrait and her Map stand in a book as pictures of their own, each whole, listed in the package and described
//   E0  every page and control was reached
// Run: node scripts/harness/export-win-epub-live-dec24.mjs (from apps/desktop, after pnpm build:web; or Actions)
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const DESKTOP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..'), require = createRequire(path.join(DESKTOP, 'package.json'));
const { build } = createRequire(require.resolve('vite'))('esbuild');
const res = await build({ stdin: { contents: "export { hold, roll } from './studio/land/land';", resolveDir: path.join(DESKTOP, 'src'), loader: 'ts' }, bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent' });
const land = await import('data:text/javascript;base64,' + Buffer.from(res.outputFiles[0].text).toString('base64'));

const J = (v) => JSON.stringify(v);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const NAMES = ['E1', 'E2', 'E3', 'E4', 'E5', 'E6', 'E7', 'E8', 'E9', 'E10', 'E11', 'E12', 'E13', 'E0'];
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass ? '' : `  ${J(detail).slice(0, 900)}`}`); };
const FRAMES = process.env.WS_FRAMES || (process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'frames') : '');

const AT = '2026-12-24T01:00:00.000Z';
const TITLE = 'Ada Marsh\n14 Quay Street\n>> About 62,000 words\n\n>< The Late Ferry\n>< by\n>< Ada Marsh';
const ONE = ['He had **not** slept, and the *tide* was __out__.[^1]', '', '> A quote from the harbor log.', '', '-_ a rope', '-_ a lantern', '', 'Roses are red,\nthe ferry is late.', '',
  '```figure:table The tides\n| Day | Feet |\n| --- | --- |\n| Monday | 3 |\n| Friday | 5 |\n```', '', '```figure:chart bars Crossings\nMonday | 3\nFriday | 5\n```', '',
  'The end of the road.[^e1]', '', '[^1]: A **night** note.', '[^e1]: At the very end.'].join('\n');
const TWO = 'Morning came over the water.[^1]\n\n[^1]: The second Section\'s note.';
const UNNAMED = 'A Section with no name is in the book all the same.';
const link = (b) => ({ e: 'ppl', b });
const person = (id, i, text, parent) => ({ id, kind: 'text', x: 40 + i * 30, y: 40 + i * 110, w: 240, h: 90, z: i + 1, cardKind: 'person', text, ...(parent ? { fields: { parent: link(parent) } } : {}) });
const PEOPLE = [person('hesper', 0, 'Hesper'), person('maren', 1, 'Maren', 'hesper'), person('jory', 2, 'Jory', 'hesper'), person('tam', 3, 'Tam', 'maren')];
const TREE = { name: 'Family Tree', builds: { kind: 'tree', board: { id: 'ppl', at: AT }, cards: Object.fromEntries(PEOPLE.map((p) => [p.id, { who: { in: true, at: AT } }])) } };

/** A zip's entries in the order they stand, with their method. */
function entries(b) {
  const out = [];
  for (let at = 0; at + 30 <= b.length && b.readUInt32LE(at) === 0x04034b50;) {
    const method = b.readUInt16LE(at + 8), size = b.readUInt32LE(at + 18), n = b.readUInt16LE(at + 26), x = b.readUInt16LE(at + 28);
    out.push({ name: b.slice(at + 30, at + 30 + n).toString(), method, data: b.slice(at + 30 + n + x, at + 30 + n + x + size) });
    at += 30 + n + x + size;
  }
  return out;
}

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const until = (cond, label, timeout = 20000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
  const unreached = [];
  const at = (sel) => ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return r.width ? { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) } : null; })()`);
  const press = async (sel, wait = 700) => { const p = await at(sel); if (!p) { unreached.push(sel); return false; } await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(wait); return true; };
  const frame = async (name) => { if (!FRAMES) return; const shot = await app.cdp('Page.captureScreenshot', { format: 'png' }); const data = shot.data ?? shot.result?.data; fs.mkdirSync(FRAMES, { recursive: true }); fs.writeFileSync(path.join(FRAMES, `${name}.png`), Buffer.from(data, 'base64')); };
  const keep = (name, bytes) => { if (!FRAMES || !bytes.length) return; fs.mkdirSync(FRAMES, { recursive: true }); fs.writeFileSync(path.join(FRAMES, name), bytes); };
  const fresh = async () => {
    await ev('window.__was = 1; null');
    await app.reload();
    return until("!window.__was && document.readyState === 'complete' && typeof window.wrizoCreateJournalPage === 'function' && !!localStorage.getItem('wz.owner')", 'a new document, signed in', 45000);
  };
  const spy = () => ev(`window.__blobs = []; window.__names = []; HTMLAnchorElement.prototype.click = function () { window.__names.push(this.download); };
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
  const key = async (k) => { await app.cdp('Input.dispatchKeyEvent', { type: 'keyDown', key: k, text: k, unmodifiedText: k }); await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: k }); await sleep(700); };
  const escape = async () => {
    for (const type of ['rawKeyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type, key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27, nativeVirtualKeyCode: 27 });
    await sleep(700);
  };
  /** Press Export on the chosen way and give back what it wrote, as bytes. */
  const out = async (type) => {
    await ev('window.__blobs.length = 0; window.__names.length = 0; null');
    await press('[data-export-window] [data-export-go]', 400);
    if (!(await until(`window.__blobs.some((b) => b.type.startsWith(${J(type)}))`, `${type} written`, 40000))) { unreached.push(`${type} file`); return { bytes: Buffer.alloc(0), name: '' }; }
    const got = await ev(`(async () => { const b = window.__blobs.filter((x) => x.type.startsWith(${J(type)})).pop(); const a = new Uint8Array(await b.arrayBuffer()); let s = ''; for (let i = 0; i < a.length; i += 0x8000) s += String.fromCharCode(...a.subarray(i, i + 0x8000)); return btoa(s); })()`);
    return { bytes: Buffer.from(got || '', 'base64'), name: await ev('window.__names[window.__names.length - 1] ?? ""') };
  };
  const text = (sel) => ev(`(document.querySelector(${J(sel)})?.textContent ?? '').replace(/\\s+/g, ' ').trim()`);
  const fits = () => ev(`(() => { const s = document.querySelector('[data-export-window] .wz-export-ways'); if (!s) return null; const all = [...s.querySelectorAll('[data-export-way].wz-export-card, [data-export-copy]')]; const inside = all.every((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.top >= 0 && r.bottom <= innerHeight + 0.5 && r.right <= innerWidth; }); const cards = [...s.querySelectorAll('.wz-export-card')]; const top = (e) => e?.getBoundingClientRect().top ?? NaN; const level = [0, 2, 4].map((i) => Math.round(Math.abs(top(cards[i]?.querySelector('.wz-export-name')) - top(cards[i + 1]?.querySelector('.wz-export-name'))))); const clear = Math.round(Math.min(...cards.map((c) => top(c.querySelector('[data-export-art]')) - Math.max(top(c), c.querySelector('[data-export-code]')?.getBoundingClientRect().bottom ?? 0)))); return { n: all.length, inside, level, clear, scroll: s.scrollHeight - s.clientHeight, cut: [...s.querySelectorAll('.wz-export-card .wz-export-pick')].filter((b) => b.scrollHeight > b.clientHeight + 1).length }; })()`);

  await app.emulateDpr(1, 2560, 1250);
  await ev("location.hash = '#/'; null"); await sleep(400);
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); null");
  await fresh();
  await ev(`(() => { const W = window; const d = W.wrizoCreateDrawer('The Salt Road'); const p = W.wrizoCreateBinder('Draft One', 'book', d.id ?? d); const pid = p.id ?? p;
    const mk = (row, i) => W.wrizoCreateJournalPage({ createdAt: '2026-04-01T00:00:0' + i + '.000Z', origin: 'project', source: 'page', projectId: pid, pageType: 'manuscript', orderIndex: i, ...row });
    mk({ id: 'tp', text: ${J(TITLE)} }, 0); mk({ id: 'one', text: ${J(ONE)} }, 1); mk({ id: 'two', text: ${J(TWO)} }, 2); mk({ id: 'plain', text: ${J(UNNAMED)} }, 3); mk({ id: 'fam', text: '' }, 4);
    W.wrizoCreateJournalPage({ id: 'ppl', createdAt: '2026-04-01T00:00:09.000Z', origin: 'project', source: 'page', projectId: pid, pageType: 'board', text: 'People', boxes: ${J(PEOPLE)} });
    W.wrizoPatchEntry('tp', { pageSettings: { template: 'title', name: 'Title Page' } }); W.wrizoPatchEntry('one', { pageSettings: { name: 'One' } }); W.wrizoPatchEntry('two', { pageSettings: { name: 'Two' } });
    W.wrizoPatchEntry('fam', { pageSettings: ${J(TREE)} }); W.wrizoFlushNow(); return true; })()`);
  await ev("window.wrizoTheme.set('machina'); window.machina2Clock?.('23:00'); null");
  await fresh();
  await goto('one');

  // E1
  await open();
  const cards = await ev("[...document.querySelectorAll('[data-export-window] .wz-export-card')].map((c) => c.getAttribute('data-export-way'))");
  const keys = await text('[data-export-window] .wz-export-keys');
  await key('4');
  const e1 = { cards, keys, way: await ev("document.querySelector('[data-export-window]')?.getAttribute('data-way')"), note: await text('[data-export-window] [data-export-note="epub"]'), go: await text('[data-export-window] [data-export-go]'),
    ext: await text('[data-export-window] .wz-export-filename i'), setup: await ev("!!document.querySelector('[data-export-window] [data-export-setup]')") };
//> ok('E1', J(cards) === J(['docx', 'pdf', 'html', 'epub', 'md', 'txt']) && /^1–6 Choose/.test(keys) && e1.way === 'epub' && e1.note === "Your Reader's Device Sets Margins, Spacing, Page Numbers, Headers and Type." && e1.go === 'Export E-Book' && e1.ext === '.epub' && !e1.setup, e1);
  // SUPERSEDED (Fable, Dec 25; Nick, 10:12 pm: the whole document formatted in the Export window): her font, size and paragraphs go into an e-book where she picks them, so the line says what the reader's device sets of itself
  // SUPERSEDED (Fable, Dec 26, 4:03 am: a sentence reads as a sentence), the old line verbatim:
  //   ok('E1', J(cards) === J(['docx', 'pdf', 'html', 'epub', 'md', 'txt']) && /^1–6 Choose/.test(keys) && e1.way === 'epub' && e1.note === "Your Reader's Device Sets Margins, Page Numbers and Headers, and the Rest Unless You Pick It." && e1.go === 'Export E-Book' && e1.ext === '.epub' && !e1.setup, e1);
  ok('E1', J(cards) === J(['docx', 'pdf', 'html', 'epub', 'md', 'txt']) && /^1–6 Choose/.test(keys) && e1.way === 'epub' && e1.note === "Your reader’s device sets the margins, page numbers and headers, and the rest unless you pick it." && e1.go === 'Export E-Book' && e1.ext === '.epub' && !e1.setup, e1);
  // SUPERSEDED (PRESETS-B, Dec 26: Nick, the app's quotes and apostrophes are curly). As it stood:
  //> ok('E1', J(cards) === J(['docx', 'pdf', 'html', 'epub', 'md', 'txt']) && /^1–6 Choose/.test(keys) && e1.way === 'epub' && e1.note === "Your reader's device sets the margins, page numbers and headers, and the rest unless you pick it." && e1.go === 'Export E-Book' && e1.ext === '.epub' && !e1.setup, e1);

  // E3 - the preview is the book's first chapter
  await until("!!document.querySelector('[data-export-window] [data-export-sheet=\"epub\"] .tp-mid')", 'the book’s beginning', 20000);
  const e3 = await text('[data-export-window] [data-export-sheet="epub"]');
  ok('E3', e3.includes('The Late Ferry') && e3.includes('Ada Marsh') && e3.includes('About 62,000 words') && !e3.includes('>>') && !e3.includes('Title Page'), e3);
  await frame('export-epub-machina-2560');

  // E2 - six cards, both sizes, four rooms
  const sizes = {};
  for (const theme of ['machina', 'plateau', 'flux', 'nomad']) {
    await escape();
    await ev(`window.wrizoTheme.set(${J(theme)}); null`); await sleep(1500);
    for (const [w, h] of [[1366, 768], [2560, 1250]]) {
      await app.emulateDpr(1, w, h); await sleep(700);
      await open(); await key('4');
      sizes[`${theme} ${w}`] = await fits();
      await frame(`export-epub-${theme === 'plateau' ? 'arbor' : theme}-${w}`);
    }
  }
  ok('E2', Object.values(sizes).length === 8 && Object.values(sizes).every((f) => f && f.n === 8 && f.inside && f.scroll <= 1 && f.cut === 0 && f.level.every((d) => d <= 1) && f.clear >= 4), sizes);

  // E4 to E9 - the book
  await escape();
  await ev("window.wrizoTheme.set('machina'); null"); await sleep(1500);
  await app.emulateDpr(1, 2560, 1250); await sleep(500);
  await spy();
  await open(); await key('4');
  await ev("(() => { const i = document.querySelector('[data-export-window] [data-export-name]'); if (!i) return false; const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; set.call(i, 'The Salt Road'); i.dispatchEvent(new Event('input', { bubbles: true })); return true; })()");
  await sleep(400);
  const first = await out('application/epub+zip');
  keep('export-sample.epub', first.bytes);
  ok('E4', first.bytes.length > 2000 && first.name === 'The Salt Road.epub', { n: first.bytes.length, name: first.name });
  const zip = entries(first.bytes), names = zip.map((e) => e.name), file = (n) => zip.find((e) => e.name === n)?.data.toString('utf8') ?? '';
  const opf = file('EPUB/package.opf');
  const xml = names.filter((n) => /\.(xhtml|opf|ncx|xml)$/.test(n));
  const bad = await ev(`(() => ${J(xml.map((n) => [n, file(n)]))}.filter(([n, s]) => new DOMParser().parseFromString(s, n.endsWith('.xhtml') ? 'application/xhtml+xml' : 'application/xml').getElementsByTagName('parsererror').length > 0).map(([n]) => n))()`);
  const listed = [...opf.matchAll(/<item id="[^"]+" href="([^"]+)"/g)].map((m) => `EPUB/${m[1]}`);
  const spine = [...opf.matchAll(/<itemref idref="s(\d+)"/g)].map((m) => `EPUB/s${m[1].padStart(3, '0')}.xhtml`);
  const heads = spine.map((n) => (file(n).match(/<h[1-3][^>]*>([^<]*)</) || file(n).match(/class="tp-mid">([^<]*)</) || [])[1] ?? (file(n).includes('no name') ? '(no name)' : '?'));
  const uid = (o) => (o.match(/<dc:identifier id="book-id">([^<]+)</) || [])[1];
  const anchors = new Map(names.filter((n) => n.endsWith('.xhtml')).map((n) => [n.slice(5), new Set([...file(n).matchAll(/ id="([^"]+)"/g)].map((m) => m[1]))]));
  const dead = [...anchors.keys()].flatMap((own) => [...file(`EPUB/${own}`).matchAll(/<a [^>]*href="([^"#]*)#?([^"]*)"/g)].filter(([, f, h]) => !anchors.has(f || own) || (h && !anchors.get(f || own).has(h))).map((m) => `${own}: ${m[0]}`));
  ok('E5', zip[0]?.name === 'mimetype' && zip[0].method === 0 && zip[0].data.toString() === 'application/epub+zip' && bad.length === 0 && dead.length === 0
    && J([...listed].sort()) === J(names.filter((n) => n.startsWith('EPUB/') && n !== 'EPUB/package.opf').sort()) && J(heads) === J(['The Late Ferry', 'One', 'Two', '(no name)', 'Family Tree'])
    && opf.includes('<dc:title>The Salt Road</dc:title>') && opf.includes('<dc:creator>Ada Marsh</dc:creator>'), { bad, dead, names, heads, opf: opf.slice(0, 600) });

  const nav = file('EPUB/nav.xhtml');
  const rows = [...nav.matchAll(/<a href="([^"]+)">([^<]*)<\/a>/g)].map((m) => [m[2], `EPUB/${m[1]}`]);
  const ncx = [...file('EPUB/toc.ncx').matchAll(/<navLabel><text>([^<]*)<\/text><\/navLabel><content src="([^"]+)"/g)].map((m) => [m[1], `EPUB/${m[2]}`]);
  ok('E6', J(rows.map((r) => r[0])) === J(['Title Page', 'One', 'Two', 'Family Tree']) && rows.every((r) => spine.includes(r[1])) && J(ncx) === J(rows), { rows, ncx });

  const one = file(spine[1]);
  const parsed = await ev(`(() => { const d = new DOMParser().parseFromString(${J(one)}, 'application/xhtml+xml'); const q = (s) => d.querySelector(s); const li = q('ul li'); return { strong: q('strong')?.textContent, em: q('em')?.textContent, u: q('u')?.textContent, quote: q('blockquote')?.textContent.trim(), dash: li?.parentElement.getAttribute('style'), verse: [...d.querySelectorAll('p')].some((p) => p.querySelector('br') && /Roses are red/.test(p.textContent)), table: [...d.querySelectorAll('table td')].map((c) => c.textContent), caption: [...d.querySelectorAll('.figcap')].map((p) => p.textContent), imgs: [...d.querySelectorAll('img')].map((i) => [i.getAttribute('src'), i.getAttribute('alt')]) }; })()`);
  const pictures = (parsed?.imgs ?? []).map(([src]) => zip.find((e) => e.name === `EPUB/${src}`)?.data);
  ok('E7', !!parsed && parsed.strong === 'not' && parsed.em === 'tide' && parsed.u === 'out' && parsed.quote === 'A quote from the harbor log.' && parsed.dash === 'list-style-type:"– "' && parsed.verse
    && J(parsed.table) === J(['Monday', '3', 'Friday', '5']) && parsed.caption.includes('Table 1. The tides') && parsed.imgs.length === 1 && pictures.every((p) => p && p[0] === 0xff && p[1] === 0xd8), parsed);

  const notes = await ev(`(() => { const OPS = 'http://www.idpf.org/2007/ops'; const read = (s) => { const d = new DOMParser().parseFromString(s, 'application/xhtml+xml'); return { refs: [...d.querySelectorAll('a')].filter((a) => a.getAttributeNS(OPS, 'type') === 'noteref').map((a) => [a.getAttribute('href'), a.textContent]), asides: [...d.querySelectorAll('aside')].filter((a) => a.getAttributeNS(OPS, 'type') === 'footnote').map((a) => [a.id, a.textContent.trim()]), ends: [...d.querySelectorAll('section')].filter((s) => s.getAttributeNS(OPS, 'type') === 'endnotes').flatMap((s) => [...s.querySelectorAll('div')]).map((x) => [x.id, x.querySelector('a:last-of-type')?.getAttribute('href')]) }; }; return { one: read(${J(one)}), two: read(${J(file(spine[2]))}), last: read(${J(file(spine[4]))}) }; })()`);
  const lastName = spine[4]?.slice(5) ?? '';
  ok('E8', !!notes && J(notes.one.refs) === J([['#fn-1', '1'], [`${lastName}#en-i`, 'i']]) && notes.one.asides.length === 1 && notes.one.asides[0][0] === 'fn-1' && notes.one.asides[0][1].includes('A night note.')
    && J(notes.two.refs) === J([['#fn-2', '2']]) && notes.two.asides[0]?.[0] === 'fn-2' && notes.last.ends.length === 1 && notes.last.ends[0][0] === 'en-i' && notes.last.ends[0][1] === `${spine[1].slice(5)}#enref-i`, notes);

  const fam = file(spine[4]);
  const img = fam.match(/<img src="(images\/[^"]+)" alt="([^"]*)"/);
  const tree = img ? zip.find((e) => e.name === `EPUB/${img[1]}`)?.data : null;
  ok('E9', !!img && ['Hesper', 'Maren', 'Jory', 'Tam'].every((n) => img[2].includes(n)) && !!tree && tree[0] === 0xff && tree[1] === 0xd8, { img: img?.slice(1), fam: fam.slice(0, 600) });

  // E10 - the web page's dash bullets
  await key('3');
  const web = await out('text/html');
  const style = await ev(`(() => { const d = new DOMParser().parseFromString(${J(web.bytes.toString('utf8'))}, 'text/html'); const u = d.querySelector('ul'); return u ? { style: u.getAttribute('style'), type: u.style.listStyleType } : null; })()`);
  ok('E10', !!style && style.style === 'list-style-type:"– "' && style.type.includes('–'), style);

  // E11 - a number pressed in the preview
  const parts = await ev("[...document.querySelectorAll('[data-export-window] [data-export-part] input')].map((c) => c.closest('[data-export-part]').getAttribute('data-export-part'))");
  if (parts.includes('tp')) await press('[data-export-window] [data-export-part="tp"] input', 900);
  await until("!!document.querySelector('[data-export-window] [data-export-sheet=\"html\"] sup a')", 'the note in the preview', 10000);
  const before = await ev('location.hash');
  await press('[data-export-window] [data-export-sheet="html"] sup a', 900);
  const e11 = { before, after: await ev('location.hash'), open: await ev("!!document.querySelector('[data-export-window]')") };
  ok('E11', e11.before === e11.after && e11.open, e11);
  await press('[data-export-window] [data-export-part="tp"] input', 900);

  // E12 - Escape, and the same id again
  await key('4');
  const second = await out('application/epub+zip');
  const again = entries(second.bytes).find((e) => e.name === 'EPUB/package.opf')?.data.toString() ?? '';
  const paper = await ev("document.querySelector('.wz-sliver') ? location.hash : ''");
  await escape();
  ok('E12', !(await ev("!!document.querySelector('[data-export-window]')")) && (await ev('location.hash')) === paper && !!uid(opf) && uid(again) === uid(opf), { paper, id: [uid(opf), uid(again)] });

  // E13 - a second book: her own picture in a chapter, a person with a portrait, her Map
  await ev("location.hash = '#/'; null"); await sleep(600);
  // no file server answers here: her pictures stay on the device, as they do when she has no connection
  await ev("const real = window.fetch.bind(window); window.fetch = (u, o) => (String(u && u.url ? u.url : u).includes('/api/file') ? Promise.reject(new TypeError('offline')) : real(u, o)); null");
  const added = await ev("(async () => { const k = document.createElement('canvas'); k.width = 640; k.height = 400; const g = k.getContext('2d'); g.fillStyle = '#C5CBD3'; g.fillRect(0, 0, 640, 400); g.fillStyle = '#3A424B'; g.beginPath(); g.arc(320, 150, 80, 0, 7); g.fill(); g.fillRect(120, 260, 400, 90); const blob = await new Promise((r) => k.toBlob(r, 'image/png')); return window.wrizoFiles.addFile(new File([blob], 'harbour.png', { type: 'image/png' })); })()");
  const ref = added && added.ok ? added.ref : 'file:none';
  const BOXES = [
    { id: 'meta', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, boardKind: 'map', land: { held: land.hold(land.roll('coast', 9)), at: AT } },
    { id: 'varn', kind: 'text', x: 0.62, y: 0.3, w: 0.08, h: 0.04, z: 1, cardKind: 'studio-place', text: 'Varn' },
    { id: 'tern', kind: 'text', x: 0.75, y: 0.22, w: 0.08, h: 0.04, z: 2, cardKind: 'studio-place', text: 'Tern Light' },
  ];
  const FOLK = [person('mara', 0, 'Mara\nHarbourmaster of Varn.'), person('pic', 1, 'A photograph')];
  FOLK[0].fields = { portrait: { e: 'hppl', b: 'pic' } }; delete FOLK[1].cardKind; FOLK[1].file = ref;
  const on = { on: true, at: AT };
  const CAST = { kind: 'characters', board: { id: 'hppl', at: AT }, cards: { mara: { show: { line: on, portrait: on }, held: { line: { mine: 'Harbourmaster of Varn.', at: AT } } } } };
  const MAP = { kind: 'map', board: { id: 'hchart', at: AT } };
  const PICTURED = `Mara left Varn at dusk and steered for Tern Light.\n\n![The harbour](${ref}){w=640 h=400 alt=A%20harbour%20at%20dawn}\n\nShe did not look back.`;
  await ev(`(() => { const W = window; const d = W.wrizoCreateDrawer('The Harbor'); const p = W.wrizoCreateBinder('Harbor Book', 'book', d.id ?? d); const pid = p.id ?? p;
    const mk = (row, i) => W.wrizoCreateJournalPage({ createdAt: '2026-04-02T00:00:0' + i + '.000Z', origin: 'project', source: 'page', projectId: pid, pageType: 'manuscript', orderIndex: i, ...row });
    mk({ id: 'h-cast', text: '' }, 0); mk({ id: 'h-one', text: ${J(PICTURED)} }, 1); mk({ id: 'h-map', text: '' }, 2);
    mk({ id: 'hppl', pageType: 'board', text: 'People', boxes: ${J(FOLK)} }, 3); mk({ id: 'hchart', pageType: 'board', text: 'Map', boxes: ${J(BOXES)} }, 4);
    W.wrizoPatchEntry('h-cast', { pageSettings: { name: 'Characters', builds: ${J(CAST)} } }); W.wrizoPatchEntry('h-one', { pageSettings: { name: 'The Crossing' } });
    W.wrizoPatchEntry('h-map', { pageSettings: { name: 'Map', builds: ${J(MAP)} } }); W.wrizoFlushNow(); return true; })()`);
  await goto('h-one');
  await open();
  await key('4');
  const third = await out('application/epub+zip');
  keep('export-sample-pictures.epub', third.bytes);
  const pz = entries(third.bytes), pfile = (n) => pz.find((e) => e.name === n)?.data.toString('utf8') ?? '', popf = pfile('EPUB/package.opf');
  const pspine = [...popf.matchAll(/<itemref idref="s(\d+)"/g)].map((m) => `EPUB/s${m[1].padStart(3, '0')}.xhtml`);
  const pbad = await ev(`(() => ${J(pz.map((e) => e.name).filter((n) => /\.(xhtml|opf|ncx|xml)$/.test(n)).map((n) => [n, pfile(n)]))}.filter(([n, s]) => new DOMParser().parseFromString(s, n.endsWith('.xhtml') ? 'application/xhtml+xml' : 'application/xml').getElementsByTagName('parsererror').length > 0).map(([n]) => n))()`);
  const shown = pspine.flatMap((n) => [...pfile(n).matchAll(/<img [^>]*>/g)].map((m) => ({ in: n.slice(5), src: (m[0].match(/ src="([^"]*)"/) || [])[1] ?? '', alt: (m[0].match(/ alt="([^"]*)"/) || [])[1] ?? '' })));
  const inBook = pz.filter((e) => e.name.startsWith('EPUB/images/'));
  const whole = shown.every((i) => { const e = pz.find((x) => x.name === `EPUB/${i.src}`); return !!e && e.data[0] === 0xff && e.data[1] === 0xd8 && e.data.length > 500 && popf.includes(`href="${i.src}" media-type="image/jpeg"`); });
  const used = inBook.every((p) => shown.some((i) => `EPUB/${i.src}` === p.name));
  // the descriptions: the portrait by her name, her picture by her words, the Map by its title, as in her Word and web files
  ok('E13', third.bytes.length > 2000 && shown.length === 3 && inBook.length === 3 && whole && used && pbad.length === 0
    && J(shown.map((i) => i.alt)) === J(['Mara', 'A harbour at dawn', 'The Harbor']), { name: third.name, shown, pictures: inBook.map((p) => p.name), pbad });
  if (await ev("!!document.querySelector('[data-export-window]')")) await escape();

  ok('E0', unreached.length === 0, unreached);

  // the book's pages as a reader would lay them, for eyes (last: they take the app's place)
  if (FRAMES && first.bytes.length) {
    await app.emulateDpr(2, 390, 844);
    for (const [k, n] of [['title', spine[0]], ['one', spine[1]], ['tree', spine[4]]]) {
      const page = file(n).replace(/src="(images\/[^"]+)"/g, (_m, s) => `src="data:image/jpeg;base64,${zip.find((e) => e.name === `EPUB/${s}`)?.data.toString('base64') ?? ''}"`).replace('<link rel="stylesheet" type="text/css" href="style.css"/>', `<style>body{margin:1.2em;font-family:Georgia,serif;font-size:17px;line-height:1.5}${file('EPUB/style.css')}</style>`);
      await ev(`document.open(); document.write(${J(page.replace(/^<\?xml[^>]*\?>/, ''))}); document.close(); null`); await sleep(1200);
      await frame(`epub-page-${k}`);
    }
    for (const [i, n] of pspine.entries()) {
      const page = pfile(n).replace(/src="(images\/[^"]+)"/g, (_m, s) => `src="data:image/jpeg;base64,${pz.find((e) => e.name === `EPUB/${s}`)?.data.toString('base64') ?? ''}"`).replace('<link rel="stylesheet" type="text/css" href="style.css"/>', `<style>body{margin:1.2em;font-family:Georgia,serif;font-size:17px;line-height:1.5}${pfile('EPUB/style.css')}</style>`);
      await ev(`document.open(); document.write(${J(page.replace(/^<\?xml[^>]*\?>/, ''))}); document.close(); null`); await sleep(1200);
      await frame(`epub-pictures-${i + 1}`);
    }
  }
});

for (const n of NAMES) if (!checks.some((c) => c.name === n)) ok(n, false, 'not reached');
const failed = NAMES.filter((n) => checks.some((c) => c.name === n && !c.pass));
console.log(failed.length ? `\nEXPORT-WIN-EPUB-LIVE VERIFY: FAIL - ${failed.length}/${NAMES.length} failed` : `\nEXPORT-WIN-EPUB-LIVE VERIFY: PASS (${NAMES.length} checks)`);
process.exit(failed.length ? 1 : 0);
