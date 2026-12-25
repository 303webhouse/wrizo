// SCRIPT batch 3, item 12: A SCREENPLAY LEAVES AS FOUNTAIN AND .FDX, FROM PUBLISH, BESIDE THE PDF. Seeded through the app's own seams, the real buttons pressed with a real mouse,
// the real files read from disk. The exact text of each format is script-export-unit's; here is what a writer does.
//   BTN     Publish has "Fountain" and "Final Draft (.fdx)" beside the PDF
//   FTN     "Fountain" saves one .fountain named for the Project: the Title Page, then every screenplay Section in order, prose left out, with what she typed a moment before
//   FDX     "Final Draft (.fdx)" saves one .fdx the browser reads as XML, one paragraph per line, each with its type
//   ALONE   a screenplay page outside a Project exports itself
//   SAVED   (control) exporting changes nothing she has saved
//
// Run (repo root; the Actions harness, or a box turn):  node apps/desktop/scripts/harness/script-export.mjs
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

// which saved rows differ between two readings, and in which fields
const diffRows = (a, b) => { try { const A = JSON.parse(a), B = JSON.parse(b); return A.map((r, i) => [r[0], ['updatedAt', 'text', 'script'].filter((_, k) => JSON.stringify(r[k + 1]) !== JSON.stringify(B[i]?.[k + 1]))]).filter((x) => x[1].length); } catch { return null; } };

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
    await sleep(900);
  };
  // after typing the toolbar is receded: she moves the pointer up onto it, it comes back, and then she presses
  const wake = async () => {
    const p = await app.evalJs(`(() => { const e = document.querySelector('[data-mode-key="publish"]'); if (!e) return null; const r = e.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()`);
    if (!p) return;
    for (const [dx, dy] of [[-300, 200], [-60, 20], [-8, 4], [0, 0]]) { await app.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: p.x + dx, y: p.y + dy, buttons: 0, pointerType: 'mouse' }); await sleep(120); }
    await app.waitFor(`!!document.querySelector('.desk-frame-host[data-chrome-receded="false"]')`, { label: 'the toolbar back', timeout: 4000 }).catch(() => {});
    await sleep(300);
  };
  // press Publish then the button; wait for one finished file whose size holds across two reads
  const download = async (sel) => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'script-export-'));
    await app.enableDownloads(dir);
    await wake();
    const tab = await press('[data-mode-key="publish"]');
    // SUPERSEDED (EXPORT, Dec 23: in Machina the four PDF, Fountain and .fdx buttons in Publish are one Export button and the Export window). As it stood, verbatim:
    // await app.waitFor(`!!document.querySelector(${q(sel)})`, { label: sel, timeout: 4000 }).catch(() => {});
    // const pressed = tab && await press(sel);
    // The same file the new way: Publish's one Export, then the way's own arrow.
    const arrow = `[data-export-quick="${sel.replace('.publish-', '')}"]`;
    // SUPERSEDED (EXPORT; Fable, Dec 25, the way out: Publish opens the window straight), the old lines verbatim:
    // await app.waitFor("!!document.querySelector('.sprint-modal [data-script-export]')", { label: 'Publish', timeout: 4000 }).catch(() => {});
    // const opened = tab && await press('.sprint-modal [data-script-export]');
    await app.waitFor("!!document.querySelector('[data-export-window]')", { label: 'the window from Publish', timeout: 8000 }).catch(() => {});
    const opened = tab && await app.evalJs("!!document.querySelector('[data-export-window]')");
    await app.waitFor(`!!document.querySelector(${q(arrow)})`, { label: arrow, timeout: 8000 }).catch(() => {});
    const pressed = opened && await press(arrow);
    let file = null;
    const deadline = Date.now() + 7000;
    while (pressed && !file && Date.now() < deadline) {
      await sleep(80);
      const names = fs.readdirSync(dir).filter((n) => !n.endsWith('.crdownload'));
      if (names.length === 1) {
        const a = fs.statSync(path.join(dir, names[0])).size;
        await sleep(60);
        if (a > 0 && a === fs.statSync(path.join(dir, names[0])).size) file = { name: names[0], text: fs.readFileSync(path.join(dir, names[0]), 'utf8') };
      }
    }
    const files = fs.readdirSync(dir).length;
    await app.evalJs("document.querySelector('[data-export-close]')?.click(); null");   // the window first, then Publish under it
    await app.evalJs("document.querySelector('.sprint-modal-backdrop')?.click(); null");
    await sleep(200);
    return { pressed, files, name: file?.name ?? null, text: file?.text ?? '' };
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
    const script = (id, els, extra) => { page(id, els.map((e) => e.text).join('\\n\\n'), { pageType: 'script', ...extra }); W.wrizoPatchEntry(id, { script: { v: 1, scenes: [{ id: els[0].id, heading: els[0], body: els.slice(1) }] } }); };
    const work = W.wrizoCreateDrawer('Work');
    const ferry = W.wrizoCreateProject('Late Ferry'); W.wrizoSetProjectDrawer(ferry.id, work.id);
    script('act2', [el('h2', 'scene', 'ext. slipway - dawn'), el('c2', 'character', 'mara'), el('d2', 'dialogue', 'There you are.')], { projectId: ferry.id, orderIndex: 2 });
    script('act1', [el('h1', 'scene', 'int. ferry office - night'), el('a1', 'action', 'The clock says late.')], { projectId: ferry.id, orderIndex: 1 });
    page('title', '>> \\n\\n>< The Late Ferry\\n>< by\\n>< Ada Marsh', { projectId: ferry.id, orderIndex: 0 });
    W.wrizoPatchEntry('title', { pageSettings: { template: 'title' } });
    page('notes', 'Private notes about the harbour master.', { projectId: ferry.id, orderIndex: 3 });
    script('solo', [el('h3', 'scene', 'int. shed - day'), el('a3', 'action', 'A short one.')], {});
    W.wrizoFlushNow();
    return null;
  })()`);
  const stored = () => app.evalJs("window.wrizoFlushNow(); JSON.stringify((JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]')).filter((e) => ['act1','act2','title','notes','solo'].includes(e.id)).map((e) => [e.id, e.updatedAt, e.text, e.script ?? null]).sort())");

  // she types at the end of Act Two's last line, and asks for the file at once
  await openPage('act2');
  await app.evalJs(`(() => { const all = [...document.querySelectorAll('.script-sheet .script-el')]; const last = all[all.length - 1]; last.click(); return null; })()`);
  await sleep(300);
  await app.evalJs(`(() => { const a = document.activeElement; if (a && a.isContentEditable) { const r = document.createRange(); r.selectNodeContents(a); r.collapse(false); const s = getSelection(); s.removeAllRanges(); s.addRange(r); } return null; })()`);
  await app.cdp('Input.insertText', { text: ' Late.' });
  await sleep(100);
  await wake();
  await press('[data-mode-key="publish"]');
  // SUPERSEDED (EXPORT, Dec 23: in Machina the four PDF, Fountain and .fdx buttons in Publish are one Export button and the Export window). As it stood, verbatim:
  // await app.waitFor("!!document.querySelector('.sprint-modal .publish-pdf-page')", { label: 'Publish', timeout: 4000 }).catch(() => {});
  // const buttons = await app.evalJs("[...document.querySelectorAll('.sprint-modal button')].map((b) => b.textContent.trim())");
  // await app.evalJs("document.querySelector('.sprint-modal-backdrop')?.click(); null");
  // await sleep(200);
  // const at = (label) => (buttons || []).indexOf(label);
  // ok('BTN: Publish has "Fountain" and "Final Draft (.fdx)" beside the PDF', at('Fountain') > -1 && at('Final Draft (.fdx)') === at('Fountain') + 1 && at('Fountain') > at('PDF, Whole Script'), buttons);
  // SUPERSEDED (EXPORT; Fable, Dec 25, the way out), the old lines verbatim:
  // await app.waitFor("!!document.querySelector('.sprint-modal [data-script-export]')", { label: 'Publish', timeout: 4000 }).catch(() => {});
  // await press('.sprint-modal [data-script-export]');
  await app.waitFor("!!document.querySelector('[data-export-quick=\"fdx\"]')", { label: 'the Export window', timeout: 8000 }).catch(() => {});
  const cards = await app.evalJs("[...document.querySelectorAll('[data-export-way] .wz-export-name')].map((b) => b.textContent.trim())");
  await app.evalJs("document.querySelector('[data-export-close]')?.click(); document.querySelector('.sprint-modal-backdrop')?.click(); null");
  await sleep(200);
  // SUPERSEDED (EXPORT; Fable, Dec 25, the way out: Publish is the window itself), the old name verbatim: 'BTN-W: Publish has one Export, whose window offers Fountain and Final Draft beside the two PDFs'
  ok('BTN-W: Publish opens the window, which offers Fountain and Final Draft beside the two PDFs', JSON.stringify(cards) === JSON.stringify(['PDF · This Page', 'PDF · Whole Script', 'Fountain', 'Final Draft']), cards);

  const ftn = await download('.publish-fountain');
  ok('FTN: one .fountain named for the Project: Title Page, every screenplay Section in order, no prose, her last words in it',
    ftn.files === 1 && ftn.name === 'Late Ferry.fountain' && ftn.text === 'Title: The Late Ferry\nCredit: by\nAuthor: Ada Marsh\n\nINT. FERRY OFFICE - NIGHT\n\nThe clock says late.\n\nEXT. SLIPWAY - DAWN\n\nMARA\nThere you are. Late.\n',
    { name: ftn.name, files: ftn.files, text: ftn.text });

  const before = await stored();
  const fdx = await download('.publish-fdx');
  const read = await app.evalJs(`(() => { const d = new DOMParser().parseFromString(${q(fdx.text)}, 'application/xml'); return { broken: !!d.querySelector('parsererror'), root: d.documentElement.nodeName, type: d.documentElement.getAttribute('DocumentType'),
    lines: [...d.querySelectorAll('FinalDraft > Content > Paragraph')].map((p) => [p.getAttribute('Type'), p.textContent.trim()]) }; })()`);
  ok('FDX: one .fdx the browser reads as XML, one paragraph per line with its type', fdx.files === 1 && fdx.name === 'Late Ferry.fdx' && !!read && !read.broken && read.root === 'FinalDraft' && read.type === 'Script'
    && JSON.stringify(read.lines) === JSON.stringify([['Scene Heading', 'INT. FERRY OFFICE - NIGHT'], ['Action', 'The clock says late.'], ['Scene Heading', 'EXT. SLIPWAY - DAWN'], ['Character', 'MARA'], ['Dialogue', 'There you are. Late.']]),
    { name: fdx.name, read });
  const after = await stored();
  // PARKED (SUPERSEDED, Dec 1): it compared two readings without asking that either found her rows, and the key it read does not exist, so both were [] and it could not fail. The old line, verbatim:
  //   ok('SAVED (control): exporting changes nothing she has saved', !!before && before === after, { same: before === after, length: before?.length });
  const found = ['act1', 'act2', 'title', 'notes', 'solo'].every((id) => (before || '').includes(`["${id}",`));
  ok('SAVED (control): exporting changes nothing she has saved', found && before === after, { found, same: before === after, length: before?.length, changed: diffRows(before, after) });

  await openPage('solo');
  const solo = await download('.publish-fountain');
  ok('ALONE: a screenplay page outside a Project exports itself', solo.files === 1 && /\.fountain$/.test(solo.name ?? '') && solo.text === 'INT. SHED - DAY\n\nA short one.\n', { name: solo.name, text: solo.text });

  return checks;
});

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  [${String(c.detail).slice(0, 700)}]`}`);
const passed = checks.filter((c) => c.pass).length;
const EXPECTED = 5;
const counted = checks.length === EXPECTED;
if (!counted) console.log(`COUNT: ${checks.length} checks ran, ${EXPECTED} expected`);
console.log(passed === checks.length && counted ? `\nSCRIPT-EXPORT VERIFY: PASS (${checks.length} checks)` : `\nSCRIPT-EXPORT VERIFY: FAIL - ${checks.length - passed}/${checks.length} failed`);
process.exit(passed === checks.length && counted ? 0 : 1);
