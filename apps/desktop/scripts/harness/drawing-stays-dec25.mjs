// A FILE OF HERS HOLDS HER WORDS AND NOTHING OF OURS (Fable, Dec 25, 9:44 pm). A Page with a drawing sent its words out with a sentence of the app's as its last paragraph ("[Hand-drawn ink — not
// exported as text.] ..."), in Word, PDF and every other way, and counted it. The sentence is gone; the Export window says, once, that the drawing does not go.
//   DS1  the window says so before she presses, in one line, and counts her words only
//   DS2  Word: her words and no sentence of ours
//   DS3  the web page, Markdown and Plain Text: the same
//   DS4  E-Book: the same
//   DS5  PDF: its pages show her words and no sentence, and the file is made
//   DS6  a Page with no drawing: no line
import zlib from 'node:zlib';

Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default' });
const { withHarness } = await import('../runtime-verify.mjs');
const J = (v) => JSON.stringify(v);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : J(detail) }); };
const EXPECTED = 6;
const TEXT = 'The ferry had not run since the spring tides.\n\nThe keeper wrote each day in a book.';   // 17 words
const OURS = /Hand-drawn|not exported|carries hand-drawn/;

/** The files of a zip, by name. */
function unzip(buf) {
  let e = buf.length - 22; while (e > 0 && buf.readUInt32LE(e) !== 0x06054b50) e -= 1;
  const n = buf.readUInt16LE(e + 10); let p = buf.readUInt32LE(e + 16); const out = {};
  for (let i = 0; i < n; i += 1) {
    const method = buf.readUInt16LE(p + 10), size = buf.readUInt32LE(p + 20), nl = buf.readUInt16LE(p + 28), xl = buf.readUInt16LE(p + 30), cl = buf.readUInt16LE(p + 32), at = buf.readUInt32LE(p + 42);
    const name = buf.toString('utf8', p + 46, p + 46 + nl), start = at + 30 + buf.readUInt16LE(at + 26) + buf.readUInt16LE(at + 28), data = buf.subarray(start, start + size);
    out[name] = (method === 8 ? zlib.inflateRawSync(data) : Buffer.from(data)).toString('utf8'); p += 46 + nl + xl + cl;
  }
  return out;
}

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const at = (sel) => ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return r.width ? { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) } : null; })()`);
  const press = async (sel, wait = 900) => { const p = await at(sel); if (!p) return false; await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(wait); return true; };
  await app.emulateDpr(1, 1366, 900);
  await app.goto('/');
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-theme','plateau'); null");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival') && typeof window.wrizoCreateJournalPage === 'function'", { label: 'Desk' });
  await ev(`(() => { const W = window; const at = '2026-04-01T00:00:00.000Z';
    W.wrizoCreateJournalPage({ id: 'dr', text: ${J(TEXT)}, origin: 'loose', source: 'page', createdAt: at, strokes: [{ points: [{ x: 0.1, y: 0.1 }, { x: 0.4, y: 0.12 }, { x: 0.7, y: 0.1 }] }] });
    W.wrizoCreateJournalPage({ id: 'no', text: ${J(TEXT)}, origin: 'loose', source: 'page', createdAt: at });
    W.wrizoPatchEntry('dr', { pageSettings: { name: 'The Third Book' } }); W.wrizoPatchEntry('no', { pageSettings: { name: 'The Fourth Book' } });
    localStorage.setItem('wrizo-mode-page-dr', 'drafting'); localStorage.setItem('wrizo-mode-page-no', 'drafting'); W.wrizoFlushNow(); return null; })()`);
  const window_ = async (id) => {
    await ev("location.hash = '#/'; null"); await sleep(600);
    await ev(`location.hash = '#/page/${id}'; null`);
    await app.waitFor("!!document.querySelector('.forward-only-editor')", { label: 'the Page', timeout: 30000 });
    await sleep(1800);
    await app.keyCombo('e', { shift: true });
    await app.waitFor("!!document.querySelector('[data-export-window] [data-export-way=\"docx\"]')", { label: 'the window', timeout: 20000 });
    await sleep(900);
  };
  await window_('dr');
  await ev("window.__blobs = []; const keep = URL.createObjectURL.bind(URL); URL.createObjectURL = (b) => { const u = keep(b); if (b instanceof Blob) window.__blobs.push(b); return u; }; HTMLAnchorElement.prototype.click = function () {}; null");
  const said = () => ev("(() => ({ lines: [...document.querySelectorAll('[data-export-window] [data-export-drawn]')].map((p) => p.textContent), head: (document.querySelector('[data-export-window] header') || document.querySelector('[data-export-window]')).textContent.slice(0, 120) }))()");
  // SUPERSEDED (Fable, Dec 25: by paragraph; Word, the PDF, the web page and the E-Book carry the drawing, so the window says it stays only on Markdown and Plain Text), verbatim:
  //> const first = await said();
  await press('[data-export-way="md"] .wz-export-pick', 1500);
  const first = await said();
  ok('DS1: the window says so before she presses, in one line, and counts her words only', first.lines.length === 1 && first.lines[0] === 'Your drawing doesn’t go in this file.' && /17 words/i.test(first.head), first);

  const file = async (way) => {
    if (!(await press(`[data-export-way="${way}"] .wz-export-pick`, 2000))) return null;
    const before = await ev('window.__blobs.length');
    await press('[data-export-go]', 2500);
    await app.waitFor(`window.__blobs.length > ${before}`, { label: way + ' file', timeout: 20000 }).catch(() => {});
    const b64 = await ev("(async () => { const b = window.__blobs.at(-1); if (!b) return null; const u = new Uint8Array(await b.arrayBuffer()); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode.apply(null, u.subarray(i, i + 32768)); return btoa(s); })()");
    return (await ev('window.__blobs.length')) > before && b64 ? Buffer.from(b64, 'base64') : null;
  };
  const words = (s) => !!s && s.includes('spring tides') && s.includes('in a book') && !OURS.test(s);

  const docx = await file('docx'), xml = docx ? unzip(docx)['word/document.xml'] : '';
  ok('DS2: Word: her words and no sentence of ours', words(xml), xml.replace(/<[^>]+>/g, ' ').slice(-300));
  const plain = {};
  for (const way of ['html', 'md', 'txt']) { const f = await file(way); plain[way] = f ? f.toString('utf8') : ''; }
  ok('DS3: the web page, Markdown and Plain Text: the same', words(plain.html) && words(plain.md) && words(plain.txt), { html: plain.html.slice(-200), md: plain.md.slice(-200), txt: plain.txt.slice(-200) });
  const epub = await file('epub'), book = epub ? Object.entries(unzip(epub)).filter(([n]) => /\.x?html$/.test(n)).map(([, v]) => v).join(' ') : '';
  ok('DS4: E-Book: the same', words(book), book.replace(/<[^>]+>/g, ' ').slice(-300));
  await press('[data-export-way="pdf"] .wz-export-pick', 2500);
  const sheet = await ev("(() => { const s = document.querySelector('[data-export-window] svg[data-export-sheet=\"pdf\"]'); return s ? [...s.querySelectorAll('text')].map((t) => t.textContent).join(' ') : ''; })()");
  const pdf = await file('pdf');
  // SUPERSEDED (Fable, Dec 25: by paragraph; Word, the PDF, the web page and the E-Book carry the drawing, so the window says it stays only on Markdown and Plain Text), verbatim:
  //> ok('DS5: PDF: its pages show her words and no sentence, and the file is made', words(sheet) && !!pdf && pdf.subarray(0, 4).toString() === '%PDF' && (await said()).lines.length === 1, { sheet: sheet.slice(-300), pdf: !!pdf });
  ok('DS5 [successor]: PDF: its pages show her words and no sentence, the file is made, and no line says the drawing stays', words(sheet) && !!pdf && pdf.subarray(0, 4).toString() === '%PDF' && (await said()).lines.length === 0, { sheet: sheet.slice(-300), pdf: !!pdf });

  await window_('no');
  const second = await said();
  ok('DS6: a Page with no drawing: no line', second.lines.length === 0 && /17 words/i.test(second.head), second);
});

let fails = 0;
for (const c of checks) { console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  -- ${c.detail.slice(0, 700)}`}`); if (!c.pass) fails += 1; }
if (checks.length !== EXPECTED) { fails += 1; console.log(`FAIL  ${checks.length} checks ran; ${EXPECTED} expected`); }
console.log(fails ? `\nDRAWING-STAYS VERIFY: FAIL - ${fails}/${checks.length} failed` : `\nDRAWING-STAYS VERIFY: PASS (${checks.length} checks)`);
process.exit(fails ? 1 : 0);
