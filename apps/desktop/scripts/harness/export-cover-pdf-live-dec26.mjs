// HER COVER IN THE PDF, ON THE SCREEN (EXPORT, L123; Fable, Dec 26: "the picture alone on the first sheet, to its edges, no page number on it and none counted").
//   P1  the PDF way: Whole Document opens with Cover (None), and no Author
//   P2  a picture she chooses is the first sheet, alone, "Cover"; the arrow goes to page 1 of the writing; the head counts the writing's pages only
//   P3  Export writes it: one sheet more, her picture in the file; Print draws the cover first, with no words on it
//   P4  This Project: the same cover, and its PDF holds it
//   P5  None in This Project takes it off This Project's PDF only; to the Desk and back, This Page still has hers (L124, Fable, Dec 26)
// Run: node scripts/harness/export-cover-pdf-live-dec26.mjs (from apps/desktop, after pnpm build:web; or Actions). The PDF it writes is kept beside the frames.
import fs from 'node:fs';
import path from 'node:path';

Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const J = (v) => JSON.stringify(v);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let count = 0, fails = 0;
const ok = (name, pass, detail = '') => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass ? '' : `  [${J(detail).slice(0, 900)}]`}`); };
const FRAMES = process.env.WS_FRAMES || (process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'frames') : '');
const TEXT = Array.from({ length: 30 }, (_, i) => `${i + 1}. The ferry was late again, and nobody on the quay would say why the tide had turned so early that week.`).join('\n\n');

const AWAY = "(() => { const real = window.fetch.bind(window); window.fetch = (u, o) => { const s = String(u && u.url ? u.url : u); if (s.includes('/api/file')) return Promise.reject(new TypeError('offline')); return real(u, o); }; })();";

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const until = (cond, label, timeout = 30000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
    const frame = async (name) => { if (!FRAMES) return; const shot = await app.cdp('Page.captureScreenshot', { format: 'png' }); const data = shot.data ?? shot.result?.data; fs.mkdirSync(FRAMES, { recursive: true }); fs.writeFileSync(path.join(FRAMES, `${name}.png`), Buffer.from(data, 'base64')); };
    const press = async (sel, wait = 800) => { const p = await ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return r.width ? { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) } : null; })()`);
      if (!p) return false; await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(wait); return true; };

    await app.emulateDpr(1, 2560, 1250);
    await app.cdp('Page.addScriptToEvaluateOnNewDocument', { source: AWAY });   // her file store with no server: a chosen picture waits on the device, so there is one to keep or to lose
    await app.goto('/'); await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); null");
    await app.reload(); await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 30000 });
    await ev(`(() => { const W = window, d = W.wrizoCreateDrawer('The Keeper'), p = W.wrizoCreateBinder('Nights', 'essay', d.id, 'academic'), q = W.wrizoCreateBinder('Mornings', 'essay', d.id, 'academic');
      W.wrizoCreateJournalPage({ id: 'cv', text: ${J(TEXT)}, createdAt: '2026-12-26T00:00:00.000Z', origin: 'project', source: 'page', projectId: p.id, pageType: 'manuscript' });
      W.wrizoCreateJournalPage({ id: 'cv2', text: 'The harbor keeps its own hours.', createdAt: '2026-12-26T00:00:01.000Z', origin: 'project', source: 'page', projectId: q.id, pageType: 'manuscript' });
      return W.wrizoFlushNow(); })()`);
    await ev("window.wrizoTheme.set('machina'); window.machina2Clock?.('23:00'); null");
    await app.reload(); await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'a new document', timeout: 30000 });
    const there = () => until("location.hash.includes('/page/cv') && !!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", 'the page', 60000);
    await ev("localStorage.setItem('wrizo-mode-page-cv', 'drafting'); location.hash = '#/page/cv'; null"); await there(); await sleep(1500);

    const W = '[data-export-window]';
    const open = async (way = 'pdf') => {
      if (!(await ev(`!!document.querySelector('${W}')`))) { await app.keyCombo('e', { shift: true }); await sleep(900); }
      await until(`!!document.querySelector('${W} [data-export-way="${way}"]')`, 'the window', 10000);
      await press(`${W} [data-export-way="${way}"] .wz-export-pick`, 800);
      return until(`!!document.querySelector('${W} [data-format-row="cover"]') && !!document.querySelector('${W} [data-export-sheet]')`, 'its rows and sheet', 20000);
    };
    const now = () => ev(`(() => { const w = document.querySelector('${W}'), row = w.querySelector('[data-format-row="cover"]'), svg = w.querySelector('[data-export-sheet="pdf"]');
      return { pick: row?.querySelector('[aria-checked="true"]')?.getAttribute('data-format-pick') ?? null, author: !!w.querySelector('[data-export-author]'), pictures: svg ? svg.querySelectorAll('image').length : null, words: svg ? svg.querySelectorAll('text').length : null,
        scope: w.getAttribute('data-scope'), pager: w.querySelector('[data-export-pager] span')?.textContent ?? null, head: w.querySelector('.wz-export-sum')?.textContent ?? null }; })()`);
    const choose = () => ev(`(async () => { const input = document.querySelector('${W} [data-export-cover-file]'); if (!input) return false;
      const c = document.createElement('canvas'); c.width = 1600; c.height = 2560; const g = c.getContext('2d');
      g.fillStyle = '#4a1f1f'; g.fillRect(0, 0, 1600, 2560); g.fillStyle = '#f0d9a0'; g.textAlign = 'center'; g.font = 'bold 200px serif'; g.fillText('NIGHTS', 800, 700); g.font = '110px serif'; g.fillText('A KEEPER', 800, 2300);
      const file = new File([await new Promise((res) => c.toBlob(res, 'image/png'))], 'cover.png', { type: 'image/png' });
      const dt = new DataTransfer(); dt.items.add(file); input.files = dt.files; input.dispatchEvent(new Event('change', { bubbles: true })); return true; })()`);
    const onCover = () => until(`document.querySelector('${W} [data-export-sheet="pdf"] image') && /Cover/.test(document.querySelector('${W} [data-export-pager] span')?.textContent ?? '')`, 'the cover sheet', 30000);
    const made = async () => {
      await ev(`(() => { window.__blobs = []; if (window.__spied) return null; window.__spied = 1; HTMLAnchorElement.prototype.click = function () {}; const real = URL.createObjectURL.bind(URL); URL.createObjectURL = (b) => { const u = real(b); if (b instanceof Blob) window.__blobs.push(b); return u; }; return null; })()`);
      await press(`${W} [data-export-go]`, 400);
      if (!(await until("window.__blobs.some((b) => b.type === 'application/pdf')", 'the PDF', 30000))) return { pages: 0, picture: false, raw: Buffer.alloc(0) };
      const raw = Buffer.from(await ev("(async () => { const a = new Uint8Array(await window.__blobs.filter((x) => x.type === 'application/pdf').pop().arrayBuffer()); let s = ''; for (let i = 0; i < a.length; i += 32768) s += String.fromCharCode(...a.subarray(i, i + 32768)); return btoa(s); })()"), 'base64');
      const s = raw.toString('latin1');
      return { pages: [...s.matchAll(/\/MediaBox \[/g)].length, picture: s.includes('/Width 1600 /Height 2560'), raw };
    };
    const close = async () => { for (const t of ['keyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type: t, key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 }); await until(`!document.querySelector('${W}')`, 'closed', 5000); };

    const opened = await open(); await sleep(1500);
    const p1 = await now();
    const plain = await made();
    ok('P1 the PDF way: Whole Document opens with Cover, None, and no Author', opened && p1.pick === 'cover-none' && !p1.author && p1.pictures === 0 && /^Page 1 of \d+$/.test(p1.pager) && plain.pages >= 2 && !plain.picture, { p1, plain: plain.pages });

    await choose(); await onCover(); await sleep(600);
    const p2 = await now();
    await frame('cover-pdf-2560');
    await press(`${W} [data-export-pager] button:last-of-type`, 700);
    const p2b = await now();
    await press(`${W} [data-export-pager] button:first-of-type`, 700);
    await app.emulateDpr(1, 1366, 768); await sleep(900); await frame('cover-pdf-1366'); await app.emulateDpr(1, 2560, 1250); await sleep(700);
    ok('P2 her picture is the first sheet, alone, "Cover"; the next is page 1 of the writing; the head counts the writing alone', p2.pick === 'cover-choose' && p2.pictures === 1 && p2.words === 0 && p2.pager === 'Cover' && p2.head === p1.head
      && p2b.pictures === 0 && p2b.words > 0 && p2b.pager === p1.pager, { p1, p2, p2b });

    const one = await made();
    if (FRAMES && one.raw.length) { fs.mkdirSync(FRAMES, { recursive: true }); fs.writeFileSync(path.join(FRAMES, 'cover-nights.pdf'), one.raw); }
    await ev(`(() => { window.__printed = 0; new MutationObserver((ms) => { for (const m of ms) for (const n of m.addedNodes) if (n.nodeName === 'IFRAME' && n.hasAttribute('data-print-frame')) n.contentWindow.print = () => { window.__printed += 1; }; }).observe(document.body, { childList: true }); return null; })()`);
    await press(`${W} [data-export-print]`, 400);
    const printed = await until('window.__printed > 0', 'the print window', 30000);
    const sheets = await ev(`(() => [...document.querySelector('iframe[data-print-frame]')?.contentDocument?.querySelectorAll('svg[data-print-sheet]') ?? []].map((s) => [s.querySelectorAll('image').length, s.querySelectorAll('text').length]))()`);
    ok('P3 Export writes one sheet more with her picture in it; Print draws the cover first, with no words on it', one.pages === plain.pages + 1 && one.picture && printed && sheets.length === one.pages && sheets[0][0] === 1 && sheets[0][1] === 0 && sheets[1][0] === 0 && sheets[1][1] > 0, { one: one.pages, plain: plain.pages, picture: one.picture, sheets: sheets.slice(0, 3) });

    await press(`${W} [data-export-scope-pick="project"]`, 1500);
    await until(`!!document.querySelector('${W} [data-export-way="pdf"]')`, 'its ways', 15000);
    await press(`${W} [data-export-way="pdf"] .wz-export-pick`, 800);
    await onCover(); await sleep(600);
    const p4 = await now();
    await frame('cover-pdf-project-2560');
    const four = await made();
    ok('P4 This Project: the same cover, and its PDF holds it', p4.pick === 'cover-choose' && p4.pager === 'Cover' && four.picture && four.pages >= 2, { p4, pages: four.pages });

    await press(`${W} [data-export-way="epub"] .wz-export-pick`, 800);
    await until(`!!document.querySelector('${W} [data-export-sheet="cover"] img')`, 'the e-book\'s cover', 20000);
    const e5 = await ev(`!!document.querySelector('${W} [data-export-sheet="cover"] img')`);
    await press(`${W} [data-format-row="cover"] [data-format-pick="cover-none"]`, 800);
    await press(`${W} [data-export-way="pdf"] .wz-export-pick`, 800); await sleep(1500);
    const p5 = await now(), five = await made();
    await close();
    await ev("location.hash = '#/'; null"); await sleep(2000);
    await ev("location.hash = '#/page/cv'; null"); await there(); await sleep(1500);
    await open(); await sleep(1500);
    await onCover(); await sleep(600);
    const p6 = await now();
    await press(`${W} [data-export-scope-pick="project"]`, 1500);
    await until(`!!document.querySelector('${W} [data-export-way="pdf"]')`, 'its ways', 15000);
    await press(`${W} [data-export-way="pdf"] .wz-export-pick`, 800); await sleep(1500);
    await onCover(); await sleep(600);
    const p7 = await now();
    // SUPERSEDED (L124, Fable, Dec 26, 4:03 am: her cover is kept with the Page, and what she picks in This Project goes with that window), the old lines verbatim:
    //   ok('P5 the e-book shows the same cover; None there takes it off the PDF; to the Desk and back, no reload: no cover, on the Page or This Project', e5 && p5.pick === 'cover-none' && p5.pictures === 0 && !five.picture
    //     && p6.pick === 'cover-none' && p6.pictures === 0 && p7.pick === 'cover-none' && p7.pictures === 0, { e5, p5, p6, p7, five: five.pages });
    ok('P5 the e-book shows the same cover; None there takes it off This Project\'s PDF only: to the Desk and back, no reload, This Page still has hers, and This Project shows it', e5 && p5.scope === 'project' && p5.pick === 'cover-none' && p5.pictures === 0 && !five.picture
      && p6.scope !== 'project' && p6.pick === 'cover-choose' && p6.pictures === 1 && p7.scope === 'project' && p7.pick === 'cover-choose' && p7.pictures === 1, { e5, p5, p6, p7, five: five.pages });
  });
} catch (e) { ok('the run ended', false, String((e && e.stack) || e).slice(0, 600)); }
console.log(`EXPORT-COVER-PDF-LIVE-DEC26 VERIFY: ${fails || count !== 5 ? 'FAIL' : 'PASS'} - ${count - fails} of ${count}`);
process.exitCode = fails || count !== 5 ? 1 : 0;
