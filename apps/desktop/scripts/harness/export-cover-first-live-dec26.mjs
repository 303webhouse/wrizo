// HER TICK "COVER FIRST" (EXPORT, L127; Fable, Dec 26, 3:11 pm: "a small tick beside the picked cover, 'Cover First', on at Letter and A4, off at a book size, hers to change and kept with her other picks").
//   CF1  no tick while no cover is picked; picked, on Letter it is ticked, and the cover is the PDF's first sheet
//   CF2  on 6 x 9 it stands unticked: the window shows no cover sheet, and the file holds no picture
//   CF3  she ticks it at 6 x 9: the window shows the cover at once, and the file holds it
//   CF4  her tick is kept with the Page: to the Desk and back it stands; unticked, it stays so on Letter and after the app is opened again
//   CF5  This Project has its own, on by its paper; unticked there, only This Project's file goes without
//   CF6  the e-book takes her cover ticked or not, and has no tick
// Run: node scripts/harness/export-cover-first-live-dec26.mjs (from apps/desktop, after pnpm build:web; or Actions).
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
    await app.cdp('Page.addScriptToEvaluateOnNewDocument', { source: AWAY });   // her file store with no server: a chosen picture waits on the device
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
    const way = async (w) => { await press(`${W} [data-export-way="${w}"] .wz-export-pick`, 900); };
    const open = async () => {
      if (!(await ev(`!!document.querySelector('${W}')`))) { await app.keyCombo('e', { shift: true }); await sleep(900); }
      await until(`!!document.querySelector('${W} [data-export-way="pdf"]')`, 'the window', 10000);
      await way('pdf');
      return until(`!!document.querySelector('${W} [data-format-row="cover"]') && !!document.querySelector('${W} [data-export-sheet]')`, 'its rows and sheet', 20000);
    };
    const close = async () => { for (const t of ['keyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type: t, key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 }); await until(`!document.querySelector('${W}')`, 'closed', 5000); };
    // what the window shows: the tick, the sheet's picture, what the arrows say
    const now = () => ev(`(() => { const w = document.querySelector('${W}'); if (!w) return null; const tick = w.querySelector('[data-format-coverfirst] input');
      return { tick: tick ? tick.checked : null, picture: !!w.querySelector('[data-export-preview] image'), pager: w.querySelector('[data-export-pager] span')?.textContent ?? '', stock: w.querySelector('[data-format-paper]')?.dataset.stock ?? '', scope: w.getAttribute('data-scope') }; })()`);
    const settle = async () => { await sleep(1800); return now(); };
    const choose = async () => { await ev(`(async () => { const input = document.querySelector('${W} [data-export-cover-file]'); if (!input) return false;
      const c = document.createElement('canvas'); c.width = 1600; c.height = 2560; const g = c.getContext('2d');
      g.fillStyle = '#4a1f1f'; g.fillRect(0, 0, 1600, 2560); g.fillStyle = '#f0d9a0'; g.textAlign = 'center'; g.font = 'bold 200px serif'; g.fillText('NIGHTS', 800, 700);
      const file = new File([await new Promise((res) => c.toBlob(res, 'image/png'))], 'cover.png', { type: 'image/png' });
      const dt = new DataTransfer(); dt.items.add(file); input.files = dt.files; input.dispatchEvent(new Event('change', { bubbles: true })); return true; })()`); };
    const made = async () => {
      await ev(`(() => { window.__blobs = []; if (window.__spied) return null; window.__spied = 1; HTMLAnchorElement.prototype.click = function () {}; const real = URL.createObjectURL.bind(URL); URL.createObjectURL = (b) => { const u = real(b); if (b instanceof Blob) window.__blobs.push(b); return u; }; return null; })()`);
      await press(`${W} [data-export-go]`, 400);
      if (!(await until("window.__blobs.some((b) => b.type === 'application/pdf')", 'the PDF', 30000))) return { pages: 0, picture: null };
      const s = Buffer.from(await ev("(async () => { const a = new Uint8Array(await window.__blobs.filter((x) => x.type === 'application/pdf').pop().arrayBuffer()); let s = ''; for (let i = 0; i < a.length; i += 32768) s += String.fromCharCode(...a.subarray(i, i + 32768)); return btoa(s); })()"), 'base64').toString('latin1');
      return { pages: [...s.matchAll(/\/MediaBox \[/g)].length, picture: s.includes('/Width 1600 /Height 2560') };
    };
    const paper = async (stock) => { await press(`${W} [data-format-paper]`, 500); return press(`${W} [data-format-papers] [data-format-pick="${stock}"]`, 900); };
    const tick = () => press(`${W} [data-format-coverfirst] input`, 600);
    const away = async () => { await close(); await ev("location.hash = '#/'; null"); await sleep(1500); await ev("location.hash = '#/page/cv'; null"); await there(); await sleep(1500); };

    // CF1: Letter
    await open(); await sleep(1200);
    const n0 = await now(), plain = await made();
    await choose(); await until(`!!document.querySelector('${W} [data-export-preview] image')`, 'the cover sheet', 30000);
    const c1 = await settle(); await frame('cover-first-letter-2560');
    const f1 = await made();
    ok('CF1 no tick while no cover is picked; picked, on Letter it is ticked and the cover is the first sheet', n0?.tick === null && c1?.tick === true && c1.pager === 'Cover' && c1.picture && f1.picture === true && f1.pages === plain.pages + 1, { n0, c1, plain, f1 });

    // CF2: a book size leaves it out until she says
    await paper('6x9');
    const c2 = await settle(); await frame('cover-first-6x9-off-2560');
    const f2 = await made();
    ok('CF2 on 6 x 9 it stands unticked: no cover sheet in the window, no picture in the file', c2?.stock === '6x9' && c2.tick === false && !c2.picture && !/Cover/.test(c2.pager) && f2.picture === false && f2.pages > 0, { c2, f2 });

    // CF3: hers to change
    await tick();
    const c3 = await settle(); await frame('cover-first-6x9-on-2560');
    const f3 = await made();
    ok('CF3 ticked at 6 x 9: the cover is shown at once and goes in the file', c3?.tick === true && c3.pager === 'Cover' && c3.picture && f3.picture === true && f3.pages === f2.pages + 1, { c3, f2, f3 });

    // CF4: kept with her picks
    await away(); await open(); const c4 = await settle();
    await tick(); const c4b = await settle();
    await paper('letter'); const c4c = await settle();
    await close();
    await app.reload(); await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'opened again', timeout: 30000 });
    await ev("location.hash = '#/page/cv'; null"); await there(); await sleep(1500);
    await open(); const c4d = await settle(), f4 = await made();
    ok('CF4 her tick is kept: to the Desk and back it stands; unticked it stays so on Letter and after the app is opened again', c4?.tick === true && c4.stock === '6x9' && c4b?.tick === false && c4c?.tick === false && c4c.stock === 'letter' && c4d?.tick === false && !c4d.picture && f4.picture === false, { c4, c4b, c4c, c4d, f4 });

    // CF5: This Project's own
    await tick(); const c5a = await settle();
    await press(`${W} [data-export-scope-pick="project"]`, 1500);
    await until(`!!document.querySelector('${W} [data-export-way="pdf"]')`, 'its ways', 15000);
    await way('pdf'); await until(`!!document.querySelector('${W} [data-export-preview] image')`, 'its cover', 30000);
    const c5 = await settle(); await frame('cover-first-project-2560');
    const f5 = await made();
    await tick(); const c5b = await settle(), f5b = await made();
    await press(`${W} [data-export-scope-pick="page"]`, 1500); await way('pdf'); const c5c = await settle(), f5c = await made();
    ok('CF5 This Project: on by its paper; unticked there only its file goes without', c5a?.tick === true && c5?.scope === 'project' && c5.tick === true && f5.picture === true && c5b?.tick === false && !c5b.picture && f5b.picture === false && c5c?.scope !== 'project' && c5c?.tick === true && f5c.picture === true, { c5a, c5, f5, c5b, f5b, c5c, f5c });

    // CF6: the e-book is not the PDF
    await tick(); await way('epub');
    const epub = await until(`!!document.querySelector('${W} [data-export-sheet="cover"] img')`, 'the e-book\'s cover', 20000);
    const e6 = await now();
    ok('CF6 the e-book takes her cover ticked or not, and has no tick', epub && e6?.tick === null, { epub, e6 });
  });
} catch (e) { ok('the run ended', false, String((e && e.stack) || e).slice(0, 600)); }
console.log(`EXPORT-COVER-FIRST-LIVE-DEC26 VERIFY: ${fails || count !== 6 ? 'FAIL' : 'PASS'} - ${count - fails} of ${count}`);
process.exit(fails || count !== 6 ? 1 : 0);
