// SCRIPT #16: A SCREENPLAY LEAVES AS A PDF, AND ITS PAGES ARE THE SCREEN'S PAGES (the review's finding 16; Fable accepted the plan Nov 30, 2:25 am).
// Seeded through the app's own seams, the real Publish buttons pressed with a real mouse, the real file read from disk and its text read back
// through the file's own character maps, line by line, against what the screen draws on each sheet (row, column, words).
//
// THIS PART  C1  (control) the screen breaks Act One into several sheets, with a speech carried over by (MORE) and (CONT'D)
//            P1  "PDF, this page" saves one .pdf named as the page's other downloads, US Letter, in embedded Courier Prime
//            P2  one PDF page per sheet, and every line sits where the screen draws it, (MORE), (CONT'D) and page numbers included
// WHOLE      W1  title page, then every screenplay Part's sheets in Parts order, each line as its own sheet draws it
//            W2  page numbers count on across Parts; the title page and the first script page have none
//            W3  a prose Part's words are not in the file
//            T1  the title page: title, by, author centred; the contact block bottom left; the word-count line left off
//            N1  a Doc with no Title Page Part gets no title page
// LETTERS    G1  a letter the font lacks: no file, and the message names it
// MENU       M1  a screenplay's Sections tab offers a Title Page at its foot, and no Special Sections button (until L108: its kind menu lists Title Page, and only it, under Special Parts)
//            M2  pressing it puts a Title Page Part first in the Doc
//            M3  with one there, the foot no longer offers it
//
// Run (repo root; the Actions harness, or a box turn):  node apps/desktop/scripts/harness/script-pdf.mjs
import { withHarness } from '../runtime-verify.mjs';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

process.env.WS_PLACE = '1';
process.env.WS_MACHINA2 = 'default';
process.env.WS_REORG = '1';
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const q = (s) => JSON.stringify(s);
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
// where two lists of pages part ways, for the detail line
const firstDiff = (a, b) => {
  for (let p = 0; p < Math.max(a.length, b.length); p++) for (let l = 0; l < Math.max((a[p] || []).length, (b[p] || []).length); l++) {
    if (!same((a[p] || [])[l], (b[p] || [])[l])) return { page: p, line: l, screen: (a[p] || [])[l] ?? null, pdf: (b[p] || [])[l] ?? null };
  }
  return null;
};

// ---- reading the PDF: objects, the page list, each font's ToUnicode map, each page's text operators
function readPdf(buf) {
  const s = buf.toString('latin1');
  const obj = {};
  for (const m of s.matchAll(/(\d+) 0 obj\n([\s\S]*?)\nendobj/g)) obj[m[1]] = m[2];
  const stream = (n) => { const b = obj[n] || ''; const at = b.indexOf('stream\n'); return at < 0 ? '' : b.slice(at + 7, b.lastIndexOf('\nendstream')); };
  const kids = (Object.values(obj).find((b) => /\/Type\s*\/Pages\b/.test(b)) || '').match(/\/Kids\s*\[([^\]]*)\]/);
  const ids = kids ? [...kids[1].matchAll(/(\d+) 0 R/g)].map((m) => m[1]) : [];
  const maps = {};
  const mapOf = (fontId) => {
    if (maps[fontId]) return maps[fontId];
    const t = (obj[fontId] || '').match(/\/ToUnicode (\d+) 0 R/);
    const map = {};
    for (const block of stream(t ? t[1] : '').matchAll(/beginbfchar([\s\S]*?)endbfchar/g)) {
      for (const m of block[1].matchAll(/<([0-9A-F]{4})>\s*<([0-9A-F]+)>/g)) map[m[1]] = String.fromCharCode(...m[2].match(/.{4}/g).map((h) => parseInt(h, 16)));
    }
    return (maps[fontId] = map);
  };
  const pages = ids.map((id) => {
    const body = obj[id] || '';
    const fonts = {};
    for (const m of body.matchAll(/\/(F\d) (\d+) 0 R/g)) fonts[m[1]] = m[2];
    const contents = body.match(/\/Contents (\d+) 0 R/);
    const rows = new Map();
    for (const m of stream(contents ? contents[1] : '').matchAll(/BT \/(F\d) 12 Tf (-?[\d.]+) (-?[\d.]+) Td <([0-9A-F]*)> Tj ET/g)) {
      const map = mapOf(fonts[m[1]]);
      const text = (m[4].match(/.{4}/g) || []).map((g) => map[g] ?? '�').join('');
      // 1.5in left is column 0; each column is 7.2pt; row 0 is the first 12pt line under the 1in top margin
      const col = Math.round((Number(m[2]) - 108) / 7.2), row = Math.floor((720 - Number(m[3])) / 12);
      const line = rows.get(row) || [];
      line.push([col, text]);
      rows.set(row, line);
    }
    return [...rows.entries()].sort((a, b) => a[0] - b[0]).map(([row, parts]) => {
      parts.sort((a, b) => a[0] - b[0]);
      const start = parts[0][0];
      let text = '';
      for (const [col, t] of parts) text = text.padEnd(col - start) + t;
      return [row, start + (text.length - text.trimStart().length), text.trim()];
    }).filter((l) => l[2]);
  });
  return {
    pages,
    letter: ids.length > 0 && ids.every((id) => /\/MediaBox\s*\[0 0 612 792\]/.test(obj[id] || '')),
    embedded: /\/BaseFont \/\w+\+CourierPrime/.test(s) && /\/FontFile2 \d+ 0 R/.test(s),
    header: s.startsWith('%PDF-1.'),
  };
}

// ---- reading the screen: every drawn line of every sheet as [row, column, words], by each character's own box
const SCREEN = `(() => [...document.querySelectorAll('.script-sheet')].map((sheet) => {
  const cs = getComputedStyle(sheet), em = parseFloat(cs.fontSize), box = sheet.getBoundingClientRect();
  const x0 = box.left + parseFloat(cs.borderLeftWidth) + parseFloat(cs.paddingLeft), y0 = box.top + parseFloat(cs.borderTopWidth) + parseFloat(cs.paddingTop);
  const out = [], range = document.createRange();
  for (const el of sheet.querySelectorAll(':scope > .script-page-number, :scope > .script-el, :scope > .script-furniture')) {
    const upper = getComputedStyle(el).textTransform === 'uppercase', lines = new Map();
    for (const node of [...el.childNodes].filter((n) => n.nodeType === 3)) for (let i = 0; i < node.length; i++) {
      const c = node.data[i];
      if (c === '\\n') continue;
      range.setStart(node, i); range.setEnd(node, i + 1);
      const r = range.getClientRects()[0];
      if (!r) continue;
      const row = Math.round((r.top - y0) / em);
      const line = lines.get(row) || { row, text: '', left: null };
      lines.set(row, line);
      if (line.left === null && c.trim()) line.left = r.left;
      line.text += c;
    }
    for (const l of lines.values()) { const t = (upper ? l.text.toUpperCase() : l.text).trim(); if (t) out.push([l.row, Math.round((l.left - x0) / (em * 0.6)), t]); }
  }
  return out.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
}))()`;
// the whole file's numbering: the screen restarts each Part at 1, the PDF counts on (the first script page has no number)
const renumber = (sheets) => sheets.map((lines, i) => {
  const rest = lines.filter((l) => l[0] >= 0);
  return i === 0 ? rest : [[-3, 60 - `${i + 1}.`.length, `${i + 1}.`], ...rest];
});

await withHarness(async (app) => {
  const press = async (sel) => {
    const p = await app.evalJs(`(() => { const e = document.querySelector(${q(sel)}); if (!e || e.disabled) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); const x = Math.round(r.left + r.width / 2), y = Math.round(r.top + r.height / 2); const h = document.elementFromPoint(x, y); return { x, y, hit: !!h && (h === e || e.contains(h)) }; })()`);
    if (!p || !p.hit) return false;
    await app.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: p.x, y: p.y, buttons: 0, pointerType: 'mouse' });
    await app.cdp('Input.dispatchMouseEvent', { type: 'mousePressed', x: p.x, y: p.y, button: 'left', buttons: 1, clickCount: 1, pointerType: 'mouse' });
    await app.cdp('Input.dispatchMouseEvent', { type: 'mouseReleased', x: p.x, y: p.y, button: 'left', buttons: 0, clickCount: 1, pointerType: 'mouse' });
    await sleep(250);
    return true;
  };
  const openPage = async (id) => {
    await app.waitFor('!!window.wrizoTheme', { label: 'the theme seam', timeout: 20000 });
    await app.evalJs(`window.wrizoFlushNow(); window.wrizoTheme.set('machina'); history.replaceState(null, '', '/#/page/${id}'); null`);
    await app.reload();
    await app.waitFor("!!document.querySelector('.script-sheet .script-el')", { label: 'the page', timeout: 15000 }).catch(() => {});
    await app.evalJs('document.fonts.ready.then(() => null)');
    await sleep(900);
  };
  // press Publish then the button; wait for one finished file whose size holds across two reads; `said` is the toast's words
  const download = async (sel) => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'script-pdf-'));
    await app.enableDownloads(dir);
    const tab = await press('[data-mode-key="publish"]');
    // SUPERSEDED (EXPORT, Dec 23: in Machina the four PDF, Fountain and .fdx buttons in Publish are one Export button and the Export window). As it stood, verbatim:
    // await app.waitFor(`!!document.querySelector(${q(sel)})`, { label: sel, timeout: 4000 }).catch(() => {});
    // const pressed = tab && await press(sel);
    // The same file the new way: Publish's one Export, then the way's own arrow.
    const arrow = `[data-export-quick="${sel === '.publish-pdf-script' ? 'pdf-script' : 'pdf-page'}"]`;
    // SUPERSEDED (EXPORT; Fable, Dec 25, the way out: Publish opens the window straight), the old lines verbatim:
    // await app.waitFor("!!document.querySelector('.sprint-modal [data-script-export]')", { label: 'Publish', timeout: 4000 }).catch(() => {});
    // const opened = tab && await press('.sprint-modal [data-script-export]');
    await app.waitFor("!!document.querySelector('[data-export-window]')", { label: 'the window from Publish', timeout: 8000 }).catch(() => {});
    const opened = tab && await app.evalJs("!!document.querySelector('[data-export-window]')");
    await app.waitFor(`!!document.querySelector(${q(arrow)})`, { label: arrow, timeout: 8000 }).catch(() => {});
    const pressed = opened && await press(arrow);
    let file = null, said = '';
    const deadline = Date.now() + 7000;
    while (pressed && !file && Date.now() < deadline) {
      await sleep(80);
      // SUPERSEDED (EXPORT, Dec 23: in Machina the four PDF, Fountain and .fdx buttons in Publish are one Export button and the Export window). As it stood, verbatim:
      // said = said || (await app.evalJs("(document.querySelector('.action-toast') || {}).textContent || ''"));
      said = said || (await app.evalJs("(document.querySelector('[data-export-said]') || {}).textContent || (document.querySelector('.action-toast') || {}).textContent || ''"));   // the window says it
      const names = fs.readdirSync(dir).filter((n) => !n.endsWith('.crdownload'));
      if (names.length === 1) {
        const a = fs.statSync(path.join(dir, names[0])).size;
        await sleep(60);
        if (a > 0 && a === fs.statSync(path.join(dir, names[0])).size) file = { name: names[0], buf: fs.readFileSync(path.join(dir, names[0])) };
      }
    }
    if (file) said = said || (await app.evalJs("(document.querySelector('.action-toast') || {}).textContent || ''"));
    const files = fs.readdirSync(dir).length;
    await app.evalJs("document.querySelector('[data-export-close]')?.click(); null");   // the window first, then Publish under it
    await app.evalJs("document.querySelector('.sprint-modal-backdrop')?.click(); null");
    await sleep(200);
    return { pressed, said, files, name: file ? file.name : null, buf: file ? file.buf : null, pdf: file ? readPdf(file.buf) : { pages: [], letter: false, embedded: false, header: false } };
  };

  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await app.evalJs("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); localStorage.setItem('wrizo-theme','machina');");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk', timeout: 20000 });
  await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 }).catch(() => {});
  await app.waitFor("(JSON.parse(localStorage.getItem('writer-studio-drawers') || '[]')).some((d) => /^top-drawer-/.test(d.id))", { label: 'Top Drawer', timeout: 30000 });
  await app.evalJs(`(() => {
    const W = window;
    let n = 0;
    const page = (id, text, extra) => W.wrizoCreateJournalPage({ id, text, createdAt: '2026-04-01T00:00:' + String(10 + n++) + '.000Z', source: 'page', origin: 'project', ...extra });
    const el = (id, t, text) => ({ id, t, text });
    const scriptPage = (id, els, extra) => {
      page(id, els.map((e) => e.text).join('\\n\\n'), { pageType: 'script', ...extra });
      W.wrizoPatchEntry(id, { script: { v: 1, scenes: [{ id: els[0].id, heading: els[0], body: els.slice(1) }] } });
    };
    const work = W.wrizoCreateDrawer('Work');
    const doc = (title) => { const d = W.wrizoCreateProject(title); W.wrizoSetProjectDrawer(d.id, work.id); return d; };
    const ferry = doc('Late Ferry'), short = doc('Short'), myth = doc('Myth');
    const speech = Array.from({ length: 48 }, (_, i) => 'Crossing number ' + (i + 1) + ' of the winter went the same way as the rest.').join(' ');
    const walk = Array.from({ length: 30 }, (_, i) => 'She counts bollard ' + (i + 1) + ' and moves on.').join(' ');
    const one = [el('h1', 'scene', 'int. ferry office - night'), el('a1', 'action', 'Łukasz Żółć waits by the stove. The clock says “late” — again…')];
    for (let i = 0; i < 12; i++) one.push(el('f' + i, 'action', 'Filler line ' + i + ' holds the first page open.'));
    one.push(el('c1', 'character', 'mara'), el('p1', 'paren', '(not looking up)'), el('d1', 'dialogue', speech),
      el('a2', 'action', walk), el('t1', 'transition', 'cut to:'), el('s1', 'shot', 'angle on the water'),
      el('g1', 'general', 'A supercalifragilisticexpialidocious-supercalifragilisticexpialidocious word breaks at the measure.'), el('a3', 'action', 'The end of the act.'));
    scriptPage('act1', one, { projectId: ferry.id, orderIndex: 1 });
    scriptPage('act2', [el('h2', 'scene', 'ext. slipway - dawn'), el('b1', 'action', 'The ferry is in.'), el('c2', 'character', 'mara'), el('d2', 'dialogue', 'There you are.')], { projectId: ferry.id, orderIndex: 2 });
    page('title', 'Bo Lind, agent\\n14 Quay Street\\n>> About 9,000 words\\n\\n>< The Late Ferry\\n>< by\\n>< Ada Marsh', { projectId: ferry.id, orderIndex: 0 });
    W.wrizoPatchEntry('title', { pageSettings: { template: 'title' } });
    page('notes', 'Private notes about the harbour master.', { projectId: ferry.id, orderIndex: 3 });
    scriptPage('short1', [el('h3', 'scene', 'int. shed - day'), el('b3', 'action', 'A short one.')], { projectId: short.id, orderIndex: 0 });
    scriptPage('myth1', [el('h4', 'scene', 'int. temple - day'), el('b4', 'action', 'She writes Ω on the wall.')], { projectId: myth.id, orderIndex: 0 });
    W.wrizoFlushNow();
    return null;
  })()`);

  // ---- the screen's own sheets
  await openPage('act2');
  const two = await app.evalJs(SCREEN);
  await openPage('act1');
  const one = await app.evalJs(SCREEN);
  const words = one.map((s) => s.map((l) => l[2]));
  ok('C1 (control): the screen shows Act One on several sheets, with a speech carried over by (MORE) and MARA (CONT\'D)', one.length >= 3 && words.some((s) => s.includes('(MORE)')) && words.some((s) => s.includes("MARA (CONT'D)")) && two.length === 1, { one: one.length, two: two.length });

  // ---- this page
  const page = await download('.publish-pdf-page');
  // SUCCESSOR (the code left a file's name: EXPORT, by Fable's word).
  //> ok('P1: "PDF, this page" saves one .pdf named as the page\'s other downloads, US Letter, in embedded Courier Prime', page.files === 1 && /^Late Ferry \(act1\)\.pdf$/.test(page.name || '') && page.pdf.header && page.pdf.letter && page.pdf.embedded, { pressed: page.pressed, name: page.name, files: page.files, letter: page.pdf.letter, embedded: page.pdf.embedded });
  ok('P1: "PDF, this page" saves one .pdf named as the page\'s other downloads, US Letter, in embedded Courier Prime', page.files === 1 && page.name === 'Late Ferry.pdf' && page.pdf.header && page.pdf.letter && page.pdf.embedded, { pressed: page.pressed, name: page.name, files: page.files, letter: page.pdf.letter, embedded: page.pdf.embedded });
  ok('P2: one PDF page per sheet, and every line sits where the screen draws it', page.pdf.pages.length === one.length && same(page.pdf.pages, one), { sheets: one.length, pdf: page.pdf.pages.length, diff: firstDiff(one, page.pdf.pages) });

  // ---- the whole script
  const whole = await download('.publish-pdf-script');
  const script = renumber([...one, ...two]);
  const body = whole.pdf.pages.slice(1);
  ok('W1: title page, then every screenplay Part\'s sheets in Parts order, each line as its sheet draws it', whole.name === 'Late Ferry.pdf' && body.length === script.length && same(body.map((s) => s.filter((l) => l[0] >= 0)), script.map((s) => s.filter((l) => l[0] >= 0))), { name: whole.name, pages: whole.pdf.pages.length, want: script.length + 1, diff: firstDiff(script, body) });
  const numbers = whole.pdf.pages.map((s) => (s.find((l) => l[0] < 0) || [0, 0, ''])[2]);
  ok('W2: page numbers count on across Parts; the title page and the first script page have none', whole.pdf.pages.length === script.length + 1 && same(numbers, ['', '', ...script.slice(1).map((_, i) => `${i + 2}.`)]), { numbers });
  const all = whole.pdf.pages.flat().map((l) => l[2]).join('\n');
  ok('W3: a prose Part\'s words are not in the file', whole.pdf.pages.length > 1 && !all.includes('harbour master'), { len: all.length });
  const front = whole.pdf.pages[0] || [];
  const centred = (t) => Math.floor((60 - t.length) / 2);
  ok('T1: title page: title, by, author centred; contact bottom left; the word-count line left off',
    same(front, [[18, centred('THE LATE FERRY'), 'THE LATE FERRY'], [20, centred('by'), 'by'], [22, centred('Ada Marsh'), 'Ada Marsh'], [52, 0, 'Bo Lind, agent'], [53, 0, '14 Quay Street']]), { front });

  // ---- no Title Page Part: no title page
  await openPage('short1');
  const shortSheets = await app.evalJs(SCREEN);
  const short = await download('.publish-pdf-script');
  ok('N1: a Doc with no Title Page Part gets no title page', short.pdf.pages.length === 1 && same(short.pdf.pages, shortSheets), { name: short.name, pages: short.pdf.pages });

  // ---- a letter the font lacks
  await openPage('myth1');
  const myth = await download('.publish-pdf-page');
  ok('G1: a letter the font lacks: no file, and the message names it', myth.pressed && myth.files === 0 && myth.said.includes('Ω'), { pressed: myth.pressed, files: myth.files, said: myth.said });

  // ---- the menu on a screenplay
  await openPage('short1');
  if (!(await app.evalJs("document.querySelector('.wz-sliver')?.getAttribute('data-open') === 'true'"))) { await app.evalJs("document.querySelector('.wz-sliver-grip')?.click(); null"); await sleep(800); }
  for (const t of ['parts', 'text']) {
    // SUPERSEDED (PRESETS-B, Dec 25: Sections has one +; From a Preset stands behind the mark beside New Section (menu review, piece F)). As it stood:
    //> if (await app.evalJs("!!document.querySelector('.wz-sliver [data-doc-kind]')")) break;
    if (await app.evalJs("!!document.querySelector('.wz-sliver [data-doc-menu-item=special]')")) break;
    await app.evalJs(`document.getElementById('wz-sliver-tab-${t}')?.click(); null`); await sleep(400);
  }
  // SUPERSEDED (Fable, Dec 22, 8:26 pm: the kind box is gone; Special Sections is a button beside New Section). As it stood:
  // await app.evalJs("document.querySelector('.wz-sliver [data-doc-kind]')?.click(); null"); await sleep(300);
  // await app.evalJs("document.querySelector('[data-doc-menu] [data-doc-menu-item=\"special\"]')?.click(); null"); await sleep(300);
  // SUPERSEDED (Fable, Dec 23, L108: a script's Sections tab has no Special Sections button; Title Page stands at its foot with New Scene and New Act (SCRIPT)). As it stood, verbatim:
  // await app.evalJs("document.querySelector('.wz-sliver [data-doc-menu-item=special]')?.click(); null"); await sleep(400);
  // const specials = await app.evalJs("[...document.querySelectorAll('[data-doc-menu] [data-special-pick]')].map((b) => [b.getAttribute('data-special-pick'), (b.textContent || '').trim()])");
  // ok('M1: a screenplay\'s kind menu lists Title Page, and only it, under Special Parts', same(specials, [['title', 'Title Page']]), { specials });
  // await app.evalJs("document.querySelector('[data-doc-menu] [data-special-pick=\"title\"]')?.click(); null"); await sleep(700);
  const FOOT = "[...document.querySelectorAll('.wz-sliver [data-scenes-foot] button')].filter((b) => b.getClientRects().length).map((b) => (b.textContent || '').replace(/\\s+/g, ' ').trim())";
  await app.evalJs("document.getElementById('wz-sliver-tab-parts')?.click(); null"); await sleep(500);
  const foot = await app.evalJs(FOOT);
  // SUPERSEDED (PRESETS-B, Dec 25: Sections has one +; From a Preset stands behind the mark beside New Section (menu review, piece F)). As it stood:
  //> const special = await app.evalJs("[...document.querySelectorAll('.wz-sliver [data-doc-menu-item=special]')].filter((b) => b.getClientRects().length).length");
  await app.evalJs("document.querySelector('.wz-sliver [data-doc-menu-item=special]')?.click(); null"); await sleep(400);
  const special = await app.evalJs("({ picks: [...document.querySelectorAll('[data-doc-menu] [data-special-pick]')].map((b) => (b.textContent || '').trim()), door: [...document.querySelectorAll('.wz-sliver button')].some((b) => /Special Sections/.test(b.textContent || '')) })");
  // SUPERSEDED (PRESETS-B, Dec 25: Sections has one +; From a Preset stands behind the mark beside New Section (menu review, piece F)). As it stood:
  //> ok('M1-S: a screenplay\'s Sections tab offers a Title Page at its foot, and no Special Sections button', foot.filter((x) => /Title Page$/.test(x)).length === 1 && special === 0, { foot, special });
  ok('M1-S [successor]: a screenplay\'s Sections tab offers a Title Page behind the one + beside New Scene, and no Special Sections button', same(special.picks, ['Title Page']) && special.door === false, { foot, special });
  // SUPERSEDED (PRESETS-B, Dec 25: Sections has one +; From a Preset stands behind the mark beside New Section (menu review, piece F)). As it stood:
  //> await app.evalJs("document.querySelector('.wz-sliver [data-scenes-title]')?.click(); null"); await sleep(700);
  await app.evalJs("document.querySelector('[data-doc-menu] [data-special-pick=title]')?.click(); null"); await sleep(700);
  const parts = await app.evalJs(`(() => { window.wrizoFlushNow(); const all = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]'); const me = all.find((e) => e.id === 'short1'); return all.filter((e) => e.projectId === me.projectId && !e.deletedAt && e.pageType !== 'board').sort((a, b) => (a.orderIndex ?? 1e9) - (b.orderIndex ?? 1e9)).map((e) => [e.id === 'short1' ? 'short1' : (e.pageSettings || {}).name || '', (e.pageSettings || {}).template || null]); })()`);
  ok('M2: pressing it puts a Title Page Part first in the Doc', same(parts, [['Title Page', 'title'], ['short1', null]]), { parts });
  // SUPERSEDED (PRESETS-B, Dec 25: Sections has one +; From a Preset stands behind the mark beside New Section (menu review, piece F)). As it stood:
  //> const footAfter = await app.evalJs(FOOT);
  await app.evalJs("document.querySelector('.wz-sliver [data-doc-menu-item=special]')?.click(); null"); await sleep(400);
  const footAfter = await app.evalJs("[...document.querySelectorAll('[data-doc-menu] [data-special-pick]')].map((b) => (b.textContent || '').trim())");
  // SUPERSEDED (PRESETS-B, Dec 25: Sections has one +; From a Preset stands behind the mark beside New Section (menu review, piece F)). As it stood:
  //> ok('M3: with one there, the foot no longer offers it', !footAfter.some((x) => /Title Page$/.test(x)), { footAfter });
  ok('M3 [successor]: with one there, the list behind the + no longer offers it', !footAfter.some((x) => /Title Page$/.test(x)), { footAfter });
  return checks;
});

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.detail ? `  [${String(c.detail).slice(0, 700)}]` : ''}`);
const passed = checks.filter((c) => c.pass).length;
const EXPECTED = 12;   // 11 until L108 (M3)
const counted = checks.length === EXPECTED;
if (!counted) console.log(`COUNT: ${checks.length} checks ran, ${EXPECTED} expected`);
console.log(passed === checks.length && counted ? `\nSCRIPT-PDF VERIFY: PASS (${checks.length} checks)` : `\nSCRIPT-PDF VERIFY: FAIL - ${checks.length - passed}/${checks.length} failed`);
process.exit(passed === checks.length && counted ? 0 : 1);
