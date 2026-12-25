// probe: first pictures of the one list (never named)
import { mkdirSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { withHarness } from '../runtime-verify.mjs';
const FRAMES = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'one-list-frames');
mkdirSync(FRAMES, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const words = (s, n) => Array.from({ length: n }, (_, i) => s.split(' ')[i % s.split(' ').length]).join(' ');
const TEXT = 'The water had been in the kitchen before it was in the street. Maren Oake stood on the third stair and counted what was floating.';
let ok = true;
try {
  await withHarness(async (app) => {
    const js = (e) => app.evalJs(e);
    await app.emulateDpr(1, 2560, 1250);
    await app.goto('/');
    await js("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); null");
    await app.reload();
    await app.waitFor("typeof window.wrizoParts === 'object' && typeof window.wrizoCreateBinder === 'function' && typeof window.wrizoCreateDrawer === 'function'", { label: 'seams', timeout: 30000 });
    const ids = await js(`(() => { const W = window, P = W.wrizoParts;
      const salt = W.wrizoCreateDrawer('The Salt Road').id;
      const boat = W.wrizoCreateBinder('The Ninth Boat', 'book', salt).id;
      const secs = [['Low Water', ${JSON.stringify(words(TEXT, 69))}], ['The Second Count', ${JSON.stringify(words(TEXT, 30))}], ['The Wall', '']].map(([n, t]) => { const id = P.newPart(boat); W.wrizoPatchEntry(id, { text: t }); P.renamePart(id, n); return id; });
      const kind = (d, menuType) => W.wrizoPatchProject(d, { docSettings: { menuType } });
      kind(boat, 'story');
      const one = (title, type, drawer, text, n) => { const d = W.wrizoCreateBinder(title, type, drawer).id; if (type !== 'creative') kind(d, type); for (let i = 0; i < n; i += 1) { const id = P.newPart(d); W.wrizoPatchEntry(id, { text }); P.renamePart(id, n > 1 ? title + ' ' + (i + 1) : title); } };
      one('Counting the Dead at Sea', 'paper', salt, ${JSON.stringify(words(TEXT, 63))}, 1);
      one('Low Water, the Film', 'script', salt, ${JSON.stringify(words(TEXT, 40))}, 1);
      const tide = W.wrizoCreateDrawer('The Tide Table').id; for (let i = 1; i <= 12; i += 1) one('Tide poem ' + i, 'creative', tide, 'low water again', 1);
      const grant = W.wrizoCreateDrawer('Harbor Grant 2027').id; for (const n of ['Budget', 'Narrative', 'Letters']) one(n, 'creative', grant, 'a harbor', 1);
      W.wrizoCreateJournalPage({ id: 'loose1', text: 'A note about gulls', origin: 'loose', source: 'page' });
      W.wrizoCreateJournalPage({ id: 'loose2', text: 'Names for the boats', origin: 'loose', source: 'page' });
      W.wrizoCreateJournalPage({ id: 'bd1', text: 'Harbour map', pageType: 'board', projectId: boat, origin: 'loose', source: 'page' });
      W.wrizoFlushNow();
      return { page: secs[0] }; })()`);
    const shot = async (name) => writeFileSync(path.join(FRAMES, `E-${name}.png`), Buffer.from((await app.cdp('Page.captureScreenshot', { format: 'png' })).data, 'base64'));
    const press = async (sel, wait = 900) => { const p = await js(`(() => { const e = document.querySelector(${JSON.stringify(sel)}); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()`); if (!p) return false; await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(wait); return true; };
    const measure = () => js("(() => { const r = (s) => { const e = document.querySelector(s); if (!e) return null; const b = e.getBoundingClientRect(); return [Math.round(b.left), Math.round(b.right), Math.round(b.top), Math.round(b.width)]; }; return JSON.stringify({ pop: r('.wz-cascade-panel'), page: r('.mode-page'), over: (() => { const b = document.querySelector('.wz-onelist'); return b ? [b.scrollWidth - b.clientWidth, b.scrollHeight - b.clientHeight] : null; })() }); })()");
    const open = async (theme, w, h, room) => {
      await app.emulateDpr(1, w, h);
      await js(`window.wrizoTheme.set('${theme}'); localStorage.setItem('wrizo-mode-page-${ids.page}', 'drafting'); null`);
      await js(`history.replaceState(null, '', '/?reorg=1&arbor2=1&flux3=1#/page/${ids.page}')`);
      await app.reload();
      await app.waitFor("!!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", { label: 'page', timeout: 30000 });
      await js(`document.documentElement.setAttribute('data-room', '${room}'); null`);
      await sleep(1500);
      console.log('door ' + await press('[data-category="reorg-docs"]'));
      console.log(theme + ' ' + w + ' ' + room + ' ' + await measure());
    };
    for (const theme of ['machina', 'plateau', 'flux']) {
      await open(theme, 2560, 1250, 'dark');
      await shot(theme + '-1-pages');
      for (const [n, tab] of [['2-projects', 'projects'], ['3-boards', 'boards'], ['4-shelf', 'shelf'], ['5-trash', 'trash']]) { console.log(tab + ' ' + await press(`[data-onelist] [data-tab="${tab}"]`) + ' ' + await measure()); await shot(theme + '-' + n); }
      await press('[data-onelist] [data-tab="pages"]');
      await press('[data-onelist] .wz-one-fold .wz-one-open'); await shot(theme + '-6-another-project');
      console.log('menu ' + await press('[data-onelist] [data-this-project] [data-current] .wz-row-more')); await shot(theme + '-7-menu');
      await js("document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); null"); await sleep(500);
      console.log('find ' + await press('[data-onelist] [data-one-find]', 300)); await app.cdp('Input.insertText', { text: 'wa' }); await sleep(900); await shot(theme + '-8-find');
      for (const [w, h] of [[1920, 970], [1366, 768]]) { await open(theme, w, h, 'dark'); await shot(theme + '-9-' + w); }
      await open(theme, 2560, 1250, 'light'); await shot(theme + '-d-day');
    }
    await open('machina', 2560, 1250, 'dark');
    await press('[data-category="reorg-docs"]');
    console.log('count ' + await press('[data-session-door]') + ' ' + await js("JSON.stringify({ fold: !!document.querySelector('[data-session-fold][aria-expanded=true]') })")); await shot('z-count-session');
  });
} catch (e) { ok = false; console.log('HARNESS ERROR ' + ((e && e.stack) || e)); }
console.log(ok ? '\nONE-LIST-FRAMES VERIFY: PASS (frames)' : '\nONE-LIST-FRAMES VERIFY: FAIL');
process.exit(ok ? 0 : 1);
