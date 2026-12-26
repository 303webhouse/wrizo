// A BOOK'S OWN PAPER, ON THE SCREEN (EXPORT, L123; Fable, Dec 26: "The Paper row becomes a list... The window's picture shows two pages side by side for these sizes. Beside the row, one line,
// only for these: 'For a printed book.'"). The rules of the files, without a browser: export-book-paper-unit-dec26.mjs.
//   L1  premise: the PDF way with Paper on Letter: one sheet, no line beside it
//   L2  Paper opens a list of five; 6 × 9 picked: the list shuts, the door says it, "For a printed book." beside
//   L2b the list reads in the window's own face, as its door does (a list's buttons take the browser's face unless they ask for the window's)
//   L3  the picture opens as the book: page 1 alone on the right of a spread; the next view is pages 2 and 3, side by side
//   L4  the pictured words stand inside the wide inside edge: from .6 in on the left page, from .625 in on the right
//   L5  Export PDF is 6 × 9 on every page; Print draws them and tells the printer 6 × 9
//   L6  the Word way: the first page beside a blank one; Export Word writes 6 × 9 with facing pages
//   L7  closed, to the Desk and back, no reload: her 6 × 9 is kept; "As My Pages Have It" gives Letter and one sheet; 5 × 8 picked gives its spread
//   L8  This Project: the same list; 5.5 × 8.5 gives a spread and its files
// Run: node scripts/harness/export-book-paper-live-dec26.mjs (from apps/desktop, after pnpm build:web; or Actions)
import fs from 'node:fs';
import path from 'node:path';

Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const J = (v) => JSON.stringify(v);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let count = 0, fails = 0;
const ok = (name, pass, detail = '') => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass ? '' : `  [${J(detail).slice(0, 900)}]`}`); };
const FRAMES = process.env.WS_FRAMES || (process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'frames') : '');
const TEXT = Array.from({ length: 60 }, (_, i) => `Day ${i + 1}. The ferry was late again, and nobody on the quay would say why the tide had turned so early that week.`).join('\n\n');

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const until = (cond, label, timeout = 30000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
    const frame = async (name) => { if (!FRAMES) return; const shot = await app.cdp('Page.captureScreenshot', { format: 'png' }); const data = shot.data ?? shot.result?.data; fs.mkdirSync(FRAMES, { recursive: true }); fs.writeFileSync(path.join(FRAMES, `${name}.png`), Buffer.from(data, 'base64')); };
    const press = async (sel, wait = 800) => { const p = await ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return r.width ? { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) } : null; })()`);
      if (!p) return false; await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(wait); return true; };

    await app.emulateDpr(1, 2560, 1250);
    await app.goto('/'); await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); null");
    await app.reload(); await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 30000 });
    await ev(`(() => { const W = window, d = W.wrizoCreateDrawer('The Keeper'), p = W.wrizoCreateBinder('Nights', 'essay', d.id, 'academic'), q = W.wrizoCreateBinder('Mornings', 'essay', d.id, 'academic');
      W.wrizoCreateJournalPage({ id: 'bk', text: ${J(TEXT)}, createdAt: '2026-12-26T00:00:00.000Z', origin: 'project', source: 'page', projectId: p.id, pageType: 'manuscript' });
      W.wrizoCreateJournalPage({ id: 'bk2', text: 'The harbor keeps its own hours.', createdAt: '2026-12-26T00:00:01.000Z', origin: 'project', source: 'page', projectId: q.id, pageType: 'manuscript' });
      return W.wrizoFlushNow(); })()`);
    await ev("window.wrizoTheme.set('machina'); window.machina2Clock?.('23:00'); null");
    await app.reload(); await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'a new document', timeout: 30000 });
    const there = () => until("location.hash.includes('/page/bk') && !!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", 'the page', 60000);
    await ev("localStorage.setItem('wrizo-mode-page-bk', 'drafting'); location.hash = '#/page/bk'; null"); await there(); await sleep(1500);

    const W = '[data-export-window]';
    const open = async (way = 'pdf') => {
      if (!(await ev(`!!document.querySelector('${W}')`))) { await app.keyCombo('e', { shift: true }); await sleep(900); }
      await until(`!!document.querySelector('${W} [data-export-way="${way}"]')`, 'the window', 10000);
      await press(`${W} [data-export-way="${way}"] .wz-export-pick`, 800);
      return until(`!!document.querySelector('${W} [data-format-paper]') && !!document.querySelector('${W} [data-export-sheet="${way}"]')`, 'its rows and sheet', 20000);
    };
    const now = () => ev(`(() => { const w = document.querySelector('${W}'), door = w.querySelector('[data-format-paper]'), spread = w.querySelector('[data-export-spread]');
      const sheets = spread ? [...spread.children].map((s) => { const r = s.getBoundingClientRect(), box = s.getAttribute('viewBox'); return { blank: s.hasAttribute('data-export-blank'), box, l: r.left, t: r.top, w: r.width, h: r.height }; }) : [];
      return { stock: door?.getAttribute('data-stock') ?? null, said: door?.textContent?.replace('▾', '').trim() ?? null, line: w.querySelector('[data-format-printed]')?.textContent ?? null, open: !!w.querySelector('[data-format-papers]'),
        spread: sheets, sheets: w.querySelectorAll('[data-export-sheet]').length, pager: w.querySelector('[data-export-pager] span')?.textContent ?? null }; })()`);
    const pick = async (s) => { await press(`${W} [data-format-paper]`, 600); await press(`${W} [data-format-papers] [data-format-pick="${s}"]`, 900); };
    const step = async (dir) => { await press(`${W} [data-export-pager] button:${dir > 0 ? 'last' : 'first'}-of-type`, 700); };
    const made = async (type) => {
      await ev(`(() => { window.__blobs = []; if (window.__spied) return null; window.__spied = 1; HTMLAnchorElement.prototype.click = function () {}; const real = URL.createObjectURL.bind(URL); URL.createObjectURL = (b) => { const u = real(b); if (b instanceof Blob) window.__blobs.push(b); return u; }; return null; })()`);
      await press(`${W} [data-export-go]`, 400);
      if (!(await until(`window.__blobs.some((b) => b.size > 1000 && b.type.includes(${J(type)}))`, 'the file', 30000))) return '';
      // (the zip's parts and the PDF's page boxes are written uncompressed: they read as they stand)
      return ev(`(async () => { const a = new Uint8Array(await window.__blobs.filter((x) => x.size > 1000).pop().arrayBuffer()); let s = ''; for (let i = 0; i < a.length; i += 32768) s += String.fromCharCode(...a.subarray(i, i + 32768)); return [...new Set(s.match(/<w:pgSz [^>]*\\/>|<w:mirrorMargins\\/>|MediaBox \\[[^\\]]*\\]/g) ?? [])].sort().join(' '); })()`);
    };
    const close = async () => { for (const t of ['keyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type: t, key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 }); await until(`!document.querySelector('${W}')`, 'closed', 5000); };
    const two = (v, box) => v.spread.length === 2 && v.spread.every((s) => s.box === box && s.w > 100 && Math.abs(s.h / s.w - Number(box.split(' ')[3]) / Number(box.split(' ')[2])) < 0.012) && Math.abs(v.spread[0].t - v.spread[1].t) < 2 && v.spread[1].l >= v.spread[0].l + v.spread[0].w - 1;

    const opened = await open(); await sleep(1500);
    const p1 = await now();
    ok('L1 premise: the PDF way with Paper on Letter: one sheet, no line beside it', opened && p1.stock === 'letter' && p1.said === 'Letter' && p1.line === null && !p1.open && p1.spread.length === 0 && p1.sheets === 1, p1);

    await press(`${W} [data-format-paper]`, 700);
    const listed = await ev(`[...document.querySelectorAll('${W} [data-format-papers] [role="option"]')].map((o) => [o.textContent.trim(), o.getAttribute('aria-selected')])`);
    await frame('book-list-2560');
    const faced = await ev(`(() => { const f = (el) => getComputedStyle(el).fontFamily; return { door: f(document.querySelector('${W} [data-format-paper]')), list: [...document.querySelectorAll('${W} [data-format-papers] [role="option"]')].map(f) }; })()`);
    ok('L2b the list reads in the window\'s own face, as its door does', faced.list.length === 5 && faced.list.every((x) => x === faced.door), faced);
    await press(`${W} [data-format-papers] [data-format-pick="6x9"]`, 900);
    await until(`!!document.querySelector('${W} [data-export-spread]')`, 'a spread', 20000);
    const p2 = await now();
    ok('L2 Paper opens a list of five; 6 × 9 picked: the list shuts, the door says it, "For a printed book." beside', J(listed) === J([['Letter', 'true'], ['A4', 'false'], ['5 × 8', 'false'], ['5.5 × 8.5', 'false'], ['6 × 9', 'false']]) && !p2.open && p2.said === '6 × 9' && p2.line === 'For a printed book.', { listed, p2 });

    await sleep(700);
    const v1 = await now();
    await frame('book-pdf-first-2560');
    await step(1);
    const v2 = await now();
    await frame('book-pdf-2560');
    ok('L3 the picture opens as the book: page 1 on the right beside a blank; the next is pages 2 and 3, side by side', two(v1, '0 0 432 648') && v1.spread[0].blank && !v1.spread[1].blank && /^Page 1 of \d+$/.test(v1.pager) && two(v2, '0 0 432 648') && !v2.spread[0].blank && !v2.spread[1].blank && /^Pages 2–3 of \d+$/.test(v2.pager), { v1, v2 });

    const lefts = await ev(`[...document.querySelectorAll('${W} [data-export-spread] > svg')].map((s) => Math.min(...[...s.querySelectorAll('text')].map((t) => Number(t.getAttribute('x')))))`);
    ok('L4 the pictured words stand inside the edges: from .6 in on the left page, from .625 in on the right', lefts.length === 2 && Math.abs(lefts[0] - 43.2) < 0.2 && Math.abs(lefts[1] - 45) < 0.2, lefts);

    await app.emulateDpr(1, 1366, 768); await sleep(900); await frame('book-pdf-1366'); await app.emulateDpr(1, 2560, 1250); await sleep(700);
    const pdf = await made('pdf');
    await ev(`(() => { window.__printed = 0; new MutationObserver((ms) => { for (const m of ms) for (const n of m.addedNodes) if (n.nodeName === 'IFRAME' && n.hasAttribute('data-print-frame')) n.contentWindow.print = () => { window.__printed += 1; }; }).observe(document.body, { childList: true }); return null; })()`);
    await press(`${W} [data-export-print]`, 400);
    const printed = await until('window.__printed > 0', 'the print window', 30000);
    const paper = await ev(`(() => { const d = document.querySelector('iframe[data-print-frame]')?.contentDocument; if (!d) return null; return { rules: (d.querySelector('style')?.textContent ?? '').split('\\n').slice(0, 3).join(' '), boxes: [...new Set([...d.querySelectorAll('svg')].map((s) => s.getAttribute('viewBox')))] }; })()`);
    ok('L5 Export PDF is 6 × 9 on every page; Print draws them and tells the printer 6 × 9', pdf === 'MediaBox [0 0 432 648]' && printed && !!paper && paper.rules.includes('size:6in 9in') && paper.boxes.join() === '0 0 432 648', { pdf, paper });

    await open('docx'); await sleep(1500);
    const w6 = await now();
    const inside = await ev(`(() => { const d = document.querySelector('${W} [data-export-spread] [data-export-sheet="docx"]'); if (!d) return null; const sheet = d.closest('svg'), a = sheet.getBoundingClientRect(), k = a.width / 432, r = document.createRange(); r.selectNodeContents(d); const rects = [...r.getClientRects()].filter((x) => x.width > 1);
      return { words: d.textContent.includes('The ferry was late'), l: (Math.min(...rects.map((x) => x.left)) - a.left) / k, top: (Math.min(...rects.map((x) => x.top)) - a.top) / k }; })()`);
    await frame('book-word-2560');
    await app.emulateDpr(1, 1366, 768); await sleep(900); await frame('book-word-1366'); await app.emulateDpr(1, 2560, 1250); await sleep(700);
    const docx = await made('wordprocessingml');
    ok('L6 the Word way: the first page beside a blank, her words inside its margins; Export Word writes 6 × 9, facing pages', two(w6, '0 0 432 648') && w6.spread[0].blank && !!inside && inside.words && Math.abs(inside.l - 45) < 3 && inside.top > 50 && inside.top < 70
      && docx.includes('<w:pgSz w:w="8640" w:h="12960"/>') && docx.includes('<w:mirrorMargins/>') && !docx.includes('12240'), { w6, inside, docx });

    await close();
    await ev("location.hash = '#/'; null"); await sleep(2000);
    await ev("location.hash = '#/page/bk'; null"); await there(); await sleep(1500);
    await open(); await sleep(1500);
    const r0 = await now();
    await press(`${W} [data-format-back]`, 1800);
    const r1 = await now();
    await pick('5x8'); await until(`!!document.querySelector('${W} [data-export-spread]')`, 'a spread', 20000); await sleep(700);
    const r2 = await now();
    // SUPERSEDED (EXPORT, Dec 26; Nick, 2:41 am: "keep the pages export settings saved"; kept with the document from L123), the old line verbatim:
    //   ok('L7 to the Desk and back, no reload: Letter and one sheet again; 5 × 8 picked gives its spread', r1.stock === 'letter' && r1.line === null && r1.spread.length === 0 && r2.said === '5 × 8' && two(r2, '0 0 360 576') && r2.spread[0].blank, { r1, r2 });
    ok('L7 to the Desk and back, no reload: her 6 × 9 is kept; "As My Pages Have It" gives Letter and one sheet; 5 × 8 picked gives its spread', r0.stock === '6x9' && two(r0, '0 0 432 648') && r1.stock === 'letter' && r1.line === null && r1.spread.length === 0 && r2.said === '5 × 8' && two(r2, '0 0 360 576') && r2.spread[0].blank, { r0, r1, r2 });

    await press(`${W} [data-export-scope-pick="project"]`, 1500);
    await until(`!!document.querySelector('${W} [data-export-way="pdf"]')`, 'its ways', 15000);
    await press(`${W} [data-export-way="pdf"] .wz-export-pick`, 800);
    await until(`!!document.querySelector('${W} [data-format-paper]')`, 'its Paper row', 15000);
    await pick('55x85'); await until(`!!document.querySelector('${W} [data-export-spread]')`, 'a spread', 20000);
    await step(1); await sleep(500);
    const q = await now(), qf = await made('pdf');
    await frame('book-project-2560');
    await press(`${W} [data-export-way="docx"] .wz-export-pick`, 800);
    await until(`!!document.querySelector('${W} [data-export-spread] [data-export-sheet="docx"]')`, 'the Word spread', 15000);
    const qd = await now(), qw = await made('wordprocessingml');
    ok('L8 This Project: the same list; 5.5 × 8.5 gives a spread and its files', q.said === '5.5 × 8.5' && two(q, '0 0 396 612') && qf === 'MediaBox [0 0 396 612]' && two(qd, '0 0 396 612') && qw.includes('<w:pgSz w:w="7920" w:h="12240"/>') && qw.includes('<w:mirrorMargins/>'), { q, qf, qd, qw });

    // ---- the four looks, at both sizes (Fable: "Look at it at 1366 and 2560 in four looks before you name it")
    await close();
    for (const room of ['machina', 'arbor', 'flux', 'nomad']) {
      await ev(`window.wrizoTheme.set(${J(room === 'arbor' ? 'plateau' : room)}); window.machina2Clock?.('23:00'); null`); await sleep(1500);   // (Arbor's theme is 'plateau': 'arbor' set nothing)
      await open(); await sleep(900);
      await pick('6x9'); await until(`!!document.querySelector('${W} [data-export-spread]')`, 'a spread', 20000);
      await step(1); await sleep(600);
      await frame(`book-look-${room}-2560`);
      await app.emulateDpr(1, 1366, 768); await sleep(1200); await frame(`book-look-${room}-1366`); await app.emulateDpr(1, 2560, 1250); await sleep(700);
      await close();
    }
  });
} catch (e) { ok('the run ended', false, String((e && e.stack) || e).slice(0, 600)); }
console.log(`EXPORT-BOOK-PAPER-LIVE-DEC26 VERIFY: ${fails || count !== 9 ? 'FAIL' : 'PASS'} - ${count - fails} of ${count}`);
process.exitCode = fails || count !== 9 ? 1 : 0;
