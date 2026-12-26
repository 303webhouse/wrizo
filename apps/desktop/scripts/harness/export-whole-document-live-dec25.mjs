// HER FACE IN THE PDF, IN THE APP (EXPORT, Dec 25; Fable, Dec 25, 10:16 pm: the PDF in her face). The rules of the files, without a browser: export-whole-document-dec25.mjs.
// A Page set in Lora, with a few words she set in Arial: the window's picture draws them in the PDF's own letters, the file holds them, and both again after she has been away (the faces load late).
//   WL1  premise: the window's PDF picture opens on the Page
//   WL2  its words are drawn in Lora, and those few in Arimo, from the file's own letters, loaded
//   WL3  Export PDF holds Lora and Arimo, and not Courier Prime
//   WL4  she goes to the Desk and comes back, no reload: the same again
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1', WS_RAIL_GROWS: '1' });
import fs from 'node:fs';
import path from 'node:path';
const { withHarness } = await import('../runtime-verify.mjs');
const J = (v) => JSON.stringify(v), sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${J(got).slice(0, 900)}`}`); };
const FRAMES = process.env.WS_FRAMES || (process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'frames') : '');
const TEXT = ['Lighthouse keepers in the nineteenth century were paid badly and watched closely, yet many of them stayed for decades at their posts.',
  'Few left of their [own]{.font-arial} accord, and the record shows that the work gave a household and a standing in the town.'].join('\n\n');

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const until = (cond, label, timeout = 30000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
    const frame = async (name) => { if (!FRAMES) return; const shot = await app.cdp('Page.captureScreenshot', { format: 'png' }); const data = shot.data ?? shot.result?.data; fs.mkdirSync(FRAMES, { recursive: true }); fs.writeFileSync(path.join(FRAMES, `${name}.png`), Buffer.from(data, 'base64')); };
    const press = async (sel, wait = 800) => { const p = await ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return r.width ? { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) } : null; })()`); if (!p) return false; await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(wait); return true; };
    await app.emulateDpr(1, 2560, 1250);
    await app.goto('/'); await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); null");
    await app.reload(); await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoPatchEntry", { label: 'the seams', timeout: 30000 });
    await ev(`(() => { window.wrizoCreateJournalPage({ id: 'lora', text: ${J(TEXT)}, createdAt: '2026-12-25T00:00:00.000Z', source: 'page', origin: 'loose' }); window.wrizoPatchEntry('lora', { pageSettings: { name: 'Keepers', face: { name: 'Lora', generic: 'serif', source: 'bundled' } } }); return window.wrizoFlushNow(); })()`);
    const there = () => until("location.hash.includes('lora') && !!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", 'the page', 60000);
    const open = async () => {
      if (!(await ev("!!document.querySelector('[data-export-window]')"))) { await app.keyCombo('e', { shift: true }); await sleep(900); }
      await until("!!document.querySelector('[data-export-window] [data-export-way=\"pdf\"]')", 'the window', 10000);
      await press('[data-export-way="pdf"] .wz-export-pick', 800);
      return until("!!document.querySelector('[data-export-window] [data-export-sheet=\"pdf\"] style')", 'the picture in her face');
    };
    const picture = () => ev(`(async () => { await document.fonts.ready; const s = document.querySelector('[data-export-window] [data-export-sheet="pdf"]'); if (!s) return null;
      const fam = (t) => getComputedStyle(t).fontFamily.replace(/["']/g, '');
      const texts = [...s.querySelectorAll('text')].map((t) => [t.textContent, fam(t)]);
      return { texts, style: (s.querySelector('style')?.textContent ?? '').slice(0, 120), lora: document.fonts.check("12px 'wz-pdf-lora'"), loaded: [...document.fonts].filter((f) => /wz-pdf-/.test(f.family) && f.status === 'loaded').map((f) => f.family.replace(/["']/g, '')) }; })()`);
    const file = async () => {
      await ev(`(() => { window.__blobs = []; if (window.__spied) return null; window.__spied = 1; HTMLAnchorElement.prototype.click = function () {}; const real = URL.createObjectURL.bind(URL); URL.createObjectURL = (b) => { const u = real(b); if (b instanceof Blob) window.__blobs.push(b); return u; }; return null; })()`);
      await press('[data-export-window] [data-export-go]', 400);
      if (!(await until("window.__blobs.some((b) => b.type === 'application/pdf')", 'the PDF'))) return '';
      return ev("(async () => { const a = new Uint8Array(await window.__blobs.filter((x) => x.type === 'application/pdf').pop().arrayBuffer()); let s = ''; for (let i = 0; i < a.length; i += 32768) s += String.fromCharCode(...a.subarray(i, i + 32768)); return [...s.matchAll(/BaseFont \\/(\\S+)/g)].map((m) => m[1]).join(' '); })()");
    };
    const close = async () => { for (const t of ['keyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type: t, key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 }); await until("!document.querySelector('[data-export-window]')", 'closed', 5000); };
    const inHers = (p) => !!p   // (not document.fonts.check: it waits for the Latin Extended file, which nothing on the Page asks for)
      && p.loaded.includes('wz-pdf-lora') && p.loaded.includes('wz-pdf-arial') && p.style.includes("font-family:'wz-pdf-lora'")
      && p.texts.some(([t, f]) => t.startsWith('Lighthouse') && f.startsWith('wz-pdf-lora')) && p.texts.some(([t, f]) => t === 'own' && f.startsWith('wz-pdf-arial'));

    await app.reload(); await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'a new document', timeout: 30000 });
    await ev("localStorage.setItem('wrizo-mode-page-lora', 'drafting'); location.hash = '#/page/lora'; null"); await there(); await sleep(1500);
    const opened = await open(); await sleep(1500);
    const p1 = await picture();
    ok('WL1 premise: the window\'s PDF picture opens on the Page', opened && !!p1?.texts.length, p1);
    ok('WL2 its words are drawn in Lora, and those few in Arimo, from the file\'s own letters, loaded', inHers(p1), p1);
    await frame('whole-pdf-lora-2560');
    const names1 = await file();
    ok('WL3 Export PDF holds Lora and Arimo, and not Courier Prime', /\+Lora\b/.test(names1) && /\+Arimo\b/.test(names1) && !/CourierPrime/.test(names1), names1);
    await app.emulateDpr(1, 1366, 768); await sleep(900); await frame('whole-pdf-lora-1366'); await app.emulateDpr(1, 2560, 1250); await sleep(600);
    await close();
    await ev("location.hash = '#/'; null"); await sleep(2000);
    await ev("location.hash = '#/page/lora'; null"); await there(); await sleep(1500);
    const again = await open(); await sleep(1500);
    const p2 = await picture(), names2 = await file();
    ok('WL4 to the Desk and back, no reload: the same again', again && inHers(p2) && /\+Lora\b/.test(names2), { p2, names2 });
  });
} catch (e) { ok('the run ended', false, String(e).slice(0, 300)); }
console.log(`EXPORT-WHOLE-DOCUMENT-LIVE-DEC25 VERIFY: ${fails || count !== 4 ? 'FAIL' : 'PASS'} - ${count - fails} of ${count}`);
process.exitCode = fails || count !== 4 ? 1 : 0;
