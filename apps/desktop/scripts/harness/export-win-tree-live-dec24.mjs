// EXPORT: HER FAMILY TREE SECTION GOES OUT (Fable, Dec 24, 7:31 am: "the Family Tree goes out by the same road").
//   F1  Before You Export counts its people from her World, and never calls it a Section with no words
//   F2  the window's preview shows it: its name over the drawing, every name in it
//   F3  Word: its name as a heading, then the drawing as one picture in the middle, described by its names
//   F4  PDF: the picture in the middle of the page
//   F5  the Web Page: its name, then the picture
//   F6  Markdown and plain text write nothing of it, its name either
//   F7  Copy as Formatted holds the picture
//   F8  Publish's reading page shows the drawing under its name, on the page's own paper (no ground of its own)
//   F9  the window's page count gives the drawing its room: it agrees with the PDF
//   F10 a wide family stands Turned, as on her Page: in the PDF the picture is taller than wide, whole on one page
//   F0  every page and control was reached
// Run: node scripts/harness/export-win-tree-live-dec24.mjs (from apps/desktop, after pnpm build:web; or Actions)
import fs from 'node:fs';
import path from 'node:path';

Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const J = (v) => JSON.stringify(v);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const NAMES = ['F1', 'F2', 'F3', 'F4', 'F5', 'F6', 'F7', 'F8', 'F9', 'F10', 'F0'];
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass ? '' : `  ${J(detail).slice(0, 900)}`}`); };
const FRAMES = process.env.WS_FRAMES || (process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'frames') : '');
const AT = '2026-12-24T01:00:00.000Z';
const WORDS = 'They left Varn at dusk.';
// enough lines that the drawing, five generations tall, must start the second page
const CHAPTER = [WORDS, ...Array.from({ length: 13 }, (_, i) => `The road went on, day ${i + 2}.`)].join('\n\n');
const link = (b) => ({ e: 'ppl', b });
const person = (id, i, text, parent) => ({ id, kind: 'text', x: 40 + i * 30, y: 40 + i * 110, w: 240, h: 90, z: i + 1, cardKind: 'person', text, ...(parent ? { fields: { parent: link(parent) } } : {}) });
const PEOPLE = [person('hesper', 0, 'Hesper'), person('maren', 1, 'Maren', 'hesper'), person('jory', 2, 'Jory', 'hesper'), person('tam', 3, 'Tam', 'maren'), person('bryn', 4, 'Bryn', 'tam'), person('edda', 5, 'Edda', 'bryn'), person('ivo', 6, 'Ivo')];
const EVERYONE = PEOPLE.map((p) => p.id), SAID = ['Hesper', 'Maren', 'Jory', 'Tam', 'Bryn', 'Edda', 'Ivo'];
const TREE = { name: 'Family Tree', builds: { kind: 'tree', board: { id: 'ppl', at: AT }, cards: Object.fromEntries(EVERYONE.map((id) => [id, { who: { in: true, at: AT } }])) } };

// one parent, seven children side by side: wider than her words can print upright
const KIDS = ['Ivo Longname-Ashworth of the Far Shore', 'Ana', 'Bo', 'Cy', 'Di', 'Ed', 'Fay'].map((n, i) => ({ ...person(`k${i}`, i + 1, n), fields: { parent: { e: 'w-ppl', b: 'root' } } }));
const WIDE = [person('root', 0, 'Old Hesper'), ...KIDS];
const WIDE_TREE = { name: 'Family Tree', builds: { kind: 'tree', board: { id: 'w-ppl', at: AT }, cards: Object.fromEntries(WIDE.map((c) => [c.id, { who: { in: true, at: AT } }])) } };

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
/** Word's paragraphs in order: words, style, centred, and the pictures' descriptions. */
const paragraphs = (xml) => Array.from(xml.matchAll(/<w:p>([\s\S]*?)<\/w:p>/g), (m) => ({
  words: Array.from(m[1].matchAll(/<w:t(?: [^>]*)?>([^<]*)<\/w:t>/g), (t) => t[1]).join(''),
  style: (m[1].match(/<w:pStyle w:val="([^"]+)"/) || [])[1] ?? '',
  centred: m[1].includes('<w:jc w:val="center"/>'),
  pictures: Array.from(m[1].matchAll(/<wp:docPr id="\d+" name="[^"]*" descr="([^"]*)"/g), (p) => p[1]),
}));
/** The PDF's pages, each with its pictures (where each is drawn) and whether it has words. */
function pdfPages(b) {
  const s = b.toString('latin1'), objects = new Map(Array.from(s.matchAll(/(\d+) 0 obj\n([\s\S]*?)\nendobj/g), (m) => [+m[1], m[2]]));
  return [...objects.values()].filter((o) => o.startsWith('<< /Type /Page /Parent')).map((o) => {
    const c = objects.get(+(o.match(/\/Contents (\d+) 0 R/) || [])[1]) ?? '';
    return { pictures: Array.from(c.matchAll(/q ([\d.]+) 0 0 ([\d.]+) ([\d.-]+) ([\d.-]+) cm \/Im\d+ Do Q/g), (m) => ({ w: +m[1], h: +m[2], x: +m[3], y: +m[4] })), words: c.includes(' Tj ET') };
  });
}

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
  const spy = () => ev(`window.__blobs = []; HTMLAnchorElement.prototype.click = function () {};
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
  /** Press a way's own arrow and give back what it wrote, as bytes. */
  const out = async (way, type) => {
    await ev('window.__blobs.length = 0; null');
    await press(`[data-export-quick="${way}"]`, 400);
    if (!(await until(`window.__blobs.some((b) => b.type.startsWith(${J(type)}))`, `${way} written`, 40000))) { unreached.push(`${way} file`); return Buffer.alloc(0); }
    const got = await ev(`(async () => { const b = window.__blobs.filter((x) => x.type.startsWith(${J(type)})).pop(); const a = new Uint8Array(await b.arrayBuffer()); let s = ''; for (let i = 0; i < a.length; i += 0x8000) s += String.fromCharCode(...a.subarray(i, i + 0x8000)); return btoa(s); })()`);
    return Buffer.from(got || '', 'base64');
  };
  const line = (k) => ev(`(() => { const l = document.querySelector('[data-export-window] [data-bx-line="${k}"]'); return l ? l.textContent.replace(/\\s+/g, ' ').trim() : null; })()`);
  const tick = (id) => press(`[data-export-window] [data-export-part="${id}"] input`, 700);
  const drawingIn = (sel) => ev(`(() => { const f = document.querySelector(${J(sel)}); if (!f) return null; const s = f.querySelector('svg') || f.querySelector('img'); /* once a file has been made the preview holds the file's picture, described by the same names (Fable, the L116 join) */ return { names: !s ? [] : s.tagName === 'IMG' ? s.alt.split(', ') : [...s.querySelectorAll('text')].map((t) => t.textContent), shown: s ? Math.round(s.getBoundingClientRect().width) : 0, ground: s ? getComputedStyle(s).backgroundColor : null, heading: [...f.parentElement.querySelectorAll('h1,h2,h3')].map((h) => h.textContent.trim()) }; })()`);

  await app.emulateDpr(1, 2560, 1250);
  await ev("location.hash = '#/'; null"); await sleep(400);
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); null");
  await fresh();
  await ev(`(() => { const W = window; const d = W.wrizoCreateDrawer('The Salt Road'); const p = W.wrizoCreateBinder('Draft One', 'book', d.id ?? d); const pid = p.id ?? p;
    const mk = (row, i) => W.wrizoCreateJournalPage({ createdAt: '2026-04-01T00:00:0' + i + '.000Z', origin: 'project', source: 'page', projectId: pid, ...row });
    mk({ id: 'ch-1', text: ${J(CHAPTER)}, orderIndex: 0, pageType: 'manuscript' }, 0);
    mk({ id: 'fam', text: '', orderIndex: 1, pageType: 'manuscript' }, 1);
    mk({ id: 'ppl', pageType: 'board', text: 'People', boxes: ${J(PEOPLE)} }, 2);
    W.wrizoPatchEntry('fam', { pageSettings: ${J(TREE)} }); W.wrizoFlushNow(); return true; })()`);
  await ev("window.wrizoTheme.set('machina'); window.machina2Clock?.('23:00'); null");
  await fresh();
  await goto('ch-1');

  // F1
  await open();
  await sleep(600);
  const bx = { world: await line('world'), empty: await line('emptyParts') };
  ok('F1', bx.world === 'From Your World: 7 People.' && bx.empty === null, bx);

  // F9 - the count in the window's head against the PDF
  await press('[data-export-way="pdf"] .wz-export-pick', 1500);
  const bytes = await out('pdf', 'application/pdf');
  if (FRAMES) { fs.mkdirSync(FRAMES, { recursive: true }); fs.writeFileSync(path.join(FRAMES, 'export-tree.pdf'), bytes); }
  const pdf = pdfPages(bytes);
  const says = `${pdf.length} Pages`;
  await until(`(document.querySelector('[data-export-window]')?.textContent || '').includes(${J(says)})`, 'the count', 8000);
  const head = await ev("(document.querySelector('[data-export-window]')?.textContent || '').match(/(\\d+) Pages? · \\d+ Words/)?.[0] ?? null");
  await frame('export-tree-pdf-machina-2560');
  const where = pdf.findIndex((p) => p.pictures.length), pic = pdf[where]?.pictures[0];
  ok('F4', !!pic && pdf.flatMap((p) => p.pictures).length === 1 && Math.abs(pic.x + pic.w / 2 - 306) < 0.6, { pages: pdf.length, pic });
  ok('F9', pdf.length === 2 && where === 1 && !!head && head.startsWith(says), { head, pages: pdf.map((p) => p.pictures.length) });

  // F2 - the preview, with the chapter left out so the tree's beginning is what shows
  await tick('ch-1');
  await press('[data-export-way="docx"] .wz-export-pick', 900);
  const sheet = await drawingIn('[data-export-window] [data-export-sheet="docx"] figure.wz-tree');
  await frame('export-tree-word-machina-2560');
  ok('F2', !!sheet && SAID.every((n) => sheet.names.includes(n)) && sheet.shown > 100 && sheet.heading.includes('Family Tree'), sheet);
  await tick('ch-1');

  // F3
  const docx = unzip(await out('docx', 'application/vnd'));
  const xml = (docx['word/document.xml'] ?? Buffer.alloc(0)).toString('utf8'), ps = paragraphs(xml);
  const k = ps.findIndex((p) => p.pictures.length), h = ps.findIndex((p) => p.words === 'Family Tree' && p.style.startsWith('Heading'));
  ok('F3', k > 0 && h >= 0 && h < k && ps[k].centred && SAID.every((n) => ps[k].pictures[0].includes(n)) && ps.filter((p) => p.pictures.length).length === 1 && !!docx['word/media/image1.jpeg'], { h, k, p: ps[k], heads: ps.filter((p) => p.style.startsWith('Heading')).map((p) => p.words) });

  // F5
  await press('[data-export-way="html"] .wz-export-pick', 900);
  const html = (await out('html', 'text/html')).toString('utf8');
  ok('F5', /<h2[^>]*>Family Tree<\/h2>\s*<figure class="wz-fig wz-tree"><div align="center"><img src="data:image\/jpeg;base64,/.test(html), html.slice(html.indexOf('Family Tree') - 40, html.indexOf('Family Tree') + 160));

  // F7
  await press('[data-export-way="docx"] .wz-export-pick', 900);
  await ev("window.__wzLastCopyHtml = ''; null");
  await press('[data-export-window] [data-export-copy="formatted"]', 500);
  await until("(window.__wzLastCopyHtml || '').includes('wz-tree')", 'the copy', 20000);
  const clip = await ev("window.__wzLastCopyHtml || ''");
  ok('F7', /<figure class="wz-fig wz-tree"><div align="center"><img src="data:image\/jpeg;base64,/.test(clip) && clip.includes(WORDS), clip.slice(clip.indexOf('Family Tree') - 40, clip.indexOf('Family Tree') + 160));

  // F6
  await press('[data-export-way="md"] .wz-export-pick', 900);
  const md = (await out('md', 'text/markdown')).toString('utf8');
  await press('[data-export-way="txt"] .wz-export-pick', 900);
  const txt = (await out('txt', 'text/plain')).toString('utf8');
  const wordless = (s) => s.includes(WORDS) && !s.includes('Family Tree') && SAID.every((n) => !s.includes(n));
  ok('F6', wordless(md) && wordless(txt), { md: md.slice(-200), txt: txt.slice(-200) });

  // F8
  await press('[data-export-window] [data-export-close]', 500);
  await press('.reorg-top .desk-mode-strip [data-mode-key="publish"]', 900);
  await until("!!document.querySelector('[data-reorg-pub] [data-pub-part=\"fam\"] figure.wz-tree svg')", 'the drawing in Publish', 30000);
  const pub = await drawingIn('[data-reorg-pub] [data-pub-part="fam"] figure.wz-tree');
  const pubHead = await ev("document.querySelector('[data-reorg-pub] [data-pub-part=\"fam\"]')?.textContent ?? ''");
  await frame('export-tree-publish-machina-2560');
  ok('F8', !!pub && SAID.every((n) => pub.names.includes(n)) && pub.shown > 100 && pubHead.includes('Family Tree') && pub.ground === 'rgba(0, 0, 0, 0)', { pub, pubHead: pubHead.slice(0, 120) });

  await app.emulateDpr(1, 1366, 768); await sleep(800);
  await frame('export-tree-publish-machina-1366');

  // F10 - the wide family, in a Project of its own
  await app.emulateDpr(1, 2560, 1250);
  await ev("location.hash = '#/'; null"); await sleep(900);
  await ev(`(() => { const W = window; const d = W.wrizoCreateDrawer('The Wide Road'); const p = W.wrizoCreateBinder('Wide Draft', 'book', d.id ?? d); const pid = p.id ?? p;
    const mk = (row, i) => W.wrizoCreateJournalPage({ createdAt: '2026-05-01T00:00:0' + i + '.000Z', origin: 'project', source: 'page', projectId: pid, ...row });
    mk({ id: 'w-ch', text: ${J(WORDS)}, orderIndex: 0, pageType: 'manuscript' }, 0);
    mk({ id: 'w-fam', text: '', orderIndex: 1, pageType: 'manuscript' }, 1);
    mk({ id: 'w-ppl', pageType: 'board', text: 'Wide People', boxes: ${J(WIDE)} }, 2);
    W.wrizoPatchEntry('w-fam', { pageSettings: ${J(WIDE_TREE)} }); W.wrizoFlushNow(); return true; })()`);
  await fresh();
  await goto('w-fam');
  const onPage = await ev("(() => { const d = document.querySelector('[data-tree-page]'); const r = d?.querySelector('svg')?.getBoundingClientRect(); return d ? { turned: d.hasAttribute('data-tree-turned'), w: Math.round(r.width), h: Math.round(r.height) } : null; })()");
  await frame('export-tree-turned-page-machina-2560');
  await goto('w-ch');
  await open();
  await press('[data-export-way="pdf"] .wz-export-pick', 1500);
  const wpdf = pdfPages(await out('pdf', 'application/pdf'));
  const wpic = wpdf.flatMap((p) => p.pictures)[0];
  await frame('export-tree-turned-pdf-machina-2560');
  if (FRAMES) fs.writeFileSync(path.join(FRAMES, 'export-tree-turned.pdf'), await out('pdf', 'application/pdf'));
  ok('F10', !!onPage && onPage.turned && onPage.h > onPage.w && !!wpic && wpic.h > wpic.w && wpic.y >= 70 && wpic.y + wpic.h <= 722 && wpdf.flatMap((p) => p.pictures).length === 1, { onPage, wpic, pages: wpdf.map((p) => p.pictures.length) });
  ok('F0', unreached.length === 0, unreached);
});

for (const n of NAMES) if (!checks.some((c) => c.name === n)) ok(n, false, 'not reached');
const failed = NAMES.filter((n) => checks.some((c) => c.name === n && !c.pass));
console.log(failed.length ? `\nEXPORT-WIN-TREE-LIVE VERIFY: FAIL - ${failed.length}/${NAMES.length} failed` : `\nEXPORT-WIN-TREE-LIVE VERIFY: PASS (${NAMES.length} checks)`);
process.exit(failed.length ? 1 : 0);
