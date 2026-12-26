// #129 (Nov 24, live, Arbor; Nick's screenshot at 2560; Fable's orders-nov24.md Clearances 11:31 am): "overlapping chrome. The rail's active tab (DRAWERS) runs
// into the open drawer's panel border. The page's '›' edge tabs sit on the FORMAT panel's border and the page edge. The FORMAT and SECTIONS tabs crowd each other."
// THE RULE (11:15, now every theme): NO CONTROL OVERLAPS ANOTHER CONTROL, A PANEL BORDER, THE PAGE OR ITS CORNER MARKS, at 1366, 1920 and 2560. ARBOR's chrome, and
// Machina's checked for the same. Built on INK's flux-125-overlaps.mjs census (ink/125-flux-overlaps @ 09a26ed8: the control selector, "drawn", the crossing and
// the centre hit-test, word for word) with one addition: the PANELS (the open menu's or drawer's bordered body).
// Read on the theme a writer gets (the redesigns and the reorg by default), a Doc of three Parts in Draft, the pointer on the rail's side, nothing typed, in:
//   FRONT    the Front menu open (the left dock's grip), the Back menu shut
//   BACK     the Back menu open (the right dock's grip), the Front menu shut
//   DRAWERS  the rail's Drawers pressed (its word read by name), both menus shut
// for Arbor (plateau) and Machina, page tone light and dark (the room follows the runner's clock, as the frames job does; it is printed), 1366 x 768, 1920 x 1080,
// 2560 x 1440.
//   P0  (premise) every arm is the theme it names at its width (read back), the Doc seeded, the state it names standing (the menu's own open state read back;
//       for DRAWERS the rail item reads active or a drawer panel stands)
//   P1  (premise) every arm found the page and at least 8 drawn controls (a census that found nothing would pass blind), and every FRONT/BACK arm found its panel
//   O<theme><tone><w><state>  no drawn control's box crosses another control's box, the page (a control outside the page), a corner mark, or an open panel
//       (a control outside the panel that crosses its box sits on its border)
//   H<theme><tone><w><state>  every drawn control can be pressed: the element at its centre is the control or inside it
// A "control" is anything she can press or tab to (button, link, tab, radio, checkbox, menu item, field, a positive tabindex), outside the editor's text, drawn:
// in the window, at least 4x4 px, visible, its opacity (with every ancestor's) at least 0.1. A pair where one holds the other is not an overlap.
// A "panel" is the largest drawn element inside an open dock ([data-menus-dock] Front, .wz-tutor's dock Back, .wz-drawer-slide) or the dock itself, at least
// 150 x 200 px, with a border on at least two sides.
// CORRECTED BEFORE ITS FIRST GREEN (Nov 24, after the red run 45471640855; no check had passed or been relied on):
//   (1) "drawn" is the part of the box she can SEE: clipped to the window AND to every ancestor that clips (overflow not visible, up to a fixed box). INK's
//       census took the whole box, so a control scrolled out of sight inside a menu or under the page's scroller counted as drawn and its centre as covered
//       (Machina's template rows below a 768-high window; the page's foot button below the page's scroll at 1366).
//   (2) the panel is the open dock's own .wz-drawer-slide when it stands (drawn, at least 150 x 200); the bordered-element search is the fallback. The
//       search alone missed Machina's panels at 1920 and 2560 (P1).
// FRAMES: $RUNNER_TEMP/suite/arbor-129 (else the OS temp), one per arm. Run: node scripts/harness/arbor-129-overlaps.mjs (from apps/desktop; Actions or a box turn)
// READS BOTH ROOMS (Fable, Dec 4: the harness pins Arbor's and Machina's room to night; this file runs whole by night, then whole by day, each read back).
import { bothRooms } from './helpers/both-rooms.mjs';
await bothRooms(import.meta.url);
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

process.env.WS_REORG = '1';
process.env.WS_ARBOR2 = 'default';
process.env.WS_MACHINA2 = 'default';
process.env.WS_PLACE = '1';
const { withHarness } = await import('../runtime-verify.mjs');

const OUT = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'arbor-129');
fs.mkdirSync(OUT, { recursive: true });
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const q = (s) => JSON.stringify(s);
const WIDTHS = [[1366, 768], [1920, 1080], [2560, 1440]];
const THEMES = [['plateau', 'A'], ['machina', 'M']];
const TONES = ['light', 'dark'];
const STATES = ['front', 'back', 'drawers'];
const PARA = 'The rain had not stopped for three days, and the river was up past the second step of the mill.';
const TEXT = (n) => Array.from({ length: n }, (_, i) => `Paragraph ${i + 1}. ${PARA}`).join('\n\n');

// INK's census, word for word, plus PANELS
const CENSUS = `(() => {
  const SEL = "button, a[href], [role=button], [role=tab], [role=radio], [role=checkbox], [role=menuitem], [role=switch], input:not([type=hidden]), select, textarea, summary, [tabindex]:not([tabindex='-1'])";
  const r1 = (n) => Math.round(n * 10) / 10;
  const opac = (e) => { let o = 1; for (let n = e; n && n.nodeType === 1; n = n.parentElement) { const s = getComputedStyle(n); o *= parseFloat(s.opacity); if (s.display === 'none') return 0; } return o; };
  const name = (e) => { const t = (e.getAttribute('aria-label') || e.getAttribute('title') || e.textContent || '').trim().replace(/\\s+/g, ' ').slice(0, 28);
    const id = e.id ? '#' + e.id : ''; const cls = [...e.classList].slice(0, 2).map((c) => '.' + c).join('');
    const data = [...e.attributes].filter((a) => a.name.startsWith('data-')).slice(0, 2).map((a) => '[' + a.name + (a.value ? '=' + a.value.slice(0, 16) : '') + ']').join('');
    return e.tagName.toLowerCase() + id + cls + data + (t ? ' "' + t + '"' : ''); };
  // the SEEN box: the element's box clipped to the window and to every clipping ancestor (overflow not visible), stopping at a fixed box
  const seen = (e) => { const b = e.getBoundingClientRect(); let l = Math.max(b.left, 0), t = Math.max(b.top, 0), r = Math.min(b.right, innerWidth), btm = Math.min(b.bottom, innerHeight);
    for (let n = e; n && n.nodeType === 1; n = n.parentElement) { const s = getComputedStyle(n); if (n !== e && (s.overflowX !== 'visible' || s.overflowY !== 'visible')) { const c = n.getBoundingClientRect();
      if (s.overflowX !== 'visible') { l = Math.max(l, c.left); r = Math.min(r, c.right); } if (s.overflowY !== 'visible') { t = Math.max(t, c.top); btm = Math.min(btm, c.bottom); } }
      if (s.position === 'fixed') break; }
    return { left: l, top: t, right: r, bottom: btm, width: r - l, height: btm - t }; };
  const drawn = (e) => { const b = seen(e); if (b.width < 4 || b.height < 4) return null;
    const s = getComputedStyle(e); if (s.visibility !== 'visible') return null; if (opac(e) < 0.1) return null; return b; };
  const page = document.querySelector('.mode-page'); const pr = page ? page.getBoundingClientRect() : null;
  const marks = [...document.querySelectorAll('[data-flux3-bracket]')].map((m) => ({ el: m, b: drawn(m) || m.getBoundingClientRect(), shown: !!drawn(m), name: 'corner mark ' + m.getAttribute('data-flux3-bracket') }));
  // the panels: in each open dock, the largest drawn bordered element (the dock itself counts), at least 150 x 200
  const bordered = (e) => { const s = getComputedStyle(e); return ['Top', 'Right', 'Bottom', 'Left'].filter((k) => parseFloat(s['border' + k + 'Width']) >= 1 && s['border' + k + 'Style'] !== 'none').length >= 2; };
  const docks = [...document.querySelectorAll('.wz-sliver[data-open=true], .wz-tutor-grip[aria-expanded=true], .wz-drawer-slide')].map((d) => d.classList.contains('wz-tutor-grip') ? d.parentElement : d).filter(Boolean);
  const panels = [];
  for (const d of docks) { const slide = d.matches('.wz-drawer-slide') ? d : d.querySelector('.wz-drawer-slide'); const sb = slide && drawn(slide);
    if (sb && sb.width >= 150 && sb.height >= 200) { if (!panels.some((p) => p.el === slide)) panels.push({ el: slide, b: sb, name: 'panel ' + name(slide).slice(0, 60) }); continue; }
    let best = null; for (const e of [d, ...d.querySelectorAll('*')]) { const b = drawn(e); if (!b || b.width < 150 || b.height < 200 || !bordered(e)) continue; if (!best || b.width * b.height > best.b.width * best.b.height) best = { el: e, b }; }
    if (best && !panels.some((p) => p.el === best.el)) panels.push({ ...best, name: 'panel ' + name(best.el).slice(0, 60) }); }
  const all = [...document.querySelectorAll(SEL)].filter((e) => !e.closest('.forward-only-editor, [contenteditable=true]'));
  const ctl = []; for (const e of all) { const b = drawn(e); if (b) ctl.push({ el: e, b, name: name(e) }); }
  const box = (b) => [r1(b.left), r1(b.top), r1(b.width), r1(b.height)];
  const cross = (a, b) => { const w = Math.min(a.right, b.right) - Math.max(a.left, b.left), h = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top); return w > 0.5 && h > 0.5 ? r1(w) + 'x' + r1(h) : null; };
  const overlaps = [];
  for (let i = 0; i < ctl.length; i += 1) for (let j = i + 1; j < ctl.length; j += 1) {
    const a = ctl[i], b = ctl[j]; if (a.el.contains(b.el) || b.el.contains(a.el)) continue;
    const c = cross(a.b, b.b); if (c) overlaps.push({ kind: 'control', a: a.name, ab: box(a.b), b: b.name, bb: box(b.b), by: c }); }
  // #133 (Fable, Nov 25, 8:30 pm, A; Nick: "opens over the page's edge"): at 1600 and narrower an OPEN side panel may lie over the page's MARGIN,
  // never over its text, a header readout or another control. A page or corner-mark crossing by such a panel's own control (its opener included) is
  // marked margin133; the page's text is its padding box, painted. Every other kind of crossing, and every wider window, is judged as before.
  const text133 = (() => { if (!page || !pr) return null; const cs = getComputedStyle(page); const k = page.offsetWidth ? pr.width / page.offsetWidth : 1; const l = pr.left + parseFloat(cs.paddingLeft) * k, r = pr.right - parseFloat(cs.paddingRight) * k; return { left: l, right: r, top: pr.top, bottom: pr.bottom }; })();
  const heads133 = [...document.querySelectorAll('.flux3-dochead > *')].map((e) => { const s = getComputedStyle(e); const b = e.getBoundingClientRect(); return s.visibility === 'visible' && b.width > 1 ? b : null; }).filter(Boolean);
  const open133 = [document.querySelector('.wz-sliver[data-open=true]') && '.desk-frame-sliver-anchor', document.querySelector('.wz-tutor-grip[aria-expanded=true]') && '.desk-frame-tutor-anchor, .desk-frame-tutor-panel-anchor', document.querySelector('.wz-cascade-panel[data-visible=true]') && '.desk-frame-cascade-anchor'].filter(Boolean).join(', ');
  const margin133 = (a) => innerWidth <= 1600 && !!open133 && !!a.el.closest(open133) && !!text133 && !cross(a.b, text133) && !heads133.some((h) => cross(a.b, h));
  if (pr) for (const a of ctl) { if (page.contains(a.el)) continue; const c = cross(a.b, pr); if (c) overlaps.push({ kind: 'page', a: a.name, ab: box(a.b), b: 'the page', bb: box(pr), by: c, margin133: margin133(a) }); }
  for (const m of marks) if (m.shown) for (const a of ctl) { const c = cross(a.b, m.b); if (c) overlaps.push({ kind: 'mark', a: a.name, ab: box(a.b), b: m.name, bb: box(m.b), by: c, margin133: margin133(a) }); }
  for (const p of panels) for (const a of ctl) { if (p.el.contains(a.el)) continue; const c = cross(a.b, p.b); if (c) overlaps.push({ kind: 'panel', a: a.name, ab: box(a.b), b: p.name, bb: box(p.b), by: c }); }
  const covered = [];
  for (const a of ctl) { const x = a.b.left + a.b.width / 2, y = a.b.top + a.b.height / 2; const hit = document.elementFromPoint(x, y);
    if (!hit || !(hit === a.el || a.el.contains(hit))) covered.push({ a: a.name, ab: box(a.b), hit: hit ? name(hit) : null }); }
  return { page: pr ? box(pr) : null, panels: panels.map((p) => [p.name, ...box(p.b)]), marks: marks.map((m) => ({ name: m.name, b: box(m.b), shown: m.shown })), controls: ctl.map((a) => [a.name, ...box(a.b)]), overlaps, covered };
})()`;

// SUPERSEDED (Nov 30, Nick's one set of words, nov30-review-plan.md section 2): the rail's Drawers door reads Projects, so it is found by its data-category (the same door), never by its word. The original two lines, verbatim:
// const LIVE = `(() => { const r = document.documentElement, rail = [...document.querySelectorAll('nav *, aside *')].find((e) => /^drawers$/i.test((e.textContent || '').trim()) && e.closest('button, a, [role=button], [role=tab]'));
//   const item = rail ? rail.closest('button, a, [role=button], [role=tab]') : null;
const LIVE = `(() => { const r = document.documentElement;
  const item = document.querySelector('.wz-reorg-rail .wz-strip-item[data-category="reorg-projects"]');
  return { theme: r.getAttribute('data-theme'), arbor2: r.hasAttribute('data-arbor2'), room: r.getAttribute('data-arbor2-room') || r.getAttribute('data-machina2-room'), page: r.getAttribute('data-page'),
    top: !!document.querySelector('.reorg-top'), w: innerWidth, h: innerHeight,
    front: document.querySelector('.wz-sliver')?.getAttribute('data-open') === 'true', back: document.querySelector('.wz-tutor-grip')?.getAttribute('aria-expanded') === 'true',
    drawersActive: !!item && (item.getAttribute('aria-current') === 'page' || item.getAttribute('aria-selected') === 'true' || item.getAttribute('aria-pressed') === 'true' || item.getAttribute('aria-expanded') === 'true' || /\\bactive\\b|is-on|is-open/.test(item.className)),
    slide: !!document.querySelector('.wz-drawer-slide') }; })()`;

const { pergola } = await import('./visual-ink/pergola.mjs');
await withHarness(async (app) => {
  const ev = (s) => app.evalJs(s);
  const soft = async (expr, timeout = 6000) => { try { await app.waitFor(expr, { timeout, label: expr.slice(0, 60) }); return true; } catch { return false; } };
  const pressAt = async (p) => { await app.mouseMove(p.x, p.y); await sleep(80); await app.mouseDown(p.x, p.y); await sleep(50); await app.mouseUp(p.x, p.y); await sleep(350); };
  const press = async (sel) => {
    const p = await ev(`(() => { const b = document.querySelector(${q(sel)}); if (!b) return null; const r = b.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()`);
    if (!p) return false; await pressAt(p); return true;
  };
  // the rail's Drawers, by its word (select by name, never by index)
  const pressDrawers = async () => {
    // SUPERSEDED (Nov 30, Nick's one set of words, nov30-review-plan.md section 2): the door that read Drawers reads Projects; it is pressed by its data-category. The original two lines, verbatim:
    // const p = await ev(`(() => { const lab = [...document.querySelectorAll('nav *, aside *')].find((e) => /^drawers$/i.test((e.textContent || '').trim()) && e.closest('button, a, [role=button], [role=tab]'));
    //   const b = lab && lab.closest('button, a, [role=button], [role=tab]'); if (!b) return null; const r = b.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()`);
    const p = await ev(`(() => { const b = document.querySelector('.wz-reorg-rail .wz-strip-item[data-category="reorg-projects"]'); if (!b) return null; const r = b.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()`);
    if (!p) return false; await pressAt(p); return true;
  };
  const shot = async (tag) => { try { fs.writeFileSync(path.join(OUT, `${tag}.png`), Buffer.from((await app.cdp('Page.captureScreenshot', { format: 'png' })).data, 'base64')); } catch { /* a frame is evidence, not a verdict */ } };
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); localStorage.setItem('wrizo-theme','plateau');");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk', timeout: 20000 });
  await soft("!document.querySelector('.wz-splash')", 20000);
  // a Doc of three Parts and one drawer, seeded through the seams at the Desk
  const seeded = await ev(`(() => { const W = window; const doc = W.wrizoCreateProject('The Mill');
    const parts = [[40, 'Chapter One'], [12, 'Chapter Two'], [8, 'Chapter Three']].map(([n, t], i) => W.wrizoCreateJournalPage({ id: 'ov129-' + i, text: t + '\\n\\n' +${q(TEXT(40))}.split('\\n\\n').slice(0, n).join('\\n\\n'), createdAt: '2026-04-01T00:0' + i + ':00.000Z', origin: 'project', projectId: doc.id, orderIndex: i, source: 'page' }));
    const dr = W.wrizoCreateDrawer('Fiction'); const set = dr && W.wrizoSetProjectDrawer(doc.id, dr.id);
    W.wrizoFlushNow(); return !!doc && parts.every(Boolean) && !!dr && !!set; })()`);
  const lives = [], counts = [], notes = [], cloths = [], hovers = [];
  for (const [theme, T] of THEMES) for (const tone of TONES) for (const [w, h] of WIDTHS) for (const state of STATES) {
    const arm = `${T}${tone === 'light' ? 'L' : 'D'}${w}${state[0].toUpperCase()}`;
    await app.emulateDpr(1, w, h);
    await ev(`(() => { const p = JSON.parse(localStorage.getItem('wrizo-theme-prefs') || '{}'); p.page = ${q(tone)}; localStorage.setItem('wrizo-theme-prefs', JSON.stringify(p)); localStorage.setItem('wrizo-theme', ${q(theme)}); localStorage.setItem('wrizo-mode-page-ov129-0', 'drafting'); history.replaceState(null, '', '/#/page/ov129-0'); return true; })()`);
    await app.reload();
    await app.waitFor("!!document.querySelector('.forward-only-editor')", { label: 'the page', timeout: 20000 });
    await soft("!document.querySelector('.wz-splash')", 25000);
    await sleep(800);
    const st0 = await ev(LIVE);
    // the state: each menu set by its own grip (read back first, pressed only when it is not already as the arm needs)
    const wantFront = state === 'front', wantBack = state === 'back';
    if (st0.front !== wantFront) await press('.wz-sliver-grip');
    if (st0.back !== wantBack) await press('.wz-tutor-grip');
    await sleep(700);
    if (state === 'drawers') { await pressDrawers(); await sleep(1000); }
    await app.mouseMove(4, Math.round(h / 2));   // the pointer on the rail's side, nothing typed
    await sleep(1200);
    await ev("document.getAnimations().forEach((a) => { try { a.finish(); } catch {} }); true");
    const live = await ev(LIVE);
    const stood = live.theme === theme && live.w === w && live.h === h && live.top && (theme !== 'plateau' || live.arbor2)
      && (state === 'drawers' ? (live.drawersActive || live.slide) : (live.front === wantFront && live.back === wantBack));
    lives.push([arm, stood, live]);
    const c = await ev(CENSUS);
    // D2 (Nov 24, 1:20 pm): the census's panels did not include the rail's own pop-out (.wz-cascade-panel), so O<...>D compared the opened cloth only with
    // the rows inside it. D2 reads the opened cloth's box against the pop-out's own box (its 3 px edge included): the cloth may touch it, never cross it.
    // SUPERSEDED (Nov 30, Nick's one set of words, nov30-review-plan.md section 2): the opened cloth that read Drawers reads Projects; it is found by its data-category. The original, verbatim:
    // if (theme === 'plateau' && state === 'drawers') cloths.push([arm, await ev("(() => { const d = [...document.querySelectorAll('[aria-pressed=true], .active')].find((e) => /^drawers$/i.test((e.textContent || '').trim()) && e.closest('nav, aside')); const p = [...document.querySelectorAll('.wz-cascade-panel')].find((e) => e.getAttribute('data-visible') !== 'false' && e.getBoundingClientRect().width > 50); if (!d || !p) return { cloth: !!d, panel: !!p }; const a = d.getBoundingClientRect(), b = p.getBoundingClientRect(); const w = Math.min(a.right, b.right) - Math.max(a.left, b.left), h = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top); return { cloth: [Math.round(a.left * 10) / 10, Math.round(a.right * 10) / 10], panel: [Math.round(b.left * 10) / 10, Math.round(b.right * 10) / 10], cross: w > 0.5 && h > 0.5 ? Math.round(w * 10) / 10 : 0 }; })()")]);
    if (theme === 'plateau' && state === 'drawers') cloths.push([arm, await ev("(() => { const d = [...document.querySelectorAll('[aria-pressed=true], .active')].find((e) => e.matches('.wz-strip-item[data-category=reorg-projects]') && e.closest('nav, aside')); const p = [...document.querySelectorAll('.wz-cascade-panel')].find((e) => e.getAttribute('data-visible') !== 'false' && e.getBoundingClientRect().width > 50); if (!d || !p) return { cloth: !!d, panel: !!p }; const a = d.getBoundingClientRect(), b = p.getBoundingClientRect(); const w = Math.min(a.right, b.right) - Math.max(a.left, b.left), h = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top); return { cloth: [Math.round(a.left * 10) / 10, Math.round(a.right * 10) / 10], panel: [Math.round(b.left * 10) / 10, Math.round(b.right * 10) / 10], cross: w > 0.5 && h > 0.5 ? Math.round(w * 10) / 10 : 0 }; })()")]);
    // D3 (Nov 24, the follow-up from the 1366 Drawers frame): with the Drawers pop-out open, each OTHER rail cloth hovered in turn (its hover pulls it out) must
    // touch the pop-out at most, never crossing its box. The pointer goes back to the rail's side after.
    // D3 and Arbor's crossing arms read the cloth rail: Pergola off gives it back. The census above (H, D2, P1) read the diamonds.
    const plain = theme === 'plateau' && await pergola(app, sleep, false);
    if (theme === 'plateau' && state === 'drawers') {
      const targets = await ev("(() => [...document.querySelectorAll('.wz-reorg-rail .wz-strip-item[data-cloth]')].filter((e) => e.getAttribute('aria-pressed') !== 'true' && e.getBoundingClientRect().height > 0).map((e) => { const r = e.getBoundingClientRect(); return { cat: e.getAttribute('data-category'), x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; }))()");
      const read = [];
      for (const t of targets || []) {
        await app.mouseMove(t.x, t.y); await sleep(350);
        read.push({ cat: t.cat, ...(await ev(`(() => { const d = document.querySelector('.wz-reorg-rail .wz-strip-item[data-category="${t.cat}"]'); const p = [...document.querySelectorAll('.wz-cascade-panel')].find((e) => e.getAttribute('data-visible') !== 'false' && e.getBoundingClientRect().width > 50); if (!d || !p) return { cloth: !!d, panel: !!p }; const a = d.getBoundingClientRect(), b = p.getBoundingClientRect(); const w = Math.min(a.right, b.right) - Math.max(a.left, b.left), h = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top); return { right: Math.round(a.right * 10) / 10, panelLeft: Math.round(b.left * 10) / 10, cross: w > 0.5 && h > 0.5 ? Math.round(w * 10) / 10 : 0, hovered: d.matches(':hover') }; })()`)) });
      }
      await app.mouseMove(4, Math.round(h / 2)); await sleep(300);
      hovers.push([arm, read]);
    }
    // N-B (Fable's condition, 1:15 pm): in Arbor's Back arms each tab-note cell's middle is level with its own tab's middle
    if (theme === 'plateau' && state === 'back') notes.push([arm, await ev("(() => { const tabs = [...document.querySelectorAll('[id^=wz-tutor-tab-]')].filter((e) => e.getBoundingClientRect().width > 0), cells = [...document.querySelectorAll('.arbor2-c2--right .wz-drawer-tabnote-cell, [data-edge] .wz-drawer-tabnote-cell')]; /* NOMAD, Dec 26: the tabs are the icons on the Page's edge */ const mid = (e) => { const r = e.getBoundingClientRect(); return Math.round((r.top + r.height / 2) * 10) / 10; }; return { tabs: tabs.map(mid), cells: cells.map(mid) }; })()")]);
    counts.push([arm, c.controls.length, !!c.page, c.panels.length, state]);
    await shot(`${arm}-${theme}-${tone}-${w}-${state}`);
    console.log(`DIAG 129 [${arm}] room ${live.room} page ${q(c.page)} panels ${q(c.panels)} marks ${q(c.marks.filter((m) => m.shown))}`);
    console.log(`DIAG 129 [${arm}] controls ${c.controls.length}: ${q(c.controls)}`);
    // SUPERSEDED at 1600 and narrower (#133 A: over the page or a corner mark only an open panel's own controls, in the page's margin, never its text or a header readout), the original verbatim:
    // ok(`O${arm} [${theme} ${tone} ${w} ${state}] no drawn control crosses another control, the page, a corner mark or an open panel (${c.overlaps.length} crossing)`, c.overlaps.length === 0, c.overlaps);
    // PARKED (Nick approved the diamond rail, Nov 30; Fable, Dec 3, 9:25 pm; Nick's yes to the parking, Dec 3). The line, verbatim (Machina reads as before):
    //  ok(`O${arm} [${theme} ${tone} ${w} ${state}] [#133 A: over the page or a corner mark only an open panel's own controls, in the page's margin, never its text or a header readout] no drawn control crosses another control, the page, a corner mark or an open panel (${c.overlaps.filter((o) => !o.margin133).length} crossing)`, c.overlaps.every((o) => o.margin133), c.overlaps.filter((o) => !o.margin133));
    let seen = c;
    if (theme === 'plateau') { await app.mouseMove(4, Math.round(h / 2)); await sleep(900); await ev("document.getAnimations().forEach((a) => { try { a.finish(); } catch {} }); true"); seen = await ev(CENSUS); }
    // PARKED, NOT DELETED (NOMAD, Dec 26, the known reds: an open menu's handle is the × at the head of that menu now, so it stands on its own panel; it is that panel's own control):
    //> ok(`O${arm}${theme === 'plateau' ? ' [Pergola off]' : ''} [${theme} ${tone} ${w} ${state}] [#133 A: over the page or a corner mark only an open panel's own controls, in the page's margin, never its text or a header readout] no drawn control crosses another control, the page, a corner mark or an open panel (${seen.overlaps.filter((o) => !o.margin133).length} crossing)`, (theme !== 'plateau' || plain) && seen.overlaps.every((o) => o.margin133), seen.overlaps.filter((o) => !o.margin133));
    const ownX = (o) => o.kind === 'panel' && ((/wz-sliver-grip/.test(o.a) && /slide--left/.test(o.b)) || (/wz-tutor-grip/.test(o.a) && /slide--right/.test(o.b))), bad = seen.overlaps.filter((o) => !o.margin133 && !ownX(o));
    ok(`O${arm}${theme === 'plateau' ? ' [Pergola off]' : ''} [${theme} ${tone} ${w} ${state}] [#133 A: over the page or a corner mark only an open panel's own controls, in the page's margin, never its text or a header readout; an open menu's own × on its own head] no drawn control crosses another control, the page, a corner mark or an open panel (${bad.length} crossing)`, (theme !== 'plateau' || plain) && bad.length === 0 && seen.overlaps.filter(ownX).length <= 1, bad);
    ok(`H${arm} [${theme} ${tone} ${w} ${state}] every drawn control can be pressed: the element at its centre is the control or inside it (${c.covered.length} covered)`, c.covered.length === 0, c.covered);
    if (theme === 'plateau') await pergola(app, sleep, true);
  }
  const n = THEMES.length * TONES.length * WIDTHS.length * STATES.length;
  ok('P0 (premise) every arm is the theme it names at its width (read back), the Doc seeded, and the state it names standing', seeded && lives.length === n && lives.every((l) => l[1]), { seeded, bad: lives.filter((l) => !l[1]) });
  ok(`D2 the rail's opened Drawers cloth touches its pop-out at most, never crossing the pop-out's box (its edge included), in every Arbor DRAWERS arm (${cloths.length})`, cloths.length === TONES.length * WIDTHS.length && cloths.every(([, v]) => Array.isArray(v.cloth) && v.cross === 0), cloths);
  // N-B CORRECTED BEFORE ITS FIRST GREEN (run 45478979634 read cells [] in all six arms): Arbor's Back menu draws NO tab-note cell. The reorg Back menu's tabs
  // carry no notes (Tutor.tsx rightTabs), and r18 (the Wrizors, Nov 4) moved the Grafts '?' into the Grafts pane, so no '?' stands beside a tab to sit at
  // the wrong height. N-B asserts exactly that, with the tabs read (a census that found no tabs would pass blind). The original asked every cell to stand
  // level with its tab, and a cell list that is empty cannot answer that.
  // PARKED (Nick approved the diamond rail, Nov 30; Fable, Dec 3, 9:25 pm; Nick's yes to the parking, Dec 3). The line, verbatim:
  //  ok(`D3 with the Drawers pop-out open, every other rail cloth hovered touches the pop-out at most, never crossing it, in every Arbor DRAWERS arm (${hovers.length})`, hovers.length === TONES.length * WIDTHS.length && hovers.every(([, r]) => r.length >= 3 && r.every((x) => x.hovered === true && x.cross === 0)), hovers);
  ok(`D3 [Pergola off] with the Drawers pop-out open, every other rail cloth hovered touches the pop-out at most, never crossing it, in every Arbor DRAWERS arm (${hovers.length})`, hovers.length === TONES.length * WIDTHS.length && hovers.every(([, r]) => r.length >= 3 && r.every((x) => x.hovered === true && x.cross === 0)), hovers);
  ok(`N-B Arbor's Back menu draws no tab-note cell beside its tabs (the Grafts '?' stands in its pane since r18), so none can stand at the wrong height, in every Back arm (${notes.length})`, notes.length === WIDTHS.length * TONES.length && notes.every(([, v]) => v.tabs.length >= 3 && v.cells.length === 0), notes);
  ok('P1 (premise) every arm found the page and at least 8 drawn controls, and every FRONT/BACK arm found its open panel', counts.length === n && counts.every((c) => c[1] >= 8 && c[2] && (c[4] === 'drawers' || c[3] >= 1)), counts);
});

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'} ${c.name}${c.pass ? '' : '\n     ' + String(c.detail).slice(0, 2400)}`);
const EXPECTED = 5 + 2 * THEMES.length * TONES.length * WIDTHS.length * STATES.length;
const pass = checks.length === EXPECTED && checks.every((c) => c.pass);
console.log(pass ? `\nARBOR-129-OVERLAPS VERIFY: PASS (${checks.length} checks)` : `\nARBOR-129-OVERLAPS VERIFY: FAIL - ${checks.filter((c) => !c.pass).length}/${checks.length} failed${checks.length === EXPECTED ? '' : ` (expected ${EXPECTED} checks)`}`);
process.exit(pass ? 0 : 1);
