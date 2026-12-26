// SHE STAYS ON HER PAGE (EXPORT; Fable, Dec 26, 2:30 am: "keep her on her page, at the nearest one that still exists. She changes a line height to see what it does to the page she is looking at").
//   K1  premise: the PDF way, more than three pages, and she turns to the third
//   K2  Capitals (in More): still the third page
//   K3  Indented paragraphs: still the third page
//   K4  from the last page, "Each Section Starts a New Page" off leaves fewer: she is on the last that exists, and one press back goes back
//   K5  a printed book's size: a change leaves her on the same opening, and one press back goes back
//   K6  This Project: the same
// Run: node scripts/harness/export-keep-page-live-dec26.mjs (from apps/desktop, after pnpm build:web; or Actions)
import fs from 'node:fs';
import path from 'node:path';

Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const J = (v) => JSON.stringify(v);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let count = 0, fails = 0;
const ok = (name, pass, detail = '') => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass ? '' : `  [${J(detail).slice(0, 900)}]`}`); };
const FRAMES = process.env.WS_FRAMES || (process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'frames') : '');
const P = (c, i) => `Chapter ${c}, day ${i}. The ferry was late again, and nobody on the quay would say why the tide had turned so early that week.`;
const TEXT = (c, n) => Array.from({ length: n }, (_, i) => P(c, i + 1)).join('\n\n');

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
    await ev(`(() => { const W = window, d = W.wrizoCreateDrawer('The Keeper'), p = W.wrizoCreateBinder('The Long Watch', 'essay', d.id, 'academic'), q = W.wrizoCreateBinder('Mornings', 'essay', d.id, 'academic');
      ${J([[1, 3], [2, 3], [3, 26]].map(([c, n]) => [`c${c}`, `Chapter ${c}`, TEXT(c, n)]))}.forEach(([id, name, text], i) => { W.wrizoCreateJournalPage({ id, text, createdAt: '2026-12-26T00:00:0' + i + '.000Z', origin: 'project', source: 'page', projectId: p.id, orderIndex: i, pageType: 'manuscript' }); const e = W.wrizoPatchEntry(id, {}); W.wrizoPatchEntry(id, { pageSettings: { ...e.pageSettings, name } }); });
      W.wrizoCreateJournalPage({ id: 'nb', text: ${J(TEXT(9, 24))}, createdAt: '2026-12-26T00:00:09.000Z', origin: 'project', source: 'page', projectId: q.id, pageType: 'manuscript' });
      return W.wrizoFlushNow(); })()`);
    await ev("window.wrizoTheme.set('machina'); window.machina2Clock?.('23:00'); null");
    await app.reload(); await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'a new document', timeout: 30000 });
    await ev(`localStorage.setItem('wrizo-mode-page-c1', 'drafting'); location.hash = '#/page/c1'; null`);
    await until(`location.hash.includes('/page/c1') && !!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')`, 'the page', 60000); await sleep(1500);

    const W = '[data-export-window]';
    const moreOpen = async () => { if (await ev(`document.querySelector('${W} [data-format-more]')?.getAttribute('aria-expanded') === 'false'`)) await press(`${W} [data-format-more]`, 900); };
    const said = () => ev(`document.querySelector('${W} [data-export-pager] span')?.textContent ?? ''`);
    // the pager's numbers: which page or pages, of how many
    const at = async () => { const s = await said(), n = (s.match(/\d+/g) ?? []).map(Number); return { s, first: n[0] ?? 0, last: n.length > 2 ? n[1] : n[0] ?? 0, of: n[n.length - 1] ?? 0 }; };
    const prev = () => press(`${W} [data-export-pager] button:first-of-type`, 700);
    const next = () => press(`${W} [data-export-pager] button:last-of-type`, 700);
    const sw = async (name) => { await press(`${W} [data-format-row="${name}"] [role="switch"]`, 2000); };
    const way = async (w) => { await press(`${W} [data-export-way="${w}"] .wz-export-pick`, 800); return until(`!!document.querySelector('${W} [data-export-sheet="${w}"]') && !!document.querySelector('${W} [data-export-pager]')`, 'its pages', 25000); };

    await app.keyCombo('e', { shift: true }); await sleep(900);
    await until(`!!document.querySelector('${W} [data-export-way="pdf"]')`, 'the window', 10000);
    const opened = await way('pdf'); await sleep(1500);
    const a = await at();
    await next(); await next();
    const a3 = await at();
    ok('K1 premise: the PDF way, more than three pages, and she turns to the third', opened && a.first === 1 && a.of >= 4 && a3.first === 3, { a, a3 });

    await moreOpen(); await sw('caps');
    const b = await at();
    await frame('keep-page-2560');
    ok('K2 Capitals: still the third page', b.first === 3 && b.of === a3.of, { b, a3 });

    await press(`${W} [data-format-row="paras"] [data-format-pick="indent"]`, 2000);
    const c = await at();
    ok('K3 Indented paragraphs: still the third page', c.first === 3, { c });

    for (let i = 0; i < c.of; i += 1) await next();
    const d = await at();
    await sw('fresh');
    const e = await at();
    await prev();
    const f = await at();
    ok('K4 from the last page, fewer pages leave her on the last that exists, and one press back goes back', d.first === d.of && e.of < d.of && e.first === e.of && e.of > 1 && f.first === e.first - 1, { d, e, f });

    await sw('fresh');
    await press(`${W} [data-format-paper]`, 700);
    await press(`${W} [data-format-papers] [data-format-pick="6x9"]`, 2500);
    for (let i = 0; i < 4; i += 1) await prev();
    await next(); await next();
    const g = await at();
    await press(`${W} [data-format-size="up"]`, 2500);
    const h = await at();
    await prev();
    const i1 = await at();
    ok('K5 a printed book: a change leaves her on the same opening, and one press back goes back', g.first === 4 && h.first === 4 && h.of >= g.of && i1.first === 2, { g, h, i1 });

    for (const t of ['keyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type: t, key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
    await until(`!document.querySelector('${W}')`, 'closed', 5000);
    await app.keyCombo('e', { shift: true }); await sleep(900);
    await until(`!!document.querySelector('${W} [data-export-scope-pick="project"]')`, 'the window', 10000);
    await press(`${W} [data-export-scope-pick="project"]`, 1500);
    await way('pdf'); await sleep(1500);
    await next();
    const j = await at();
    await moreOpen(); await sw('caps');
    const k = await at();
    ok('K6 This Project: a change leaves her on her page', j.first === 2 && k.first === 2, { j, k });
  });
} catch (e) { ok('the run ended', false, String((e && e.stack) || e).slice(0, 600)); }
console.log(`EXPORT-KEEP-PAGE-LIVE-DEC26 VERIFY: ${fails || count !== 6 ? 'FAIL' : 'PASS'} - ${count - fails} of ${count}`);
process.exitCode = fails || count !== 6 ? 1 : 0;
