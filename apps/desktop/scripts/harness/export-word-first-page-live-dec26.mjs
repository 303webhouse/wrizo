// THE WORD FILE'S PICTURE SAYS WHICH PAGE IT IS (EXPORT, Fable, Dec 26, 10:49 pm: beside "7 of 7 Sections" it showed only the first Section's beginning, and "a hurried writer thinks the
// rest is lost. Let it turn page by page as the PDF's does, or say under it 'Page 1 of 7'").
//   F1  a long Page, the Word way: under the picture "Page 1 of N", N the same as the head's count
//   F2  the PDF way still turns its own pages, the Markdown way says nothing of pages
//   F3  This Project's Word picture says "Page 1"
//   F4  a Page of one page: nothing under its picture
//   F5  the line is on screen in small windows too
// Run: node scripts/harness/export-word-first-page-live-dec26.mjs (from apps/desktop, after pnpm build:web; or Actions).
import fs from 'node:fs';
import path from 'node:path';

Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const J = (v) => JSON.stringify(v);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let count = 0, fails = 0;
const ok = (name, pass, detail = '') => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass ? '' : `  [${J(detail).slice(0, 900)}]`}`); };
const FRAMES = process.env.WS_FRAMES || (process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'frames') : '');
const LONG = Array.from({ length: 40 }, (_, i) => `${i + 1}. The ferry was late again, and nobody on the quay would say why the tide had turned so early that week, though everyone had a theory about it.`).join('\n\n');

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
      W.wrizoCreateJournalPage({ id: 'wp', text: ${J(LONG)}, createdAt: '2026-12-26T00:00:00.000Z', origin: 'project', source: 'page', projectId: p.id, pageType: 'manuscript' });
      W.wrizoCreateJournalPage({ id: 'wp2', text: 'The harbor keeps its own hours.', createdAt: '2026-12-26T00:00:01.000Z', origin: 'project', source: 'page', projectId: q.id, pageType: 'manuscript' });
      return W.wrizoFlushNow(); })()`);
    await ev("window.wrizoTheme.set('machina'); window.machina2Clock?.('23:00'); null");
    await app.reload(); await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'a new document', timeout: 30000 });
    const there = (id) => until(`location.hash.includes('/page/${id}') && !!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')`, 'the page', 60000);
    const go = async (id) => { await ev(`localStorage.setItem('wrizo-mode-page-${id}', 'drafting'); location.hash = '#/page/${id}'; null`); await there(id); await sleep(1500); };

    const W = '[data-export-window]';
    const open = async (way) => {
      if (!(await ev(`!!document.querySelector('${W}')`))) { await app.keyCombo('e', { shift: true }); await sleep(900); }
      await until(`!!document.querySelector('${W} [data-export-way="${way}"]')`, 'the window', 10000);
      await press(`${W} [data-export-way="${way}"] .wz-export-pick`, 800);
      return until(`!!document.querySelector('${W} [data-export-sheet="${way}"]')`, 'its sheet', 30000);
    };
    const now = () => ev(`(() => { const w = document.querySelector('${W}'); if (!w) return null; return { head: w.querySelector('.wz-export-sum')?.textContent ?? '', first: w.querySelector('[data-export-first-page] span')?.textContent ?? null,
      pager: w.querySelector('[data-export-pager] span')?.textContent ?? null, scope: w.getAttribute('data-scope') }; })()`);
    const close = async () => { for (const t of ['keyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type: t, key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 }); await until(`!document.querySelector('${W}')`, 'closed', 5000); };

    await go('wp');
    const opened = await open('docx');
    await until(`/\\d Pages/.test(document.querySelector('${W} .wz-export-sum')?.textContent ?? '')`, 'the head\'s count', 40000); await sleep(600);
    const w1 = await now();
    await frame('word-first-page-2560');
    const pages = Number(((/([\d,]+) Pages/.exec(w1?.head ?? '') ?? [])[1] ?? '0').replace(/,/g, ''));
    ok('F1 a long Page, the Word way: "Page 1 of N" under the picture, N as the head counts', opened && pages >= 2 && w1.first === `Page 1 of ${pages}` && w1.pager === null, w1);
    // small windows: the line is on screen, inside the Export window (Fable: "small means 1366 x 625 and 1280 x 590 too")
    const seen = [];
    for (const [wd, ht] of [[1366, 768], [1366, 625], [1280, 590]]) {
      await app.emulateDpr(1, wd, ht); await sleep(900); await frame(`word-first-page-${wd}x${ht}`);
      seen.push(await ev(`(() => { const e = document.querySelector('${W} [data-export-first-page]'); if (!e) return null; const r = e.getBoundingClientRect(), w = document.querySelector('${W}').getBoundingClientRect();
        const at = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return { size: '${wd}x${ht}', inside: r.top >= w.top - 1 && r.bottom <= Math.min(w.bottom, innerHeight) + 1, seen: !!at && (e === at || e.contains(at)) }; })()`));
    }
    await app.emulateDpr(1, 2560, 1250); await sleep(700);
    ok('F5 at 1366 x 768, 1366 x 625 and 1280 x 590 the line stands on screen', seen.length === 3 && seen.every((s) => s && s.inside && s.seen), seen);

    await open('pdf'); await until(`/^Page 1 of/.test(document.querySelector('${W} [data-export-pager] span')?.textContent ?? '')`, 'the PDF pages', 30000);
    const w2 = await now();
    await open('md'); await sleep(600);
    const w3 = await now();
    ok('F2 the PDF way turns its own pages; Markdown says nothing of pages', w2.first === null && /^Page 1 of \d+$/.test(w2.pager ?? '') && w3.first === null && w3.pager === null, { w2, w3 });

    await open('docx');
    await press(`${W} [data-export-scope-pick="project"]`, 1500);
    await until(`!!document.querySelector('${W} [data-export-way="docx"]')`, 'its ways', 15000);
    await press(`${W} [data-export-way="docx"] .wz-export-pick`, 800); await sleep(1500);
    const w4 = await now();
    await frame('word-first-page-project-2560');
    ok('F3 This Project: its Word picture says "Page 1"', w4.scope === 'project' && w4.first === 'Page 1', w4);

    await close();
    await go('wp2');
    await open('docx');
    await until(`/1 Page\\b/.test(document.querySelector('${W} .wz-export-sum')?.textContent ?? '')`, 'one page', 40000); await sleep(800);
    const w5 = await now();
    ok('F4 a Page of one page: nothing under its picture', /^1 Page\b/.test(w5.head) && w5.first === null, w5);
  });
} catch (e) { ok('the run ended', false, String((e && e.stack) || e).slice(0, 600)); }
console.log(`EXPORT-WORD-FIRST-PAGE-LIVE-DEC26 VERIFY: ${fails || count !== 5 ? 'FAIL' : 'PASS'} - ${count - fails} of ${count}`);
process.exitCode = fails || count !== 5 ? 1 : 0;
