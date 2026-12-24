// EXPORT: HER COMMENTS IN THE EXPORT WINDOW (Fable, Dec 23, 11:19 pm: "Off at first. In Word they are Word's own comments, each at her words … Nothing new is saved but the tick, where the window keeps
// its others. The four kinds of files without comments don't show the line."). A loose Page with two Comments and a plain highlight, a Page with none, and a made Doc whose
// second Section has one, with an attached page that has one too.
//   CM1  a Page with no Comments shows no Comments line
//   CM2  with Comments, Word shows the line, with how many would go, and it is off
//   CM3  off: the Word file has no Comment in it
//   CM4  on: each Comment is Word's own, at exactly her words, and the words of the file are the same as with it off
//   CM5  PDF, Web Page, Markdown and Plain Text show no line, and the Markdown file carries none of her Comments' words
//   CM6  the tick is kept with the Page (and taken away when off)
//   CM7  a made Doc keeps the tick with its own; an attached page brings its Comments; a Section left out takes its own with it
//   CM8  her Page's words and marks are as they were
//   CM0  every page opened and every control was reached
// Run: node scripts/harness/export-win-comments-dec23.mjs (from apps/desktop, after pnpm build:web)
import fs from 'node:fs';
import path from 'node:path';

Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const J = (v) => JSON.stringify(v);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const NAMES = ['CM1', 'CM2', 'CM3', 'CM4', 'CM5', 'CM6', 'CM7', 'CM8', 'CM0'];
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : J(detail) });
const FRAMES = process.env.WS_FRAMES || (process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'frames') : '');
const PS = { margins: 'normal', lineSpacing: 1.6, pageNumbers: { on: false, placement: 'bottom-center' }, headers: { on: false, text: '' }, footers: { on: false, text: '' } };
const AT = '2026-12-23T12:00:00.000Z';
const TEXT = 'The tide had gone out further than anyone on the quay could remember.\n\nOdren stood at the top of the slip with his coat over his arm.';
/** A highlight on `q` as her mark keeps it; with words of hers, a Comment. */
const mark = (text, q, id, note) => { const i = text.indexOf(q); return { id, q, pre: text.slice(Math.max(0, i - 24), i), post: text.slice(i + q.length, i + q.length + 24), c: 1, ...(note ? { note } : {}), at: AT }; };
const MARKS = [mark(TEXT, 'further than anyone', 'm1', 'Is this the year of the great ebb?'), mark(TEXT, 'top of the slip', 'm2', null), mark(TEXT, 'coat over his arm', 'm3', 'He is leaving today.')];
const ONE = 'The harbour was quiet.', TWO = 'The bell rang nine slow strokes over the roofs.', NOTE = 'Field notes\nThe rain came late.';

/** A stored zip's files, by name. */
function unzip(b) {
  const out = {};
  for (let at = 0; at + 30 <= b.length && b.readUInt32LE(at) === 0x04034b50;) {
    const size = b.readUInt32LE(at + 18), n = b.readUInt16LE(at + 26), x = b.readUInt16LE(at + 28);
    out[b.slice(at + 30, at + 30 + n).toString()] = b.slice(at + 30 + n + x, at + 30 + n + x + size).toString('utf8');
    at += 30 + n + x + size;
  }
  return out;
}
const textsIn = (xml) => Array.from(xml.matchAll(/<w:t(?: [^>]*)?>([^<]*)<\/w:t>/g), (m) => m[1]).join('');
const inside = (xml, k) => { const a = xml.indexOf(`<w:commentRangeStart w:id="${k}"/>`), b = xml.indexOf(`<w:commentRangeEnd w:id="${k}"/>`); return a < 0 || b < 0 ? null : textsIn(xml.slice(a, b)); };
const commentsIn = (z) => Array.from((z['word/comments.xml'] ?? '').matchAll(/<w:comment w:id="(\d+)"[^>]*>([\s\S]*?)<\/w:comment>/g), (m) => ({ said: textsIn(m[2]), at: inside(z['word/document.xml'] ?? '', Number(m[1])) }));

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const until = (cond, label, timeout = 20000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
  const unreached = []; const shut = [];
  const at = (sel) => ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return r.width ? { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) } : null; })()`);
  const press = async (sel, wait = 600) => { const p = await at(sel); if (!p) { unreached.push(sel); return false; } await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(wait); return true; };
  const stroke = async (name, code, vk) => { for (const t of ['keyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type: t, key: name, code, windowsVirtualKeyCode: vk }); await sleep(600); };
  const frame = async (name) => { if (!FRAMES) return; const shot = await app.cdp('Page.captureScreenshot', { format: 'png' }); const data = shot.data ?? shot.result?.data; fs.mkdirSync(FRAMES, { recursive: true }); fs.writeFileSync(path.join(FRAMES, `${name}.png`), Buffer.from(data, 'base64')); };
  const fresh = async () => {
    await ev('window.__was = 1; null');
    await app.reload();
    return until("!window.__was && document.readyState === 'complete' && typeof window.wrizoCreateJournalPage === 'function' && !!localStorage.getItem('wz.owner')", 'a new document, signed in', 45000);
  };
  const spy = () => ev(`window.__dl = []; window.__blobs = []; HTMLAnchorElement.prototype.click = function () { window.__dl.push(this.download); };
    const keep = URL.createObjectURL.bind(URL); URL.createObjectURL = (b) => { const u = keep(b); if (b instanceof Blob) window.__blobs.push(b); return u; }; null`);
  /** Press a way's own arrow and give back what it wrote, as bytes. */
  const out = async (way, type) => {
    await ev('window.__blobs.length = 0; window.__dl.length = 0; null');
    await press(`[data-export-quick="${way}"]`, 400);
    await until(`window.__blobs.some((b) => b.type.startsWith(${J(type)}))`, `${way} written`, 30000);
    const got = await ev(`(async () => { const b = window.__blobs.filter((x) => x.type.startsWith(${J(type)})).pop(); if (!b) return null; const a = new Uint8Array(await b.arrayBuffer()); let s = ''; for (let i = 0; i < a.length; i += 0x8000) s += String.fromCharCode(...a.subarray(i, i + 0x8000)); return btoa(s); })()`);
    return got ? Buffer.from(got, 'base64') : null;
  };
  const word = async () => { const b = await out('docx', 'application/vnd'); return b ? unzip(b) : {}; };
  const row = () => ev(`(() => { const r = document.querySelector('[data-export-window] [data-export-comments]'); if (!r) return null; const s = r.querySelector('[data-switch="exportComments"]');
    return { on: s?.getAttribute('aria-checked') ?? null, n: r.querySelector('[data-export-comments-n]')?.textContent ?? null, label: s?.textContent.replace(/\\s+/g, ' ').trim() ?? null }; })()`);
  const choose = (w, wait = 700) => press(`[data-export-way="${w}"] .wz-export-pick`, wait);
  const stored = (id) => ev(`(() => { const all = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]'); const e = all.find((x) => x.id === ${J(id)}); return e ? { text: e.text, marks: e.pageSettings?.marks ?? null, export: e.pageSettings?.export ?? null } : null; })()`);
  const docExport = (pid) => ev(`(() => { const all = JSON.parse(localStorage.getItem('writer-studio-projects') || '[]'); return all.find((x) => x.id === ${J(pid)})?.docSettings?.export ?? null; })()`);
  const open = async () => {
    const was = await ev("!!document.querySelector('[data-export-window]')");
    if (!was) { await app.keyCombo('e', { shift: true }); await sleep(900); }
    if (!(await until("!!document.querySelector('[data-export-window] [data-export-way=\"docx\"]')", 'the window', 10000))) shut.push('window');
    await choose('docx');
  };
  const goto = async (id) => {
    await ev(`localStorage.setItem('wrizo-mode-page-${id}', 'drafting'); location.hash = '#/page/${id}'; null`);
    if (!(await until(`location.hash.includes(${J(id)}) && !!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')`, 'the page', 60000))) shut.push(id);
    await sleep(1200);
  };

  const tag = Date.now().toString(36);
  const lowId = `cm-${tag}-a`, bareId = `cm-${tag}-b`, one = `cm-${tag}-1`, two = `cm-${tag}-2`, noteId = `cm-${tag}-n`;
  await app.emulateDpr(1, 2560, 1250);
  await ev("location.hash = '#/'; null"); await sleep(400);
  await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); localStorage.setItem('wrizo-theme-prefs', ${J(J({ voice: 'serif', page: 'dark', fade: 'on' }))}); localStorage.setItem('wrizo-theme','machina'); history.replaceState(null, '', '/?reorg=1#/'); null`);
  await fresh();
  const proj = await ev(`(() => { const W = window; const p = W.wrizoCreateProject('Ferry');
    W.wrizoCreateJournalPage({ id: ${J(lowId)}, text: ${J(TEXT)}, origin: 'loose', source: 'page', createdAt: '2026-04-01T00:00:00.000Z' });
    W.wrizoCreateJournalPage({ id: ${J(bareId)}, text: 'No remarks here.', origin: 'loose', source: 'page', createdAt: '2026-04-01T00:00:01.000Z' });
    W.wrizoCreateJournalPage({ id: ${J(one)}, text: ${J(ONE)}, projectId: p.id, origin: 'project', source: 'page', orderIndex: 0, createdAt: '2026-04-01T00:00:02.000Z' });
    W.wrizoCreateJournalPage({ id: ${J(two)}, text: ${J(TWO)}, projectId: p.id, origin: 'project', source: 'page', orderIndex: 1, createdAt: '2026-04-01T00:00:03.000Z' });
    W.wrizoCreateJournalPage({ id: ${J(noteId)}, text: ${J(NOTE)}, origin: 'loose', source: 'page', createdAt: '2026-04-01T00:00:04.000Z' });
    W.wrizoPatchEntry(${J(noteId)}, { pageSettings: ${J({ ...PS, marks: [mark(NOTE, 'rain came late', 'm8', 'Check the almanac.')] })} });
    W.wrizoDocSettings.addAsset(${J(one)}, { entryId: ${J(noteId)} });
    W.wrizoPatchEntry(${J(lowId)}, { pageSettings: ${J({ ...PS, name: 'Low Water', marks: MARKS })} });
    W.wrizoPatchEntry(${J(one)}, { pageSettings: ${J({ ...PS, name: 'One', level: 0 })} });
    W.wrizoPatchEntry(${J(two)}, { pageSettings: ${J({ ...PS, name: 'Two', level: 0, marks: [mark(TWO, 'nine slow strokes', 'm9', 'Who has died?')] })} });
    W.wrizoFlushNow(); return p.id; })()`);
  await fresh();
  await ev("window.machina2Clock?.('23:00'); null");
  await spy();

  // ---- CM1, a Page with no Comments ----
  await goto(bareId);
  await open();
  const r1 = await row();
  const n1 = await ev("!!document.querySelector('[data-export-window] [data-export-comments]')");
  ok('CM1 a Page with no Comments shows no Comments line', r1 === null && n1 === false, { r1 });
  await stroke('Escape', 'Escape', 27);

  // ---- CM2, the line ----
  await goto(lowId);
  const before = await stored(lowId);
  await open();
  const r2 = await row();
  await frame('export-comments-off-machina-2560');
  ok('CM2 with Comments, Word shows the line, with how many would go, and it is off', !!r2 && r2.on === 'false' && r2.n === '2' && /^Comments 2$/.test(r2.label), r2);

  // ---- CM3, off ----
  const z3 = await word();
  const x3 = z3['word/document.xml'] ?? '';
  ok('CM3 off: the Word file has no Comment in it', x3.includes('Odren') && !('word/comments.xml' in z3) && !/comment/i.test(x3) && !/comment/i.test(z3['[Content_Types].xml'] ?? 'comment'), Object.keys(z3));

  // ---- CM4, on ----
  await press('[data-export-window] [data-switch="exportComments"]');
  const r4 = await row();
  await frame('export-comments-on-machina-2560');
  const z4 = await word();
  const x4 = z4['word/document.xml'] ?? '';
  const got4 = commentsIn(z4);
  ok('CM4 on: each Comment is Word\'s own at exactly her words, and the words of the file are the same', r4?.on === 'true' && textsIn(x4) === textsIn(x3)
    && J(got4) === J([{ said: 'Is this the year of the great ebb?', at: 'further than anyone' }, { said: 'He is leaving today.', at: 'coat over his arm' }]) && (x4.match(/<w:commentReference /g) ?? []).length === 2,
    { got4, same: textsIn(x4) === textsIn(x3), r4 });

  // ---- CM5, the other ways ----
  const rows5 = {};
  for (const w of ['pdf', 'html', 'md', 'txt']) { await choose(w); rows5[w] = await row(); }
  await choose('md');
  const md = await out('md', 'text/');
  ok('CM5 PDF, Web Page, Markdown and Plain Text show no line, and the Markdown file has none of her Comments', J(rows5) === J({ pdf: null, html: null, md: null, txt: null }) && !!md && md.toString('utf8').includes('Odren') && !/great ebb|leaving today/.test(md.toString('utf8')), { rows5, md: md?.toString('utf8').slice(0, 200) });

  // ---- CM6, kept ----
  await stroke('Escape', 'Escape', 27);
  await ev('window.wrizoFlushNow(); null'); await sleep(200);
  const k1 = await stored(lowId);
  await open();
  const r6 = await row();
  await press('[data-export-window] [data-switch="exportComments"]');
  await ev('window.wrizoFlushNow(); null'); await sleep(200);
  const k2 = await stored(lowId);
  await press('[data-export-window] [data-switch="exportComments"]');
  ok('CM6 the tick is kept with the Page, and taken away when off', k1?.export?.comments === true && r6?.on === 'true' && !!k2?.export && !('comments' in k2.export), { k1: k1?.export, r6, k2: k2?.export });
  await stroke('Escape', 'Escape', 27);
  await ev('window.wrizoFlushNow(); null'); await sleep(200);
  const after = await stored(lowId);
  ok('CM8 her Page\'s words and marks are as they were', !!before && before.text === after.text && J(before.marks) === J(after.marks) && before.text === TEXT && Array.isArray(after.marks) && after.marks.length === 3, { before: before?.text, after: after?.text, marks: after?.marks?.length });

  // ---- CM7, a made Doc ----
  await goto(one);
  await open();
  const r7 = await row();
  await press('[data-export-window] [data-switch="exportComments"]');
  const z7 = await word();
  await ev('window.wrizoFlushNow(); null'); await sleep(200);
  const d7 = await docExport(proj);
  await press('[data-export-choose]', 600);
  await press('[data-export-window] [data-attach] input', 900);
  const r7a = await row();
  const z7a = await word();
  await press(`[data-export-part="${two}"] input`, 900);
  const r7b = await row();
  const z7b = await word();
  await frame('export-comments-doc-machina-2560');
  const died = { said: 'Who has died?', at: 'nine slow strokes' }, almanac = { said: 'Check the almanac.', at: 'rain came late' };
  ok('CM7 a made Doc keeps the tick with its own, an attached page brings its Comments, and a Section left out takes its own with it', r7?.n === '1' && d7?.comments === true && J(commentsIn(z7)) === J([died])
    && r7a?.n === '2' && J(commentsIn(z7a)) === J([died, almanac]) && r7b?.n === '1' && J(commentsIn(z7b)) === J([almanac]) && textsIn(z7b['word/document.xml'] ?? '').includes('harbour') && !textsIn(z7b['word/document.xml'] ?? '').includes('nine slow'),
    { r7, d7, one: commentsIn(z7), r7a, two: commentsIn(z7a), r7b, three: commentsIn(z7b) });
  await press(`[data-export-part="${two}"] input`, 600);
  await stroke('Escape', 'Escape', 27);

  // ---- at 1366, to be seen ----
  await app.emulateDpr(1, 1366, 768);
  await sleep(600);
  await goto(lowId);
  await open();
  const r9 = await row();
  await frame('export-comments-on-machina-1366');
  await stroke('Escape', 'Escape', 27);
  ok('CM0 every page opened and every control was reached', unreached.length === 0 && shut.length === 0 && r9?.on === 'true', { unreached, shut, r9 });
});

for (const name of NAMES) {
  const c = checks.find((x) => x.name.startsWith(name + ' '));
  if (!c) console.log(`FAIL  ${name} never ran`);
  else console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  [${c.detail.slice(0, 900)}]`}`);
}
const failed = NAMES.filter((n) => !checks.some((c) => c.name.startsWith(n + ' ') && c.pass));
console.log(failed.length ? `\nEXPORT-WIN-COMMENTS-DEC23 VERIFY: FAIL - ${failed.length}/${NAMES.length} failed` : `\nEXPORT-WIN-COMMENTS-DEC23 VERIFY: PASS (${NAMES.length} checks)`);
process.exit(failed.length ? 1 : 0);
