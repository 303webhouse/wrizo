// EXPORT, THE EXPORT WINDOW'S TIP 2: A SCREENPLAY (Fable, Dec 23, start-builders §4; the Wrizors' export-06). Machina. The files are SCRIPT's writers; the window only calls them.
// A Doc "Tidebreak": a Title Page, Act One (long), Act Two, Act Three (no words), a prose Section "Notes"; and a loose screenplay Page.
//   SW1  four cards: PDF of this Page, PDF of the whole script, Fountain, Final Draft, the whole script chosen; no Copies; keys 1 to 4; the head counts its pages
//   SW2  the preview IS the file: every sheet's lines as the whole script's PDF holds them, the Title Page first
//   SW3  each arrow exports its own file at once, under the writer's own name, which the name field shows
//   SW4  what goes out is said and not ticked: each Section, why one is left out; no Include Plan, no Sources, no Page Settings; the script's fixed layout in a line
//   SW5  a Section moves by its grip and the file follows
//   SW6  Before You Export counts the Section with no words and goes to it
//   SW7  resting on a way not chosen says what it makes
//   SW8  her last way out is chosen when the window next opens
//   SW9  ways in: Publish's one Export (the four old buttons gone, the others stand), Export on This Page, Ctrl + Shift + E with her caret kept
//   SW10 a loose screenplay Page: three ways, keys 1 to 3, this Page chosen
//   SW11 a typed name names the file; "Rename the Page to This" renames the Doc
//   SW12 at 1366 × 768 it stands whole in the window
//   SW13 at both sizes a row's two cards name their ways on one line each, level with each other, and every tick stands in one column
//   SW14 (Dec 25) Copy Text and Copy Formatted take what the window says goes out: the whole script in the file's order, or this Section alone
//   SW0  every page opened and every control was reached
// Run: node scripts/harness/export-win-screenplay-dec23.mjs (from apps/desktop, after pnpm build:web)
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
// SUPERSEDED (FIX, Dec 25: the menu review's piece E, one list - Nick's yes; Fable, 1:43 am: "Move, Copy, Trash and Export for this Page: under the Page's ⋯"): "This Page"'s buttons are lines of the
// Page's row menu in the list. Each old line is kept verbatim (//>) with its successor.
import { pageAct, pageActs } from './one-list/doors.mjs';

const J = (v) => JSON.stringify(v);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const NAMES = ['SW1', 'SW2', 'SW3', 'SW4', 'SW5', 'SW6', 'SW7', 'SW8', 'SW9', 'SW10', 'SW11', 'SW12', 'SW13', 'SW14', 'SW0'];
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : J(detail) });
const FRAMES = process.env.WS_FRAMES || (process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'frames') : '');

// the PDF's own text, page by page, as [row, column, words] (the reading of script-pdf.mjs)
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
  return ids.map((id) => {
    const body = obj[id] || '';
    const fonts = {};
    for (const m of body.matchAll(/\/(F\d) (\d+) 0 R/g)) fonts[m[1]] = m[2];
    const contents = body.match(/\/Contents (\d+) 0 R/);
    const rows = new Map();
    for (const m of stream(contents ? contents[1] : '').matchAll(/BT \/(F\d) 12 Tf (-?[\d.]+) (-?[\d.]+) Td <([0-9A-F]*)> Tj ET/g)) {
      const map = mapOf(fonts[m[1]]);
      const text = (m[4].match(/.{4}/g) || []).map((g) => map[g] ?? '?').join('');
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
}

// the preview's drawn sheet, as the same [row, column, words] (the SVG's y is the PDF's from the top)
const SHEET = `(() => { const s = document.querySelector('.wz-export-preview svg[data-export-sheet="pdf"]'); if (!s) return null;
  const rows = new Map();
  for (const t of s.querySelectorAll('text')) { const x = Number(t.getAttribute('x')), y = Number(t.getAttribute('y'));
    const row = Math.floor((y - 72) / 12), col = Math.round((x - 108) / 7.2);
    const line = rows.get(row) || []; line.push([col, t.textContent]); rows.set(row, line); }
  return [...rows.entries()].sort((a, b) => a[0] - b[0]).map(([row, parts]) => { parts.sort((a, b) => a[0] - b[0]); const start = parts[0][0]; let text = '';
    for (const [col, t] of parts) text = text.padEnd(col - start) + t; return [row, start + (text.length - text.trimStart().length), text.trim()]; }).filter((l) => l[2]); })()`;

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const until = (cond, label, timeout = 20000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
  const unreached = []; const shut = [];
  const at = (sel) => ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return r.width ? { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) } : null; })()`);
  const press = async (sel, wait = 500) => { const p = await at(sel); if (!p) { unreached.push(sel); return false; } await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(wait); return true; };
  const hover = async (sel, wait = 800) => { const p = await at(sel); if (!p) { unreached.push(sel); return false; } await app.mouseMove(p.x, p.y); await sleep(wait); return true; };
  const stroke = async (name, code, vk, text) => { for (const t of ['keyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type: t, key: name, code, windowsVirtualKeyCode: vk, ...(t === 'keyDown' && text ? { text } : {}) }); await sleep(500); };
  const escape = () => stroke('Escape', 'Escape', 27);
  const frame = async (name) => { if (!FRAMES) return; const shot = await app.cdp('Page.captureScreenshot', { format: 'png' }); const data = shot.data ?? shot.result?.data; fs.mkdirSync(FRAMES, { recursive: true }); fs.writeFileSync(path.join(FRAMES, `${name}.png`), Buffer.from(data, 'base64')); };
  const isOpen = () => ev("!!document.querySelector('[data-export-window]')");
  const wayNow = () => ev("document.querySelector('[data-export-window]')?.getAttribute('data-way') ?? null");
  const textOf = (sel) => ev(`document.querySelector(${J(sel)})?.textContent.replace(/\\s+/g, ' ').trim() ?? null`);
  // one press, one real file read back from disk: its name and bytes (null when none came)
  const download = async (act) => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'sw-'));
    await app.enableDownloads(dir);
    await act();
    const deadline = Date.now() + 8000;
    while (Date.now() < deadline) {
      await sleep(100);
      const names = fs.readdirSync(dir).filter((x) => !x.endsWith('.crdownload'));
      if (names.length === 1) {
        const size = fs.statSync(path.join(dir, names[0])).size;
        await sleep(80);
        if (size > 0 && size === fs.statSync(path.join(dir, names[0])).size) return { name: names[0], buf: fs.readFileSync(path.join(dir, names[0])) };
      }
    }
    return { name: null, buf: null };
  };
  const fresh = async () => {
    await ev('window.__was = 1; null');
    await app.reload();
    return until("!window.__was && document.readyState === 'complete' && typeof window.wrizoCreateJournalPage === 'function' && !!localStorage.getItem('wz.owner')", 'a new document, signed in', 45000);
  };
  let n = 0;
  const open = async ({ width = 2560, height = 1250, at: page = 'a1' } = {}) => {
    const tag = `${Date.now().toString(36)}${++n}`;
    await app.emulateDpr(1, width, height);
    await ev("location.hash = '#/'; null"); await sleep(400);
    await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); localStorage.setItem('wrizo-theme-prefs', ${J(J({ voice: 'serif', page: 'dark', fade: 'on' }))}); localStorage.setItem('wrizo-theme', 'machina'); null`);
    await fresh();
    const ids = Object.fromEntries(['title', 'a1', 'a2', 'a3', 'notes', 'solo'].map((k) => [k, `sw-${tag}-${k}`]));
    const project = await ev(`(() => { const W = window, ids = ${J(ids)};
      const el = (id, t, text) => ({ id, t, text });
      const p = W.wrizoCreateProject('Tidebreak');
      const born = (id, text, extra, k) => W.wrizoCreateJournalPage({ id, text, source: 'page', createdAt: '2026-04-01T00:00:0' + k + '.000Z', ...extra });
      const script = (id, name, order, els, k) => {
        born(id, els.map((e) => e.text).join('\\n\\n'), order === null ? { pageType: 'script', origin: 'loose' } : { pageType: 'script', origin: 'project', projectId: p.id, orderIndex: order }, k);
        W.wrizoPatchEntry(id, { ...(name ? { pageSettings: { name, level: 0 } } : {}), script: { v: 1, scenes: [{ id: els[0].id, heading: els[0], body: els.slice(1) }] } });   // a Section's name is its pageSettings.name (reorg/parts.ts)
      };
      born(ids.title, 'Ada Marsh, agent\\n14 Quay Street\\n\\n>< Tidebreak\\n>< by\\n>< Ada Marsh', { origin: 'project', projectId: p.id, orderIndex: 0 }, 1);
      W.wrizoPatchEntry(ids.title, { pageSettings: { template: 'title', name: 'Title Page', level: 0 } });
      const one = [el('h1', 'scene', 'ext. corrow quay - dawn'), el('a0', 'action', 'The tide is out further than anyone can remember.')];
      for (let i = 0; i < 50; i++) one.push(el('f' + i, 'action', 'Filler line ' + i + ' holds the first act open on the quay.'));
      one.push(el('c1', 'character', 'odren'), el('p1', 'paren', '(under his breath)'), el('d1', 'dialogue', 'Nine.'), el('t1', 'transition', 'cut to:'));
      script(ids.a1, 'Act One', 1, one, 2);
      script(ids.a2, 'Act Two', 2, [el('h2', 'scene', 'ext. the flats - continuous'), el('b1', 'action', 'Mud to the ankle.'), el('c2', 'character', 'girl'), el('d2', 'dialogue', 'It will come back.')], 3);
      script(ids.a3, 'Act Three', 3, [el('h3', 'scene', '')], 4);
      born(ids.notes, 'Private notes about the harbour master.', { origin: 'project', projectId: p.id, orderIndex: 4 }, 5);
      W.wrizoPatchEntry(ids.notes, { pageSettings: { name: 'Notes', level: 0 } });
      script(ids.solo, null, null, [el('h4', 'scene', 'int. shed - day'), el('a4', 'action', 'A short one.')], 6);
      W.wrizoFlushNow();
      return p.id; })()`);
    await ev(`localStorage.setItem('wrizo-mode-page-${ids[page]}', 'drafting'); history.replaceState(null, '', '/?reorg=1#/page/${ids[page]}'); null`);
    await fresh();
    if (!(await until("!!document.querySelector('.reorg-top .desk-mode-strip [data-mode-key=\"publish\"]') && !!document.querySelector('.script-sheet .script-el') && !document.querySelector('.wz-splash')", 'the page', 60000))) shut.push(`${width}:${page}`);
    await ev("window.machina2Clock?.('23:00'); null");
    await sleep(1200);
    return { ids, project };
  };
  // SUPERSEDED (Fable, Dec 25, the way out: a screenplay's Publish opens the window and the box is gone), the old lines verbatim:
  // const openSheet = async () => { if (!(await ev("!!document.querySelector('.sprint-modal')"))) await press('.reorg-top .desk-mode-strip [data-mode-key="publish"]'); return until("!!document.querySelector('.sprint-modal [data-script-export]')", 'the Publish window', 10000); };
  // const openWindow = async () => { await openSheet(); await press('[data-script-export]', 900); await until("!!document.querySelector('[data-export-window]')", 'the Export window', 10000); };
  const openWindow = async () => { if (!(await ev("!!document.querySelector('[data-export-window]')"))) await press('.reorg-top .desk-mode-strip [data-mode-key="publish"]', 900); await until("!!document.querySelector('[data-export-window]')", 'the Export window from Publish', 10000); };
  const choose = (w, wait = 700) => press(`[data-export-way="${w}"] .wz-export-pick`, wait);
  const rows = () => ev("[...document.querySelectorAll('[data-export-row]')].map((l) => ({ id: l.getAttribute('data-export-row'), goes: !!l.querySelector('[data-export-goes]'), left: l.querySelector('.wz-export-left')?.textContent.trim() ?? null }))");
  const docOrder = (id) => ev(`window.wrizoPublish?.read(${J(id)})?.parts.map((p) => p.id) ?? null`);
  const pagerText = () => textOf('[data-export-pager] span');
  const nextSheet = () => press('[data-export-pager] button:last-of-type', 250);

  const level = () => ev("(() => { const w = document.querySelector('[data-export-window]'); if (!w) return null; const names = [...w.querySelectorAll('.wz-export-card .wz-export-name')]; return { tops: names.map((e) => Math.round(e.getBoundingClientRect().top)), one: names.every((e) => e.getBoundingClientRect().height < 2 * parseFloat(getComputedStyle(e).fontSize)), ticks: [...new Set([...w.querySelectorAll('.wz-export-goes')].map((x) => Math.round(x.getBoundingClientRect().left)))] }; })()");

  // ================= 2560 =================
  let { ids } = await open();
  await openWindow();
  await until("!!document.querySelector('.wz-export-preview svg[data-export-sheet=\"pdf\"]')", 'the preview', 10000);
  await sleep(400);

  // ---- SW1, the cards ----
  const cards = await ev(`(() => { const w = document.querySelector('[data-export-window]'); if (!w) return null;
    return { way: w.getAttribute('data-way'), ways: [...w.querySelectorAll('[data-export-way]')].map((c) => [c.getAttribute('data-export-way'), c.querySelector('[data-export-art]')?.getAttribute('data-export-art') ?? null, c.querySelector('.wz-export-name')?.textContent.trim(), c.querySelector('.wz-export-for')?.textContent.trim()]),
      copies: w.querySelectorAll('[data-export-copy]').length, keys: w.querySelector('.wz-export-keys')?.textContent.trim(), sum: w.querySelector('[data-export-sum]')?.textContent.trim(), doc: w.querySelector('[data-export-doc]')?.textContent.trim(),
      size: (() => { const c = w.querySelector('.wz-export-card'); if (!c) return null; const r = c.getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height)]; })() }; })()`);
  await frame('export-script-rest-machina-2560');
  const level2560 = await level();
  const pager1 = await pagerText();

  // ---- SW2, the preview is the file ----
  const seen = [];
  for (let i = 0; i < 40; i++) {
    const label = await pagerText();
    if (seen.length && label === seen[seen.length - 1].label) break;   // the last sheet: the arrow stays where it is
    seen.push({ label, lines: await ev(SHEET) });
    await nextSheet();
  }
  const whole = await download(() => press('[data-export-go]', 300));
  const pdf = whole.buf ? readPdf(whole.buf) : [];
  ok('SW2 the preview is the file: the Title Page first, then each page, every line as the PDF holds it',
    pdf.length > 3 && seen.length === pdf.length && J(seen.map((s) => s.lines)) === J(pdf) && seen[0].label === 'Title Page' && seen[1].label === `Page 1 of ${pdf.length - 1}`,
    { pdf: pdf.length, seen: seen.length, labels: seen.map((s) => s.label), first: seen.find((s, i) => J(s.lines) !== J(pdf[i])) ?? null });

  // PARKED (EXPORT, Dec 25: the two Copies stand in the script's window before Publish's box goes; Fable, Dec 25, 12:44 am), the old name and the old line verbatim:
  // ok('SW1 four ways with their pictures, the whole script chosen, no Copies, keys 1 to 4, the head counting its pages',
  // && cards.copies === 0 && /1–4 Choose/.test(cards.keys || '') && pdf.length > 3 && cards.sum === `Screenplay · ${pdf.length - 1} Pages` && cards.doc === 'Tidebreak' && !!cards.size && Math.abs(cards.size[0] - 300) <= 1 && Math.abs(cards.size[1] - 196) <= 1, cards);
  ok('SW1 four ways with their pictures, the whole script chosen, the two Copies under them, keys 1 to 4, the head counting its pages',
    !!cards && cards.way === 'pdf-script' && J(cards.ways) === J([['pdf-page', 'pdf-page', 'PDF · This Page', '.pdf · One Section'], ['pdf-script', 'pdf-script', 'PDF · Whole Script', '.pdf · Every Section'], ['fountain', 'fountain', 'Fountain', '.fountain · Other Script Apps'], ['fdx', 'fdx', 'Final Draft', '.fdx · For Final Draft']])
    // PARKED (EXPORT, Dec 23: the first column is 300 wide so a screenplay's longer names stand on one line, SW13), the old line verbatim:
    // && cards.copies === 0 && /1–4 Choose/.test(cards.keys || '') && pdf.length > 3 && cards.sum === `Screenplay · ${pdf.length - 1} Pages` && cards.doc === 'Tidebreak' && !!cards.size && Math.abs(cards.size[0] - 268) <= 1 && Math.abs(cards.size[1] - 196) <= 1, cards);
    && cards.copies === 2 && /1–4 Choose/.test(cards.keys || '') && pdf.length > 3 && cards.sum === `Screenplay · ${pdf.length - 1} Pages` && cards.doc === 'Tidebreak' && !!cards.size && Math.abs(cards.size[0] - 300) <= 1 && Math.abs(cards.size[1] - 196) <= 1, cards);

  // ---- SW3, the files ----
  const names = { whole: whole.name };
  const ftn = await download(() => press('[data-export-quick="fountain"]', 300));
  const fdx = await download(() => press('[data-export-quick="fdx"]', 300));
  await choose('pdf-page', 1200);
  const placeholder = await ev("document.querySelector('[data-export-name]')?.getAttribute('placeholder') ?? null");
  const page = await download(() => press('[data-export-quick="pdf-page"]', 300));
  // SUPERSEDED (EXPORT, Dec 25; Fable: "no code in a name she sends to a producer"). SW3 asks what it asked, of the name without the code. As it stood:
  //> const pageBase = `Tidebreak - Act One (${ids.a1.slice(-6)})`;
  const pageBase = 'Tidebreak - Act One';
  const ftnText = ftn.buf ? ftn.buf.toString('utf8') : '';
  const pagePdf = page.buf ? readPdf(page.buf) : [];
  ok('SW3 each arrow exports its own file at once, under the writer\'s name, which the field shows',
    names.whole === 'Tidebreak.pdf' && ftn.name === 'Tidebreak.fountain' && ftnText.startsWith('Title: Tidebreak') && ftnText.includes('EXT. CORROW QUAY - DAWN') && ftnText.includes('EXT. THE FLATS - CONTINUOUS') && !ftnText.includes('harbour master')
    && fdx.name === 'Tidebreak.fdx' && (fdx.buf?.toString('utf8') || '').includes('<FinalDraft') && placeholder === pageBase && page.name === `${pageBase}.pdf` && pagePdf.length >= 2,
    { names, ftn: ftn.name, ftnHead: ftnText.slice(0, 80), fdx: fdx.name, placeholder, page: page.name, pageBase, pages: pagePdf.length });

  // ---- SW4, what goes out ----
  await choose('pdf-script', 900);
  const r4 = await rows();
  const c4 = await textOf('[data-export-count]');
  const none4 = await ev("(() => { const h = document.querySelector('[data-export-window] .wz-export-how'); if (!h) return null; return { boxes: h.querySelectorAll('input[type=checkbox]').length, plan: !!h.querySelector('[data-export-plan]'), sources: !!h.querySelector('[data-export-choose]'), setup: !!h.querySelector('[data-export-setup]'), layout: h.querySelector('[data-export-note=\"layout\"]')?.textContent.trim() ?? null }; })()");
  await choose('pdf-page', 900);
  const r4b = await rows();
  const c4b = await textOf('[data-export-count]');
  // SUPERSEDED (EXPORT, L124: a screenplay's Scene Numbers can be set, Fable, Dec 26, so the line under Script Layout no longer says there is nothing to set), the old lines verbatim:
  //   ok('SW4 the Sections are said and not ticked, a left-out one with why; no Plan, Sources or Page Settings; the fixed layout in a line',
  //   ... && c4 === '3 of 5 Sections' && !!none4 && none4.boxes === 0 && !none4.plan && !none4.sources && !none4.setup && none4.layout === 'Standard Script Layout. Margins, Spacing and Page Numbers Are Fixed, So There Is Nothing To Set.'
  ok('SW4 the Sections are said and not ticked, a left-out one with why; no Plan, Sources or Page Settings; the fixed layout in a line',
    J(r4.map((r) => [r.id, r.goes, r.left])) === J([[ids.title, true, null], [ids.a1, true, null], [ids.a2, true, null], [ids.a3, false, 'Left Out: No Words'], [ids.notes, false, 'Left Out: Not a Script']])
    // SUPERSEDED (Fable, Dec 26, 4:03 am: a sentence reads as a sentence), the old line verbatim:
    //   && c4 === '3 of 5 Sections' && !!none4 && none4.boxes === 0 && !none4.plan && !none4.sources && !none4.setup && none4.layout === 'Standard Script Layout. Margins, Spacing and Page Numbers Are Fixed.'
    && c4 === '3 of 5 Sections' && !!none4 && none4.boxes === 0 && !none4.plan && !none4.sources && !none4.setup && none4.layout === 'Standard script layout. Margins, spacing and page numbers are fixed.'
    && J(r4b.map((r) => [r.id, r.goes])) === J([[ids.a1, true]]) && c4b === '1 of 5 Sections', { r4, c4, none4, r4b, c4b });

  // ---- SW6, Before You Export ----
  await choose('pdf-script', 900);
  const line6 = await textOf('[data-export-before] [data-bx-line="emptyParts"]');
  await press('[data-export-before] [data-bx-line="emptyParts"]', 700);
  const to6 = await ev("document.activeElement?.getAttribute('data-export-row') ?? null");
  await choose('pdf-page', 900);
  const clear6 = await textOf('[data-export-before]');
  ok('SW6 Before You Export counts the Section with no words and goes to it; nothing to flag on a page with words',
    /^1\s*Section With No Words/.test(line6 || '') && to6 === ids.a3 && /Nothing to Flag/.test(clear6 || ''), { line6, to6, clear6 });

  // ---- SW7, It Makes ----
  await choose('pdf-script', 700);
  await hover('[data-export-way="fdx"] .wz-export-pick');
  const m7 = await ev("(() => { const p = document.querySelector('[data-export-makes]'); return p ? { kind: p.getAttribute('data-export-makes'), text: p.textContent } : null; })()");
  await frame('export-script-makes-machina-2560');
  await hover('.wz-export-title', 400);
  const gone7 = await ev("!document.querySelector('[data-export-makes]')");
  ok('SW7 resting on a way not chosen says what it makes; leaving takes it away', !!m7 && m7.kind === 'fdx' && /Final Draft/.test(m7.text) && gone7, { m7, gone7 });

  // ---- SW5, a move ----
  const o0 = await docOrder(ids.a1);
  await press(`[data-export-grip="${ids.a2}"]`, 300);
  await stroke('ArrowUp', 'ArrowUp', 38);
  await sleep(700);
  const r5 = await rows();
  const o1 = await docOrder(ids.a1);
  const ftn5 = await download(() => press('[data-export-quick="fountain"]', 300));
  const t5 = ftn5.buf ? ftn5.buf.toString('utf8') : '';
  ok('SW5 a grip moves the Section in the Doc and the file follows',
    J(o0) === J([ids.title, ids.a1, ids.a2, ids.a3, ids.notes]) && J(o1) === J([ids.title, ids.a2, ids.a1, ids.a3, ids.notes]) && J(r5.map((r) => r.id)) === J(o1)
    && t5.indexOf('EXT. THE FLATS') > -1 && t5.indexOf('EXT. THE FLATS') < t5.indexOf('EXT. CORROW QUAY'), { o0, o1, r5: r5.map((r) => r.id) });

  // ---- SW8, her last way ----
  await choose('fdx', 500);
  await download(() => press('[data-export-go]', 300));
  await escape();
  await openWindow();
  const w8 = await wayNow();
  ok('SW8 her last way out is chosen when the window next opens', w8 === 'fdx', { w8 });
  await escape();

  // ---- SW9, the ways in ----
  // SUPERSEDED (Fable, Dec 25, the way out), the old lines verbatim:
  // await openSheet();
  // const sheet9 = await ev("(() => { const m = document.querySelector('.sprint-modal'); if (!m) return null; return { old: ['.publish-pdf-page', '.publish-pdf-script', '.publish-fountain', '.publish-fdx'].filter((s) => m.querySelector(s)), kept: ['.publish-download-page-md', '.publish-download-page-txt', '.publish-download-everything', '.publish-copy-words', '.publish-copy-formatted'].filter((s) => m.querySelector(s)).length, one: m.querySelector('[data-script-export]')?.textContent.trim() }; })()");
  // await frame('export-script-publish-machina-2560');
  // await press('[data-script-export]', 900);
  // const from9 = await isOpen();
  // await escape();
  // await ev("document.querySelector('.sprint-modal-backdrop')?.click(); null");
  // await sleep(400);
  await openWindow();
  const sheet9 = await ev("(() => { const w = document.querySelector('[data-export-window]'); return { box: !!document.querySelector('.sprint-modal'), first: w?.querySelector('[data-export-first]')?.textContent.trim() ?? null, copies: w?.querySelectorAll('[data-export-copy]').length ?? 0 }; })()");
  await frame('export-script-publish-machina-2560');
  const from9 = await isOpen();
  await escape();
  await sleep(400);
  await press('[data-reorg-rail] [data-category="reorg-docs"]', 800);
  //> await until("!!document.querySelector('[data-page-acts]')", 'the Pages pop-out', 8000);
  await until("!!document.querySelector('[data-onelist], [data-page-acts]')", 'the Pages pop-out', 8000);
  //> const acts = await ev("[...document.querySelectorAll('[data-page-acts] [data-page-act]')].map((b) => b.getAttribute('data-page-act'))");
  const acts = await pageActs(app);
  //> await press('[data-page-act="export"]', 900);
  await pageAct(app, 'export'); await sleep(900);
  const from9b = await isOpen();
  await escape();
  ({ ids } = await open());
  const caretAt = () => ev("(() => { const s = getSelection(); const e = document.activeElement; if (!e || !e.isContentEditable || !s.rangeCount || !e.contains(s.anchorNode)) return null; const r = document.createRange(); r.selectNodeContents(e); r.setEnd(s.anchorNode, s.anchorOffset); return r.toString().length; })()");
  await ev("(() => { const e = [...document.querySelectorAll('.script-sheet .script-el')].find((x) => x.textContent.startsWith('The tide')); if (!e) return false; e.click(); return true; })()");
  await sleep(600);
  await ev("(() => { const e = document.activeElement; if (!e || !e.isContentEditable || !e.textContent.startsWith('The tide')) return false; const t = document.createTreeWalker(e, NodeFilter.SHOW_TEXT).nextNode(); const r = document.createRange(); r.setStart(t, 8); r.collapse(true); const s = getSelection(); s.removeAllRanges(); s.addRange(r); return true; })()");
  await sleep(400);
  const c0 = await caretAt();
  await app.keyCombo('e', { shift: true }); await sleep(900);
  const keyed = await isOpen();
  await escape();
  const c1 = await caretAt();
  await app.cdp('Input.insertText', { text: 'Q' });
  await sleep(500);
  const typed9 = await ev("[...document.querySelectorAll('.script-sheet .script-el')].find((x) => x.textContent.startsWith('The tide'))?.textContent.slice(7, 10) ?? null");
  // SUPERSEDED (Fable, Dec 25, the way out), the old lines verbatim:
  // ok('SW9 Publish has one Export for the four; Export on This Page and Ctrl + Shift + E open it too, and her caret comes back',
  //   !!sheet9 && sheet9.old.length === 0 && sheet9.kept === 5 && sheet9.one === 'Export' && from9 && J(acts) === J(['move', 'copy', 'export', 'trash']) && from9b && c0 === 8 && keyed && c1 === 8 && typeof typed9 === 'string' && typed9[1] === 'Q', { sheet9, from9, acts, from9b, c0, keyed, c1, typed9 });
  ok('SW9 Publish opens the window straight and says first that nothing is posted; Export on This Page and Ctrl + Shift + E open it too, and her caret comes back',
    !!sheet9 && !sheet9.box && sheet9.first === 'Nothing is posted. This is how it will look.' && sheet9.copies === 2 && from9 && J(acts) === J(['move', 'copy', 'export', 'trash']) && from9b && c0 === 8 && keyed && c1 === 8 && typeof typed9 === 'string' && typed9[1] === 'Q', { sheet9, from9, acts, from9b, c0, keyed, c1, typed9 });

  // ---- SW10, a loose Page ----
  ({ ids } = await open({ at: 'solo' }));
  await openWindow();
  const s10 = await ev("(() => { const w = document.querySelector('[data-export-window]'); return w ? { ways: [...w.querySelectorAll('[data-export-way]')].map((c) => c.getAttribute('data-export-way')), way: w.getAttribute('data-way'), keys: w.querySelector('.wz-export-keys')?.textContent.trim(), grips: w.querySelectorAll('[data-export-grip]').length } : null; })()");
  await frame('export-script-loose-machina-2560');
  const solo = await download(() => press('[data-export-quick="fountain"]', 300));
  ok('SW10 a loose screenplay Page: three ways, keys 1 to 3, this Page chosen, its own file',
    !!s10 && J(s10.ways) === J(['pdf-page', 'fountain', 'fdx']) && s10.way === 'pdf-page' && /1–3 Choose/.test(s10.keys || '') && s10.grips === 0 && /\.fountain$/.test(solo.name || '') && (solo.buf?.toString('utf8') || '') === 'INT. SHED - DAY\n\nA short one.\n', { s10, solo: solo.name });

  // ---- SW11, the name ----
  ({ ids } = await open());
  await openWindow();
  await choose('fountain', 500);
  await press('[data-export-name]', 300);
  await app.cdp('Input.insertText', { text: 'Tidebreak Draft' });
  await sleep(500);
  const named = await download(() => press('[data-export-quick="fountain"]', 300));
  const offer = await textOf('[data-export-rename]');
  await press('[data-export-rename]', 900);
  const r11 = await ev("({ titles: JSON.parse(localStorage.getItem('writer-studio-projects') || '[]').map((p) => p.title), head: document.querySelector('[data-export-doc]')?.textContent.trim() })");
  ok('SW11 a typed name names the file; only the press renames the Doc',
    named.name === 'Tidebreak Draft.fountain' && offer === 'Rename the Page to This' && !!r11 && r11.titles.includes('Tidebreak Draft') && r11.head === 'Tidebreak Draft', { named: named.name, offer, r11 });
  await escape();

  // ================= 1366 =================
  ({ ids } = await open({ width: 1366, height: 768 }));
  await openWindow();
  await sleep(600);
  const fit = await ev(`(() => { const w = document.querySelector('[data-export-window]'); if (!w) return null; const wr = w.getBoundingClientRect();
    const inside = (s) => { const e = document.querySelector(s); if (!e) return false; const r = e.getBoundingClientRect(); return r.width > 0 && r.left >= wr.left - 0.5 && r.right <= wr.right + 0.5 && r.top >= wr.top - 0.5 && r.bottom <= wr.bottom + 0.5; };
    const miss = ['[data-export-back]', '[data-export-close]', '.wz-export-keys', '[data-export-quick="pdf-page"]', '[data-export-quick="fdx"]', '[data-export-preview]', '[data-export-before]', '[data-export-name]', '[data-export-go]'].filter((s) => !inside(s));
    const cols = [...w.querySelectorAll('.wz-export-cols > section')].map((c) => { const r = c.getBoundingClientRect(); return { l: r.left, r: r.right, side: c.scrollWidth - c.clientWidth }; });
    return { miss, cols, window: [Math.round(wr.width), Math.round(wr.height)] }; })()`);
  await frame('export-script-rest-machina-1366');
  const level1366 = await level();
  const levelled = (g) => !!g && g.tops.length === 4 && Math.abs(g.tops[0] - g.tops[1]) <= 1 && Math.abs(g.tops[2] - g.tops[3]) <= 1 && g.one && g.ticks.length === 1;
  ok('SW12 at 1366 × 768 it stands whole in the 1290 × 700 window, three columns apart, none scrolling sideways',
    !!fit && J(fit.window) === J([1290, 700]) && fit.miss.length === 0 && fit.cols.length === 3 && fit.cols[0].r <= fit.cols[1].l + 0.5 && fit.cols[1].r <= fit.cols[2].l + 0.5 && fit.cols.every((c) => c.side <= 1), fit);

  ok('SW13 at both sizes a row\'s two cards name their ways on one line, level, and every tick stands in one column', levelled(level2560) && levelled(level1366), { level2560, level1366 });

  // ---- SW14, the two Copies: what the window says goes out ----
  await escape();
  ({ ids } = await open());
  await openWindow();
  const copied = async (kind) => { await ev("window.__wzLastCopy = null; null"); await press(`[data-export-copy="${kind}"]`, 500); return (await ev('window.__wzLastCopy')) || ''; };
  const all = await copied('text');
  const after = await ev("({ label: document.querySelector('[data-export-copy=\"text\"]')?.textContent.trim() ?? null, said: document.querySelector('[data-export-said]')?.textContent.trim() ?? null, inside: !!document.activeElement?.closest('[data-export-window]') })");
  const laid = await copied('formatted');
  await choose('pdf-page', 500);
  const one = await copied('text');
  const rowsOf = (s) => s.split('\n');
  ok('SW14 Copy Text and Copy Formatted take what goes out: the whole script in order, then this Section alone; "Copied" is said and the focus stays',
    rowsOf(all).length === 60 && rowsOf(all)[0].toLowerCase() === 'ext. corrow quay - dawn' && rowsOf(all)[59] === 'It will come back.' && !/Ada Marsh|harbour master/.test(all)
    && !!after && after.label === 'Copied' && after.said === 'Copied' && after.inside
    && laid.startsWith('EXT. CORROW QUAY - DAWN\n\n') && laid.includes('ODREN\n(under his breath)\nNine.\n\nCUT TO:\n\nEXT. THE FLATS - CONTINUOUS') && laid.endsWith('GIRL\nIt will come back.')
    && rowsOf(one).length === 56 && one.toLowerCase().startsWith('ext. corrow quay - dawn') && !one.includes('Mud to the ankle.'),
    { all: [rowsOf(all).length, all.slice(0, 80), all.slice(-60)], after, laid: [laid.slice(0, 80), laid.slice(-120)], one: [rowsOf(one).length, one.slice(-60)] });

  ok('SW0 every page opened and every control was reached', unreached.length === 0 && shut.length === 0, { unreached: unreached.slice(0, 10), shut });
}, { label: 'export-win-screenplay' });

let fails = 0;
for (const c of checks) { if (!c.pass) fails += 1; console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  [${c.detail.slice(0, 1600)}]`}`); }
const missing = NAMES.length - checks.length;
console.log(fails === 0 && !missing ? `\nEXPORT-WIN-SCREENPLAY VERIFY: PASS (${checks.length} checks)` : `\nEXPORT-WIN-SCREENPLAY VERIFY: FAIL - ${fails + missing}/${NAMES.length} failed`);
process.exit(fails === 0 && !missing ? 0 : 1);
