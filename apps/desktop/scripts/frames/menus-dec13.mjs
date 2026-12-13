// THE FRONT AND BACK MENUS, every theme (Fable Dec 13, 3:01 am; POLISH steps 1 to 3): a frame of each menu on each of its tabs, and three MEASUREMENTS:
//   1. every "⋯" / "···" / "…" control in the menu: where it is, what it opens, and whether what it opens has anything in it;
//   2. every EMPTY boxed area (a bordered or filled block with no words, no icon and no control in it) and every empty row;
//   3. the SPACING: the gaps between stacked rows in each menu, per tab, and the places a tab wastes room (blank room under the last row, a row that
//      wraps for a single item, a short list in a tall box).
// A frame is a LOOK; the JSON is the measurement; nothing here changes the app (it only opens things, as a writer would, and presses Escape after).
//   gh workflow run frames.yml --ref ci/actions-harness -f ref=<sha> -f themes=plateau,machina,flux -f widths=1366,1920 -f tones=light \
//      -f screens_file=apps/desktop/scripts/frames/menus-dec13.mjs -f screens=mn-front-p1,mn-front-p2,mn-front-p3,mn-back-p1,mn-back-p2,mn-back-p3,mn-front-b1,mn-back-b1,mn-back-b2,mn-back-b3
//   Nomad (the workflow's theme input does not take it): the same names with "mn-n-" for "mn-" (the screen wears Nomad itself).
// p = on a Page (the Front menu's tabs and the Back menu's tabs, numbered left to right), b = on a Board (the Journal).
import { mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { boot, click, sleep, tabsOf } from './type-audit-dec13.mjs';

const argv = process.argv;
const OUT = path.resolve(argv.includes('--out') ? argv[argv.indexOf('--out') + 1] : 'frames-out');
const q = (s) => JSON.stringify(s);

// ---- the probes, run in the page, on the menu's panel ----
const PROBE = (panelSel) => `(() => {
  const panel = document.querySelector(${q(panelSel)}); if (!panel) return { error: 'no panel ' + ${q(panelSel)} };
  const pr = panel.getBoundingClientRect();
  const vis = (el) => { const cs = getComputedStyle(el); const r = el.getBoundingClientRect(); return cs.display !== 'none' && cs.visibility !== 'hidden' && parseFloat(cs.opacity || '1') > 0.05 && r.width > 0 && r.height > 0; };
  const chain = (el) => { const parts = []; for (let e = el, n = 0; e && e !== panel && n < 5; e = e.parentElement, n++) { const c = (e.getAttribute('class') || '').split(/\\s+/).filter(Boolean).slice(0, 2).join('.'); parts.push(e.tagName.toLowerCase() + (c ? '.' + c : '')); } return parts.join(' < '); };
  const rect = (el) => { const r = el.getBoundingClientRect(); return { x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height) }; };
  // 1. the dots: a control whose whole label is dots, or that is named "more" / "options"
  const dots = [];
  for (const el of panel.querySelectorAll('button, [role=button], a, summary')) {
    if (!vis(el)) continue; const t = (el.textContent || '').trim(); const lab = (el.getAttribute('aria-label') || el.getAttribute('title') || el.getAttribute('data-tip') || '');
    if (/^[\\u00b7\\u22ef\\u2026.•]{1,4}$/.test(t) || /^(more|more options|options|⋯|\\.\\.\\.)$/i.test(lab.trim()) || /(^|[-_ ])(more|ellipsis|dots|kebab)([-_ ]|$)/i.test(el.getAttribute('class') || '')) dots.push({ text: t, label: lab, haspopup: el.getAttribute('aria-haspopup'), expanded: el.getAttribute('aria-expanded'), disabled: el.disabled || el.getAttribute('aria-disabled') === 'true', rect: rect(el), chain: chain(el), cls: (el.getAttribute('class') || '').slice(0, 80) });
  }
  // 2. empty boxed areas: bordered or filled, a real size, and nothing in it that says or does anything
  const empty = [];
  for (const el of panel.querySelectorAll('*')) {
    if (!vis(el)) continue; const r = el.getBoundingClientRect(); if (r.width < 24 || r.height < 12) continue;
    const cs = getComputedStyle(el); const hasBorder = ['Top', 'Right', 'Bottom', 'Left'].some((s) => parseFloat(cs['border' + s + 'Width']) > 0 && cs['border' + s + 'Style'] !== 'none' && cs['border' + s + 'Color'] !== 'rgba(0, 0, 0, 0)');
    const bg = cs.backgroundColor; const hasBg = bg && bg !== 'rgba(0, 0, 0, 0)' && bg !== 'transparent'; if (!hasBorder && !hasBg) continue;
    if ((el.textContent || '').trim()) continue; if (el.querySelector('svg, img, canvas, input, textarea, select, button, [role=button], [contenteditable], video')) continue;
    if (['svg', 'img', 'input', 'textarea', 'select', 'button', 'canvas', 'hr'].includes(el.tagName.toLowerCase())) continue;
    if (el.getAttribute('aria-hidden') === 'true' && r.height < 20) continue;
    empty.push({ rect: rect(el), chain: chain(el), border: hasBorder, bg: hasBg ? bg : null, cls: (el.getAttribute('class') || '').slice(0, 80) });
  }
  // 3. the spacing: every block whose visible children stack, the gap from one to the next
  const gaps = []; const wraps = [];
  for (const par of [panel, ...panel.querySelectorAll('*')]) {
    const kids = [...par.children].filter((k) => vis(k) && !['SCRIPT', 'STYLE'].includes(k.tagName)); if (kids.length < 2) continue;
    const rs = kids.map((k) => k.getBoundingClientRect());
    const stacked = rs.every((r, i) => i === 0 || r.top >= rs[i - 1].bottom - 1); if (stacked) {
      const g = []; for (let i = 1; i < rs.length; i++) g.push(Math.round((rs[i].top - rs[i - 1].bottom) * 2) / 2);
      gaps.push({ chain: chain(par) || 'panel', n: kids.length, gaps: g });
    } else {
      // children that share lines: rows of them; a last row with one when the others hold two or more is a wrap for one item
      const rowsOf = []; for (const r of rs) { const row = rowsOf.find((x) => Math.abs(x.top - r.top) < 4); if (row) row.n++; else rowsOf.push({ top: r.top, n: 1 }); }
      if (rowsOf.length > 1) { const last = rowsOf[rowsOf.length - 1]; const first = rowsOf[0]; if (last.n === 1 && first.n >= 2 && rowsOf.every((x, i) => i === rowsOf.length - 1 || x.n === first.n)) wraps.push({ chain: chain(par), rows: rowsOf.map((x) => x.n), text: (kids[kids.length - 1].textContent || '').trim().slice(0, 30) }); }
    }
  }
  // room: the blank room under the last thing in the panel, and how much of the box the content fills
  let bottom = pr.top; for (const el of panel.querySelectorAll('*')) { if (!vis(el)) continue; if (el.children.length && !(el.textContent || '').trim() && !el.querySelector('svg,img,input,button')) continue; const r = el.getBoundingClientRect(); if (r.bottom <= pr.bottom + 2 && r.bottom > bottom) bottom = r.bottom; }
  return { panel: rect(panel), blankUnder: Math.round(pr.bottom - bottom), fill: Math.round(((bottom - pr.top) / pr.height) * 100), dots, empty, gaps, wraps };
})()`;

// what a "⋯" opens: press it, see what new visible things stand in the document that were not there, press Escape
const OPENS = (sel) => `(() => { const b = document.querySelector(${q(sel)}); if (!b) return { error: 'gone' };
  const before = new Set([...document.querySelectorAll('body *')].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; }));
  b.click(); return { clicked: true }; })()`;
const AFTER = `(() => { const roles = [...document.querySelectorAll('[role=menu], [role=listbox], [role=dialog], .wz-popover, .wz-menu, [data-popout], .wz-more-menu')].filter((e) => { const r = e.getBoundingClientRect(); const cs = getComputedStyle(e); return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none'; });
  return roles.map((e) => ({ cls: (e.getAttribute('class') || '').slice(0, 60), role: e.getAttribute('role'), items: [...e.querySelectorAll('button, [role=menuitem], [role=option], a, input')].filter((x) => x.getBoundingClientRect().width > 0).length, text: (e.textContent || '').trim().slice(0, 90) })); })()`;

async function probe(app, theme, width, name, panelSel) {
  mkdirSync(OUT, { recursive: true });
  const base = `mn-${theme}-${width}-${name}`;
  try { writeFileSync(path.join(OUT, `${base}-plain.png`), Buffer.from(await app.screenshot(), 'base64')); } catch { /* the json still stands */ }
  const m = await app.evalJs(PROBE(panelSel)).catch((e) => ({ error: String(e && e.message || e).slice(0, 160) }));
  const opens = [];
  if (m && m.dots) {
    let i = 0;
    for (const d of m.dots.slice(0, 4)) {
      const sel = await app.evalJs(`(() => { const panel = document.querySelector(${q(panelSel)}); const x = ${d.rect.x + 2}, y = ${d.rect.y + 2}; const el = document.elementFromPoint(x + ${Math.max(1, Math.round(d.rect.w / 2) - 2)}, y + ${Math.max(1, Math.round(d.rect.h / 2) - 2)}); const b = el && el.closest('button, [role=button], a, summary'); if (!b) return null; b.setAttribute('data-ta-dots', '${i}'); return '[data-ta-dots="${i}"]'; })()`).catch(() => null);
      if (!sel) { opens.push({ at: d.rect, error: 'not found by point' }); i++; continue; }
      await app.evalJs(OPENS(sel)); await sleep(900);
      const after = await app.evalJs(AFTER).catch(() => []);
      const emptyBox = await app.evalJs(`(() => { const e = document.querySelector('[role=menu], [role=listbox], [role=dialog], .wz-popover, .wz-menu, [data-popout]'); return e ? !((e.textContent || '').trim()) && !e.querySelector('svg,img,input,button') : null; })()`).catch(() => null);
      try { writeFileSync(path.join(OUT, `${base}-dots${i}.png`), Buffer.from(await app.screenshot(), 'base64')); } catch { /* */ }
      opens.push({ at: d.rect, label: d.label, text: d.text, after, emptyBox });
      await app.key('Escape'); await sleep(500);
      i++;
    }
  }
  writeFileSync(path.join(OUT, `${base}.json`), JSON.stringify({ theme, width, name, panelSel, ...m, opens }));
  console.log(`MN ${base} dots=${m && m.dots ? m.dots.length : 'ERR'} empty=${m && m.empty ? m.empty.length : 'ERR'} blankUnder=${m && m.blankUnder} fill=${m && m.fill}%`);
}

async function menu(app, ctx, themeOverride, side, where, index) {
  const theme = themeOverride || ctx.theme || 'plateau'; const w = ctx.width || 1366;
  const hash = where === 'b' ? '/journal' : '/page/ta-1';
  await boot(app, theme, hash, '', w);
  if (where === 'p') { await app.evalJs("localStorage.setItem('wrizo-mode-page-ta-1', 'drafting'); null"); await app.reload(); await sleep(1800); } else await sleep(1800);
  const prefix = side === 'front' ? 'wz-sliver' : 'wz-tutor';
  await click(app, side === 'front' ? '.wz-sliver-grip' : '.wz-tutor-grip', 1100);
  const tabs = (await tabsOf(app, prefix)) || [];
  const tab = tabs[index - 1];
  if (tab) { await click(app, `#${prefix}-tab-${tab}`, 1000); }
  // unfold what a writer unfolds (a fold's own button), never a pop-up trigger
  await app.evalJs("[...document.querySelectorAll('.wz-sliver-panel [aria-expanded=\"false\"], .wz-tutor-panel [aria-expanded=\"false\"]')].filter((b) => !b.classList.contains('wz-bullet-toggle') && !b.getAttribute('aria-haspopup')).forEach((b) => b.click()); null"); await sleep(700);
  await app.mouseMove(Math.round(w / 2), 400); await sleep(300);
  console.log(`MN-TABS ${theme} ${w} ${side}-${where} tabs=${tabs.join(',')} shown=${tab || 'none'}`);
  await probe(app, theme, w, `${side}-${where}${index}-${tab || 'none'}`, side === 'front' ? '.wz-sliver-panel' : '.wz-tutor-panel');
}

const names = {};
for (const [side, where, n] of [['front', 'p', 3], ['back', 'p', 3], ['front', 'b', 1], ['back', 'b', 3]]) {
  for (let i = 1; i <= n; i++) {
    names[`mn-${side}-${where}${i}`] = (app, ctx) => menu(app, ctx, null, side, where, i);
    names[`mn-n-${side}-${where}${i}`] = (app, ctx) => menu(app, ctx, 'nomad', side, where, i);
  }
}

// THE FOOT'S "⋯" (the Front menu's foot, beside Find): pressed on its own, with nothing unfolded first. In Draft it opens a bordered box with nothing in it
// (SliverInstrumentRow: the Typewriter fields mount only on Free Write, the Progress fields only when `session`, which the reorg's Front menu turns off);
// in Free Write it holds the Typewriter fields. The frame is left with it OPEN so the box can be seen; the JSON says what stood in it.
async function foot(app, ctx, themeOverride, mode) {
  const theme = themeOverride || ctx.theme || 'plateau'; const w = ctx.width || 1366;
  await boot(app, theme, '/page/ta-1', '', w);
  await app.evalJs(`localStorage.setItem('wrizo-mode-page-ta-1', ${q(mode)}); null`); await app.reload(); await sleep(1800);
  await click(app, '.wz-sliver-grip', 1100);
  await app.mouseMove(Math.round(w / 2), 400); await sleep(300);
  const before = await app.evalJs(`(() => { const b = document.querySelector('.wz-sliver-instruments-btn'); const r = b && b.getBoundingClientRect(); return b ? { x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height), label: b.getAttribute('aria-label') } : null; })()`);
  mkdirSync(OUT, { recursive: true });
  try { writeFileSync(path.join(OUT, `mn-foot-${theme}-${w}-${mode}-shut.png`), Buffer.from(await app.screenshot(), 'base64')); } catch { /* */ }
  await click(app, '.wz-sliver-instruments-btn', 900);
  const after = await app.evalJs(`(() => { const p = document.querySelector('.wz-sliver-instruments-panel'); if (!p) return { panel: false }; const r = p.getBoundingClientRect(); return { panel: true, rect: { x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height) }, text: (p.textContent || '').trim().slice(0, 120), controls: p.querySelectorAll('button, input, select, [role=switch], [role=radio]').length }; })()`);
  writeFileSync(path.join(OUT, `mn-foot-${theme}-${w}-${mode}.json`), JSON.stringify({ theme, width: w, mode, button: before, opened: after }));
  console.log(`MN-FOOT ${theme} ${w} ${mode} button=${JSON.stringify(before)} opened=${JSON.stringify(after)}`);
}
for (const mode of ['drafting', 'journal', 'revise']) {
  names[`mn-foot-${mode}`] = (app, ctx) => foot(app, ctx, null, mode);
  names[`mn-n-foot-${mode}`] = (app, ctx) => foot(app, ctx, 'nomad', mode);
}
// the screen names as the order file's command line writes them: front-p1..p3, back-p1..p3, front-b1, back-b1..b3

// THE OUTLINE'S OVERSHOOT (the Dec 2 C5 note: "the outline overshooting right"): the Back menu's Plan tab with a real plan in it (the Story Circle, every beat), read at the width of the open panel:
// anything inside the panel whose right edge passes the panel's own, and anything that scrolls sideways. JSON and a frame per width.
async function outline(app, ctx, themeOverride) {
  const theme = themeOverride || ctx.theme || 'plateau'; const w = ctx.width || 1366;
  const circle = JSON.parse(readFileSync(new URL('../../../../packages/modules-writing/data/frameworks/story_circle.json', import.meta.url)));
  await boot(app, theme, '/page/ta-1', '', w);
  await click(app, '.wz-tutor-grip', 1100); await click(app, '#wz-tutor-tab-plan', 900);
    const steps = ['Opening image of the mill at dawn, before anyone is awake', 'She finds the ledger that should not exist in the locked room above the press', 'The foreman says nothing, which is its own kind of answer to her question', 'A long step with a deliberately unbroken_word_to_test_overshoot_of_the_panel_edge_1234567890', 'Midpoint: the ledger names her father', 'Everything she believed about the closing of the mill comes apart', 'She chooses the river over the town, and the town notices', 'Final image: the wheel turning again, slowly, for no one', 'Epilogue: a letter arrives', 'Credits'];
  for (const s of steps) { await app.evalJs(`(() => { const i = document.querySelector('[data-plan-add]'); if (i) i.focus(); return !!i; })()`); await app.type(s); await app.key('Enter'); await sleep(250); }
  await sleep(600);
  const j = await app.evalJs(`(() => { const p = document.querySelector('.wz-tutor-panel'); if (!p) return { panel: false }; const r = p.getBoundingClientRect(); const over = [];
    for (const el of p.querySelectorAll('*')) { const b = el.getBoundingClientRect(); if (b.width < 2 || b.height < 2) continue; if (b.right > r.right + 1) over.push({ cls: (el.getAttribute('class') || el.tagName).slice(0, 50), by: Math.round(b.right - r.right) }); }
    return { panel: true, probe: [...p.querySelectorAll("span[data-plan-name]")].slice(0,4).map((e) => { const c = getComputedStyle(e); const r = e.getBoundingClientRect(); const pr = e.parentElement.getBoundingClientRect(); return { w: Math.round(r.width), sw: e.scrollWidth, cw: e.clientWidth, parentW: Math.round(pr.width), disp: c.display, ov: c.overflow, to: c.textOverflow, ws: c.whiteSpace, minw: c.minWidth, cls: e.className, pcls: e.parentElement.className, par_ov: getComputedStyle(e.parentElement).overflow }; }), rect: { x: Math.round(r.left), w: Math.round(r.width), right: Math.round(r.right) }, scrollX: p.scrollWidth - p.clientWidth, over: over.slice(0, 12), n: over.length, text: (p.textContent || '').trim().slice(0, 90) }; })()`);
  mkdirSync(OUT, { recursive: true });
  writeFileSync(path.join(OUT, `mn-outline-${theme}-${w}.json`), JSON.stringify({ theme, width: w, ...j }));
  console.log(`MN-OUTLINE ${theme} ${w} ${JSON.stringify(j)}`);
}
names['mn-outline'] = (app, ctx) => outline(app, ctx, null);
export default names;
