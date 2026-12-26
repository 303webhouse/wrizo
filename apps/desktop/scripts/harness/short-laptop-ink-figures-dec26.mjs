// AN ORDINARY LAPTOP (Fable, Dec 26, 7:13: "small" is 1366 x 625 and 1280 x 590 too). Every control of the Ink tab and of the Figures tab can be reached there: in sight as it stands, or after scrolling
// a part of the menu that scrolls under her hand (never one only a script can scroll), and it is the thing under the pointer. In the four looks.
//   SL1  the Ink tab, the Studio and each of its rows open
//   SL2  the Figures tab: a table's tools, a chart's tools, a picture's tools
//   SL3  a book's Copyright page: her words and the way to the next Section in sight
//   SL4  the Ink tab's pinned brush and colors stand on a solid ground, so nothing scrolled under them prints over them
// Run: node scripts/harness/short-laptop-ink-figures-dec26.mjs (from apps/desktop, after the web build)
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const { menuAt } = await import('../menu-at.mjs');
const J = JSON.stringify, sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const checks = [], EXPECTED = 4;
const ok = (name, pass, got) => { checks.push(pass); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass ? '' : `  -- ${J(got).slice(0, 2400)}`}`); };
const DIR = fs.mkdtempSync(path.join(process.env.RUNNER_TEMP || os.tmpdir(), 'short-'));
const FRAMES = process.env.WS_FRAMES || (process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'frames') : '');
const SIZES = [[1366, 625], [1280, 590]], LOOKS = ['machina', 'flux', 'nomad', 'plateau'];
/** The controls of the open front menu she cannot reach: scrolled only where her own hand could. */
const UNREACHED = `(() => {
  const panel = document.querySelector('.wz-sliver-panel'); if (!panel) return ['no panel'];
  const name = (e) => (e.getAttribute('aria-label') || e.textContent || e.getAttribute('placeholder') || e.className || e.tagName).toString().trim().slice(0, 28);
  const scrolls = (p) => { const o = getComputedStyle(p).overflowY; return (o === 'auto' || o === 'scroll') && p.scrollHeight > p.clientHeight + 1; };
  const out = [];
  for (const e of panel.querySelectorAll('button, input:not([type=file]):not([type=color]), select, textarea')) {
    const cs = getComputedStyle(e); let r = e.getBoundingClientRect();
    if (!r.width || !r.height || cs.visibility === 'hidden' || e.disabled || e.closest('[hidden], [aria-hidden=true]')) continue;
    for (let p = e.parentElement; p; p = p.parentElement) if (scrolls(p)) { const b = p.getBoundingClientRect(), low = Math.min(b.bottom, innerHeight); r = e.getBoundingClientRect(); if (r.bottom > low) p.scrollTop += r.bottom - low + 4; else if (r.top < b.top) p.scrollTop -= b.top - r.top + 4; }
    r = e.getBoundingClientRect();
    // the Ink tab's brush and colors stay pinned at the top: what has gone under them comes back by scrolling up, as her hand would
    const pin = panel.querySelector('.wz-ink-face');
    if (pin && !pin.contains(e)) { const under = pin.getBoundingClientRect().bottom - r.top; if (under > 0) for (let p = e.parentElement; p; p = p.parentElement) if (scrolls(p)) { p.scrollTop -= under + 4; break; } r = e.getBoundingClientRect(); }
    const hit = document.elementFromPoint(r.left + r.width / 2, Math.min(r.top + r.height / 2, innerHeight - 1));
    if (r.bottom > innerHeight + 1 || r.top < -1 || !hit || !(e === hit || e.contains(hit) || hit.closest('label')?.contains(e))) out.push(name(e) + ' @' + Math.round(r.top) + '-' + Math.round(r.bottom));
  }
  return out;
})()`;

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const until = (cond, label, timeout = 20000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
  const press = async (sel, wait = 900) => { const p = await ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return r.width ? { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) } : null; })()`); if (!p) return false; await app.mouseMove(p.x - 6, p.y - 6); await app.mouseMove(p.x, p.y); await sleep(400); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(wait); return true; };
  const setFiles = async (selector, files) => { const doc = await app.cdp('DOM.getDocument', { depth: 0 }); const node = await app.cdp('DOM.querySelector', { nodeId: doc.root.nodeId, selector }); if (!node.nodeId) return false; await app.cdp('DOM.setFileInputFiles', { nodeId: node.nodeId, files }); return true; };
  const frame = async (n) => { if (!FRAMES) return; const shot = await app.cdp('Page.captureScreenshot', { format: 'png' }); fs.mkdirSync(FRAMES, { recursive: true }); fs.writeFileSync(path.join(FRAMES, `short-${n}.png`), Buffer.from(shot.data ?? shot.result?.data, 'base64')); };
  const ink = [], fig = [], book = [], thin = [];
  for (const [w, h] of SIZES) {
    for (const look of LOOKS) {
      const tag = `${look} ${w}x${h}`;
      await app.emulateDpr(1, w, h);
      await app.goto('/');
      await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); null");
      await app.reload();
      await until("typeof window.wrizoCreateProject === 'function'", 'the seams', 40000);
      await ev(`window.wrizoTheme.set(${J(look)}); history.replaceState(null, '', '/?reorg=1#/'); null`);
      await app.reload();
      await until("typeof window.wrizoCreateProject === 'function'", 'the seams', 40000);
      await ev("const real = window.fetch.bind(window); window.fetch = (u, o) => (String(u && u.url ? u.url : u).includes('/api/file') ? Promise.reject(new TypeError('offline')) : real(u, o)); null");
      await ev(`(() => { const W = window;
        W.wrizoCreateJournalPage({ id: 'sl-ink', text: 'A line of her words.', source: 'page', origin: 'loose', createdAt: '2026-04-01T00:00:00.000Z' });
        const p = W.wrizoCreateProject('Salt Road'); W.wrizoPatchProject(p.id, { docSettings: { menuType: 'paper' } });
        W.wrizoCreateJournalPage({ id: 'sl-fig', text: 'What the boat carried is below.\\n\\n', projectId: p.id, origin: 'project', source: 'page', orderIndex: 0, createdAt: '2026-04-02T00:00:00.000Z' });
        const s = W.wrizoCreateProject('The Ferry', 'creative'); W.wrizoCreateJournalPage({ id: 'sl-cp', text: '© 2026, N. Author. All rights reserved.', projectId: s.id, origin: 'project', source: 'page', orderIndex: 0, createdAt: '2026-04-03T00:00:00.000Z' });
        W.wrizoCreateJournalPage({ id: 'sl-c1', text: 'The tide came in.', projectId: s.id, origin: 'project', source: 'page', orderIndex: 1, createdAt: '2026-04-04T00:00:00.000Z' });
        W.wrizoPatchEntry('sl-cp', { pageSettings: { menuType: 'story', name: 'Copyright', order: 0 } }); W.wrizoPatchEntry('sl-c1', { pageSettings: { menuType: 'story', name: 'Chapter 1', order: 1 } });
        for (const id of ['sl-ink', 'sl-fig', 'sl-cp', 'sl-c1']) localStorage.setItem('wrizo-mode-page-' + id, 'drafting');
        W.wrizoFlushNow(); return null; })()`);
      const open = async (id) => { await ev(`location.hash = '#/page/${id}'; null`); await until("!!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", id, 40000); await sleep(1300); };
      const look_ = async (into, what) => { const bad = await ev(UNREACHED); if (bad.length) { into.push({ at: `${tag} ${what}`, bad: bad.slice(0, 6) }); await frame(`${look}-${w}-${what.replace(/\W+/g, '-')}`); } };

      await open('sl-ink');
      if (!(await menuAt(app, 'left', 'ink'))) ink.push({ at: tag, bad: ['the Ink tab did not open'] });
      await sleep(600);
      await look_(ink, 'ink');
      // what scrolls under the pinned brush and colors must not print over them
      const ground = await ev("(() => { const e = document.querySelector('.wz-sliver-panel .wz-ink-face'); if (!e) return null; const c = getComputedStyle(e).backgroundColor, a = c.startsWith('rgba') ? Number(c.split(',')[3].replace(')', '')) : c === 'transparent' ? 0 : 1; return { c, a }; })()");
      if (!ground || ground.a < 1) thin.push({ at: tag, ground });
      if (await ev("document.querySelector('.wz-ink-studio')?.getAttribute('aria-expanded') !== 'true'")) await press('.wz-ink-studio', 700);
      await look_(ink, 'studio');
      const rows = await ev("[...document.querySelectorAll('.wz-sliver-panel [data-ink-row]')].map((e) => e.getAttribute('data-ink-row'))");
      for (const row of rows) { if (await press(`.wz-sliver-panel [data-ink-row="${row}"]`, 800)) { await look_(ink, `row ${row}`); await press(`.wz-sliver-panel [data-ink-row="${row}"]`, 500); } }
      if (await press('.wz-ink-export', 700)) await look_(ink, 'export');
      if (!rows.length) ink.push({ at: tag, bad: ['no rows found'] });

      await open('sl-fig');
      await ev("(() => { const ed = document.querySelector('.forward-only-editor'); ed.focus(); const r = document.createRange(); r.selectNodeContents(ed); r.collapse(false); const s = getSelection(); s.removeAllRanges(); s.addRange(r); return true; })()");
      const figures = async () => { await app.mouseMove(150, 300); await sleep(400); const m = await menuAt(app, 'left', 'figures'); await until("!!document.querySelector('[data-figure-make=table]')", 'the makes', 8000); return m; };
      await figures();
      if (await press('[data-figure-make="table"]', 1400)) await look_(fig, 'table tools'); else fig.push({ at: tag, bad: ['no Table button'] });
      await press('[data-figure-back]', 700);
      await figures();
      if (await press('[data-figure-make="chart"]', 1400)) { await press('[data-chart-row="0"] [data-chart-name]', 300); await app.typeKeys('A'); await app.key('Tab'); await app.typeKeys('4'); await sleep(1200); await look_(fig, 'chart tools'); } else fig.push({ at: tag, bad: ['no Chart button'] });
      await press('[data-figure-back]', 700);
      await figures();
      const k = await ev("(() => { const c = document.createElement('canvas'); c.width = 320; c.height = 200; return c.toDataURL('image/png').split(',')[1]; })()");
      const file = path.join(DIR, 'p.png'); fs.writeFileSync(file, Buffer.from(k, 'base64'));
      await setFiles('[data-figure-file]', [file]);
      if (await until("!!document.querySelector('[data-figures] [data-figure-caption-in]')", 'picture tools', 12000)) { await sleep(900); await look_(fig, 'picture tools'); } else fig.push({ at: tag, bad: ['no picture tools'] });

      await open('sl-cp');
      const seen = await ev("(() => { const r = [...document.querySelector('.forward-only-editor').querySelectorAll('.wz-row')].find((x) => x.textContent.includes('All rights')), n = [...document.querySelectorAll('.wz-ink-sheet button')].find((x) => x.textContent.includes('Chapter 1')); return { words: r ? Math.round(r.getBoundingClientRect().bottom) : null, onward: n ? Math.round(n.getBoundingClientRect().bottom) : null, tall: innerHeight }; })()");
      if (!(seen.words !== null && seen.words < seen.tall - 40 && seen.onward !== null && seen.onward < seen.tall - 36)) { book.push({ at: tag, seen }); await frame(`${look}-${w}-copyright`); }
    }
  }
  ok('SL1: the Ink tab on a short laptop: every control can be reached', ink.length === 0, ink);
  ok('SL2: the Figures tab on a short laptop: every control of a table, a chart and a picture can be reached', fig.length === 0, fig);
  ok('SL3: a book\'s Copyright page on a short laptop: her words and the way on are in sight', book.length === 0, book);
  ok('SL4: the pinned top of the Ink tab is solid in all four looks', thin.length === 0, thin);
  console.log('INK', J(ink).slice(0, 6000));
  console.log('FIG', J(fig).slice(0, 6000));
});
const fails = checks.filter((c) => !c).length + (checks.length === EXPECTED ? 0 : 1);
console.log(fails ? `\nSHORT-LAPTOP-INK-FIGURES VERIFY: FAIL - ${fails}/${EXPECTED} failed` : `\nSHORT-LAPTOP-INK-FIGURES VERIFY: PASS (${checks.length} checks)`);
process.exit(fails ? 1 : 0);
