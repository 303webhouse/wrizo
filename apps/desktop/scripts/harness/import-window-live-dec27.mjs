// EXPORT: IMPORT IS THE EXPORT WINDOW'S SISTER (Fable, Dec 27, 12:16 am: "one window, the same size, the same ground, letters and buttons as Export's in each look", in two states).
//   W1  New's one "Import" line opens the window over her page, which stays under it: ten ways in, each named, the drop place with Open a File, the paste field and no button by it while it is empty; Export's size
//   W2  a typed novel: its Title Page and chapters listed, the first one's page drawn at the right, the dark button says what it will make; nothing is written before the press
//   W3  pressing another chapter draws that chapter's page
//   W4  in the four looks at 2560, 1366, 1366 x 625 and 1280 x 590: both states stand inside the window, the dark button on the screen
//   W5  (Fable, Dec 27, 12:59) with a file, two columns: her file and what it will make at the left, the page larger at the right
//   W6  (the same) words pasted: "Make the Page" stands by the field as the dark button and the drop place goes quiet
//   W7  (the same) "Import" and "Into <Project>" stand on one line, in every look
//   W8  (the same) a press on the pressed row's name lets her type a chapter's name; her name is on the page drawn and on the Section made
//   W9  (the same) the folder of notes stands in this window: from its way and from its old address, over her page; the head's arrow goes back to the ten ways
//   W11 (Fable, Dec 27, 6:50) below 680 px of height each way's sign stands beside its words, its kind under its name, and every name whole, "Screenplay" too
//   W0  every page and control was reached
// Run: node scripts/harness/import-window-live-dec27.mjs (from apps/desktop, after pnpm build:web)
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import * as H from './helpers/moving-house.mjs';

Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const J = (v) => JSON.stringify(v);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const NAMES = ['W1', 'W2', 'W3', 'W4', 'W5', 'W6', 'W7', 'W8', 'W9', 'W10', 'W11', 'W0'];
const checks = [];
const ok = (name, pass, detail = '') => { const c = { name, pass: !!pass }; checks.push(c); console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${name}${c.pass ? '' : '  :: ' + (typeof detail === 'string' ? detail : J(detail)).slice(0, 900)}`); };
const FRAMES = process.env.WS_FRAMES || (process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'frames') : '');
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'wz-import-window-'));
const NOVEL = path.join(TMP, 'The Salt Road.docx');
fs.writeFileSync(NOVEL, H.plain());

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const until = (cond, label, timeout = 20000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
  const unreached = [];
  const at = (sel) => ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return r.width ? { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) } : null; })()`);
  const press = async (sel, wait = 600) => { let p = null; for (let i = 0; i < 25 && !(p = await at(sel)); i += 1) await sleep(200); if (!p) { unreached.push(`${sel}: absent`); return false; } await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(wait); return true; };
  const frame = async (name) => { if (!FRAMES) return; await app.mouseMove(2, 2); await sleep(150); const shot = await app.cdp('Page.captureScreenshot', { format: 'png' }); const data = shot.data ?? shot.result?.data; fs.mkdirSync(FRAMES, { recursive: true }); fs.writeFileSync(path.join(FRAMES, `${name}.png`), Buffer.from(data, 'base64')); };
  const give = async (file) => {
    const doc = await app.cdp('DOM.getDocument', { depth: -1 });
    const node = await app.cdp('DOM.querySelector', { nodeId: doc.root?.nodeId ?? doc.result.root.nodeId, selector: '[data-import-file-input]' });
    const nodeId = node.nodeId ?? node.result?.nodeId;
    if (!nodeId) { unreached.push('the input'); return; }
    await app.cdp('DOM.setFileInputFiles', { nodeId, files: [file] });
  };
  const written = () => ev(`(() => { window.wrizoFlushNow(); return JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').filter((e) => !e.deletedAt).length; })()`);
  const boot = async (theme) => {
    await app.goto('/');
    await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-theme','${theme}'); ${theme === 'nomad' ? "localStorage.setItem('wrizo-nomad','1');" : ''} null`);
    await ev('window.__was = 1; null');
    await app.reload();
    await until("!window.__was && typeof window.wrizoCreateJournalPage === 'function' && !!localStorage.getItem('wz.owner')", 'a new document, signed in', 45000);
    await ev(`(() => { const W = window; const d = W.wrizoCreateDrawer('The Salt Road'); W.wrizoCreateJournalPage({ id: 'here', text: 'Salt on his coat, and the harbor still asleep under it.', createdAt: new Date().toISOString(), origin: 'loose', source: 'page', pageType: 'manuscript' }); W.wrizoFlushNow(); window.machina2Clock?.('23:00'); return d.id; })()`);
    await ev(`localStorage.setItem('wrizo-mode-page-here', 'drafting'); location.hash = '#/page/here'; null`);
    if (!(await until("!!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", 'the page', 45000))) unreached.push('page');
    await sleep(900);
  };
  // New, then its one Import line
  const openDoor = async () => {
    if (await ev("document.documentElement.dataset.theme === 'nomad' && !!document.querySelector('.nomad-here')")) await press('.nomad-here', 900);
    await press('[data-reorg-rail] [data-category="reorg-docs"]', 900);
    if (!(await until("!!document.querySelector('[data-onelist] [data-new=window]')", 'the list', 8000))) unreached.push('the list');
    await press('[data-onelist] [data-new="window"]', 700);
    await press('[data-new-window] [data-new-import]', 900);
    if (!(await until("!!document.querySelector('[data-import-window]')", 'the window', 15000))) unreached.push('the window');
    await sleep(500);
  };
  const shape = () => ev(`(() => { const w = document.querySelector('[data-import-window] .wz-export'); if (!w) return null; const r = w.getBoundingClientRect(); const inside = (s) => { const e = w.querySelector(s); if (!e) return false; const b = e.getBoundingClientRect(); return b.width > 0 && b.bottom <= r.bottom + 0.5 && b.right <= r.right + 0.5 && b.top >= r.top - 0.5; };
    const foot = [...w.querySelectorAll('[data-import-way]')].every((c) => { const b = c.getBoundingClientRect(); return b.bottom <= r.bottom + 0.5 && b.width > 0; });
    const named = [...w.querySelectorAll('[data-import-way] .wz-export-name')].every((e) => e.textContent.trim().length > 1);
    return { w: Math.round(r.width), h: Math.round(r.height), ways: w.querySelectorAll('[data-import-way]').length, named, foot, open: inside('[data-import-open]'), paste: inside('[data-import-paste-go]'), go: inside('[data-file-go]'), sheet: inside('.wz-importwin-sheet'), field: inside('.import-textarea') }; })()`);
  // the two words of the head, each measured at its baseline (they are of two sizes: the label and the name, as Export's head)
  const line = () => ev(`(() => { const foot = (q) => { const e = document.querySelector('[data-import-window] ' + q); if (!e) return null; const m = document.createElement('i'); m.style.cssText = 'display:inline-block;width:0;height:0;vertical-align:baseline'; e.appendChild(m); const y = m.getBoundingClientRect().bottom; m.remove(); return Math.round(y * 10) / 10; }; return { head: foot('.wz-export-title'), place: foot('[data-import-place] b') }; })()`);
  const columns = () => ev(`(() => { const c = document.querySelector('[data-import-window] .wz-importwin-plan'); if (!c) return null; const k = [...c.children].map((e) => Math.round(e.getBoundingClientRect().width)); const s = c.querySelector('.wz-importwin-sheet'); return { cols: k, sheet: s ? Math.round(s.getBoundingClientRect().width) : 0 }; })()`);
  const planned = () => until("!!document.querySelector('[data-file-go]')", 'the plan', 30000);
  // each way's card: its sign beside its words, its kind under its name, nothing cut
  const cards = () => ev(`(() => [...document.querySelectorAll('[data-import-window] [data-import-way]')].map((c) => { const R = (q) => c.querySelector(q), r = (e) => e.getBoundingClientRect(); const n = R('.wz-export-name'), cr = r(c), nr = r(n), fr = r(R('.wz-export-for')), ar = r(R('.wz-export-art'));
    return { way: c.getAttribute('data-import-way'), under: fr.top >= nr.bottom - 1.5 && Math.abs(fr.left - nr.left) <= 2, beside: ar.right <= nr.left + 0.5, whole: n.scrollWidth <= n.clientWidth + 1 && nr.right <= cr.right + 0.5 && fr.right <= cr.right + 0.5 && fr.bottom <= cr.bottom + 0.5 && nr.top >= cr.top - 0.5 }; }))()`);
  const low = [];

  const seen = [];
  for (const [w, h] of [[2560, 1250], [1366, 768], [1366, 625], [1280, 590]]) {
    await app.emulateDpr(1, w, h);
    for (const theme of ['machina', 'plateau', 'flux', 'nomad']) {
      const tag = `[${theme} ${w}]`;
      await boot(theme);
      const before = await written();
      await openDoor();
      const first = await shape();
      if (h < 680) low.push({ tag, h, cards: await cards() });
      const head = await line();
      const under = await ev("({ hash: location.hash, page: !!document.querySelector('.forward-only-editor') })");
      await frame(`import-window-1-${theme}-${w}x${h}`);
      await give(NOVEL);
      await planned();
      await sleep(700);
      const second = await shape();
      const plan = await ev(`(() => { const w = document.querySelector('[data-import-window]'); if (!w) return null; return { secs: [...w.querySelectorAll('[data-file-sections] li span')].map((s) => s.textContent), go: w.querySelector('[data-file-go]')?.textContent.trim(), sheet: w.querySelector('.wz-importwin-sheet')?.textContent.slice(0, 120) ?? null }; })()`);
      const unwritten = (await written()) === before;
      await frame(`import-window-2-${theme}-${w}x${h}`);
      seen.push({ tag, theme, w, h, first, second, plan, under, unwritten, head });
      if (w === 2560 && theme === 'machina') {
        const cols = await columns();
        ok(`${tag} W1 the window opens over her page, which stays under it: ten ways, each named, Open a File and the empty paste field with no button by it, at Export's size`, first && first.ways === 10 && first.named && first.open && first.field && !first.paste && first.foot && under.hash === '#/page/here' && under.page && first.w === 1840 && first.h === 1040, { first, under });
        ok(`${tag} W5 with a file, two columns, and the page larger at the right`, !!cols && cols.cols.length === 2 && cols.cols[1] > cols.cols[0] && cols.sheet >= 500, cols);
        ok(`${tag} W2 the typed novel: Title Page and its chapters, the first page drawn, the button says what it makes, nothing written yet`, plan && plan.secs.length === 5 && plan.secs[0] === 'Title Page' && /Make 5 Sections/.test(plan.go ?? '') && second.sheet && second.go && unwritten, { plan, second, unwritten });
        await press('[data-file-sections] li:nth-child(3) button', 700);
        const third = await ev(`(() => ({ on: [...document.querySelectorAll('[data-file-sections] li button')].map((b) => b.getAttribute('aria-pressed')), sheet: document.querySelector('.wz-importwin-sheet')?.textContent.slice(0, 200) }))()`);
        ok(`${tag} W3 the third chapter pressed: its own first page is drawn`, third.on[2] === 'true' && third.sheet !== plan.sheet && /CHAPTER TWO/.test(third.sheet ?? ''), third);
        await frame(`import-window-3-${theme}-${w}-third`);
        // her own name for that chapter: a press on the pressed row's name, typed, Enter
        await press('[data-file-sections] li:nth-child(3) button [data-name]', 400);
        const typing = await ev("!!document.querySelector('[data-import-rename]') && document.activeElement?.matches('[data-import-rename]')");
        await app.cdp('Input.insertText', { text: 'The Harbor at Night' });
        await app.key('Enter');
        await sleep(600);
        const renamed = await ev("({ row: document.querySelector('[data-file-sections] li:nth-child(3) button [data-name]')?.textContent, head: document.querySelector('.wz-importwin-sheet h2')?.textContent, field: !!document.querySelector('[data-import-rename]') })");
        await frame(`import-window-4-${theme}-${w}-named`);
        await press('[data-file-go]', 900);
        if (!(await until("!!document.querySelector('[data-file-open-made]')", 'the made', 30000))) unreached.push('the made');
        const names = await ev(`(() => { window.wrizoFlushNow(); return JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').filter((e) => !e.deletedAt && e.importedAt).map((e) => e.pageSettings?.name ?? null); })()`);
        ok(`${tag} W8 a press on the pressed row's name lets her type it: her name is on the row, on the page drawn and on the Section made`, typing && renamed.row === 'The Harbor at Night' && renamed.head === 'The Harbor at Night' && !renamed.field && names.length === 5 && names[2] === 'The Harbor at Night', { typing, renamed, names });
        await press('[data-file-undo]', 900);
      }
    }
  }
  ok('W4 the four looks at four sizes: both states inside the window', seen.length === 16 && seen.every((s) => s.first?.open && s.first.foot && s.first.field && s.first.named && s.second?.go && s.second.sheet), seen.filter((s) => !(s.first?.open && s.first.foot && s.first.field && s.first.named && s.second?.go && s.second.sheet)).map((s) => ({ tag: s.tag, h: s.h, first: s.first, second: s.second })));
  ok('W7 "Import" and "Into <Project>" stand on one line, in every look', seen.every((s) => typeof s.head?.head === 'number' && typeof s.head.place === 'number' && Math.abs(s.head.head - s.head.place) <= 1.5), seen.map((s) => ({ tag: s.tag, h: s.h, head: s.head })));

  // words pasted, and the folder of notes in this window
  await app.emulateDpr(1, 2560, 1250);
  await boot('machina');
  await openDoor();
  await press('.wz-importwin-paste textarea', 300);
  await app.cdp('Input.insertText', { text: 'A line she brought from somewhere else.' });
  await sleep(500);
  const pasted = await ev("({ go: document.querySelector('[data-import-paste-go]')?.className ?? null, open: document.querySelector('[data-import-open]')?.className ?? null, quiet: document.querySelector('[data-import-zone]')?.hasAttribute('data-quiet') })");
  await frame('import-window-5-machina-2560-pasted');
  ok('W6 words pasted: Make the Page is the dark button by the field, and the drop place is quiet', /wz-export-go/.test(pasted.go ?? '') && /wz-export-btn/.test(pasted.open ?? '') && !/wz-export-go/.test(pasted.open ?? '') && pasted.quiet === true, pasted);
  // W10 (Fable, Dec 27: the new Page's name is a field; it starts as the title on her Title Page, else as the file's name)
  const DRAFT = path.join(TMP, 'Draft 3 FINAL (2).docx');
  fs.writeFileSync(DRAFT, H.plain());
  await boot('machina');
  await openDoor();
  await give(DRAFT);
  if (!(await until("!!document.querySelector('[data-import-window] [data-file-go]')", 'the draft read', 45000))) unreached.push('the draft');
  const nameAt = () => ev("(() => { const i = document.querySelector('[data-import-window] [data-import-name]'), w = document.querySelector('[data-import-window] [data-file-where]'); return { value: i?.value ?? null, wide: i ? Math.round(i.getBoundingClientRect().width) : 0, where: w?.textContent ?? null, open: !!document.querySelector('[data-import-window]') }; })()");
  const asFile = await nameAt();
  await press('[data-import-window] [data-import-name]', 300);
  await ev("document.querySelector('[data-import-window] [data-import-name]')?.select(); null");
  await app.cdp('Input.insertText', { text: 'Not this one' });
  await app.key('Escape');
  await sleep(400);
  const left = await nameAt();
  await press('[data-import-window] [data-import-name]', 300);
  await ev("document.querySelector('[data-import-window] [data-import-name]')?.select(); null");
  await app.cdp('Input.insertText', { text: 'Salt, the Book' });
  await sleep(300);
  await frame('import-window-7-machina-2560-named');
  await press('[data-import-window] [data-file-go]', 600);
  await until("!!document.querySelector('[data-import-window] [data-file-done]')", 'made', 45000);
  const books = await ev("(() => { window.wrizoFlushNow(); return JSON.parse(localStorage.getItem('writer-studio-projects') || '[]').filter((p) => !p.deletedAt).map((p) => p.title); })()");
  // SUPERSEDED (EXPORT, Dec 27; Fable, 3:10 am: a title typed all in capitals is offered as a title has its capitals). As it stood:
  //> ok('W10 [one window] the new Page\u2019s name is a field: it starts as the title on her Title Page, Escape gives that back without closing, and what she types is its name', asFile.value === 'THE SALT ROAD' && /^A new Page: /.test(asFile.where ?? '') && asFile.wide > 200 && left.open && left.value === 'THE SALT ROAD' && books.includes('Salt, the Book') && !books.includes('Draft 3 FINAL (2)') && !books.includes('Not this one'), { asFile, left, books });
  ok('W10 [one window] the new Page\u2019s name is a field: it starts as the title on her Title Page, Escape gives that back without closing, and what she types is its name', asFile.value === 'The Salt Road' && /^A new Page: /.test(asFile.where ?? '') && asFile.wide > 200 && left.open && left.value === 'The Salt Road' && books.includes('Salt, the Book') && !books.includes('Draft 3 FINAL (2)') && !books.includes('Not this one'), { asFile, left, books });

  await boot('machina');
  await openDoor();
  const size = () => ev("(() => { const e = document.querySelector('[data-import-window] .wz-export'); if (!e) return null; const r = e.getBoundingClientRect(); return { w: Math.round(r.width), h: Math.round(r.height) }; })()");
  const empty = await size();
  await press('[data-import-way="notes"] button', 900);
  if (!(await until("!!document.querySelector('[data-import-window] [data-folder-import] [data-folder-choose]')", 'the notes', 15000))) unreached.push('the notes');
  const inFrame = { size: await size(), one: await ev("document.querySelectorAll('.wz-export').length"), head: await ev("document.querySelector('[data-import-window] .wz-export-title')?.textContent") };
  await frame('import-window-6-machina-2560-notes');
  await press('[data-import-back]', 700);
  const backAt = await ev("({ ways: document.querySelectorAll('[data-import-way]').length, notes: !!document.querySelector('[data-folder-import]') })");
  await press('[data-file-close]', 700);
  await ev("location.hash = '#/import-notes'; null");
  if (!(await until("!!document.querySelector('[data-import-window] [data-folder-import]')", 'the notes at the old address', 15000))) unreached.push('the old address');
  await sleep(500);
  const old = await ev("({ hash: location.hash, page: !!document.querySelector('.forward-only-editor') })");
  ok('W9 the folder of notes stands in this window, from its way and from its old address over her page; the arrow goes back to the ten ways', !!empty && !!inFrame.size && inFrame.size.w === empty.w && inFrame.size.h === empty.h && inFrame.one === 1 && backAt.ways === 10 && !backAt.notes && old.hash === '#/page/here' && old.page, { empty, inFrame, backAt, old });
  ok('W11 below 680 px of height: each way\u2019s sign beside its words, its kind under its name, every name whole', low.length === 8 && low.every((s) => s.cards.length === 10 && s.cards.every((c) => c.under && c.beside && c.whole)), low.map((s) => ({ tag: s.tag, h: s.h, wrong: s.cards.filter((c) => !(c.under && c.beside && c.whole)) })).filter((s) => s.wrong.length));
  ok('W0 every page and control was reached', unreached.length === 0, unreached);

  const green = checks.every((c) => c.pass) && checks.length === NAMES.length;
  console.log(`IMPORT-WINDOW-LIVE VERIFY: ${green ? 'PASS' : 'FAIL'} (${checks.length} checks)`);
  process.exitCode = green ? 0 : 1;
});
try { fs.rmSync(TMP, { recursive: true, force: true }); } catch { /* our own scratch; leave it if the browser still holds a file */ }
