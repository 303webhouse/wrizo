// EXPORT: IMPORT IS THE EXPORT WINDOW'S SISTER (Fable, Dec 27, 12:16 am: "one window, the same size, the same ground, letters and buttons as Export's in each look", in two states).
//   W1  New's one "Import" line opens the window over her page, which stays under it: ten ways in, the drop place with Open a File, the paste field; the window is Export's size
//   W2  a typed novel: its Title Page and chapters listed, the first one's page drawn at the right, the dark button says what it will make; nothing is written before the press
//   W3  pressing another chapter draws that chapter's page
//   W4  in the four looks at 2560 and 1366: both states stand inside the window, the dark button on the screen
//   W0  every page and control was reached
// Run: node scripts/harness/import-window-live-dec27.mjs (from apps/desktop, after pnpm build:web)
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import * as H from './helpers/moving-house.mjs';

Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const J = (v) => JSON.stringify(v);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const NAMES = ['W1', 'W2', 'W3', 'W4', 'W0'];
const checks = [];
const ok = (name, pass, detail = '') => { const c = { name, pass: !!pass }; checks.push(c); console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${name}${c.pass ? '' : '  :: ' + (typeof detail === 'string' ? detail : J(detail)).slice(0, 900)}`); };
const FRAMES = process.env.WS_FRAMES || (process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'frames') : '');
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'wz-import-window-'));
const NOVEL = path.join(TMP, 'The Salt Road.docx');
fs.writeFileSync(NOVEL, H.plain());

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const until = (cond, label, timeout = 20000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
  const unreached = [];
  const at = (sel) => ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return r.width ? { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) } : null; })()`);
  const press = async (sel, wait = 600) => { let p = null; for (let i = 0; i < 25 && !(p = await at(sel)); i += 1) await sleep(200); if (!p) { unreached.push(`${sel}: absent`); return false; } await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(wait); return true; };
  const frame = async (name) => { if (!FRAMES) return; await app.mouseMove(2, 2); await sleep(150); const shot = await app.cdp('Page.captureScreenshot', { format: 'png' }); const data = shot.data ?? shot.result?.data; fs.mkdirSync(FRAMES, { recursive: true }); fs.writeFileSync(path.join(FRAMES, `${name}.png`), Buffer.from(data, 'base64')); };
  const give = async (file) => {
    const doc = await app.cdp('DOM.getDocument', { depth: -1 });
    const node = await app.cdp('DOM.querySelector', { nodeId: doc.root?.nodeId ?? doc.result.root.nodeId, selector: '[data-import-file-input]' });
    const nodeId = node.nodeId ?? node.result?.nodeId;
    if (!nodeId) { unreached.push('the input'); return; }
    await app.cdp('DOM.setFileInputFiles', { nodeId, files: [file] });
  };
  const written = () => ev(`(() => { window.wrizoFlushNow(); return JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').filter((e) => !e.deletedAt).length; })()`);
  const boot = async (theme) => {
    await app.goto('/');
    await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-theme','${theme}'); ${theme === 'nomad' ? "localStorage.setItem('wrizo-nomad','1');" : ''} null`);
    await ev('window.__was = 1; null');
    await app.reload();
    await until("!window.__was && typeof window.wrizoCreateJournalPage === 'function' && !!localStorage.getItem('wz.owner')", 'a new document, signed in', 45000);
    await ev(`(() => { const W = window; const d = W.wrizoCreateDrawer('The Salt Road'); W.wrizoCreateJournalPage({ id: 'here', text: 'Salt on his coat, and the harbor still asleep under it.', createdAt: new Date().toISOString(), origin: 'loose', source: 'page', pageType: 'manuscript' }); W.wrizoFlushNow(); window.machina2Clock?.('23:00'); return d.id; })()`);
    await ev(`localStorage.setItem('wrizo-mode-page-here', 'drafting'); location.hash = '#/page/here'; null`);
    if (!(await until("!!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", 'the page', 45000))) unreached.push('page');
    await sleep(900);
  };
  // New, then its one Import line
  const openDoor = async () => {
    if (await ev("document.documentElement.dataset.theme === 'nomad' && !!document.querySelector('.nomad-here')")) await press('.nomad-here', 900);
    await press('[data-reorg-rail] [data-category="reorg-docs"]', 900);
    if (!(await until("!!document.querySelector('[data-onelist] [data-new=window]')", 'the list', 8000))) unreached.push('the list');
    await press('[data-onelist] [data-new="window"]', 700);
    await press('[data-new-window] [data-new-import]', 900);
    if (!(await until("!!document.querySelector('[data-import-window]')", 'the window', 15000))) unreached.push('the window');
    await sleep(500);
  };
  const shape = () => ev(`(() => { const w = document.querySelector('[data-import-window] .wz-export'); if (!w) return null; const r = w.getBoundingClientRect(); const inside = (s) => { const e = w.querySelector(s); if (!e) return false; const b = e.getBoundingClientRect(); return b.width > 0 && b.bottom <= r.bottom + 0.5 && b.right <= r.right + 0.5 && b.top >= r.top - 0.5; };
    const foot = [...w.querySelectorAll('[data-import-way]')].every((c) => { const b = c.getBoundingClientRect(); return b.bottom <= r.bottom + 0.5 && b.width > 0; });
    return { w: Math.round(r.width), h: Math.round(r.height), ways: w.querySelectorAll('[data-import-way]').length, foot, open: inside('[data-import-open]'), paste: inside('[data-import-paste-go]'), go: inside('[data-file-go]'), sheet: inside('.wz-importwin-sheet') }; })()`);
  const planned = () => until("!!document.querySelector('[data-file-go]')", 'the plan', 30000);

  const seen = [];
  for (const [w, h] of [[2560, 1250], [1366, 768]]) {
    await app.emulateDpr(1, w, h);
    for (const theme of ['machina', 'plateau', 'flux', 'nomad']) {
      const tag = `[${theme} ${w}]`;
      await boot(theme);
      const before = await written();
      await openDoor();
      const first = await shape();
      const under = await ev("({ hash: location.hash, page: !!document.querySelector('.forward-only-editor') })");
      await frame(`import-window-1-${theme}-${w}`);
      await give(NOVEL);
      await planned();
      await sleep(700);
      const second = await shape();
      const plan = await ev(`(() => { const w = document.querySelector('[data-import-window]'); if (!w) return null; return { secs: [...w.querySelectorAll('[data-file-sections] li span')].map((s) => s.textContent), go: w.querySelector('[data-file-go]')?.textContent.trim(), sheet: w.querySelector('.wz-importwin-sheet')?.textContent.slice(0, 120) ?? null }; })()`);
      const unwritten = (await written()) === before;
      await frame(`import-window-2-${theme}-${w}`);
      seen.push({ tag, theme, w, first, second, plan, under, unwritten });
      if (w === 2560 && theme === 'machina') {
        ok(`${tag} W1 the window opens over her page, which stays under it: ten ways, Open a File and the paste field, at Export's size`, first && first.ways === 10 && first.open && first.paste && first.foot && under.hash === '#/page/here' && under.page && first.w === 1840 && first.h === 1040, { first, under });
        ok(`${tag} W2 the typed novel: Title Page and its chapters, the first page drawn, the button says what it makes, nothing written yet`, plan && plan.secs.length === 5 && plan.secs[0] === 'Title Page' && /Make 5 Sections/.test(plan.go ?? '') && second.sheet && second.go && unwritten, { plan, second, unwritten });
        await press('[data-file-sections] li:nth-child(3) button', 700);
        const third = await ev(`(() => ({ on: [...document.querySelectorAll('[data-file-sections] li button')].map((b) => b.getAttribute('aria-pressed')), sheet: document.querySelector('.wz-importwin-sheet')?.textContent.slice(0, 200) }))()`);
        ok(`${tag} W3 the third chapter pressed: its own first page is drawn`, third.on[2] === 'true' && third.sheet !== plan.sheet && /CHAPTER TWO/.test(third.sheet ?? ''), third);
        await frame(`import-window-3-${theme}-${w}-third`);
      }
    }
  }
  ok('W4 the four looks at 2560 and 1366: both states inside the window', seen.length === 8 && seen.every((s) => s.first?.open && s.first.foot && s.first.paste && s.second?.go && s.second.sheet), seen.map((s) => ({ tag: s.tag, first: s.first, second: s.second })));
  ok('W0 every page and control was reached', unreached.length === 0, unreached);

  const green = checks.every((c) => c.pass) && checks.length === NAMES.length;
  console.log(`IMPORT-WINDOW-LIVE VERIFY: ${green ? 'PASS' : 'FAIL'} (${checks.length} checks)`);
  process.exitCode = green ? 0 : 1;
});
try { fs.rmSync(TMP, { recursive: true, force: true }); } catch { /* our own scratch; leave it if the browser still holds a file */ }
