// EXPORT: AS A SUBMISSION, in the window (Fable, Dec 24, wave four: "In the Export window, for Word and PDF, on a prose Page (not a paper, a script or a poem), one switch under What Goes Out. Off each time the window
// opens. The picture beside it shows it at once." and "Her name and address: from her Title Page if the book has the Manuscript one. If not, two lines in the window, asked for this file only and never kept.").
//   LS1  Word on a prose Page shows the switch, off; her Plan's and Margins' rows are there
//   LS2  on: those rows go; Times is chosen; the two lines and what stays behind are said; the picture is the manuscript's first page, with its pager
//   LS3  her name and how to reach her, typed: the picture's first page has them and her byline
//   LS4  Export Word writes the manuscript (Times, double spaced, the running head with her surname)
//   LS5  Courier Prime: the picture and the PDF in it; Times: the same in Times; the PDF's pages are the picture's
//   LS6  nothing kept: her name and address are nowhere in storage, and the window opened again has the switch off and the lines empty
//   LS7  no switch on Web Page or Markdown, on a poem, or on a paper
//   LS8  a book with a Manuscript Title Page: nothing is asked; the Title Page stands alone, chapter one a third down and numbered 1
//   LS9  at 2560, 1920 and 1366 the window holds it all, with its button
//   LS0  every page opened and every control was reached
// Run: node scripts/harness/export-win-submission-live-dec24.mjs (from apps/desktop, after pnpm build:web)
import fs from 'node:fs';
import path from 'node:path';

Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const J = (v) => JSON.stringify(v);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const NAMES = ['LS1', 'LS2', 'LS3', 'LS4', 'LS5', 'LS6', 'LS7', 'LS8', 'LS9', 'LS0'];
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : J(detail) });
const FRAMES = process.env.WS_FRAMES || (process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'frames') : '');
const PS = { margins: 'normal', lineSpacing: 1.6, pageNumbers: { on: false, placement: 'bottom-center' }, headers: { on: false, text: '' }, footers: { on: false, text: '' } };
const WHO = 'Quill Penhallow', WHERE = '9 Lantern Steps';
const STORY = ['The tide had gone out further than anyone on the quay could remember, and it did not come back that morning.', 'Odren stood at the top of the slip with his coat over his arm. He had *meant* to leave at seven.', '* * *',
  ...Array.from({ length: 30 }, (_, i) => `The ${['bell', 'gull', 'rope', 'lamp', 'keel'][i % 5]} waited through the long grey hour while the harbour master counted the boats and found that one of them was not where it had been left.`)].join('\n\n');
const SHEET = ['Ada Marsh', '14 Quay Street', 'ada@example.org', '>> ', '', '>< Salt Road', '>< by', '>< Ada Marsh'].join('\n');
const chapter = (n) => `The road ran out along the salt flats on the ${n} morning.\n\nNobody had walked it since the autumn.`;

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

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const until = (cond, label, timeout = 20000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
  const unreached = []; const shut = [];
  const at = (sel) => ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return r.width ? { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) } : null; })()`);
  const press = async (sel, wait = 600) => { const p = await at(sel); if (!p) { unreached.push(sel); return false; } await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(wait); return true; };
  const stroke = async (name, code, vk) => { for (const t of ['keyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type: t, key: name, code, windowsVirtualKeyCode: vk }); await sleep(600); };
  const type = async (sel, words) => { if (!(await press(sel, 200))) return false; await app.cdp('Input.insertText', { text: words }); await sleep(800); return true; };
  const frame = async (name) => { if (!FRAMES) return; const shot = await app.cdp('Page.captureScreenshot', { format: 'png' }); const data = shot.data ?? shot.result?.data; fs.mkdirSync(FRAMES, { recursive: true }); fs.writeFileSync(path.join(FRAMES, `${name}.png`), Buffer.from(data, 'base64')); };
  const fresh = async () => {
    await ev('window.__was = 1; null');
    await app.reload();
    return until("!window.__was && document.readyState === 'complete' && typeof window.wrizoCreateJournalPage === 'function' && !!localStorage.getItem('wz.owner')", 'a new document, signed in', 45000);
  };
  const spy = () => ev(`window.__dl = []; window.__blobs = []; HTMLAnchorElement.prototype.click = function () { window.__dl.push(this.download); };
    const keep = URL.createObjectURL.bind(URL); URL.createObjectURL = (b) => { const u = keep(b); if (b instanceof Blob) window.__blobs.push(b); return u; }; null`);
  /** Press the window's one button and give back what it wrote, as bytes. */
  const go = async (mime) => {
    await ev('window.__blobs.length = 0; window.__dl.length = 0; null');
    await press('[data-export-window] [data-export-go]', 400);
    if (!(await until(`window.__blobs.some((b) => b.type.startsWith(${J(mime)}))`, `${mime} written`, 30000))) return null;
    const got = await ev(`(async () => { const b = window.__blobs.filter((x) => x.type.startsWith(${J(mime)})).pop(); if (!b) return null; const a = new Uint8Array(await b.arrayBuffer()); let s = ''; for (let i = 0; i < a.length; i += 32768) s += String.fromCharCode.apply(null, a.subarray(i, i + 32768)); return btoa(s); })()`);
    return got ? Buffer.from(got, 'base64') : null;
  };
  const word = async () => { const b = await go('application/vnd'); return b ? unzip(b) : {}; };
  const pdf = async () => { const b = await go('application/pdf'); return b ? b.toString('latin1') : ''; };
  const choose = (w, wait = 700) => press(`[data-export-way="${w}"] .wz-export-pick`, wait);
  const look = () => ev(`(() => { const w = document.querySelector('[data-export-window]'); if (!w) return null; const s = w.querySelector('[data-switch="exportSubmission"]');
    const sheet = w.querySelector('[data-export-sheet="pdf"]');
    const lines = sheet ? [...sheet.querySelectorAll('text')].map((t) => ({ x: Math.round(+t.getAttribute('x')), y: Math.round(+t.getAttribute('y')), s: t.textContent, f: t.getAttribute('style') || '' })) : [];
    return { on: s ? s.getAttribute('aria-checked') : null, plan: !!w.querySelector('[data-export-plan]'), setup: !!w.querySelector('[data-export-setup]'),
      face: w.querySelector('[data-export-face][aria-checked="true"]')?.getAttribute('data-export-face') ?? null, name: w.querySelector('[data-export-who="name"]')?.value ?? null, contact: w.querySelector('[data-export-who="contact"]')?.value ?? null,
      left: w.querySelector('[data-export-sub-left]')?.textContent ?? null, once: w.querySelector('[data-export-sub-once]')?.textContent ?? null, pager: w.querySelector('[data-export-pager] span')?.textContent ?? null, lines }; })()`);
  const picture = async (label) => { await until(`document.querySelectorAll('[data-export-window] [data-export-preview][data-submission] [data-export-sheet="pdf"] text').length > 0`, label, 20000); await sleep(400); return look(); };
  const open = async (way = 'docx') => {
    const was = await ev("!!document.querySelector('[data-export-window]')");
    if (!was) { await app.keyCombo('e', { shift: true }); await sleep(900); }
    if (!(await until("!!document.querySelector('[data-export-window] [data-export-way=\"docx\"]')", 'the window', 10000))) shut.push('window');
    await choose(way);
  };
  const goto = async (id) => {
    await ev(`localStorage.setItem('wrizo-mode-page-${id}', 'drafting'); location.hash = '#/page/${id}'; null`);
    if (!(await until(`location.hash.includes(${J(id)}) && !!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')`, 'the page', 60000))) shut.push(id);
    await sleep(1200);
  };
  const close = async () => { await stroke('Escape', 'Escape', 27); await until("!document.querySelector('[data-export-window]')", 'closed', 5000); };
  const said = (l) => (l?.lines ?? []).map((x) => x.s).join(' | ');

  const tag = Date.now().toString(36);
  const lone = `sb-${tag}-a`, poem = `sb-${tag}-p`, paper = `sb-${tag}-m`, title = `sb-${tag}-t`, one = `sb-${tag}-1`, two = `sb-${tag}-2`;
  await app.emulateDpr(1, 2560, 1250);
  await ev("location.hash = '#/'; null"); await sleep(400);
  await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); localStorage.setItem('wrizo-theme-prefs', ${J(J({ voice: 'serif', page: 'dark', fade: 'on' }))}); localStorage.setItem('wrizo-theme','machina'); history.replaceState(null, '', '/?reorg=1#/'); null`);
  await fresh();
  await ev(`(() => { const W = window; const p = W.wrizoCreateProject('Salt Road'); W.wrizoPatchProject(p.id, { kind: 'book' });
    const page = (id, text, more, at) => W.wrizoCreateJournalPage({ id, text, source: 'page', createdAt: '2026-04-01T00:00:0' + at + '.000Z', ...more });
    page(${J(lone)}, ${J(STORY)}, { origin: 'loose' }, 0);
    page(${J(poem)}, 'Salt on the sill\\nand the tide gone out', { origin: 'loose' }, 1);
    page(${J(paper)}, 'The harbour records show three boats.', { origin: 'loose' }, 2);
    page(${J(title)}, ${J(SHEET)}, { origin: 'project', projectId: p.id, orderIndex: 0 }, 3);
    page(${J(one)}, ${J(chapter('first'))}, { origin: 'project', projectId: p.id, orderIndex: 1 }, 4);
    page(${J(two)}, ${J(chapter('second'))}, { origin: 'project', projectId: p.id, orderIndex: 2 }, 5);
    W.wrizoPatchEntry(${J(lone)}, { pageSettings: ${J({ ...PS, name: 'The Late Ferry' })} });
    W.wrizoPatchEntry(${J(poem)}, { pageSettings: ${J({ ...PS, name: 'Sill', menuType: 'poem' })} });
    W.wrizoPatchEntry(${J(paper)}, { pageSettings: ${J({ ...PS, name: 'Boats', styleGuide: 'mla' })} });
    W.wrizoPatchEntry(${J(title)}, { pageSettings: ${J({ ...PS, name: 'Title Page', level: 0, template: 'title' })} });
    W.wrizoPatchEntry(${J(one)}, { pageSettings: ${J({ ...PS, name: 'Chapter 1', level: 0 })} });
    W.wrizoPatchEntry(${J(two)}, { pageSettings: ${J({ ...PS, name: 'Chapter 2', level: 0 })} });
    W.wrizoFlushNow(); return null; })()`);
  await fresh();
  await ev("window.machina2Clock?.('23:00'); null");
  await spy();

  // ---- LS1, offered and off ----
  await goto(lone);
  await open();
  const a = await look();
  ok('LS1 Word on a prose Page shows the switch, off, with her Plan and Margins rows', a?.on === 'false' && a.plan && a.setup, a && { ...a, lines: a.lines.length });
  await frame('submission-off-machina-night-2560');

  // ---- LS2, on ----
  await press('[data-export-window] [data-switch="exportSubmission"]');
  const b = await picture('the manuscript');
  const aboutRun = b?.lines.find((l) => /^About [\d,]+ words$/.test(l.s)), titleRun = b?.lines.find((l) => l.s === 'The Late Ferry');
  ok('LS2 on: the Plan and Page Setup rows go, Times is chosen, the two lines and what stays behind are said, and the picture is the first page with its pager',
    b?.on === 'true' && !b.plan && !b.setup && b.face === 'times' && b.name === '' && b.contact === '' && !!b.left && !!b.once && /^Page 1 of \d+$/.test(b.pager ?? '') && !!aboutRun && aboutRun.y === 81 && !!titleRun && titleRun.x > 200 && b.lines.every((l) => l.f.includes('Tinos')),
    b && { on: b.on, plan: b.plan, setup: b.setup, face: b.face, pager: b.pager, left: b.left, once: b.once, said: said(b).slice(0, 300) });

  // ---- LS3, her name ----
  await type('[data-export-window] [data-export-who="name"]', WHO);
  await type('[data-export-window] [data-export-who="contact"]', WHERE);
  const c = await picture('with her name');
  await frame('submission-on-machina-night-2560');
  const top = c?.lines.filter((l) => l.x === 72 && l.y < 130).map((l) => l.s);
  ok('LS3 her name and how to reach her, typed: the first page has them at the top left, and her byline', J(top?.slice(0, 2)) === J([WHO, WHERE]) && c.lines.some((l) => l.s === 'by') && c.lines.filter((l) => l.s === WHO).length === 2, c && { top, said: said(c).slice(0, 300) });

  // ---- LS4, Word ----
  const z = await word();
  const doc = z['word/document.xml'] ?? '', head = z['word/header1.xml'] ?? '';
  ok('LS4 Export Word writes the manuscript: Times, double spaced, her name, scene break and END, and the running head with her surname',
    (z['word/styles.xml'] ?? '').includes('w:ascii="Times New Roman"') && (z['word/styles.xml'] ?? '').includes('w:line="480"') && doc.includes(WHO) && doc.includes(WHERE) && doc.includes('>#</w:t>') && doc.includes('>END</w:t>') && doc.includes('<w:titlePg/>')
    && head.includes('Penhallow / Late Ferry / ') && head.includes('PAGE'), { parts: Object.keys(z), head: head.slice(-300) });

  // ---- LS5, Courier and Times ----
  await press('[data-export-window] [data-export-face="courier"]');
  await choose('pdf');
  const d = await picture('Courier');
  await frame('submission-courier-machina-night-2560');
  const courierPdf = await pdf();
  await press('[data-export-window] [data-export-face="times"]');
  const e = await picture('Times again');
  const timesPdf = await pdf();
  const pagesOf = (s) => (s.match(/\/Type \/Page /g) ?? []).length;
  ok('LS5 Courier Prime in the picture and the PDF, then Times in both, and the PDF has the picture\'s pages',
    d?.face === 'courier' && d.lines.every((l) => !l.f) && courierPdf.includes('+CourierPrime') && !courierPdf.includes('+Tinos') && e?.face === 'times' && e.lines.every((l) => l.f.includes('Tinos')) && timesPdf.includes('+Tinos') && !timesPdf.includes('+CourierPrime')
    && d.pager === `Page 1 of ${pagesOf(courierPdf)}` && e.pager === `Page 1 of ${pagesOf(timesPdf)}`, { d: d && { face: d.face, pager: d.pager }, e: e && { face: e.face, pager: e.pager }, courier: pagesOf(courierPdf), times: pagesOf(timesPdf) });

  // ---- LS6, nothing kept ----
  await close();
  await ev('window.wrizoFlushNow(); null'); await sleep(600);
  const kept = await ev(`(async () => { let s = JSON.stringify(localStorage) + JSON.stringify(sessionStorage);
    for (const d of (indexedDB.databases ? await indexedDB.databases() : [])) { const db = await new Promise((res) => { const r = indexedDB.open(d.name); r.onsuccess = () => res(r.result); r.onerror = () => res(null); }); if (!db) continue;
      for (const n of db.objectStoreNames) s += await new Promise((res) => { const q = db.transaction(n).objectStore(n).getAll(); q.onsuccess = () => res(JSON.stringify(q.result)); q.onerror = () => res(''); }); db.close(); }
    return { name: s.includes('Penhallow'), where: s.includes('Lantern'), read: s.length }; })()`);
  await open();
  const f = await look();
  await press('[data-export-window] [data-switch="exportSubmission"]');
  const g = await picture('on again');
  ok('LS6 nothing kept: her name and address are nowhere in storage, and the window opened again has the switch off and the lines empty', kept && !kept.name && !kept.where && kept.read > 1000 && f?.on === 'false' && g?.name === '' && g?.contact === '', { kept, f: f?.on, name: g?.name, contact: g?.contact });
  await close();

  // ---- LS7, where it is not offered ----
  const none = {};
  await open('html'); none.html = (await look())?.on; await choose('md'); none.md = (await look())?.on; await close();
  await goto(poem); await open(); none.poem = (await look())?.on; await close();
  await goto(paper); await open(); none.paper = (await look())?.on; await close();
  ok('LS7 no switch on Web Page or Markdown, on a poem, or on a paper', J(none) === J({ html: null, md: null, poem: null, paper: null }), none);

  // ---- LS8, a book ----
  await goto(one);
  await open();
  await press('[data-export-window] [data-switch="exportSubmission"]');
  const p1 = await picture('the Title Page');
  await frame('submission-book-title-machina-night-2560');
  await press('[data-export-window] [data-export-pager] button:last-child', 500);
  const p2 = await look();
  await frame('submission-book-chapter-machina-night-2560');
  const bz = await word();
  const bdoc = bz['word/document.xml'] ?? '';
  ok('LS8 a book with its Title Page: nothing asked, the Title Page alone, chapter one a third down with the head and number 1, and Word the same',
    p1?.name === null && p1.contact === null && p1.once === null && said(p1).includes('14 Quay Street') && said(p1).includes('Salt Road') && !p1.lines.some((l) => l.s.startsWith('Marsh /') || l.s === 'Chapter 1')
    && p2.lines.some((l) => l.s === 'Chapter 1' && l.y === 264) && p2.lines.some((l) => l.s === 'Marsh / Salt Road / 1')
    && (bdoc.match(/<w:sectPr>/g) ?? []).length === 2 && bdoc.includes('<w:pgNumType w:start="1"/>') && (bdoc.match(/Ada Marsh/g) ?? []).length === 2, { p1: p1 && said(p1), p2: p2 && said(p2).slice(0, 300), sects: (bdoc.match(/<w:sectPr>/g) ?? []).length, names: (bdoc.match(/Ada Marsh/g) ?? []).length });
  await close();

  // ---- LS9, the three sizes, and a day ----
  const fit = {};
  for (const [w, h] of [[2560, 1250], [1920, 970], [1366, 768]]) {
    await app.emulateDpr(1, w, h); await sleep(600);
    await goto(lone); await open();
    await press('[data-export-window] [data-switch="exportSubmission"]');
    await type('[data-export-window] [data-export-who="name"]', WHO);
    await type('[data-export-window] [data-export-who="contact"]', WHERE);
    await picture(`at ${w}`);
    fit[w] = await ev(`(() => { const win = document.querySelector('[data-export-window]'), go = win?.querySelector('[data-export-go]'), sheet = win?.querySelector('[data-export-sheet="pdf"]'); if (!win || !go || !sheet) return null;
      const r = (e) => e.getBoundingClientRect(); const a = r(win), b = r(go), c = r(sheet);
      return { win: a.left >= -1 && a.top >= -1 && a.right <= innerWidth + 1 && a.bottom <= innerHeight + 1, go: b.height > 20 && b.bottom <= a.bottom + 1 && b.top >= a.top - 1, sheet: Math.round(c.height), wide: document.documentElement.scrollWidth <= innerWidth }; })()`);
    await frame(`submission-on-machina-night-${w}`);
    await close();
  }
  await ev("window.machina2Clock?.('11:00'); localStorage.setItem('wrizo-theme-prefs', JSON.stringify({ voice: 'serif', page: 'light', fade: 'on' })); null");
  await fresh(); await ev("window.machina2Clock?.('11:00'); null"); await spy();
  await goto(lone); await open();
  await press('[data-export-window] [data-switch="exportSubmission"]');
  await type('[data-export-window] [data-export-who="name"]', WHO);
  await picture('by day');
  await frame('submission-on-machina-day-1366');
  await close();
  ok('LS9 at 2560, 1920 and 1366 the window holds it all, with its button', Object.values(fit).every((v) => v && v.win && v.go && v.wide && v.sheet > 250), fit);
  ok('LS0 every page opened and every control was reached', unreached.length === 0 && shut.length === 0, { unreached, shut });
});

for (const name of NAMES) {
  const c = checks.find((x) => x.name.startsWith(name + ' '));
  if (!c) console.log(`FAIL  ${name} never ran`);
  else console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  [${c.detail.slice(0, 900)}]`}`);
}
const failed = NAMES.filter((n) => !checks.some((c) => c.name.startsWith(n + ' ') && c.pass));
console.log(failed.length ? `\nEXPORT-WIN-SUBMISSION-LIVE-DEC24 VERIFY: FAIL - ${failed.length}/${NAMES.length} failed` : `\nEXPORT-WIN-SUBMISSION-LIVE-DEC24 VERIFY: PASS (${NAMES.length} checks)`);
process.exit(failed.length ? 1 : 0);
