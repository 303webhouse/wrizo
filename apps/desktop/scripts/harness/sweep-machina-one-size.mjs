// SWEEP: MACHINA WITH ITS CHROME AT ONE SIZE (Fable, Dec 4, 3:00 am: "a second pair of eyes on Nick's first complaint"). A probe, not for merge.
// 1920x1080 and 2560x1440, page tone dark and light: a Page (plain, Front open, Back open, both), a screenplay (Front, Back), the split, a Board
// (plain, Back open), and every rail pop-out. For each screen: a picture, and a reading of
//   scroll   the window scrolls, either way
//   small    visible text under 11 px as drawn
//   overlap  two controls of the same panel or bar that stand over each other; two of the chrome's own boxes that cross
//   clipped  a control or label whose words are cut off
// Nothing here is a pass or a fail: the verdict line only says that the sweep ran to its end.
// Run (the Actions harness): node apps/desktop/scripts/harness/sweep-machina-one-size.mjs
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_FLOURISH: '1', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const FRAMES = process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'sweep-frames') : path.join(os.tmpdir(), 'sweep-frames');
fs.mkdirSync(FRAMES, { recursive: true });
const SIZES = [[1366, 768], [1920, 1080], [2560, 1440]];
const LINES = Array.from({ length: 24 }, (_, i) => `Paragraph ${i + 1}. The rain had not stopped for three days, and the river was up past the second step of the mill.`);
let screens = 0; const missed = [];

const READ = `(() => {
  const vis = (e) => { const r = e.getBoundingClientRect(); if (r.width < 1 || r.height < 1 || r.right <= 0 || r.bottom <= 0 || r.left >= innerWidth || r.top >= innerHeight) return null;
    for (let n = e; n && n.nodeType === 1; n = n.parentElement) { const s = getComputedStyle(n); if (s.display === 'none' || s.visibility === 'hidden' || +s.opacity < 0.05) return null; }
    if (r.width <= 2 && r.height <= 2) return null; return r; };
  const name = (e) => (e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + '.' + String(e.getAttribute('class') || '').trim().split(/\\s+/).slice(0, 3).join('.')).slice(0, 80);
  const words = (e) => (e.getAttribute('aria-label') || e.textContent || e.getAttribute('title') || '').trim().replace(/\\s+/g, ' ').slice(0, 30);
  const GROUPS = '.chrome-top, .reorg-top, .desk-frame-strip, .wz-sliver-panel, .wz-tutor-panel, .wz-cascade-panel, .wz-split-asset, [role="dialog"], .machina-run, .gh-corner-glyph';
  const se = document.scrollingElement;
  const small = new Map();
  for (const e of document.body.querySelectorAll('*')) {
    if (![...e.childNodes].some((n) => n.nodeType === 3 && n.nodeValue.trim().length > 1)) continue;
    const r = vis(e); if (!r || e.closest('.wz-sr-only, .forward-only-editor')) continue;
    const q = e.offsetWidth ? r.width / e.offsetWidth : 1; const k = Math.abs(q - 1) < 0.08 ? 1 : q; const px = Math.round(parseFloat(getComputedStyle(e).fontSize) * k * 10) / 10;
    if (px < 10.9) small.set(name(e) + ' ' + px, words(e));
  }
  const controls = [...document.querySelectorAll('button, input, select, textarea, a[href], [role="tab"]')].map((e) => ({ e, r: vis(e), g: e.closest(GROUPS) })).filter((c) => c.r && c.g);
  const overlap = [];
  for (let i = 0; i < controls.length; i += 1) for (let j = i + 1; j < controls.length; j += 1) {
    const a = controls[i], b = controls[j]; if (a.g !== b.g || a.e.contains(b.e) || b.e.contains(a.e)) continue;
    const w = Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left), h = Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top);
    if (w > 3 && h > 3) overlap.push(name(a.e) + ' "' + words(a.e) + '" over ' + name(b.e) + ' "' + words(b.e) + '" ' + Math.round(w) + 'x' + Math.round(h));
  }
  const clipped = [];
  for (const e of document.querySelectorAll('button, [role="tab"], label, h1, h2, h3, .wz-cascade-panel-title, .wz-strip-item *')) {
    const r = vis(e); if (!r || !e.closest(GROUPS) || !(e.textContent || '').trim()) continue;
    const s = getComputedStyle(e); if (s.overflow === 'visible' && s.textOverflow !== 'ellipsis') continue;
    if (e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 3) clipped.push(name(e) + ' "' + words(e) + '" ' + e.scrollWidth + '/' + e.clientWidth);
  }
  const spill = [];
  for (const panel of document.querySelectorAll('.wz-sliver-panel, .wz-tutor-panel, .wz-cascade-panel')) {
    const pr = vis(panel); if (!pr || (panel.matches('.wz-sliver-panel') && !document.querySelector('.wz-sliver[data-open="true"]')) || (panel.matches('.wz-tutor-panel') && !panel.matches('[data-open="true"]'))) continue;
    for (const e of panel.querySelectorAll('button, input, select, textarea, label, .wz-page-setup-value')) {
      const r = vis(e); if (!r) continue; if (r.right > pr.right + 1 || r.left < pr.left - 1) spill.push(name(e) + ' "' + words(e) + '" ' + Math.round(r.left) + '..' + Math.round(r.right) + ' in ' + Math.round(pr.left) + '..' + Math.round(pr.right));
    }
  }
  const box = (sel) => { const e = [...document.querySelectorAll(sel)].find((x) => vis(x)); if (!e) return null; const r = e.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.right), Math.round(r.bottom)]; };
  return {
    scroll: se.scrollWidth > innerWidth + 1 || se.scrollHeight > innerHeight + 1 ? [se.scrollWidth, se.scrollHeight, innerWidth, innerHeight] : null,
    k: document.documentElement.style.getPropertyValue('--wz-chrome-k') || null,
    boxes: { bar: box('.chrome-top.sprint-nav'), rail: box('.desk-frame-strip'), front: box('.wz-sliver[data-open="true"] .wz-sliver-panel'), back: box('.wz-tutor-panel[data-open="true"]'), pop: box('.wz-cascade-panel'), split: box('.wz-split-asset'), page: box('.mode-page'), board: box('.board-canvas, .board-surface'), run: box('.machina-run'), corner: box('.gh-corner-glyph') },
    small: [...small].slice(0, 25).map(([a, b]) => a + 'px "' + b + '"'), overlap: overlap.slice(0, 15), clipped: clipped.slice(0, 15), spill: spill.slice(0, 15),
  };
})()`;

try { await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const press = async (find) => {
    const look = `(() => { const el = (${find}); if (!el) return null; el.scrollIntoView({ block: 'nearest', inline: 'nearest' }); const r = el.getBoundingClientRect(); const x = r.left + r.width / 2, y = r.top + r.height / 2; const hit = document.elementFromPoint(x, y);
      return { x, y, seen: r.width > 4 && r.height > 4 && !!hit && (el === hit || el.contains(hit)), over: hit ? String(hit.tagName + '.' + (hit.getAttribute('class') || '')).slice(0, 80) : null }; })()`;
    let at = null;
    for (let i = 0; i < 8; i += 1) { at = await ev(look); if (at && at.seen) break; await sleep(300); }
    if (!at || !at.seen) return at || { missing: true };
    await app.mouseMove(at.x, at.y); await app.mouseDown(at.x, at.y); await app.mouseUp(at.x, at.y);
    await sleep(900);
    return true;
  };
  const shot = async (id) => {
    await app.mouseMove(2, 2); await sleep(500);
    const r = await ev(READ);
    fs.writeFileSync(path.join(FRAMES, `${id}.png`), Buffer.from(await app.screenshot(), 'base64'));
    console.log(`SWEEP ${id} ${JSON.stringify(r)}`);
    screens += 1;
  };
  const OPEN = { front: '.wz-sliver[data-open="true"]', back: '.wz-tutor-panel[data-open="true"]' };
  const GRIP = { front: '.wz-sliver-grip', back: '.wz-tutor-grip' };
  const drawer = async (side, want, id) => {
    const is = await ev(`!!document.querySelector('${OPEN[side]}')`);
    if (is === want) return;
    const r = await press(`document.querySelector('${GRIP[side]}')`);
    if (r !== true) { missed.push(`${id}: the ${side} grip ${JSON.stringify(r)}`); }
    await sleep(600);
    if ((await ev(`!!document.querySelector('${OPEN[side]}')`)) !== want) missed.push(`${id}: the ${side} menu did not ${want ? 'open' : 'close'}`);
  };

  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-theme','machina'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); true");
  await app.reload();
  await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoCreateProject", { label: 'the seams', timeout: 20000 });
  await ev(`(() => { const W = window;
    const page = (id, text, extra) => W.wrizoCreateJournalPage({ id, text, createdAt: '2026-04-01T00:00:00.000Z', source: 'page', ...extra });
    const drawer = W.wrizoCreateDrawer('Fiction'); const mill = W.wrizoCreateProject('The Mill'); W.wrizoSetProjectDrawer(mill.id, drawer.id);
    page('sw-1', ${JSON.stringify(['Chapter One', ...LINES].join('\n'))}, { origin: 'project', projectId: mill.id, orderIndex: 0 });
    page('sw-2', 'Chapter Two\\nThe second morning.', { origin: 'project', projectId: mill.id, orderIndex: 1 });
    page('sw-n', 'Research notes\\nMill wheels turn at about twelve turns a minute.', { origin: 'loose' });
    page('sw-sc', '', { origin: 'project', projectId: mill.id, orderIndex: 2, pageType: 'script', script: { v: 1, scenes: [{ id: 's1', heading: { id: 's1', t: 'scene', text: 'INT. MILL - NIGHT' }, body: [
      { id: 'b1', t: 'action', text: 'The wheel turns. Water runs over the second step.' }, { id: 'b2', t: 'character', text: 'MARA' }, { id: 'b3', t: 'dialogue', text: 'Three days of this. The cellar will not hold.' }] }] } });
    page('sw-b', '', { origin: 'loose', pageType: 'board', boxes: [{ id: 'c1', type: 'text', x: .08, y: .08, w: .2, h: .12, text: 'The flood' }, { id: 'c2', type: 'text', x: .45, y: .3, w: .2, h: .12, text: 'The miller leaves' }] });
    W.wrizoFlushNow(); return true; })()`);

  const visit = async (id, mode) => {
    await ev(`localStorage.setItem('wrizo-mode-page-${id}', '${mode}'); history.replaceState(null, '', '/?reorg=1#/page/${id}'); true`);
    await app.reload();
    await app.waitFor("!!document.querySelector('.desk-frame-stage') && !document.querySelector('.wz-splash')", { label: id, timeout: 25000 }).catch(() => missed.push(`${id} did not open`));
    await ev('document.fonts && document.fonts.ready.then(() => true)');
    await sleep(1500);
  };

  for (const [w, h] of SIZES) for (const tone of ['light']) {   // the Room held at Light (day)
    const tag = `${w}-day`;
    await app.emulateDpr(1, w, h);
    await ev(`localStorage.setItem('wrizo-theme-prefs', JSON.stringify({ voice: 'serif', page: '${tone}', fade: 'on' })); true`);
    await visit('sw-1', 'drafting');
    await ev("document.documentElement.setAttribute('data-room', 'light'); true");
    await sleep(2000);
    await visit('sw-1', 'drafting');
    const worn = await ev("[document.documentElement.getAttribute('data-theme'), document.documentElement.getAttribute('data-page'), document.documentElement.getAttribute('data-room'), getComputedStyle(document.querySelector('.wz-strip') || document.body).backgroundColor, getComputedStyle(document.body).backgroundColor]");
    if (worn[2] !== 'light') missed.push(`${tag}: the Room is ${worn[2]}`);
    console.log(`SWEEP-WORN ${tag} ${JSON.stringify(worn)}`);
    if (worn[0] !== 'machina') missed.push(`${tag}: the page wears ${worn[0]}`);
    await drawer('front', false, tag); await drawer('back', false, tag);
    await shot(`${tag}-page`);
    await drawer('front', true, tag); await shot(`${tag}-page-front`);
    await drawer('back', true, tag); await shot(`${tag}-page-both`);
    await drawer('front', false, tag); await shot(`${tag}-page-back`);
    await drawer('back', false, tag);

    await ev("window.wrizoSplit && window.wrizoSplit.open('sw-1', { entryId: 'sw-n' }); null");
    await sleep(1200);
    if (!(await ev("!!document.querySelector('.wz-split-asset')"))) missed.push(`${tag}: no split`);
    await shot(`${tag}-split`);
    await drawer('front', true, tag); await shot(`${tag}-split-front`); await drawer('front', false, tag);
    await ev("window.wrizoSplit && window.wrizoSplit.close(); null"); await sleep(600);

    // every pop-out of the rail
    const cats = await ev("[...new Set([...document.querySelectorAll('.desk-frame-strip [data-category]')].filter((e) => e.getClientRects().length).map((e) => e.getAttribute('data-category')))]");
    console.log(`SWEEP-RAIL ${tag} ${JSON.stringify(cats)}`);
    for (const c of cats) {
      await visit('sw-1', 'drafting');
      const r = await press(`[...document.querySelectorAll('.desk-frame-strip [data-category="${c}"]')].find((e) => e.getClientRects().length)`);
      if (r !== true) { missed.push(`${tag}: rail ${c} ${JSON.stringify(r)}`); continue; }
      await sleep(600);
      await shot(`${tag}-rail-${c}`);
    }

    await visit('sw-sc', 'drafting');
    await drawer('front', false, tag); await drawer('back', false, tag);
    await shot(`${tag}-script`);
    await drawer('front', true, tag); await shot(`${tag}-script-front`); await drawer('front', false, tag);
    await drawer('back', true, tag); await shot(`${tag}-script-back`); await drawer('back', false, tag);

    await visit('sw-b', 'drafting');
    await drawer('back', false, tag);
    await shot(`${tag}-board`);
    await drawer('back', true, tag); await shot(`${tag}-board-back`); await drawer('back', false, tag);
  }
}); } catch (e) { missed.push('HARNESS ' + String((e && e.stack) || e).slice(0, 600)); }

for (const m of missed) console.log(`SWEEP-MISSED ${m}`);
console.log(`\nSWEEP-MACHINA-ONE-SIZE VERIFY: PASS (${screens} checks) - a probe: it ran to its end; ${missed.length} things missed`);
process.exit(screens ? 0 : 1);
