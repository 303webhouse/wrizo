// HER DRAWING WHERE IT STANDS, IN A FILE (Fable, Dec 25: by paragraph). Four paragraphs on a Page: a loop round the second, an arrow in the margin beside the third, and a little mark far under
// the last of her words. Each file breaks her lines its own way; the marks go with their paragraphs.
//   DP1  Word: three pictures; the loop and the arrow tied behind the words of their own paragraphs, the far mark after the words
//   DP2  Word: the loop goes round the whole measure, the arrow stands out past the words
//   DP3  PDF: in the window's page the loop covers its paragraph's lines, the arrow sits level with its own, the far mark stands under the last line
//   DP4  PDF: the file holds the three, laid through (/Multiply)
//   DP5  Web page: each after its paragraph
//   DP6  E-Book: the same, each a file of its own
//   DP7  Markdown and Plain Text hold words only, and only there does the window say the drawing stays
//   DP8  the window's pictures of Word, the web page and the E-Book show the three, as the PDF's does (Fable, Dec 25, 11:45)
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default' });
const { withHarness } = await import('../runtime-verify.mjs');
const J = (v) => JSON.stringify(v);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : J(detail) }); };
const EXPECTED = 8;
const FRAMES = process.env.WS_FRAMES || (process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'frames') : '');
const SEA = 'The ferry had not run since the spring tides, and the keeper of the landing wrote each day in a book that nobody else was meant to read.';
const OPEN = ['First', 'Second', 'Third', 'Fourth'];
const TEXT = OPEN.map((o) => `${o} of them. ${SEA}`).join('\n\n');

function unzip(buf) {
  let e = buf.length - 22; while (e > 0 && buf.readUInt32LE(e) !== 0x06054b50) e -= 1;
  const n = buf.readUInt16LE(e + 10); let p = buf.readUInt32LE(e + 16); const out = {};
  for (let i = 0; i < n; i += 1) {
    const method = buf.readUInt16LE(p + 10), size = buf.readUInt32LE(p + 20), nl = buf.readUInt16LE(p + 28), xl = buf.readUInt16LE(p + 30), cl = buf.readUInt16LE(p + 32), at = buf.readUInt32LE(p + 42);
    const name = buf.toString('utf8', p + 46, p + 46 + nl), start = at + 30 + buf.readUInt16LE(at + 26) + buf.readUInt16LE(at + 28), data = buf.subarray(start, start + size);
    out[name] = method === 8 ? zlib.inflateRawSync(data) : Buffer.from(data); p += 46 + nl + xl + cl;
  }
  return out;
}
/** Where each picture stands among a written page's paragraphs: the opening word of the paragraph it follows. */
const after = (html) => { let last = '', out = []; for (const m of html.matchAll(/(First|Second|Third|Fourth) of them|<img /g)) { if (m[1]) last = m[1]; else out.push(last); } return out; };

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const at = (sel) => ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return r.width ? { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) } : null; })()`);
  const press = async (sel, wait = 900) => { const p = await at(sel); if (!p) return false; await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(wait); return true; };
  const frame = async (name) => { if (!FRAMES) return; const shot = await app.cdp('Page.captureScreenshot', { format: 'png' }); fs.mkdirSync(FRAMES, { recursive: true }); fs.writeFileSync(path.join(FRAMES, name + '.png'), Buffer.from(shot.data ?? shot.result?.data, 'base64')); };
  await app.emulateDpr(1, 1366, 900);
  await app.goto('/');
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-theme','plateau'); null");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival') && typeof window.wrizoCreateJournalPage === 'function'", { label: 'Desk' });
  await ev(`(() => { const W = window; W.wrizoCreateJournalPage({ id: 'ip', text: ${J(TEXT)}, origin: 'loose', source: 'page', createdAt: '2026-04-01T00:00:00.000Z' }); W.wrizoPatchEntry('ip', { pageSettings: { name: 'The Third Book' } }); localStorage.setItem('wrizo-mode-page-ip', 'drafting'); W.wrizoFlushNow(); return null; })()`);
  await ev("location.hash = '#/page/ip'; null");
  await app.waitFor("!!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", { label: 'the Page', timeout: 30000 });
  await sleep(2000);
  const geo = await ev(`(() => { const ed = document.querySelector('.forward-only-editor'), s = ed.closest('.wz-ink-sheet').getBoundingClientRect();
    const rows = [...ed.querySelectorAll('.wz-row')].filter((r) => /of them/.test(r.textContent)).map((r) => { const b = r.getBoundingClientRect(); return { top: b.top, bottom: b.bottom, left: b.left, right: b.right }; });
    return { sheet: { left: s.left, top: s.top, width: s.width }, rows }; })()`);
  const S = geo.sheet, n = (x, y) => ({ x: (x - S.left) / S.width, y: (y - S.top) / S.width });
  const [, p2, p3, p4] = geo.rows;
  const cx = (p2.left + p2.right) / 2, cy = (p2.top + p2.bottom) / 2, rx = (p2.right - p2.left) / 2 + 10, ry = (p2.bottom - p2.top) / 2 + 6;
  const loop = { points: Array.from({ length: 49 }, (_, i) => { const a = (i / 48) * Math.PI * 2; return n(cx + rx * Math.cos(a), cy + ry * Math.sin(a)); }) };
  const ax = p3.right + 34, ay = (p3.top + p3.bottom) / 2;
  const arrow = [{ points: [n(ax + 30, ay), n(ax, ay), n(ax - 14, ay)] }, { points: [n(ax - 4, ay - 8), n(ax - 14, ay), n(ax - 4, ay + 8)] }];
  const low = p4.bottom + 130, far = { points: [n(p4.left + 40, low), n(p4.left + 80, low + 24), n(p4.left + 120, low)] };
  await ev("location.hash = '#/'; null"); await sleep(600);
  await ev(`window.wrizoPatchEntry('ip', { strokes: ${J([loop, ...arrow, far])} }); window.wrizoFlushNow(); null`);
  await ev("location.hash = '#/page/ip'; null");
  await app.waitFor("!!document.querySelector('.forward-only-editor')", { label: 'the Page again' }); await sleep(2500);
  await frame('inplace-1-her-page');
  await ev("window.__blobs = []; const keep = URL.createObjectURL.bind(URL); URL.createObjectURL = (b) => { const u = keep(b); if (b instanceof Blob) window.__blobs.push(b); return u; }; HTMLAnchorElement.prototype.click = function () {}; null");
  await app.keyCombo('e', { shift: true });
  await app.waitFor("!!document.querySelector('[data-export-window] [data-export-way=\"docx\"]')", { label: 'the window', timeout: 20000 });
  await sleep(900);
  const line = () => ev("document.querySelectorAll('[data-export-window] [data-export-drawn]').length");
  const lines = {}, shown = {};
  const file = async (way) => {
    if (!(await press(`[data-export-way="${way}"] .wz-export-pick`, 2000))) return null;
    lines[way] = await line();
    if (way === 'docx' || way === 'html' || way === 'epub') {
      const sel = `[data-export-window] [data-export-sheet="${way}"] img[alt="Her drawing"]`;
      await app.waitFor(`document.querySelectorAll('${sel}').length === 3`, { label: way + ' picture', timeout: 8000 }).catch(() => {});
      shown[way] = await ev(`document.querySelectorAll('${sel}').length`);
      await frame(`inplace-3-${way}-window`);
    }
    const before = await ev('window.__blobs.length');
    await press('[data-export-go]', 3500);
    await app.waitFor(`window.__blobs.length > ${before}`, { label: way + ' file', timeout: 30000 }).catch(() => {});
    const b64 = await ev("(async () => { const b = window.__blobs.at(-1); if (!b) return null; const u = new Uint8Array(await b.arrayBuffer()); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode.apply(null, u.subarray(i, i + 32768)); return btoa(s); })()");
    const got = (await ev('window.__blobs.length')) > before && b64 ? Buffer.from(b64, 'base64') : null;
    if (got && FRAMES) fs.writeFileSync(path.join(FRAMES, 'inplace.' + way), got);
    return got;
  };

  const docx = await file('docx'), z = docx ? unzip(docx) : {}, xml = z['word/document.xml']?.toString('utf8') ?? '';
  const paras = xml.match(/<w:p>[\s\S]*?<\/w:p>/g) ?? [];
  const has = paras.map((p) => ({ word: (/(First|Second|Third|Fourth) of them/.exec(p.replace(/<[^>]+>/g, '')) ?? [])[1] ?? '', behind: (p.match(/behindDoc="1"/g) ?? []).length, inline: (p.match(/<wp:inline /g) ?? []).length })).filter((p) => p.word || p.behind || p.inline);
  const media = Object.keys(z).filter((k) => k.startsWith('word/media/'));
  ok('DP1: Word: three pictures, the loop and the arrow behind the words of their own paragraphs, the far mark after her words',
    media.length === 3 && has.find((p) => p.word === 'Second')?.behind === 1 && has.find((p) => p.word === 'Third')?.behind === 1 && has.find((p) => p.word === 'First')?.behind === 0
    && has.at(-1).inline === 1 && !has.at(-1).word, { media, has });
  const anchors = paras.flatMap((p) => { const x = /<wp:positionH relativeFrom="column"><wp:posOffset>(-?\d+)[\s\S]*?<wp:extent cx="(\d+)" cy="(\d+)"/.exec(p); return x ? [{ x: +x[1], cx: +x[2], cy: +x[3] }] : []; });
  const column = (12240 - 2 * 1440) * 635;   // the words' width with Normal margins, in EMU
  ok('DP2: Word: the loop goes round the whole measure, the arrow stands out past the words', anchors.length === 2 && anchors[0].cx >= column * 0.9 && anchors[1].x >= column * 0.95, { anchors, column });

  await press('[data-export-way="pdf"] .wz-export-pick', 3000);
  await app.waitFor("document.querySelectorAll('[data-export-window] svg[data-export-sheet=\"pdf\"] image[data-drawing]').length === 3", { label: 'the pages', timeout: 20000 }).catch(() => {});
  const sheet = await ev(`(() => { const s = document.querySelector('[data-export-window] svg[data-export-sheet="pdf"]'); if (!s) return null;
    const rows = [...s.querySelectorAll('text')].map((t) => ({ y: +t.getAttribute('y'), text: t.textContent })).sort((a, b) => a.y - b.y);
    const images = [...s.querySelectorAll('image[data-drawing]')].map((i) => ({ x: +i.getAttribute('x'), y: +i.getAttribute('y'), w: +i.getAttribute('width'), h: +i.getAttribute('height') }));
    return { rows, images }; })()`);
  await frame('inplace-2-pdf-window');
  const rows = sheet?.rows ?? [], start = OPEN.map((o) => rows.findIndex((r) => r.text.startsWith(o + ' of them')));
  const span = (k) => { const a = start[k], b = (start[k + 1] ?? rows.length) - 1; return a < 0 ? null : { top: rows[a].y - 9, bottom: rows[b].y + 3 }; };
  const [i1, i2, i3] = sheet?.images ?? [], s2 = span(1), s3 = span(2), mid = (i) => i && i.y + i.h / 2;
  ok('DP3: PDF: the loop covers its paragraph’s lines, the arrow sits level with its own, the far mark stands under the last line',
    !!i1 && !!i2 && !!i3 && !!s2 && !!s3 && i1.y <= s2.top + 4 && i1.y + i1.h >= s2.bottom - 4 && mid(i2) >= s3.top - 6 && mid(i2) <= s3.bottom + 6 && i3.y >= rows.at(-1).y && i2.x + i2.w > 72 + 468, { images: sheet?.images, s2, s3, last: rows.at(-1) });
  const pdf = await file('pdf'), raw = pdf ? pdf.toString('latin1') : '';
  ok('DP4: PDF: the file holds the three, laid through', (raw.match(/\/Subtype\s*\/Image/g) ?? []).length === 3 && raw.includes('/BM /Multiply') && raw.includes('/Mult '), { images: (raw.match(/\/Subtype\s*\/Image/g) ?? []).length });

  const web = (await file('html'))?.toString('utf8') ?? '';
  ok('DP5: the web page: each after its paragraph', J(after(web)) === J(['Second', 'Third', 'Fourth']), { after: after(web) });
  const epub = await file('epub'), e = epub ? unzip(epub) : {};
  const chapters = Object.entries(e).filter(([k]) => /\.x?html$/.test(k)).map(([, v]) => v.toString('utf8')).join(' ');
  ok('DP6: the E-Book: the same, each a file of its own', Object.keys(e).filter((k) => /images\/.*\.jpg$/.test(k)).length === 3 && J(after(chapters)) === J(['Second', 'Third', 'Fourth']), { files: Object.keys(e), after: after(chapters) });
  const md = (await file('md'))?.toString('utf8') ?? '', txt = (await file('txt'))?.toString('utf8') ?? '';
  ok('DP8: the window’s pictures of Word, the web page and the E-Book show the three', shown.docx === 3 && shown.html === 3 && shown.epub === 3, { shown });
  ok('DP7: Markdown and Plain Text hold words only, and only there does the window say the drawing stays', md.includes('Fourth of them') && !/data:image|!\[|Hand-drawn/.test(md + txt) && lines.md === 1 && lines.txt === 1 && lines.docx === 0 && lines.pdf === 0 && lines.html === 0 && lines.epub === 0, { lines });
});

let fails = 0;
for (const c of checks) { console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  -- ${c.detail.slice(0, 900)}`}`); if (!c.pass) fails += 1; }
if (checks.length !== EXPECTED) { fails += 1; console.log(`FAIL  ${checks.length} checks ran; ${EXPECTED} expected`); }
console.log(fails ? `\nDRAWING-IN-PLACE VERIFY: FAIL - ${fails}/${checks.length} failed` : `\nDRAWING-IN-PLACE VERIFY: PASS (${checks.length} checks)`);
process.exit(fails ? 1 : 0);
