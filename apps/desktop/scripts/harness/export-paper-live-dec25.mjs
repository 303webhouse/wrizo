// THE FILE'S PAPER, IN THE APP (EXPORT, Dec 25; Fable, Dec 25, 11:02 pm: L123). The rules of the files, without a browser: export-paper-dec25.mjs.
// The Export window's Paper row, Letter or A4, for the file being made and nothing else.
//   PL1 premise: the window's Word way opens with Paper on Letter, its sheet in Letter's shape
//   PL2 A4 pressed: the sheet takes A4's shape
//   PL3 Export Word writes A4
//   PL4 the PDF way keeps the pick: its pictured page is A4, and the file's pages are A4
//   PL5 Print draws A4 pages and tells the printer A4
//   PL6 the window closed, to the Desk and back, no reload: the A4 she picked is kept (Nick, Dec 26), and "As My Pages Have It" gives Letter again
//   PL7 This Project (two Docs in one Project): the same row; A4 gives an A4 picture and A4 files
//   PL8 to the Desk and back, no reload: This Project again, on Letter, and A4 works again (the window's part is loaded late)
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1', WS_RAIL_GROWS: '1' });
import fs from 'node:fs';
import path from 'node:path';
const { withHarness } = await import('../runtime-verify.mjs');
const J = (v) => JSON.stringify(v), sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${J(got).slice(0, 900)}`}`); };
const FRAMES = process.env.WS_FRAMES || (process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'frames') : '');
const TEXT = Array.from({ length: 3 }, () => 'Lighthouse keepers in the nineteenth century were paid badly and watched closely, yet many of them stayed for decades at their posts.').join('\n\n');
const LETTER = 792 / 612, A4 = 841.89 / 595.28;

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const until = (cond, label, timeout = 30000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
    const frame = async (name) => { if (!FRAMES) return; const shot = await app.cdp('Page.captureScreenshot', { format: 'png' }); const data = shot.data ?? shot.result?.data; fs.mkdirSync(FRAMES, { recursive: true }); fs.writeFileSync(path.join(FRAMES, `${name}.png`), Buffer.from(data, 'base64')); };
    const press = async (sel, wait = 800) => { const p = await ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return r.width ? { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) } : null; })()`); if (!p) return false; await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(wait); return true; };
    await app.emulateDpr(1, 2560, 1250);
    await app.goto('/'); await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); null");
    await app.reload(); await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 30000 });
    await ev(`(() => { window.wrizoCreateJournalPage({ id: 'paper', text: ${J(TEXT)}, createdAt: '2026-12-25T00:00:00.000Z', source: 'page', origin: 'loose' }); return window.wrizoFlushNow(); })()`);
    await app.reload(); await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'a new document', timeout: 30000 });
    const there = () => until("location.hash.includes('paper') && !!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", 'the page', 60000);
    await ev("localStorage.setItem('wrizo-mode-page-paper', 'drafting'); location.hash = '#/page/paper'; null"); await there(); await sleep(1500);

    const W = '[data-export-window]';
    const open = async (way) => {
      if (!(await ev(`!!document.querySelector('${W}')`))) { await app.keyCombo('e', { shift: true }); await sleep(900); }
      await until(`!!document.querySelector('${W} [data-export-way="${way}"]')`, 'the window', 10000);
      await press(`${W} [data-export-way="${way}"] .wz-export-pick`, 800);
      // SUPERSEDED (EXPORT, Dec 26; Fable, 12:14 am: "The Paper row becomes a list"): the sizes are read on the list's door and picked in the list. The old line is kept verbatim (//>) with its successor.
      //> return until(`!!document.querySelector('${W} [data-format-row="paper"] [data-format-pick="a4"]') && !!document.querySelector('${W} [data-export-sheet="${way}"]')`, `the Paper row and the ${way} sheet`, 15000);
      return until(`!!document.querySelector('${W} [data-format-paper]') && !!document.querySelector('${W} [data-export-sheet="${way}"]')`, `the Paper row and the ${way} sheet`, 15000);
    };
    // (the same: the door says what is picked. The old line, out here: inside the page script its own backtick would end the script)
    //> return { on: row?.querySelector('[aria-checked="true"]')?.getAttribute('data-format-pick') ?? null, ratio: r && r.width ? +(r.height / r.width).toFixed(3) : null, box: s?.getAttribute('viewBox') ?? null }; })()`);
    const now = (way) => ev(`(() => { const row = document.querySelector('${W} [data-format-row="paper"]'), s = document.querySelector('${W} [data-export-sheet="${way}"]'), r = s?.getBoundingClientRect();
      return { on: row?.querySelector('[data-format-paper]')?.getAttribute('data-stock') ?? null, ratio: r && r.width ? +(r.height / r.width).toFixed(3) : null, box: s?.getAttribute('viewBox') ?? null }; })()`);
    const shaped = (way, ratio) => until(`(() => { const r = document.querySelector('${W} [data-export-sheet="${way}"]')?.getBoundingClientRect(); return !!r && r.width > 0 && Math.abs(r.height / r.width - ${ratio}) < 0.012; })()`, `the ${way} sheet's shape`, 15000);
    const file = async () => {
      await ev(`(() => { window.__blobs = []; if (window.__spied) return null; window.__spied = 1; HTMLAnchorElement.prototype.click = function () {}; const real = URL.createObjectURL.bind(URL); URL.createObjectURL = (b) => { const u = real(b); if (b instanceof Blob) window.__blobs.push(b); return u; }; return null; })()`);
      await press(`${W} [data-export-go]`, 400);
      if (!(await until('window.__blobs.some((b) => b.size > 1000)', 'the file'))) return '';
      // (the zip's parts and the PDF's page boxes are written uncompressed: they read as they stand)
      return ev("(async () => { const a = new Uint8Array(await window.__blobs.filter((x) => x.size > 1000).pop().arrayBuffer()); let s = ''; for (let i = 0; i < a.length; i += 32768) s += String.fromCharCode(...a.subarray(i, i + 32768)); return [...new Set(s.match(/<w:pgSz [^>]*\\/>|MediaBox \\[[^\\]]*\\]/g) ?? [])].join(' | '); })()");
    };
    const close = async () => { for (const t of ['keyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type: t, key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 }); await until(`!document.querySelector('${W}')`, 'closed', 5000); };
    const a4Word = (s) => s.includes('w:w="11906" w:h="16838"') && !s.includes('w:w="12240"');

    const opened = await open('docx'); await sleep(1000);
    const p1 = await now('docx');
    ok('PL1 premise: the window\'s Word way opens with Paper on Letter, its sheet in Letter\'s shape', opened && p1.on === 'letter' && Math.abs(p1.ratio - LETTER) < 0.012, p1);
    // (the same: A4 is picked in the list)
    //> await press(`${W} [data-format-row="paper"] [data-format-pick="a4"]`, 600);
    await press(`${W} [data-format-paper]`, 500); await press(`${W} [data-format-papers] [data-format-pick="a4"]`, 600);
    const tall = await shaped('docx', A4), p2 = await now('docx');
    ok('PL2 A4 pressed: the sheet takes A4\'s shape', tall && p2.on === 'a4', p2);
    await frame('paper-a4-word-2560');
    const w = await file();
    ok('PL3 Export Word writes A4', a4Word(w), w);
    const inPdf = await open('pdf'), tallPdf = await shaped('pdf', A4);
    await until(`document.querySelector('${W} [data-export-sheet="pdf"]')?.getAttribute('viewBox') === '0 0 595.28 841.89'`, 'the pictured page', 15000);
    const p4 = await now('pdf');
    await frame('paper-a4-pdf-2560');
    const f4 = await file();
    ok('PL4 the PDF way keeps the pick: its pictured page is A4, and the file\'s pages are A4', inPdf && tallPdf && p4.on === 'a4' && p4.box === '0 0 595.28 841.89' && f4 === 'MediaBox [0 0 595.28 841.89]', { p4, f4 });
    await app.emulateDpr(1, 1366, 768); await sleep(900); await frame('paper-a4-pdf-1366'); await app.emulateDpr(1, 2560, 1250); await sleep(600);
    // the print window is stood in for, so that the drawn frame stays to be read
    await ev(`(() => { window.__printed = 0; new MutationObserver((ms) => { for (const m of ms) for (const n of m.addedNodes) if (n.nodeName === 'IFRAME' && n.hasAttribute('data-print-frame')) n.contentWindow.print = () => { window.__printed += 1; }; }).observe(document.body, { childList: true }); return null; })()`);
    await press(`${W} [data-export-print]`, 400);
    const printed = await until('window.__printed > 0', 'the print window', 30000);
    const f5 = await ev(`(() => { const d = document.querySelector('iframe[data-print-frame]')?.contentDocument; if (!d) return null; return { rules: (d.querySelector('style')?.textContent ?? '').split('\\n').slice(0, 3).join(' '), boxes: [...new Set([...d.querySelectorAll('svg')].map((s) => s.getAttribute('viewBox')))] }; })()`);
    ok('PL5 Print draws A4 pages and tells the printer A4', printed && !!f5 && f5.rules.includes('size:A4') && f5.rules.includes('width:210mm') && f5.boxes.join() === '0 0 595.28 841.89', f5);
    await close();
    await ev("location.hash = '#/'; null"); await sleep(2000);
    await ev("location.hash = '#/page/paper'; null"); await there(); await sleep(1500);
    const again = await open('docx'); await sleep(1000);
    const p6 = await now('docx'), w6 = await file();
    // SUPERSEDED (Nick, Dec 26, 2:41 am: her export picks are kept with the Page), the old line verbatim:
    //   ok('PL6 closed, to the Desk and back, no reload: Letter again (nothing is kept), and the file is Letter', again && p6.on === 'letter' && Math.abs(p6.ratio - LETTER) < 0.012 && w6.includes('w:w="12240" w:h="15840"') && !w6.includes('11906'), { p6, w6 });
    await press(W + ' [data-format-back]', 600);
    await shaped('docx', LETTER);
    const p6b = await now('docx'), w6b = await file();
    ok('PL6 closed, to the Desk and back, no reload: the A4 she picked is kept, and the file is A4; "As My Pages Have It" gives Letter again', again && p6.on === 'a4' && a4Word(w6) && p6b.on === 'letter' && Math.abs(p6b.ratio - LETTER) < 0.012 && w6b.includes('w:w="12240" w:h="15840"') && !w6b.includes('11906'), { p6, w6, p6b, w6b });
    await close();
    await ev(`(() => { const W = window, d = W.wrizoCreateDrawer('The Keeper'); ['Nights', 'Mornings'].forEach((name, i) => { const b = W.wrizoCreateBinder(name, 'essay', d.id, 'academic'), id = 'pr' + i; W.wrizoCreateJournalPage({ id, text: ${J(TEXT)}, source: 'page', origin: 'project', createdAt: '2026-12-25T00:00:0' + (2 + i) + '.000Z' }); W.wrizoPatchEntry(id, { projectId: b.id, pageType: 'manuscript', orderIndex: 0 }); }); return W.wrizoFlushNow(); })()`);
    const inProject = async () => {
      await ev("localStorage.setItem('wrizo-mode-page-pr0', 'drafting'); location.hash = '#/page/pr0'; null");
      await until("location.hash.includes('pr0') && !!document.querySelector('.forward-only-editor')", 'its page', 30000); await sleep(1500);
      await app.keyCombo('e', { shift: true }); await sleep(900);
      await until(`!!document.querySelector('${W} [data-export-scope-pick="project"]')`, 'This Project', 10000);
      await press(`${W} [data-export-scope-pick="project"]`, 1500);
      await until(`!!document.querySelector('${W} [data-export-project] [data-format-row="paper"], ${W} [data-format-row="paper"]')`, 'its Paper row', 15000);
    };
    const way = async (w) => { await press(`${W} [data-export-way="${w}"] .wz-export-pick`, 800); await until(`!!document.querySelector('${W} [data-export-sheet="${w}"]')`, `the ${w} sheet`, 15000); };
    await inProject(); await way('docx');
    const q1 = await now('docx');
    // (the same: A4 is picked in the list)
    //> await press(`${W} [data-format-row="paper"] [data-format-pick="a4"]`, 600);
    await press(`${W} [data-format-paper]`, 500); await press(`${W} [data-format-papers] [data-format-pick="a4"]`, 600);
    const qTall = await shaped('docx', A4), qw = await file();
    await way('pdf'); await shaped('pdf', A4); await sleep(600);
    const q4 = await now('pdf'), qf = await file();
    await frame('paper-a4-project-2560');
    ok('PL7 This Project: the same Paper row; A4 gives an A4 picture and A4 files', q1.on === 'letter' && qTall && a4Word(qw) && q4.box === '0 0 595.28 841.89' && qf === 'MediaBox [0 0 595.28 841.89]', { q1, qw, q4, qf });
    await close();
    await ev("location.hash = '#/'; null"); await sleep(2000);
    await inProject(); await way('docx');
    const r1 = await now('docx');
    // (the same: A4 is picked in the list)
    //> await press(`${W} [data-format-row="paper"] [data-format-pick="a4"]`, 600);
    await press(`${W} [data-format-paper]`, 500); await press(`${W} [data-format-papers] [data-format-pick="a4"]`, 600);
    const rTall = await shaped('docx', A4), rw = await file();
    ok('PL8 to the Desk and back, no reload: This Project again on Letter, and A4 works again', r1.on === 'letter' && Math.abs(r1.ratio - LETTER) < 0.012 && rTall && a4Word(rw), { r1, rw });
  });
} catch (e) { ok('the run ended', false, String(e).slice(0, 300)); }
console.log(`EXPORT-PAPER-LIVE-DEC25 VERIFY: ${fails || count !== 8 ? 'FAIL' : 'PASS'} - ${count - fails} of ${count}`);
process.exitCode = fails || count !== 8 ? 1 : 0;
