// HER EXPORT CHOICES ARE KEPT WITH THE PAGE (EXPORT; Nick, Dec 26, 2:41 am: "Yeah, keep the pages export settings saved"; Fable's eight points of 2:42 am). In the window itself; the record's rules without a
// browser: export-keep-settings-unit-dec26.mjs.
//   S1  premise: a Page that never chose opens as the Page has it, and the line beside the rows says her picks are kept
//   S2  a font, a paper and Justified: kept on the loose Page within a moment
//   S3  shut, reload, open: the same rows, "As My Pages Have It" stands, and the sheet is set her way
//   S4  the PDF and the Word file after the reload are the files of before, byte for byte
//   S5  words typed on the Page, and a Page Setting changed in the window just after a pick, keep her picks
//   S6  "As My Pages Have It": the picks are gone from the Page and stay gone after a reload; her way out stays
//   S7  a document she made: kept on the document, not on its Section, and there from another Section
//   S8  which Sections go out is not kept: after a reload all of them are ticked
//   S9  a second Page is as it was
// Run: node scripts/harness/export-keep-settings-live-dec26.mjs (from apps/desktop, after pnpm build:web; or Actions)
import fs from 'node:fs';
import path from 'node:path';

Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const J = (v) => JSON.stringify(v);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let count = 0, fails = 0;
const ok = (name, pass, detail = '') => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass ? '' : `  [${J(detail).slice(0, 900)}]`}`); };
const FRAMES = process.env.WS_FRAMES || (process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'frames') : '');
const TEXT = (c) => Array.from({ length: 9 }, (_, i) => `Part ${c}, day ${i + 1}. The ferry was late again, and nobody on the quay would say why the tide had turned so early that week.`).join('\n\n');
// a Word file's zip is stamped with the minute it was made: the two time fields of every entry are not her file's
const unstamped = (b64) => { const b = Buffer.from(b64, 'base64'); for (let i = 0; i + 16 < b.length; i += 1) { if (b.readUInt32LE(i) === 0x04034b50) b.fill(0, i + 10, i + 14); else if (b.readUInt32LE(i) === 0x02014b50) b.fill(0, i + 12, i + 16); } return b; };

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const until = (cond, label, timeout = 30000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
    const frame = async (name) => { if (!FRAMES) return; const shot = await app.cdp('Page.captureScreenshot', { format: 'png' }); const data = shot.data ?? shot.result?.data; fs.mkdirSync(FRAMES, { recursive: true }); fs.writeFileSync(path.join(FRAMES, `${name}.png`), Buffer.from(data, 'base64')); };
    const press = async (sel, wait = 800) => { const p = await ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return r.width ? { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) } : null; })()`);
      if (!p) return false; await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(wait); return true; };
    const W = '[data-export-window]';
    const spy = () => ev(`(() => { window.__blobs = []; if (window.__spied) return null; window.__spied = 1;
      HTMLAnchorElement.prototype.click = function () {}; const real = URL.createObjectURL.bind(URL); URL.createObjectURL = (b) => { if (b instanceof Blob) window.__blobs.push(b); return real(b); }; return null; })()`);
    const fresh = async (id) => {
      await ev('window.__was = 1; null'); await app.reload();
      await until(`!window.__was && typeof window.wrizoCreateJournalPage === 'function'`, 'a new document', 45000);
      await ev(`localStorage.setItem('wrizo-mode-page-${id}', 'drafting'); location.hash = '#/page/${id}'; null`);
      await until(`location.hash.includes('/page/${id}') && !!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')`, 'the page', 60000); await sleep(1200);
      await spy();
    };
    const open = async () => { await app.keyCombo('e', { shift: true }); const up = await until(`!!document.querySelector('${W} [data-export-format]')`, 'the window', 15000); await sleep(1500); return up; };
    const shut = async () => { for (const t of ['keyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type: t, key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 }); await until(`!document.querySelector('${W}')`, 'closed', 8000); await sleep(200); };
    const way = async (w) => { await press(`${W} [data-export-way="${w}"] .wz-export-pick`, 1200); };
    const pick = (row, id) => press(`${W} [data-format-row="${row}"] [data-format-pick="${id}"]`, 500);
    const rows = () => ev(`(() => { const w = document.querySelector('${W}'); if (!w) return null; const on = (r) => w.querySelector('[data-format-row="' + r + '"] [aria-checked="true"]')?.dataset.formatPick ?? null;
      return { face: w.querySelector('[data-format-face] span')?.textContent ?? '', paper: w.querySelector('[data-format-paper]')?.dataset.stock ?? '', align: on('align'), names: on('names'), back: !!w.querySelector('[data-format-back]'), note: w.querySelector('[data-format-note]')?.textContent ?? '' }; })()`);
    /** A row of the store, read after it is written out. */
    const row = (key, id) => ev(`(() => { window.wrizoFlushNow(); return (JSON.parse(localStorage.getItem('${key}') ?? '[]').find((x) => x.id === ${J(id)}) ?? null); })()`);
    const entry = (id) => row('writer-studio-journal-entries', id);
    const project = (id) => row('writer-studio-projects', id);
    const file = async (w) => { const n = await ev('window.__blobs.length'); await way(w); await press(`${W} [data-export-go]`, 300); if (!(await until(`window.__blobs.length > ${n}`, `${w} made`, 40000))) return ''; await sleep(400);
      return ev(`(async () => { const b = new Uint8Array(await window.__blobs[window.__blobs.length - 1].arrayBuffer()); let s = ''; for (let i = 0; i < b.length; i += 32768) s += String.fromCharCode(...b.subarray(i, i + 32768)); return btoa(s); })()`); };
    const sheetFace = () => ev(`(() => { const w = document.querySelector('${W} [data-export-sheet]'); if (!w) return ''; const p = w.querySelector('p') ?? w; return getComputedStyle(p).fontFamily; })()`);

    await app.emulateDpr(1, 2560, 1250);
    await app.goto('/'); await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); null");
    await app.reload(); await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 30000 });
    const doc = await ev(`(() => { const W = window, d = W.wrizoCreateDrawer('The Keeper'), p = W.wrizoCreateBinder('The Long Watch', 'essay', d.id, 'academic');
      // (loose Pages, never Journal ones: the app's one move sends unfiled Journal Pages to the Trash, and with WS_PLACE=1 it can come after this seed)
      W.wrizoCreateJournalPage({ id: 'loose', text: ${J(TEXT('one'))}, createdAt: '2026-12-26T00:00:01.000Z', origin: 'loose', source: 'page' });
      W.wrizoCreateJournalPage({ id: 'other', text: ${J(TEXT('two'))}, createdAt: '2026-12-26T00:00:02.000Z', origin: 'loose', source: 'page' });
      ['The Fog', 'The Lamp'].forEach((name, i) => { W.wrizoCreateJournalPage({ id: 'c' + (i + 1), text: ${J(TEXT('three'))}, createdAt: '2026-12-26T00:00:0' + (3 + i) + '.000Z', origin: 'project', source: 'page', projectId: p.id, orderIndex: i, pageType: 'manuscript' }); W.wrizoPatchEntry('c' + (i + 1), { pageSettings: { name } }); });
      W.wrizoFlushNow(); return p.id; })()`);
    await ev("window.wrizoTheme.set('machina'); window.machina2Clock?.('23:00'); null");

    // ---- the loose Page
    await fresh('loose');
    const before = await entry('loose'), otherWas = J(await entry('other'));
    const up = await open();
    const r1 = await rows();
    ok('S1 premise: a Page that never chose opens as the Page has it, and the line says her picks are kept', up && !r1.back && r1.paper === 'letter' && r1.note === "Kept for this Page’s files. Your Pages stay as they are." && !before.pageSettings?.export?.picks, { up, r1, before: before.pageSettings });
    // SUPERSEDED (PRESETS-B, Dec 26: Nick, the app's quotes and apostrophes are curly). As it stood:
    //> ok('S1 premise: a Page that never chose opens as the Page has it, and the line says her picks are kept', up && !r1.back && r1.paper === 'letter' && r1.note === "Kept for this Page's files. Your Pages stay as they are." && !before.pageSettings?.export?.picks, { up, r1, before: before.pageSettings });

    await press(`${W} [data-format-face]`, 700); await press(`${W} [data-format-faces] [data-format-pick="Lora"]`, 600);
    await press(`${W} [data-format-paper]`, 600); await press(`${W} [data-format-papers] [data-format-pick="a4"]`, 600);
    await pick('align', 'justify'); await sleep(1500);
    const e2 = await entry('loose'), p2 = e2.pageSettings?.export?.picks ?? {};
    const moved = Date.parse(e2.updatedAt) - Date.parse(before.updatedAt);
    // (Fable, Dec 26: the Page moves in Recent as for any change she makes to it; the store keeps its one kind of stamp)
    ok('S2 a font, a paper and Justified are kept on the loose Page within a moment', p2.face === 'Lora' && p2.align === 'justify' && p2.setup?.stock === 'a4' && moved > 0 && e2.text === before.text, { p2, moved });

    const pdf1 = await file('pdf'), word1 = await file('docx');
    await way('pdf');
    await shut();
    await fresh('loose');
    const up3 = await open();
    const r3 = await rows();
    await way('docx'); await sleep(1500);
    const set3 = await sheetFace();
    await frame('keep-settings-2560');
    ok('S3 shut, reload, open: the same rows, "As My Pages Have It" stands, and the sheet is set her way', up3 && r3.face === 'Lora' && r3.paper === 'a4' && r3.align === 'justify' && r3.back && /Lora/i.test(set3), { up3, r3, set3 });

    await app.emulateDpr(1, 1366, 768); await sleep(900);
    await frame('keep-settings-1366');
    await app.emulateDpr(1, 2560, 1250); await sleep(900);

    const pdf2 = await file('pdf'), word2 = await file('docx');
    ok('S4 the PDF and the Word file after the reload are the files of before, byte for byte', !!pdf1 && pdf1 === pdf2 && !!word1 && unstamped(word1).equals(unstamped(word2)), { pdf: [pdf1.length, pdf2.length, pdf1 === pdf2], word: [word1.length, word2.length] });

    // a Page Setting in the window just after a pick: the setting is written from her Page as it is then
    // (Fable: a Page of one Section prints no Section name, so its window has no Capitals row; her paragraphs are the pick)
    await pick('paras', 'indent');
    const zone = `${W} [data-export-setup] [role="switch"]`;
    const was5 = J((await entry('loose')).pageSettings);
    const has = await press(zone, 1500);
    const e5 = await entry('loose');
    await shut();
    await app.mouseMove(1280, 600); await press('.forward-only-editor', 500);
    await app.typeKeys('xyz');
    await sleep(2500);
    await fresh('loose');
    const e6 = await entry('loose');
    ok('S5 a Page Setting changed just after a pick, and words typed on the Page, keep her picks', has && J(e5.pageSettings) !== was5 && e5.pageSettings?.export?.picks?.paras === 'indent' && e5.pageSettings?.export?.picks?.face === 'Lora' && e6.text !== before.text && e6.pageSettings?.export?.picks?.face === 'Lora' && e6.pageSettings?.export?.picks?.paras === 'indent', { has, changed: J(e5.pageSettings) !== was5, p5: e5.pageSettings?.export, p6: e6.pageSettings?.export, typed: e6.text !== before.text });

    await open();
    await press(`${W} [data-format-back]`, 1600);
    const r7 = await rows(), e7 = await entry('loose');
    await shut(); await fresh('loose'); await open();
    const r8 = await rows();
    ok('S6 "As My Pages Have It": the picks are gone from the Page and stay gone after a reload; her way out stays', !r7.back && !e7.pageSettings?.export?.picks && !!e7.pageSettings?.export?.last && !r8.back && r8.paper === 'letter' && r8.face !== 'Lora', { r7, export7: e7.pageSettings?.export, r8 });
    await shut();

    // ---- the document she made
    await fresh('c1');
    await open();
    await pick('names', 'center');
    await press(`${W} [data-format-paper]`, 600); await press(`${W} [data-format-papers] [data-format-pick="a4"]`, 600);
    await sleep(1500);
    const d1 = await project(doc), s1 = await entry('c1');
    // one Section left out, this time only
    const boxes = `${W} [data-export-part] input[type="checkbox"]`;
    await press(`${W} [data-export-part="c2"] input`, 900);
    const left = await ev(`[...document.querySelectorAll('${boxes}')].filter((b) => !b.checked).length`);
    await shut();
    await fresh('c2');
    await open();
    const r9 = await rows();
    ok('S7 a document she made: kept on the document, not on its Section, and there from another Section', d1.docSettings?.export?.picks?.names === 'center' && d1.docSettings?.export?.picks?.setup?.stock === 'a4' && !s1.pageSettings?.export?.picks && r9.names === 'center' && r9.paper === 'a4' && r9.back, { doc: d1.docSettings, section: s1.pageSettings, r9 });
    const all = await ev(`(() => { const b = [...document.querySelectorAll('${boxes}')]; return { n: b.length, off: b.filter((x) => !x.checked).length }; })()`);
    ok('S8 which Sections go out is not kept: after a reload all of them are ticked', left === 1 && all.n >= 2 && all.off === 0 && !/c2/.test(J(d1.docSettings?.export ?? {})), { left, all });
    await shut();

    ok('S9 a second Page is as it was', J(await entry('other')) === otherWas, { was: otherWas.slice(0, 300), now: J(await entry('other')).slice(0, 300) });
  });
} catch (e) { ok('the run ended', false, String((e && e.stack) || e).slice(0, 600)); }
console.log(`EXPORT-KEEP-SETTINGS-LIVE-DEC26 VERIFY: ${fails || count !== 9 ? 'FAIL' : 'PASS'} - ${count - fails} of ${count}`);
process.exitCode = fails || count !== 9 ? 1 : 0;
