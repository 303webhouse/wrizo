// HER BOOK'S COVER, KEPT WITH ITS DOCUMENT, ON THE SCREEN (EXPORT, L124; Fable, Dec 26). Her device's file store holds the picture (the server's half is stood off: the picture waits on the
// device). The memory's rules without a browser: export-kept-cover-unit-dec26.mjs.
//   CL1  premise: the e-book's cover is None and no cover stands first
//   CL2  she chooses a picture: it stands first, and the document keeps its name as a stored file
//   CL3  closed, to the Desk and back, no reload: the cover is there, first
//   CL4  the app opened again: the cover is there
//   CL5  This Project shows This Page's cover until she picks there; hers there is not kept with the Page (Fable, Dec 26, 4:03 am)
//   CL6  None: the document keeps no cover, and the window opens without one
//   CL7  Export pressed while the kept picture is still being read: the e-book waits for it and takes it
// Run: node scripts/harness/export-kept-cover-live-dec26.mjs (from apps/desktop, after pnpm build:web; or Actions)
import fs from 'node:fs';
import path from 'node:path';

Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const J = (v) => JSON.stringify(v);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let count = 0, fails = 0;
const ok = (name, pass, detail = '') => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass ? '' : `  [${J(detail).slice(0, 900)}]`}`); };
const FRAMES = process.env.WS_FRAMES || (process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'frames') : '');
const TEXT = (c) => Array.from({ length: 12 }, (_, i) => `Day ${c}.${i + 1}. The ferry was late again, and nobody on the quay would say why the tide had turned so early.`).join('\n\n');
const DOC = 'Keeping the Light';
// the server's half of the file store is away: her picture waits on the device (and, where a row asks for it, reading it back from the device is slow)
const AWAY = "(() => { const real = window.fetch.bind(window); window.fetch = (u, o) => { const s = String(u && u.url ? u.url : u); if (s.includes('/api/file')) return Promise.reject(new TypeError('offline')); if (s.startsWith('blob:') && window.__slow) return new Promise((r) => setTimeout(r, window.__slow)).then(() => real(u, o)); return real(u, o); }; })();";

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const until = (cond, label, timeout = 30000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
    const frame = async (name) => { if (!FRAMES) return; const shot = await app.cdp('Page.captureScreenshot', { format: 'png' }); const data = shot.data ?? shot.result?.data; fs.mkdirSync(FRAMES, { recursive: true }); fs.writeFileSync(path.join(FRAMES, `${name}.png`), Buffer.from(data, 'base64')); };
    const press = async (sel, wait = 800) => { const p = await ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return r.width ? { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) } : null; })()`);
      if (!p) return false; await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(wait); return true; };

    await app.cdp('Page.addScriptToEvaluateOnNewDocument', { source: AWAY });
    await app.emulateDpr(1, 2560, 1250);
    await app.goto('/'); await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); null");
    await app.reload(); await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 30000 });
    const rows = [['tp', 'Title Page', 'Ada Marsh\n14 Quay Street\n\n>< Keeping the Light\n>< by\n>< Ada Marsh', { template: 'title' }], ['c1', 'Chapter 1', TEXT(1), {}], ['c2', 'Chapter 2', TEXT(2), {}]];
    await ev(`(() => { const W = window, d = W.wrizoCreateDrawer('The Keeper'), p = W.wrizoCreateBinder(${J(DOC)}, 'essay', d.id, 'academic');
      const q = W.wrizoCreateBinder('Harbor Notes', 'essay', d.id, 'academic');   // a second Document: This Project is offered only where there is one
      W.wrizoCreateJournalPage({ id: 'h1', text: 'Ropes and tides.', createdAt: '2026-12-26T00:00:09.000Z', origin: 'project', source: 'page', projectId: q.id, orderIndex: 0, pageType: 'manuscript' });
      ${J(rows)}.forEach(([id, name, text, extra], i) => { W.wrizoCreateJournalPage({ id, text, createdAt: '2026-12-26T00:00:0' + i + '.000Z', origin: 'project', source: 'page', projectId: p.id, orderIndex: i, pageType: 'manuscript' }); const e = W.wrizoPatchEntry(id, {}); W.wrizoPatchEntry(id, { pageSettings: { ...(e.pageSettings || {}), name, ...extra } }); });
      return W.wrizoFlushNow(); })()`);
    await ev("window.wrizoTheme.set('machina'); window.machina2Clock?.('23:00'); null");
    await app.reload(); await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'a new document', timeout: 30000 });
    const visit = async () => { await ev("localStorage.setItem('wrizo-mode-page-c1', 'drafting'); location.hash = '#/page/c1'; null"); await until("location.hash.includes('/page/c1') && !!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", 'the page', 60000); await sleep(1500); };
    await visit();

    const W = '[data-export-window]';
    const open = async () => {
      if (!(await ev(`!!document.querySelector('${W}')`))) { await app.keyCombo('e', { shift: true }); await sleep(900); }
      await until(`!!document.querySelector('${W} [data-export-way="epub"]')`, 'the window', 15000);
      await press(`${W} [data-export-way="epub"] .wz-export-pick`, 1500);
      return until(`!!document.querySelector('${W} [data-format-row="cover"]')`, 'the cover row', 15000);
    };
    const close = async () => { for (const t of ['keyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type: t, key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 }); await until(`!document.querySelector('${W}')`, 'closed', 5000); };
    const state = () => ev(`(() => { const r = document.querySelector('${W} [data-format-row="cover"]'); const img = document.querySelector('${W} [data-export-sheet="cover"] img');
      return { scope: document.querySelector('${W}')?.getAttribute('data-scope') ?? null, chosen: r?.querySelector('[aria-checked="true"]')?.getAttribute('data-format-pick') ?? null, first: !!img && img.naturalWidth > 0, size: img ? [img.naturalWidth, img.naturalHeight] : null }; })()`);
    const settled = async () => { await until(`!!document.querySelector('${W} [data-export-sheet="cover"] img')?.naturalWidth`, 'the cover drawn', 8000); return state(); };
    const kept = () => ev(`JSON.parse(localStorage.getItem('writer-studio-projects') || '[]').find((p) => p.title === ${J(DOC)})?.docSettings?.export?.cover ?? null`);

    await open();
    const none = await state(), keptNone = await kept();
    ok('CL1 premise: the cover is None and no cover stands first', none.chosen === 'cover-none' && !none.first && keptNone === null, { none, keptNone });

    await ev(`(async () => { const k = document.createElement('canvas'); k.width = 1600; k.height = 2560; const g = k.getContext('2d'); g.fillStyle = '#2E6F8E'; g.fillRect(0, 0, 1600, 2560); g.fillStyle = '#F2E6C9'; g.fillRect(200, 420, 1200, 360); g.fillStyle = '#1B2730'; g.beginPath(); g.arc(800, 1600, 420, 0, 7); g.fill();
      const blob = await new Promise((r) => k.toBlob(r, 'image/png'));
      const input = document.querySelector('${W} [data-export-cover-file]'); const dt = new DataTransfer(); dt.items.add(new File([blob], 'cover.png', { type: 'image/png' })); input.files = dt.files; input.dispatchEvent(new Event('change', { bubbles: true })); return true; })()`);
    const picked = await settled();
    await until(`!!JSON.parse(localStorage.getItem('writer-studio-projects') || '[]').find((p) => p.title === ${J(DOC)})?.docSettings?.export?.cover`, 'the cover kept', 10000);
    const ref = await kept();
    ok('CL2 chosen: it stands first, and the document keeps its name as a stored file', picked.chosen === 'cover-choose' && picked.first && /^file:[A-Za-z0-9_-]{8,64}$/.test(ref || ''), { picked, ref });

    await close();
    await ev("location.hash = '#/'; null"); await sleep(2000);
    await visit();
    await open();
    const back = await settled();
    await frame('cover-kept-2560');
    ok('CL3 to the Desk and back, no reload: the cover is there, first', back.chosen === 'cover-choose' && back.first && J(back.size) === J(picked.size), { back, picked });

    await close();
    await app.reload(); await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the app again', timeout: 30000 });
    await visit();
    await open();
    const again = await settled();
    await app.emulateDpr(1, 1366, 768); await sleep(1200); await frame('cover-kept-1366'); await app.emulateDpr(1, 2560, 1250); await sleep(700);
    ok('CL4 the app opened again: the cover is there', again.chosen === 'cover-choose' && again.first && (await kept()) === ref, { again });

    await press(`${W} [data-export-scope-pick="project"]`, 1500);
    await until(`!!document.querySelector('${W} [data-export-way="epub"]')`, 'its ways', 15000);
    await press(`${W} [data-export-way="epub"] .wz-export-pick`, 1500);
    // SUPERSEDED (Fable, Dec 26, 4:03 am: what she picks in This Project's window goes with that window), the old lines verbatim:
    //   const project = await settled();
    //   await frame('cover-kept-project-2560');
    //   ok('CL5 This Project\'s e-book takes it too', project.chosen === 'cover-choose' && project.first, { project });
    const project = await settled();
    await ev(`(async () => { const k = document.createElement('canvas'); k.width = 1000; k.height = 1500; const g = k.getContext('2d'); g.fillStyle = '#7A3B2E'; g.fillRect(0, 0, 1000, 1500); g.fillStyle = '#F2E6C9'; g.fillRect(120, 260, 760, 190);
      const blob = await new Promise((r) => k.toBlob(r, 'image/png'));
      const input = document.querySelector('${W} [data-export-cover-file]'); const dt = new DataTransfer(); dt.items.add(new File([blob], 'book.png', { type: 'image/png' })); input.files = dt.files; input.dispatchEvent(new Event('change', { bubbles: true })); return true; })()`);
    const hers = () => until(`document.querySelector('${W} [data-export-sheet="cover"] img')?.naturalWidth === 1000`, 'the Project\'s own', 8000);
    await hers();
    const mine = await state();
    await sleep(2500);   // a write would have landed by now
    const held = await kept();
    await frame('cover-kept-project-2560');
    await press(`${W} [data-export-scope-pick="page"]`, 1500);
    await press(`${W} [data-export-way="epub"] .wz-export-pick`, 1500);
    const page = await settled();
    await press(`${W} [data-export-scope-pick="project"]`, 1500);
    await press(`${W} [data-export-way="epub"] .wz-export-pick`, 1500);
    await hers();
    const returned = await state();
    ok('CL5 This Project shows This Page\'s cover until she picks there; hers there is not kept with the Page, and each window shows its own', project.first && J(project.size) === J(picked.size) && mine.first && J(mine.size) === J([1000, 1500]) && held === ref
      && project.scope === 'project' && mine.scope === 'project' && page.scope !== 'project' && returned.scope === 'project' && page.first && J(page.size) === J(picked.size) && returned.first && J(returned.size) === J([1000, 1500]), { project, mine, keptSame: held === ref, page, returned });

    await close(); await open();
    await press(`${W} [data-format-row="cover"] [data-format-pick="cover-none"]`, 1500);
    const gone = await state(), keptGone = await kept();
    await close();
    await ev("location.hash = '#/'; null"); await sleep(1500);
    await visit();
    await open(); await sleep(1500);
    const still = await state();
    ok('CL6 None: the document keeps no cover, and the window opens without one', gone.chosen === 'cover-none' && !gone.first && keptGone === null && still.chosen === 'cover-none' && !still.first, { gone, keptGone, still });

    // a cover again, then Export pressed at once while the picture is slow to be read back
    await ev(`(async () => { const k = document.createElement('canvas'); k.width = 800; k.height = 1280; const g = k.getContext('2d'); g.fillStyle = '#6B3E2E'; g.fillRect(0, 0, 800, 1280);
      const blob = await new Promise((r) => k.toBlob(r, 'image/jpeg', 0.9));
      const input = document.querySelector('${W} [data-export-cover-file]'); const dt = new DataTransfer(); dt.items.add(new File([blob], 'cover.jpg', { type: 'image/jpeg' })); input.files = dt.files; input.dispatchEvent(new Event('change', { bubbles: true })); return true; })()`);
    await settled();
    await until(`!!JSON.parse(localStorage.getItem('writer-studio-projects') || '[]').find((p) => p.title === ${J(DOC)})?.docSettings?.export?.cover`, 'the cover kept', 10000);
    await close();
    await ev("window.__slow = 6000; window.__blobs = []; HTMLAnchorElement.prototype.click = function () {}; if (!window.__kept) { window.__kept = URL.createObjectURL.bind(URL); URL.createObjectURL = (b) => { const u = window.__kept(b); if (b instanceof Blob) window.__blobs.push(b); return u; }; } null");
    await open();
    const waiting = await state();
    await press(`${W} [data-export-go]`, 200);
    const made = await until("window.__blobs.some((b) => b.type === 'application/epub+zip')", 'the e-book written', 30000);
    const holds = made ? await ev(`(async () => { const b = window.__blobs.filter((x) => x.type === 'application/epub+zip').pop(); const a = new Uint8Array(await b.arrayBuffer()); let s = ''; for (let i = 0; i < a.length; i += 0x8000) s += String.fromCharCode(...a.subarray(i, i + 0x8000)); return s.includes('images/cover.jpg'); })()`) : false;
    ok('CL7 Export pressed while the kept picture is still being read: the e-book waits for it and takes it', !waiting.first && made && holds === true, { waiting, made, holds });
    await ev('window.__slow = 0; null');
    await close();
  });
} catch (e) { ok('the run ended', false, String((e && e.stack) || e).slice(0, 600)); }
console.log(`EXPORT-KEPT-COVER-LIVE-DEC26 VERIFY: ${fails || count !== 7 ? 'FAIL' : 'PASS'} - ${count - fails} of ${count}`);
process.exitCode = fails || count !== 7 ? 1 : 0;
