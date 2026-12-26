// A STORY'S BOOK PAGES (Fable, Dec 26, 1:58 am). Copyright, Dedication, Epigraph and About the Author are offered on a story, go each to its place by themselves, are made once, and are laid as a book lays
// them on the Page, in Word, the PDF and the E-Book; a paper is offered what it was.
//   BK1  a story is offered a book's pages in a book's order; each goes to its place, and pressed again is found, not made
//   BK2  on the Page: a gray line while empty, gone as she writes; Dedication centred, in italics, lowered
//   BK3  Word: a page each, no name over them; Dedication centred and italic a third down; Copyright 9 pt at the foot; Epigraph's last line to the right
//   BK4  PDF: a page each, no number on them; Copyright at the foot, Dedication a third down
//   BK5  E-Book: each a file of its own, laid by style, with no name over it
//   BK6  a paper is offered what it was, and Acknowledgments stays in front
//   BK7  Copyright opens with its words in sight, low on the page (at 1366 x 768 too)
//   BK8  Dedication and Epigraph begin about a third down the page she sees
import fs from 'node:fs';
import zlib from 'node:zlib';
import { menuAt } from '../menu-at.mjs';
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default' });
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), J = JSON.stringify;
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : J(detail) }); };
const EXPECTED = 8;
void fs;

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
  await app.emulateDpr(1, 2560, 1250);
  await app.goto('/');
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); null");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival') && typeof window.wrizoCreateJournalPage === 'function'", { label: 'Desk' });
  await ev("window.wrizoCreateJournalPage({ id: 'one', text: 'It was the first night.', createdAt: '2026-12-25T00:00:00.000Z', source: 'page', origin: 'loose' }); localStorage.setItem('wrizo-mode-page-one', 'drafting'); window.wrizoFlushNow(); history.replaceState(null, '', '/#/page/one'); null");
  await app.reload();
  await app.waitFor("!!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", { label: 'the page', timeout: 30000 });
  await sleep(1500);
  const wake = async () => { for (const [x, y] of [[1330, 30], [1280, 14], [1230, 8]]) { await app.mouseMove(x, y); await sleep(60); } await sleep(600); };
  const press = async (q, wait = 900) => { await wake(); const p = await ev(`(() => { for (const e of ${q.startsWith('[...') ? q : `document.querySelectorAll(${J(q)})`}) { e.scrollIntoView?.({ block: 'nearest' }); const r = e.getBoundingClientRect(), x = Math.round(r.left + r.width / 2), y = Math.round(r.top + r.height / 2); if (r.width && r.height) return { x, y }; } return null; })()`); if (!p) return false; await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(wait); return true; };
  const fresh = async (kind, preset) => [await press('[data-category="reorg-docs"]'), await press('.wz-one-new', 1200), await press(`[data-new-more="${kind}"]`, 700), await press(`[data-new-list="${kind}"] [data-new-preset="${preset}"]`, 2200)];
  const names = () => ev("[...document.querySelectorAll('[data-reorg-parts] [data-part-row] .reorg-parts-name')].map((e) => e.textContent.trim())");
  const sections = async () => { await menuAt(app, 'left', 'parts'); };
  const offer = async () => { await sections(); await press('[data-doc-menu-item="special"]', 700); const list = await ev("[...document.querySelectorAll('[data-special-pick]')].map((b) => b.getAttribute('data-special-pick'))"); return list; };
  const pick = async (k) => { if (!(await ev("!!document.querySelector('[data-special-pick]')"))) await offer(); return press(`[data-special-pick="${k}"]`, 1800); };
  const open = async (name) => { await sections(); return press(`[...document.querySelectorAll('[data-reorg-parts] [data-part-row] .reorg-parts-name')].filter((e) => e.textContent.trim() === ${J(name)})`, 1800); };
  const write = async (lines) => { await ev("document.querySelector('.forward-only-editor')?.focus(); null"); for (let i = 0; i < lines.length; i += 1) { if (i) await app.typeKeys('\n'); await app.typeKeys(lines[i]); } await sleep(2600); };

  const made = await fresh('story', 'novel');
  await open('Chapter 1'); await write(['The tide came in under the door.']);
  const before = await names();
  const offered = await offer();
  const picks = [];
  for (const k of ['about', 'ack', 'dedication', 'toc', 'copyright', 'epigraph', 'title']) picks.push(await pick(k));
  await sections(); const after = await names();
  await pick('dedication'); await sections(); const again = await names();
  const front = ['Title Page', 'Copyright', 'Dedication', 'Epigraph', 'Table of Contents'], back = ['Acknowledgments', 'About the Author'];
  ok('BK1: a story is offered a book’s pages in a book’s order; each goes to its place, and pressed again is found, not made',
    made.every(Boolean) && J(offered.slice(0, 7)) === J(['title', 'copyright', 'dedication', 'epigraph', 'toc', 'ack', 'about']) && picks.every(Boolean)
    && J(after) === J([...front, ...before, ...back]) && J(again) === J(after), { offered, before, after, again });

  await open('Dedication');
  const line = await ev("(() => { const l = document.querySelector('[data-book-line]'), e = document.querySelector('.forward-only-editor'), c = getComputedStyle(e); return { line: l && l.textContent, align: c.textAlign, style: c.fontStyle, top: parseFloat(c.paddingTop), page: document.querySelector('.wz-ink-sheet')?.getAttribute('data-book-page') }; })()");
  await write(['For Maren.']);
  const gone = await ev("!document.querySelector('[data-book-line]')");
  ok('BK2: on the Page: a gray line while empty, gone as she writes; Dedication centred, in italics, lowered', line.line === 'Who is it for?' && line.align === 'center' && line.style === 'italic' && line.top > 100 && line.page === 'dedication' && gone, { line, gone });
  await open('Copyright'); await write(['Copyright 2026, N. Author']);
  await open('Epigraph'); await write(['The sea is all there is.', 'Herman Melville']);
  await open('Acknowledgments'); await write(['Thanks to the keeper.']);
  await open('About the Author'); await write(['N. Author writes by the water.']);
  await open('Chapter 1');
  await app.emulateDpr(1, 1366, 768); await sleep(600);
  await open('Copyright'); await sleep(900);
  const low = await ev("(() => { const r = [...document.querySelectorAll('.forward-only-editor .wz-row')].find((x) => x.textContent.includes('Copyright 2026')); if (!r) return null; const b = r.getBoundingClientRect(), s = document.querySelector('.wz-ink-sheet').getBoundingClientRect(); const n = [...document.querySelectorAll('.wz-ink-sheet button, .wz-ink-sheet a')].find((x) => x.textContent.includes('Dedication')); return { top: Math.round(b.top), bottom: Math.round(b.bottom), sheetTop: Math.round(s.top), onward: n ? Math.round(n.getBoundingClientRect().bottom) : null, tall: innerHeight }; })()");
  ok('BK7: Copyright opens with its words in sight, low on the page', !!low && low.bottom <= low.tall && low.top > low.sheetTop + (low.tall - low.sheetTop) * 0.55 && low.onward !== null && low.onward < low.tall - 45, low);
  const down = [];
  for (const [name, word] of [['Dedication', 'For Maren'], ['Epigraph', 'The sea']]) {
    await open(name); await sleep(900);
    down.push(await ev(`(() => { const r = [...document.querySelectorAll('.forward-only-editor .wz-row')].find((x) => x.textContent.includes('${word}')); return r ? Math.round(r.getBoundingClientRect().top / innerHeight * 100) / 100 : null; })()`));
  }
  ok('BK8: Dedication and Epigraph begin about a third down the page she sees', down.every((d) => d !== null && d > 0.3 && d < 0.45), down);
  await open('Chapter 1'); await app.emulateDpr(1, 2560, 1250); await sleep(600);

  await ev("window.__blobs = []; const keep = URL.createObjectURL.bind(URL); URL.createObjectURL = (b) => { const u = keep(b); if (b instanceof Blob) window.__blobs.push(b); return u; }; HTMLAnchorElement.prototype.click = function () {}; null");
  await app.keyCombo('e', { shift: true });
  await app.waitFor("!!document.querySelector('[data-export-window] [data-export-way=\"docx\"]')", { label: 'the window', timeout: 20000 });
  await sleep(900);
  const file = async (way) => {
    if (!(await press(`[data-export-way="${way}"] .wz-export-pick`, 2500))) return null;
    const n = await ev('window.__blobs.length');
    await press('[data-export-go]', 3000);
    await app.waitFor(`window.__blobs.length > ${n}`, { label: way + ' file', timeout: 30000 }).catch(() => {});
    const b64 = await ev("(async () => { const b = window.__blobs.at(-1); if (!b) return null; const u = new Uint8Array(await b.arrayBuffer()); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode.apply(null, u.subarray(i, i + 32768)); return btoa(s); })()");
    return (await ev('window.__blobs.length')) > n && b64 ? Buffer.from(b64, 'base64') : null;
  };
  const docx = await file('docx'), xml = docx ? unzip(docx)['word/document.xml'] : '';
  const paras = (xml.match(/<w:p>[\s\S]*?<\/w:p>/g) ?? []).map((p) => ({ text: (p.match(/<w:t[^>]*>[^<]*<\/w:t>/g) ?? []).map((t) => t.replace(/<[^>]+>/g, '')).join(''), xml: p }));
  const at = (t) => paras.find((p) => p.text.includes(t))?.xml ?? '';
  const headings = paras.filter((p) => /w:pStyle w:val="Heading/.test(p.xml)).map((p) => p.text);
  ok('BK3: Word: no name over them; Dedication centred and italic a third down; Copyright 9 pt at the foot; Epigraph’s last line to the right',
    !headings.some((h) => /^(Title Page|Copyright|Dedication|Epigraph|About the Author)$/.test(h)) && headings.includes('Acknowledgments')
    && /<w:jc w:val="center"\/>/.test(at('For Maren.')) && /<w:i\/>/.test(at('For Maren.')) && +((/w:before="(\d+)"/.exec(at('For Maren.')) ?? [])[1] ?? 0) > 3000
    && /<w:sz w:val="18"\/>/.test(at('Copyright 2026')) && /<w:vAlign w:val="bottom"\/>/.test(xml) && /<w:jc w:val="right"\/>/.test(at('Herman Melville')),
    { headings, ded: at('For Maren.').slice(0, 300), cop: at('Copyright 2026').slice(0, 300), epi: at('Herman Melville').slice(0, 300), vAlign: /vAlign/.test(xml) });

  await press('[data-export-way="pdf"] .wz-export-pick', 3500);
  const pages = [];
  for (let k = 0; k < 14; k += 1) {
    pages.push(await ev("(() => { const s = document.querySelector('[data-export-window] svg[data-export-sheet=\"pdf\"]'); return s ? [...s.querySelectorAll('text')].map((t) => ({ y: +t.getAttribute('y'), t: t.textContent })) : []; })()"));
    if (!(await press('[data-export-pager] button:last-of-type', 500))) break;
    const shown = await ev("document.querySelector('[data-export-pager] span')?.textContent ?? ''");
    const [, a, b] = /(\d+)\D+(\d+)/.exec(shown) ?? [];
    if (a === b) { pages.push(await ev("(() => { const s = document.querySelector('[data-export-window] svg[data-export-sheet=\"pdf\"]'); return s ? [...s.querySelectorAll('text')].map((t) => ({ y: +t.getAttribute('y'), t: t.textContent })) : []; })()")); break; }
  }
  const pageWith = (t) => pages.find((p) => p.some((r) => r.t.includes(t))) ?? [];
  const yOf = (p, t) => p.find((r) => r.t.includes(t))?.y ?? -1;
  const ded = pageWith('For Maren.'), cop = pageWith('Copyright 2026');
  ok('BK4: PDF: a page each, no number on them; Copyright at the foot, Dedication a third down',
    ded.length === 1 && yOf(ded, 'For Maren.') > 250 && yOf(ded, 'For Maren.') < 340 && cop.length === 1 && yOf(cop, 'Copyright 2026') > 640,
    { ded, cop, epi: pageWith('Herman Melville') });

  const epub = await file('epub'), z = epub ? unzip(epub) : {};
  const chapters = Object.entries(z).filter(([n]) => /\.x?html$/.test(n) && !/nav\.xhtml$/.test(n)).map(([, v]) => v);
  const nav = z['EPUB/nav.xhtml'] ?? '';
  const bodyWith = (t) => chapters.find((c) => c.includes(t)) ?? '';
  ok('BK5: E-Book: each a file of its own, laid by style, with no name over it',
    /class="book-dedication"/.test(bodyWith('For Maren.')) && /class="book-copyright"/.test(bodyWith('Copyright 2026')) && /class="book-epigraph"/.test(bodyWith('Herman Melville')) && /class="book-about"/.test(bodyWith('writes by the water'))
    && !/<h\d[^>]*>(Dedication|Copyright|Epigraph|About the Author)</.test(chapters.join('')) && Object.values(z).some((v) => v.includes('.book-dedication{'))
    && !/>(Copyright|Dedication|Epigraph)</.test(nav) && nav.includes('>About the Author<'),
    { classes: [['For Maren.', 'dedication'], ['Copyright 2026', 'copyright'], ['Herman Melville', 'epigraph'], ['writes by the water', 'about']].map(([t, k]) => [k, bodyWith(t).includes(`class="book-${k}"`), bodyWith(t).split('<body>')[1]?.slice(0, 120)]), heads: chapters.join('').match(/<h\d[^>]*>[^<]*</g), css: Object.entries(z).filter(([n]) => n.endsWith('.css')).map(([n, v]) => [n, v.includes('.book-dedication{'), v.slice(-160)]) });

  for (const type of ['rawKeyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type, key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
  await sleep(900);
  const paper = await fresh('paper', 'academic-research');
  const offeredPaper = await offer();
  const had = (await (async () => { await sections(); return names(); })());
  await pick('ack'); await sections(); const withAck = await names();
  ok('BK6: a paper is offered what it was, and Acknowledgments stays in front', paper.slice(0, 3).every(Boolean) && !offeredPaper.includes('dedication') && offeredPaper.includes('abstract') && withAck.indexOf('Acknowledgments') <= 2, { paper, offeredPaper, had, withAck });
});

let fails = 0;
for (const c of checks) { console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  -- ${c.detail.slice(0, 1200)}`}`); if (!c.pass) fails += 1; }
if (checks.length !== EXPECTED) { fails += 1; console.log(`FAIL  ${checks.length} checks ran; ${EXPECTED} expected`); }
console.log(fails ? `\nBOOK-PAGES-DEC26 VERIFY: FAIL - ${fails}/${checks.length} failed` : `\nBOOK-PAGES-DEC26 VERIFY: PASS (${checks.length} checks)`);
process.exit(fails ? 1 : 0);
