// nomad-l99-pins.mjs - HER PINNED PAGE IN NOMAD'S OPEN RAIL (Fable, Dec 20, 7:33 am, for L99: "her colour as a filled circle, a glyph's size, the ring coming in round it like any other. Not her glyph
// in her colour"; "the little list / grid toggle under the pinned square still wears Machina's box; no boxes in the open rail"). Nomad at 2560 x 1250, a Project and a Page, the rail opened from the corner
// sign by a real press, read from what is on screen:
//   L0  premise: Nomad by day, the open rail, at least one pin and the list / grid toggle shown
//   L1  each pin is her colour as a filled circle a glyph's size (20 px, round), with no glyph or letters on it
//   L2  no box round a pin: the pin, its button and its cell draw no border, edge, shadow, outline or fill (her first Page's gold edge included)
//   L3  the ring: under the pointer a ring comes in round the pin (opacity 1, 34 px, as every glyph's circle), and is gone when the pointer leaves (her first Page's pin, pinned for her, while she is on another Page:
//       on the Page she is on the ring stays lit, as on every current glyph)
//   L4  the toggle draws no box: neither button has a border, fill or shadow, at rest or under the pointer, and the grid toggle draws no squares (Machina's four-box icon is not shown)
//   L5  by night, L1, L2 and L4 again
//   L6  the word beside a glyph in the rail (under the pointer on a place) is a label: no fill, border or shadow behind it, 15.5 px at 2560 (Fable, Dec 20, 9:47 am; the table's Nomad column)
//   L7  the same for a mode's word (under the pointer on a mode in the corner column)
//   L8  one axis, by night at 2560 (Fable, Dec 20, 1:46 pm): every place's glyph in the open rail (Where you are, the places, the Trash, Themes, Settings) and the pinned circle centred on one vertical
//       line, each within 1 px of it, measured from the boxes; the list / grid toggle under the circle or to its right, never over it. The corner sign's glyph on the same line (picture 03a draws it there)
//   L9  the bin is his glyph (Fable: "If it is one of his glyphs, 20 like the rest"): the Trash at the rail's foot draws Nick's Trash glyph at 20 x 20, and no other theme's icon
//   L10 nothing in the column is clipped (Fable, Dec 20, 9:46 pm: Settings drew only its top half): every glyph in the open rail (Where you are, the places, the foot, the pinned circle) lies wholly inside
//       every box above it that clips (overflow, clip-path, contain) and inside the window, and nothing lies over its top or its foot; by night at 2560 and by day at 1366
// Run: node scripts/harness/nomad-l99-pins.mjs   (from apps/desktop, dist-web built; the harness job on Actions)
import { withHarness } from '../runtime-verify.mjs';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail });
const J = (x) => JSON.stringify(x);
const EXPECTED = 11;
const W = 2560, H = 1250;
// the four border widths of a computed style, summed (page code, as a string)
const NONE = '((s) => (parseFloat(s.borderTopWidth) || 0) + (parseFloat(s.borderRightWidth) || 0) + (parseFloat(s.borderBottomWidth) || 0) + (parseFloat(s.borderLeftWidth) || 0))';
// every pin: its circle (size, radius, fill, edge, what is drawn on it) and whatever its button and cell paint
const PINS = `(() => { const NONE = ${NONE}; const clear = (c) => !c || c === 'transparent' || /rgba\\([^)]*,\\s*0\\)$/.test(c);
  const paint = (e) => { const s = getComputedStyle(e); return { border: NONE(s), bg: clear(s.backgroundColor) && s.backgroundImage === 'none' ? null : s.backgroundColor + ' ' + s.backgroundImage.slice(0, 40), shadow: s.boxShadow === 'none' ? null : s.boxShadow, outline: s.outlineStyle === 'none' || parseFloat(s.outlineWidth) === 0 ? null : s.outlineStyle + ' ' + s.outlineWidth }; };
  return [...document.querySelectorAll('.wz-reorg-pins .wz-reorg-pin-cell')].filter((c) => c.getBoundingClientRect().width > 0).map((c) => {
    const btn = c.querySelector('.wz-reorg-pin'), box = c.querySelector('.wz-reorg-box--pin'); if (!box) return { cell: true };
    const s = getComputedStyle(box), b = box.getBoundingClientRect();
    const drawn = [...box.querySelectorAll('*')].filter((k) => { const r = k.getBoundingClientRect(), ks = getComputedStyle(k); return r.width > 0 && r.height > 0 && ks.display !== 'none' && ks.visibility !== 'hidden' && parseFloat(ks.opacity) > 0; }).length;
    const letters = (box.textContent || '').trim().length > 0 && parseFloat(s.fontSize) > 0 && s.color !== 'transparent';
    return { w: Math.round(b.width * 10) / 10, h: Math.round(b.height * 10) / 10, radius: parseFloat(s.borderTopLeftRadius) || 0, fill: s.backgroundColor, inline: box.style.background || box.style.backgroundColor || '',
      edge: { border: NONE(s), shadow: s.boxShadow === 'none' ? null : s.boxShadow }, drawn, letters, current: !!btn && (btn.getAttribute('aria-current') === 'page' || btn.getAttribute('aria-pressed') === 'true'), x: Math.round(b.left + b.width / 2), y: Math.round(b.top + b.height / 2),
      button: btn ? paint(btn) : null, cell: paint(c) }; }); })()`;
const RING = (x, y) => `(() => { const box = document.elementFromPoint(${x}, ${y})?.closest('.wz-reorg-pin-cell')?.querySelector('.wz-reorg-box--pin'); if (!box) return null; const a = getComputedStyle(box, '::after');
  return { content: a.content, opacity: parseFloat(a.opacity), w: parseFloat(a.width), paint: a.backgroundColor + ' ' + a.backgroundImage.slice(0, 30), mask: (a.maskImage || a.webkitMaskImage || '').slice(0, 30) }; })()`;
const TOGGLE = `(() => { const clear = (c) => !c || c === 'transparent' || /rgba\\([^)]*,\\s*0\\)$/.test(c); return [...document.querySelectorAll('.wz-reorg-pins .wz-reorg-pin-view-btn')].map((b) => { const s = getComputedStyle(b), r = b.getBoundingClientRect();
  const svg = b.querySelector('svg'); const shown = !!svg && getComputedStyle(svg).display !== 'none' && svg.getBoundingClientRect().width > 0;
  const squares = shown && [...svg.querySelectorAll('path, rect')].some((p) => /h\\s*\\d+(\\.\\d+)?\\s*v\\s*\\d+/i.test(p.getAttribute('d') || '') || p.tagName.toLowerCase() === 'rect');
  return { view: b.getAttribute('data-pin-view-btn'), pressed: b.getAttribute('aria-pressed'), x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2), w: Math.round(r.width),
    border: ${NONE}(s), bg: clear(s.backgroundColor) && s.backgroundImage === 'none' ? null : s.backgroundColor, shadow: s.boxShadow === 'none' ? null : s.boxShadow, svgShown: shown, squares }; }); })()`;

const circle = (p) => !!p && p.w >= 19 && p.w <= 21 && Math.abs(p.w - p.h) <= 0.5 && p.radius >= p.w / 2 - 0.5 && !!p.fill && p.fill !== 'rgba(0, 0, 0, 0)' && p.drawn === 0 && !p.letters;
const boxless = (p) => !!p && !!p.edge && p.edge.border === 0 && !p.edge.shadow && ['button', 'cell'].every((k) => !p[k] || (p[k].border === 0 && !p[k].bg && !p[k].shadow && !p[k].outline));
const plainToggle = (t) => Array.isArray(t) && t.length === 2 && t.every((b) => b.border === 0 && !b.bg && !b.shadow && !b.squares);

await withHarness(async (app) => {
  const away = async () => { await app.mouseMove(Math.round(W / 2), 40); await sleep(400); };
  const press = async (p) => { await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await sleep(50); await app.mouseUp(p.x, p.y); await sleep(900); };
  await app.emulateDpr(1, W, H);
  await app.goto('/');
  await app.evalJs("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-nomad', '1'); localStorage.setItem('wrizo-theme', 'nomad'); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version', '5'); history.replaceState(null, '', '/?reorg=1&nomad=1#/')");
  await app.reload();
  await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 20000 });
  await app.waitFor("!document.querySelector('.wz-splash')", { label: 'no splash', timeout: 20000 });
  await app.evalJs("document.documentElement.setAttribute('data-room', 'light')");
  const id = await app.evalJs("(() => { const p = window.wrizoCreateProject('Thesis', 'academic'); window.wrizoCreateJournalPage({ id: 'l99-first', text: 'My first hundred words', origin: 'loose', source: 'page', createdAt: '2026-04-01T00:00:00.000Z' }); const e = window.wrizoCreateJournalPage({ id: 'l99-page', text: 'The bell rang at low water and nobody owned up to it.', origin: 'project', projectId: p.id, source: 'page', createdAt: '2026-12-01T00:00:00.000Z' }); window.wrizoFlushNow(); return e && e.id; })()");
  // her first Page is pinned for her once, as the app starts (reorg/pins.ts pinFirstPageOnce): open the Page by a reload, as pin-menu.mjs does
  await app.evalJs(`history.replaceState(null, '', '/?reorg=1&nomad=1#/page/${id}')`);
  await app.reload();
  await app.waitFor("!document.querySelector('.wz-splash')", { label: 'no splash again', timeout: 20000 });
  await app.evalJs("document.documentElement.setAttribute('data-room', 'light')");
  await app.waitFor("!!document.querySelector('.mode-page .forward-only-editor') && !!document.querySelector('.nomad-here')", { label: 'the page and the cairn', timeout: 20000 });
  await sleep(1500);
  await app.evalJs('document.activeElement && document.activeElement.blur()');
  await away();
  // the rail: open it from the corner sign
  const openRail = async () => {
    const sign = await app.evalJs("(() => { const b = document.querySelector('.nomad-here').getBoundingClientRect(); return { x: Math.round(b.left + 16), y: Math.round(b.top + b.height / 2) }; })()");
    await press(sign);
    await app.mouseMove(40, Math.round(H / 2)); await sleep(700);
  };
  await openRail();
  const worn = await app.evalJs("[document.documentElement.getAttribute('data-theme'), document.documentElement.getAttribute('data-nomad-room')]");
  const day = await app.evalJs(PINS);
  const toggleDay = await app.evalJs(TOGGLE);
  // SUCCESSOR (FIX; Nick, Dec 30: the rail only opens; List or Boxes is chosen under Projects, not in the rail). The old line, verbatim:
  //> ok('L0 premise: Nomad by day, the open rail, at least one pin and the list / grid toggle shown', worn[0] === 'nomad' && worn[1] === 'light' && day.length >= 1 && toggleDay.length === 2 && toggleDay.every((b) => b.w > 0), J({ worn, pins: day.length, toggle: toggleDay }));
  ok('L0 premise: Nomad by day, the open rail, at least one pin, and no list / grid toggle in the rail', worn[0] === 'nomad' && worn[1] === 'light' && day.length >= 1 && toggleDay.length === 0, J({ worn, pins: day.length, toggle: toggleDay }));
  ok('L1 each pin is her colour as a filled circle a glyph\'s size (20 px, round), with no glyph or letters on it', day.length >= 1 && day.every(circle), J(day.map((p) => ({ w: p.w, h: p.h, radius: p.radius, fill: p.fill, inline: p.inline, drawn: p.drawn, letters: p.letters }))));
  ok('L2 no box round a pin: the pin, its button and its cell draw no border, edge, shadow, outline or fill', day.length >= 1 && day.every(boxless), J(day.map((p) => ({ edge: p.edge, button: p.button, cell: p.cell }))));

  // L3: the ring under the pointer, and gone when it leaves
  let on = null, off = null;
  const p0 = day.find((p) => !p.current) || null;
  if (p0 && p0.x) {
    await app.mouseMove(p0.x, p0.y); await sleep(500); on = await app.evalJs(RING(p0.x, p0.y));
    await app.mouseMove(p0.x + 300, p0.y); await sleep(500); off = await app.evalJs(RING(p0.x, p0.y));
    await app.mouseMove(40, Math.round(H / 2)); await sleep(400);
  }
  ok('L3 under the pointer a ring comes in round a pin (opacity 1, 34 px) and is gone when the pointer leaves (a pin that is not the Page she is on)', !!p0 && !!on && on.content !== 'none' && on.opacity >= 0.99 && Math.abs(on.w - 34) <= 1 && !!off && off.opacity <= 0.01, J({ on, off }));

  // L4: the toggle at rest and under the pointer
  const hovered = [];
  for (const b of toggleDay) { if (!b.x) continue; await app.mouseMove(b.x, b.y); await sleep(350); hovered.push((await app.evalJs(TOGGLE)).find((x) => x.view === b.view)); }
  await app.mouseMove(40, Math.round(H / 2)); await sleep(300);
  // SUCCESSOR (FIX; Nick, Dec 30: the rail only opens; List or Boxes is chosen under Projects, not in the rail). The old line, verbatim:
  //> ok('L4 the toggle draws no box, at rest or under the pointer, and the grid toggle draws no squares', plainToggle(toggleDay) && hovered.length === 2 && hovered.every((b) => !!b && b.border === 0 && !b.bg && !b.shadow), J({ rest: toggleDay, hover: hovered }));
  ok('L4 the rail draws no list / grid toggle, at rest or under the pointer', toggleDay.length === 0 && hovered.length === 0, J({ rest: toggleDay, hover: hovered }));

  // L6, L7: the word beside a glyph, by day: a place in the rail, then a mode in the corner column
  const LABEL = (sel) => `(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; const s = getComputedStyle(e); const clear = (c) => !c || c === 'transparent' || /rgba\\([^)]*,\\s*0\\)$/.test(c);
    return { text: e.textContent, bg: clear(s.backgroundColor) && s.backgroundImage === 'none' ? null : s.backgroundColor, border: ${NONE}(s) > 0 && !clear(s.borderTopColor) ? s.borderTopWidth + ' ' + s.borderTopColor : null, shadow: s.boxShadow === 'none' ? null : s.boxShadow, size: parseFloat(s.fontSize) }; })()`;
  const place = await app.evalJs("(() => { const b = [...document.querySelectorAll('.wz-reorg-rail .wz-reorg-doors .wz-strip-item')].find((x) => x.getBoundingClientRect().width > 0); if (!b) return null; const r = b.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()");
  let railWord = null;
  if (place) { await app.mouseMove(place.x, place.y); await sleep(700); railWord = await app.evalJs(LABEL('.wz-rail-tip[data-rail-tip]')); }
  const bare = (w) => !!w && !!w.text && !w.bg && !w.border && !w.shadow && Math.abs(w.size - 15.5) <= 0.01;
  ok('L6 the word beside a place in the rail is a label: no fill, border or shadow behind it, 15.5 px at 2560', bare(railWord), J({ place, railWord }));
  await away();
  const mode = await app.evalJs("(() => { const b = [...document.querySelectorAll('.desk-mode-strip > .desk-mode-tab')].find((x) => x.getBoundingClientRect().width > 0); if (!b) return null; const r = b.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()");
  let modeWord = null;
  if (mode) { await app.mouseMove(mode.x, mode.y); await sleep(700); modeWord = await app.evalJs(LABEL('.wz-rail-tip[data-nomad-tip]')); }
  ok('L7 the word beside a mode is a label: no fill, border or shadow behind it, 15.5 px at 2560', bare(modeWord), J({ mode, modeWord }));
  await away();
  await openRail();

  // L5: by night
  await app.evalJs("document.documentElement.setAttribute('data-room', 'dark')");
  await sleep(1400);
  if (!(await app.evalJs("!!document.querySelector('.wz-reorg-pins') && document.querySelector('.wz-reorg-pins').getBoundingClientRect().width > 0"))) await openRail();
  const night = await app.evalJs(PINS);
  const toggleNight = await app.evalJs(TOGGLE);
  const room = await app.evalJs("document.documentElement.getAttribute('data-nomad-room')");
  // SUCCESSOR (FIX; Nick, Dec 30: the rail only opens; List or Boxes is chosen under Projects, not in the rail). The old line, verbatim:
  //> ok('L5 by night: each pin a filled circle with no box round it, and the toggle draws no box', room === 'dark' && night.length >= 1 && night.every(circle) && night.every(boxless) && plainToggle(toggleNight), J({ room, night, toggle: toggleNight }));
  ok('L5 by night: each pin a filled circle with no box round it, and no toggle in the rail', room === 'dark' && night.length >= 1 && night.every(circle) && night.every(boxless) && toggleNight.length === 0, J({ room, night, toggle: toggleNight }));

  // L8: one axis. A glyph drawn as a box's ::before is read from where the box puts it (its content box, the 20 px glyph placed by the box's justify-content); a pin is its 20 px circle
  const AXIS = `(() => { const onScreen = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && r.right > 0 && r.left < innerWidth && r.bottom > 0 && r.top < innerHeight; };
    const rails = [...document.querySelectorAll('.wz-reorg-rail')]; const rail = rails.find((r) => [...r.querySelectorAll('.wz-strip-item')].some(onScreen)) || rails.find(onScreen); const out = [];
    const diag = rails.map((r) => { const b = r.getBoundingClientRect(), s = getComputedStyle(r); return { rect: [Math.round(b.left), Math.round(b.top), Math.round(b.width), Math.round(b.height)], display: s.display, vis: s.visibility, op: s.opacity, items: [...r.querySelectorAll('.wz-strip-item')].map((i) => { const q = i.getBoundingClientRect(), u = getComputedStyle(i); return [i.getAttribute('data-category'), Math.round(q.left), Math.round(q.top), Math.round(q.width), u.visibility]; }).slice(0, 12) }; });
    if (!rail) return { glyphs: [], toggle: null, diag };
    const seen = (e) => onScreen(e) && getComputedStyle(e).visibility !== 'hidden';
    const before = (e, id) => { const r = e.getBoundingClientRect(), s = getComputedStyle(e), b = getComputedStyle(e, '::before'); if (b.content === 'none' || !(parseFloat(b.width) > 0)) return null;
      const left = r.left + parseFloat(s.borderLeftWidth) + parseFloat(s.paddingLeft), right = r.right - parseFloat(s.borderRightWidth) - parseFloat(s.paddingRight), w = parseFloat(b.width);
      const j = s.justifyContent, flex = /flex/.test(s.display), col = /column/.test(s.flexDirection);
      const x = flex && !col && /center/.test(j) ? (left + right) / 2 : flex && col && /center/.test(s.alignItems) ? (left + right) / 2 : left + w / 2;
      return { id, x: Math.round(x * 10) / 10, w, how: s.display + ' ' + s.flexDirection + ' ' + j + ' ' + s.alignItems }; };
    const where = rail.querySelector('.wz-reorg-where-item'); if (where && seen(where)) { const g = before(where, 'where'); if (g) out.push(g); }
    for (const it of [...rail.querySelectorAll('.wz-strip-item')].filter((e) => seen(e))) { if (!seen(it) || it.classList.contains('wz-reorg-where-item')) continue; const g = it.querySelector(':scope > .wz-strip-glyph'); if (!g || !seen(g)) continue;
      const b = before(g, it.getAttribute('data-category') || '?'); if (b) out.push(b); else { const r = g.getBoundingClientRect(); out.push({ id: it.getAttribute('data-category') || '?', x: Math.round((r.left + r.width / 2) * 10) / 10, w: Math.round(r.width), how: 'box' }); } }
    const pin = [...rail.querySelectorAll('.wz-reorg-box--pin')].find(seen); if (pin) { const r = pin.getBoundingClientRect(); out.push({ id: 'pin', x: Math.round((r.left + r.width / 2) * 10) / 10, w: Math.round(r.width), how: 'circle', top: Math.round(r.top), bottom: Math.round(r.bottom), left: Math.round(r.left), right: Math.round(r.right) }); }
    const sign = document.querySelector('.nomad-here svg'); if (sign && onScreen(sign)) { const r = sign.getBoundingClientRect(); out.push({ id: 'sign', x: Math.round((r.left + r.width / 2) * 10) / 10, w: Math.round(r.width), how: 'svg' }); }
    const tg = rail.querySelector('.wz-reorg-pin-view'); const t = tg && seen(tg) ? tg.getBoundingClientRect() : null;
    return { glyphs: out, toggle: t && { left: Math.round(t.left), right: Math.round(t.right), top: Math.round(t.top), bottom: Math.round(t.bottom) }, diag: out.length ? undefined : diag }; })()`;
  if (!(await app.evalJs("[...document.querySelectorAll('.wz-reorg-rail')].some((r) => getComputedStyle(r).visibility !== 'hidden' && r.getBoundingClientRect().width > 0)"))) await openRail();
  await sleep(500);
  const axis = await app.evalJs(AXIS);
  const xs = axis ? axis.glyphs.map((g) => g.x).sort((a, b) => a - b) : [];
  const mid = xs.length ? xs[Math.floor(xs.length / 2)] : null;
  const pinG = axis && axis.glyphs.find((g) => g.id === 'pin');
  const tgl = axis && axis.toggle;
  const offAxis = !!tgl && !!pinG && (tgl.top >= pinG.bottom - 1 || tgl.left >= pinG.right - 1) && !(tgl.left < pinG.right && tgl.right > pinG.left && tgl.top < pinG.bottom && tgl.bottom > pinG.top);
  const ids = axis ? axis.glyphs.map((g) => g.id) : [];
  // SUCCESSOR (FIX; Nick, Dec 30: the rail only opens; List or Boxes is chosen under Projects, not in the rail). The old line, verbatim:
  //> ok('L8 one axis by night at 2560: every place\'s glyph, the pinned circle and the corner sign within 1 px of one vertical line; the toggle under the circle or to its right', !!axis && ['where', 'reorg-projects', 'reorg-docs', 'plan', 'trash', 'theme', 'settings', 'pin', 'sign'].every((i) => ids.includes(i)) && axis.glyphs.every((g) => Math.abs(g.x - mid) <= 1) && offAxis, J({ mid, axis }));
  ok('L8 one axis by night at 2560: every place\'s glyph, the pinned circle and the corner sign within 1 px of one vertical line; no toggle in the column', !!axis && ['where', 'reorg-projects', 'reorg-docs', 'plan', 'trash', 'theme', 'settings', 'pin', 'sign'].every((i) => ids.includes(i)) && axis.glyphs.every((g) => Math.abs(g.x - mid) <= 1) && !tgl && !offAxis, J({ mid, axis }));

  // L9: the bin
  const BIN = `(() => { const it = [...document.querySelectorAll('.wz-reorg-rail .wz-strip-foot .wz-strip-item[data-category="trash"]')].find((e) => e.getBoundingClientRect().width > 0); if (!it) return null; const g = it.querySelector(':scope > .wz-strip-glyph'); if (!g) return { glyph: null };
    const b = getComputedStyle(g, '::before'); const other = [...g.children].filter((c) => getComputedStyle(c).display !== 'none' && c.getBoundingClientRect().width > 0).map((c) => c.tagName.toLowerCase());
    const mask = b.webkitMaskImage || b.maskImage || ''; return { w: parseFloat(b.width), h: parseFloat(b.height), content: b.content, his: mask.includes(${J('M2.5%2021.5L21.5%202.5')}) || mask.includes(${J('M2.5 21.5L21.5 2.5')}), other }; })()`;
  const bin = await app.evalJs(BIN);
  ok('L9 the bin is his glyph: the Trash at the rail\'s foot draws Nick\'s Trash glyph at 20 x 20, and no other theme\'s icon', !!bin && bin.w === 20 && bin.h === 20 && bin.his && bin.other.length === 0, J({ bin }));

  // L10: nothing in the column is clipped. Each glyph's own 20 px box (a ::before is placed as L8 reads it; a pin is its circle), every clipping box above it, the window, and what is drawn over its top and foot
  const CLIP = `(() => { const onScreen = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && r.right > 0 && r.left < innerWidth && r.bottom > 0 && r.top < innerHeight; };
    const rails = [...document.querySelectorAll('.wz-reorg-rail')]; const rail = rails.find((r) => [...r.querySelectorAll('.wz-strip-item')].some(onScreen)); if (!rail) return { glyphs: [], none: true };
    const seen = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== 'hidden' && getComputedStyle(e).display !== 'none'; };
    const box20 = (host) => { const r = host.getBoundingClientRect(), s = getComputedStyle(host), b = getComputedStyle(host, '::before'); const w = parseFloat(b.width) || 0, h = parseFloat(b.height) || 0; if (b.content === 'none' || !w) return { left: r.left, right: r.right, top: r.top, bottom: r.bottom, how: 'box' };
      const left = r.left + parseFloat(s.borderLeftWidth) + parseFloat(s.paddingLeft), right = r.right - parseFloat(s.borderRightWidth) - parseFloat(s.paddingRight), top = r.top + parseFloat(s.borderTopWidth) + parseFloat(s.paddingTop), bottom = r.bottom - parseFloat(s.borderBottomWidth) - parseFloat(s.paddingBottom);
      const flex = /flex/.test(s.display), cx = flex ? (left + right) / 2 : left + w / 2, cy = flex && /center/.test(s.alignItems) ? (top + bottom) / 2 : (/flex/.test(s.display) ? (top + bottom) / 2 : top + h / 2);
      return { left: cx - w / 2, right: cx + w / 2, top: cy - h / 2, bottom: cy + h / 2, how: '::before' }; };
    const clips = (e) => { const out = []; for (let a = e.parentElement; a && a !== document.documentElement; a = a.parentElement) { const s = getComputedStyle(a);
      const cut = s.overflowX !== 'visible' || s.overflowY !== 'visible' || s.clipPath !== 'none' || /paint|strict|content/.test(s.contain); const masked = (s.maskImage && s.maskImage !== 'none') || (s.webkitMaskImage && s.webkitMaskImage !== 'none');
      if (cut || masked) { const r = a.getBoundingClientRect(); out.push({ el: a.tagName.toLowerCase() + '.' + [...a.classList].slice(0, 2).join('.'), ov: s.overflowX + '/' + s.overflowY, clip: s.clipPath === 'none' ? undefined : s.clipPath.slice(0, 40), mask: masked ? (s.maskImage || s.webkitMaskImage).slice(0, 60) : undefined, cut, l: Math.round(r.left), t: Math.round(r.top), r: Math.round(r.right), b: Math.round(r.bottom) }); } } return out; };
    const hits = []; const host = [];
    const where = rail.querySelector('.wz-reorg-where-item'); if (where && seen(where)) host.push(['where', where, where]);
    for (const it of [...rail.querySelectorAll('.wz-strip-item')].filter((e) => seen(e))) { if (it === where || !seen(it)) continue; const g = it.querySelector(':scope > .wz-strip-glyph'); if (g && seen(g)) host.push([it.getAttribute('data-category') || '?', g, it]); }
    for (const p of rail.querySelectorAll('.wz-reorg-box--pin')) if (seen(p)) host.push(['pin', p, p.closest('.wz-reorg-pin-cell') || p]);
    for (const [id, g, item] of host) { const b = box20(g); const cs = clips(g); const inside = (c) => !c.cut || (b.left >= c.l - 0.5 && b.right <= c.r + 0.5 && b.top >= c.t - 0.5 && b.bottom <= c.b + 0.5);
      const win = b.left >= 0 && b.top >= 0 && b.right <= innerWidth && b.bottom <= innerHeight; const cx = (b.left + b.right) / 2;
      const over = (y) => { const e = document.elementFromPoint(cx, y); return !e ? 'nothing' : item.contains(e) || e === item ? null : e.tagName.toLowerCase() + '.' + [...e.classList].slice(0, 2).join('.'); };
      const top = over(b.top + 3), foot = over(b.bottom - 3); const bad = !win || cs.some((c) => !inside(c)) || !!top || !!foot;
      hits.push({ id, box: [Math.round(b.left), Math.round(b.top), Math.round(b.right), Math.round(b.bottom)], how: b.how, bad, win, top: top || undefined, foot: foot || undefined, clips: bad ? cs : undefined }); }
    return { glyphs: hits }; })()`;
  const clipNight = await app.evalJs(CLIP);
  // by day at 1366: the window narrowed, the rail opened again from the corner sign
  await app.evalJs("document.documentElement.setAttribute('data-room', 'light')");
  await app.emulateDpr(1, 1366, 768);
  await sleep(1500);
  await away();
  if (!(await app.evalJs("[...document.querySelectorAll('.wz-reorg-rail')].some((r) => [...r.querySelectorAll('.wz-strip-item')].some((i) => { const q = i.getBoundingClientRect(); return q.width > 0 && q.left >= 0 && q.left < 200 && getComputedStyle(i).visibility !== 'hidden'; }))"))) await openRail();
  await app.mouseMove(40, 384); await sleep(700);
  const clipDay = await app.evalJs(CLIP);
  const whole = (c) => !!c && c.glyphs.length >= 8 && ['trash', 'theme', 'settings'].every((i) => c.glyphs.some((g) => g.id === i)) && c.glyphs.every((g) => !g.bad);
  ok('L10 nothing in the column is clipped: every glyph in the open rail wholly inside every clipping box above it and the window, nothing over its top or foot; by night at 2560 and by day at 1366', whole(clipNight) && whole(clipDay), J({ night: clipNight && clipNight.glyphs.filter((g) => g.bad), day: clipDay && clipDay.glyphs.filter((g) => g.bad), ids: clipDay && clipDay.glyphs.map((g) => g.id) }));
});

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  [${c.detail}]`}`);
const passed = checks.filter((c) => c.pass).length;
console.log(passed === checks.length && checks.length === EXPECTED ? `NOMAD-L99-PINS VERIFY: PASS (${checks.length} checks)` : `NOMAD-L99-PINS VERIFY: FAIL (${checks.length - passed} of ${checks.length}, expected ${EXPECTED})`);
process.exit(passed === checks.length && checks.length === EXPECTED ? 0 : 1);
