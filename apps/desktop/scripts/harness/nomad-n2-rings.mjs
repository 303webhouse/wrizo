// nomad-n2-rings.mjs - N2's LAST LIST (Fable, Dec 22, 7:05 am, "NOMAD (Nick wakes you)"; nomad-rings-dec22.png, ours on the left, his on the right; his rule: "The shapes exactly as drawn"):
//   1 "The chosen tab in the menus wears two rings: N1c's ::after (34) inside mend B's (44). One ring."
//   2 "Every tab glyph there sits about 8 px above its ring's centre ... Centre it."
//   3 "The modes' corner sign: the glyph stands 4.5 px left of its ring's centre, because the tab keeps gap:7px beside a word that is not shown."
//   4 "The 34 px rings are cut by a hard-edged mask and come out twelve-sided. Give the edge a soft half pixel, as your 44 px ring has."
//   "At 1366, beside (frame 9), the chosen part's ring is cut at both sides. A ring is never cut: the row's gap and the side padding give way first, then the row wraps."
//   "One check for all of it, red first: wherever a ring is drawn (the rail, the modes, both menus' tabs, the parts), a chosen glyph has one ring, whole, its centre within half a pixel
//    of the glyph's, in both grounds and both sizes."
//   "A watcher runs while she types. watchLand puts an observer on the whole body ... Connect it while a menu is open; disconnect when both are shut."
// Every centre is read from the screen: the glyph painted as a solid square (its own box), the ring painted as a solid disc (its own box, clipped as the page clips it), each found by its colour.
//   R0  premise: Nomad, a Page in a Project, both menus open from their doors at 2560 and 1366, by day and by night; the Front menu at 1366 stands beside its door (frame 9)
//   R1  one ring: every chosen glyph (the rail's, the modes' corner sign, the cairn, both menus' tabs, the part shown) wears one ring, not two
//   R2  centred: each ring's centre is within half a pixel of its glyph's centre, across and down
//   R3  whole: each ring is a whole round disc of its own size: nothing clips it and no box squeezes it
//   R4  soft: each ring's edge steps over at least half a pixel (no hard-edged mask, so no twelve sides)
//   R5  1366, beside (frame 9): the parts row holds every part at its own 44 px and inside the menu: its gap and side padding give way first, then it wraps
//   W1  the watcher: no observer of the whole body's rows stays connected once both menus are shut (connected while a menu is open, gone when both are shut)
// Run: node scripts/harness/nomad-n2-rings.mjs   (from apps/desktop, dist-web built; the harness job on Actions)
import { withHarness } from '../runtime-verify.mjs';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail });
const J = (x) => JSON.stringify(x);
const EXPECTED = 7;
const SIZES = [[1366, 768], [2560, 1250]];
const WORDS = 'The bell rang at low water and nobody owned up to it. Mara counted the steps from the quay to the gate and wrote the number on her wrist.\n\nBy the third night the ferry had stopped running, and the town began to talk about the far well as if it had always been there.';
// the observers of the whole body's rows, counted from before the app starts
const WATCH = `(() => { const P = MutationObserver.prototype, O = P.observe, D = P.disconnect, live = new Set();
  P.observe = function (t, o) { if (t === document.body && o && o.subtree && o.childList) live.add(this); return O.call(this, t, o); };
  P.disconnect = function () { live.delete(this); return D.call(this); };
  window.__nomadRowWatchers = () => live.size; })();`;
const DOORS = "[...document.querySelectorAll('.nomad-door')].map((d) => { const r = d.getBoundingClientRect(); return { side: d.getAttribute('data-side'), x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2), w: Math.round(r.width) }; }).filter((d) => d.w > 0)";
// where a ring may be drawn on a chosen glyph
const HOSTS = [
  // PARKED (CHAT 1, Dec 22, same reason): ['rail', ".wz-reorg-rail .wz-strip-item:is(.active, [aria-expanded='true']) > .wz-strip-glyph"],
  // SUCCESSOR (FIX; Nick, Dec 30, 7:14 am: Search is a door of the rail now, the first under the way home, so it is a rail mark that takes the ring too). The old line, verbatim:
  //> ['rail', ".wz-reorg-rail :is([data-category], [data-reorg-where]):is(.active, [aria-expanded='true']) > .wz-strip-glyph"],
  ['rail', ".wz-reorg-rail :is([data-category], [data-reorg-where], [data-rail-search]):is(.active, [aria-expanded='true']) > .wz-strip-glyph"],
  ['modes', ".desk-mode-strip > .desk-mode-tab[aria-selected='true']"],
  ['cairn', '.nomad-here'],
  ['front tab', ".wz-sliver-panel .wz-drawer-tab[aria-selected='true']:not([data-mark='true'])"],
  ['part', ".wz-sliver-panel .nomad-part[aria-pressed='true']"],
  ['back tab', ".wz-tutor-panel .wz-drawer-tab[aria-selected='true']:not([data-mark='true']):not(#wz-tutor-tab-links)"],
];
const TAG = (sel) => `(() => { const e = [...document.querySelectorAll(${J(sel)})].find((x) => { const r = x.getBoundingClientRect(), s = getComputedStyle(x); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && r.right > 0 && r.bottom > 0 && r.left < innerWidth && r.top < innerHeight; });
  document.querySelectorAll('[data-rk]').forEach((x) => x.removeAttribute('data-rk')); if (!e) return false; e.setAttribute('data-rk', '1'); return true; })()`;
const INFO = `(() => { const e = document.querySelector('[data-rk]'); if (!e) return null; const s = getComputedStyle(e), a = getComputedStyle(e, '::after'), b = getComputedStyle(e, '::before'), r = e.getBoundingClientRect();
  const am = a.webkitMaskImage || a.maskImage || 'none';
  const after = a.content !== 'none' && a.display !== 'none' && a.visibility !== 'hidden' && Number(a.opacity) >= 0.5 && /radial-gradient/.test(am) ? { paint: am, w: parseFloat(a.width), h: parseFloat(a.height) } : null;
  const back = /radial-gradient/.test(s.backgroundImage) ? { paint: s.backgroundImage, w: r.width, h: r.height } : null;
  const svg = b.content === 'none' || b.display === 'none' ? e.querySelector('svg') : null; const q = svg && svg.getBoundingClientRect();
  return { box: { x: r.left, y: r.top, w: r.width, h: r.height }, after, back, before: !svg && b.content !== 'none' && b.display !== 'none', svg: q ? { cx: q.left + q.width / 2, cy: q.top + q.height / 2, w: q.width, h: q.height } : null }; })()`;
const PAINT = {
  glyph: ["[data-rk]::before{ background:#00ff00 !important; -webkit-mask:none !important; mask:none !important; filter:none !important; transition:none !important; } [data-rk]::after{ visibility:hidden !important; transition:none !important; }", 'none'],
  after: ["[data-rk]::after{ -webkit-mask:none !important; mask:none !important; background:#ff00ff !important; filter:none !important; transition:none !important; } [data-rk]::before{ visibility:hidden !important; } [data-rk] svg{ visibility:hidden !important; }", 'none'],
  back: ["[data-rk]::after{ visibility:hidden !important; transition:none !important; } [data-rk]::before{ visibility:hidden !important; } [data-rk] svg{ visibility:hidden !important; }", '#ff00ff'],
};
const STYLE = ([css, bg]) => `(() => { let s = document.getElementById('rk-style'); if (!s) { s = document.createElement('style'); s.id = 'rk-style'; document.head.appendChild(s); } s.textContent = ${J(css)};
  const e = document.querySelector('[data-rk]'); if (e) { e.style.setProperty('background', ${J(bg)}, 'important'); e.style.setProperty('transition', 'none', 'important'); } return true; })()`;
const UNSTYLE = "(() => { const s = document.getElementById('rk-style'); if (s) s.remove(); const e = document.querySelector('[data-rk]'); if (e) { e.style.removeProperty('background'); e.style.removeProperty('transition'); } return true; })()";
// a gradient's stops as [alpha, px from its centre]; a step is hard when the paint turns over in under a quarter pixel
const split = (s) => { const out = []; let d = 0, cur = ''; for (const ch of s) { if (ch === '(') d++; if (ch === ')') d--; if (ch === ',' && d === 0) { out.push(cur.trim()); cur = ''; } else cur += ch; } if (cur.trim()) out.push(cur.trim()); return out; };
const alphaOf = (c) => { if (/^transparent/.test(c)) return 0; const m = c.match(/^rgba\(([^)]*)\)/); if (m) return Number(m[1].split(',')[3]); return 1; };
const posOf = (p, R) => { if (!p) return null; let t = p.replace(/^calc\(/, '').replace(/\)$/, '').trim(); let v = 0, sign = 1; for (const tok of t.split(/\s+/)) { if (tok === '-') { sign = -1; continue; } if (tok === '+') { sign = 1; continue; } const m = tok.match(/^(-?[\d.]+)(%|px)$/); if (!m) return null; v += sign * (m[2] === '%' ? Number(m[1]) / 100 * R : Number(m[1])); sign = 1; } return v; };
const hardSteps = (paint, w, h) => { const g = (paint.match(/radial-gradient\(([\s\S]*)\)/) || [])[1]; if (!g) return ['no gradient']; const parts = split(g); let shape = ''; if (!/^(rgba?\(|transparent|#|currentcolor)/i.test(parts[0])) shape = parts.shift();
  const R = /closest-side/.test(shape) ? Math.min(w, h) / 2 : Math.hypot(w, h) / 2; const st = parts.map((p) => { const m = p.match(/^((?:rgba?\([^)]*\))|transparent|currentcolor|#[0-9a-f]+)\s*(.*)$/i); return m ? { a: alphaOf(m[1]), at: posOf(m[2], R), raw: p } : { a: null, at: null, raw: p }; });
  const bad = []; for (let i = 1; i < st.length; i++) { const p = st[i - 1], q = st[i]; if (p.a == null || q.a == null || p.at == null || q.at == null) { bad.push('unread: ' + p.raw + ' | ' + q.raw); continue; } if (Math.abs(p.a - q.a) >= 0.5 && q.at - p.at < 0.25) bad.push(`${p.raw} -> ${q.raw}`); } return bad; };

await withHarness(async (app) => {
  let [w, h] = SIZES[0];
  const away = async () => { await app.mouseMove(Math.round(w / 2), 40); await sleep(300); };
  const press = async (p) => { await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await sleep(60); await app.mouseUp(p.x, p.y); await sleep(1200); };
  const reset = async () => { await app.key('Escape'); await sleep(250); await app.key('Escape'); await app.evalJs('document.activeElement && document.activeElement.blur()'); await away(); await sleep(700); };
  const doors = async (side) => (await app.evalJs(DOORS)).filter((d) => d.side === side).sort((a, b) => a.y - b.y);
  // one painted shot of the tagged host: the found colour's weighted centre, its box and its area, in the page's pixels
  const shot = async (kind) => {
    await app.evalJs(STYLE(PAINT[kind])); await sleep(120);
    const b = await app.evalJs("(() => { const r = document.querySelector('[data-rk]').getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; })()");
    const x = Math.max(0, Math.floor(b.x - 18)), y = Math.max(0, Math.floor(b.y - 18)), cw = Math.min(w, Math.ceil(b.x + b.w + 18)) - x, ch = Math.min(h, Math.ceil(b.y + b.h + 18)) - y;
    const png = await app.cdp('Page.captureScreenshot', { format: 'png', clip: { x, y, width: cw, height: ch, scale: 1 } });
    await app.evalJs(UNSTYLE);
    return app.evalJs(`(async () => { const i = new Image(); i.src = 'data:image/png;base64,${png.data}'; await i.decode(); const c = document.createElement('canvas'); c.width = ${cw}; c.height = ${ch};
      const g = c.getContext('2d'); g.drawImage(i, 0, 0); const d = g.getImageData(0, 0, ${cw}, ${ch}).data; let n = 0, sx = 0, sy = 0, x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1;
      for (let k = 0; k < d.length; k += 4) { const r = d[k], gg = d[k + 1], bb = d[k + 2]; const v = ${kind === 'glyph' ? 'gg - Math.max(r, bb)' : 'Math.min(r, bb) - gg'}; if (v <= 24) continue; const wt = Math.min(1, v / 255); const px = (k / 4) % ${cw}, py = Math.floor(k / 4 / ${cw});
        n += wt; sx += wt * (px + 0.5); sy += wt * (py + 0.5); if (wt > 0.5) { x0 = Math.min(x0, px); y0 = Math.min(y0, py); x1 = Math.max(x1, px); y1 = Math.max(y1, py); } }
      return n ? { cx: ${x} + sx / n, cy: ${y} + sy / n, w: x1 - x0 + 1, h: y1 - y0 + 1, area: n, edge: x0 <= 0 || y0 <= 0 || x1 >= ${cw - 1} || y1 >= ${ch - 1} } : null; })()`);
  };
  // every chosen glyph shown now: its rings, its glyph's centre, each ring's disc
  const rings = async (where, only) => {
    const out = [];
    for (const [name, sel] of HOSTS) {
      if (only && !only.includes(name)) continue;
      if (!(await app.evalJs(TAG(sel)))) continue;
      const i = await app.evalJs(INFO);
      const glyph = i.svg ? { cx: i.svg.cx, cy: i.svg.cy, w: i.svg.w, h: i.svg.h } : i.before ? await shot('glyph') : null;
      const drawn = [];
      if (i.after) drawn.push({ by: '::after', size: i.after.w, hard: hardSteps(i.after.paint, i.after.w, i.after.h), disc: await shot('after') });
      if (i.back) drawn.push({ by: 'background', size: Math.min(i.back.w, i.back.h), hard: hardSteps(i.back.paint, i.back.w, i.back.h), disc: await shot('back') });
      out.push({ where, name, box: i.box, glyph, drawn });
    }
    await app.evalJs("document.querySelectorAll('[data-rk]').forEach((x) => x.removeAttribute('data-rk'))");
    return out;
  };

  await app.cdp('Page.addScriptToEvaluateOnNewDocument', { source: WATCH });
  await app.emulateDpr(1, w, h);
  await app.goto('/');
  await app.evalJs("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); localStorage.setItem('wrizo-nomad','1'); localStorage.setItem('wrizo-theme','nomad'); localStorage.setItem('wrizo-nomad-doors-named','1')");
  await app.evalJs("history.replaceState(null, '', '/?reorg=1&nomad=1#/')");
  await app.reload();
  await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!document.querySelector('.wz-arrival') && !document.querySelector('.wz-splash')", { label: 'Desk', timeout: 25000 });
  const id = await app.evalJs(`(() => { const p = window.wrizoCreateProject('Thesis', 'academic'); const e = window.wrizoCreateJournalPage({ id: 'nr-page', text: ${J(WORDS)}, origin: 'project', projectId: p.id, source: 'page', createdAt: '2026-12-01T00:00:00.000Z' }); return e && e.id; })()`);
  await app.evalJs(`document.documentElement.setAttribute('data-room', 'light'); location.hash = '#/page/${id}'`);
  await app.waitFor("!!document.querySelector('.mode-page .forward-only-editor') && !!document.querySelector('.nomad-here')", { label: 'the page and the cairn', timeout: 20000 });
  await sleep(1800); await app.evalJs('document.activeElement && document.activeElement.blur()'); await away();
  const worn = await app.evalJs("[document.documentElement.getAttribute('data-theme'), document.documentElement.getAttribute('data-nomad-room')]");
  const watch0 = await app.evalJs("typeof window.__nomadRowWatchers === 'function' ? window.__nomadRowWatchers() : null");

  const all = []; const seen = { front: 0, back: 0 }; let beside = null, parts = null, watchOpen = null, roomBeside = null;
  for (const [sw, sh] of SIZES) {
    w = sw; h = sh; await app.emulateDpr(1, w, h); await sleep(1400);
    for (const room of ['light', 'dark']) {
      await app.evalJs(`document.documentElement.setAttribute('data-room', '${room}')`);
      await app.waitFor(`document.documentElement.getAttribute('data-nomad-room') === '${room}'`, { label: 'the room', timeout: 8000 }).catch(() => {});
      await sleep(900); await away();
      const where = `${w} ${room === 'light' ? 'day' : 'night'}`;
      all.push(...(await rings(where, ['rail', 'modes', 'cairn'])));
      // the rail: it stands when the cairn is pressed; its chosen glyph, then one under the pointer
      const cairn = await app.evalJs("(() => { const e = document.querySelector('.nomad-here'); if (!e) return null; const r = e.getBoundingClientRect(); return { x: Math.round(r.left + 16), y: Math.round(r.top + r.height / 2) }; })()");
      if (cairn) { await press(cairn); await app.mouseMove(Math.round(w / 2), Math.round(h / 2)); await sleep(500); all.push(...(await rings(where + ' (the rail standing)', ['rail']))); }
      const rg = await app.evalJs("(() => { const e = [...document.querySelectorAll('.wz-reorg-rail .wz-strip-item > .wz-strip-glyph')].find((x) => { const r = x.getBoundingClientRect(); return r.width > 0 && getComputedStyle(x).visibility !== 'hidden' && !x.parentElement.classList.contains('active'); }); if (!e) return null; const r = e.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()");
      // PARKED (CHAT 1, Dec 22: vw1 check 7 forbids a rail item picked by its class; the same items by their data hooks). As it stood: if (rg) { await app.mouseMove(rg.x, rg.y); await sleep(500); const got = await app.evalJs(TAG(".wz-reorg-rail .wz-strip-item:hover > .wz-strip-glyph")); if (got) { const save = HOSTS[0][1]; HOSTS[0][1] = '.wz-reorg-rail .wz-strip-item:hover > .wz-strip-glyph'; all.push(...(await rings(where + ' (under the pointer)', ['rail']))); HOSTS[0][1] = save; } }
      // SUCCESSOR (FIX; Nick, Dec 30, 7:14 am: Search is a door of the rail now, the first under the way home, so it is a rail mark that takes the ring too). The old line, verbatim:
      //> if (rg) { await app.mouseMove(rg.x, rg.y); await sleep(500); const got = await app.evalJs(TAG(".wz-reorg-rail :is([data-category], [data-reorg-where]):hover > .wz-strip-glyph")); if (got) { const save = HOSTS[0][1]; HOSTS[0][1] = '.wz-reorg-rail :is([data-category], [data-reorg-where]):hover > .wz-strip-glyph'; all.push(...(await rings(where + ' (under the pointer)', ['rail']))); HOSTS[0][1] = save; } }
      if (rg) { await app.mouseMove(rg.x, rg.y); await sleep(500); const got = await app.evalJs(TAG(".wz-reorg-rail :is([data-category], [data-reorg-where], [data-rail-search]):hover > .wz-strip-glyph")); if (got) { const save = HOSTS[0][1]; HOSTS[0][1] = '.wz-reorg-rail :is([data-category], [data-reorg-where], [data-rail-search]):hover > .wz-strip-glyph'; all.push(...(await rings(where + ' (under the pointer)', ['rail']))); HOSTS[0][1] = save; } }
      await reset();
      const fd = (await doors('left'))[0];
      if (fd) { await press(fd); await away();
        if (watchOpen == null) watchOpen = await app.evalJs("typeof window.__nomadRowWatchers === 'function' ? window.__nomadRowWatchers() : null");
        const got = await rings(where, ['front tab', 'part']); if (got.some((g) => g.name === 'front tab')) seen.front++; all.push(...got);
        await reset(); }
      // frame 9: at 1366 by day, the Front menu from the highest left door with 200 px or more beside it (Nick's Decision 4: under 200 it opens up or down)
      if (w === 1366 && room === 'light') {
        const cands = await app.evalJs(`(() => { const wd = (document.querySelector('.forward-only-editor') || document.querySelector('.mode-page')).getBoundingClientRect(); const railEl = document.querySelector('.wz-reorg-rail');
          const strip = railEl && getComputedStyle(railEl).visibility !== 'hidden' ? document.querySelector('.desk-frame-strip') : null; const l0 = (strip ? strip.getBoundingClientRect().right : 0) + 12, r0 = wd.left - 12;
          return [...document.querySelectorAll(".nomad-door[data-side='left']")].map((d) => { const b = d.getBoundingClientRect(); const x = b.left + b.width / 2, y = b.top + b.height / 2, ring = 10;
            return { x: Math.round(x), y: Math.round(y), room: Math.round(Math.max(x - ring - l0, r0 - (x + ring))) }; }).filter((d) => d.x > 0).sort((a, b) => a.y - b.y); })()`);
        console.log('NOTE R5 the left doors at 1366 and the room beside each: ' + J(cands));
        // SUPERSEDED (NOMAD, Dec 27: since L128 her Page is as wide on a laptop as she reads it, and no left door has 204 beside it: 151 to 185. The door with the most room is pressed, and where the margin is under 240 the menu is the drawer, as keys.ts rules), kept verbatim:
        // const bdoor = cands.find((d) => d.room >= 204);
        const bdoor = cands.find((d) => d.room >= 204) ?? [...cands].sort((a, b) => b.room - a.room)[0]; roomBeside = bdoor ? bdoor.room : null;
        if (bdoor) { await press(bdoor); await away();
          beside = await app.evalJs("document.documentElement.getAttribute('data-nomad-front-at')");
          parts = await app.evalJs(`(() => { const p = document.querySelector('.wz-sliver-panel'), row = p && p.querySelector('.nomad-parts'); if (!row) return null; const pr = p.getBoundingClientRect(), rr = row.getBoundingClientRect(), s = getComputedStyle(row);
            const ps = [...row.querySelectorAll('.nomad-part')].map((e) => { const r = e.getBoundingClientRect(); return { part: e.getAttribute('data-part'), x: Math.round(r.left * 10) / 10, y: Math.round(r.top), w: Math.round(r.width * 10) / 10, h: Math.round(r.height * 10) / 10 }; });
            return { menu: [Math.round(pr.left), Math.round(pr.right)], row: [Math.round(rr.left * 10) / 10, Math.round(rr.right * 10) / 10], gap: s.columnGap, wrap: s.flexWrap, sideways: row.scrollWidth > row.clientWidth + 1, parts: ps }; })()`);
          all.push(...(await rings(where + ' (beside, frame 9)', ['front tab', 'part'])));
          await reset(); }
      }
      const bd = (await doors('right'))[0];
      if (bd) { await press(bd); await away();
        const gt = await app.evalJs("(() => { if (document.querySelector(\".wz-tutor-panel .wz-drawer-tab[aria-selected='true']:not(#wz-tutor-tab-links):not([data-mark='true'])\")) return null; const e = [...document.querySelectorAll(\".wz-tutor-panel .wz-drawer-tab:not(#wz-tutor-tab-links):not([data-mark='true'])\")].find((x) => x.getBoundingClientRect().width > 0); if (!e) return null; const r = e.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()");
        if (gt) { await press(gt); await away(); }
        const got = await rings(where, ['back tab']); if (got.length) seen.back++; all.push(...got); await reset(); }
    }
  }
  await sleep(600);
  const watchShut = await app.evalJs("typeof window.__nomadRowWatchers === 'function' ? window.__nomadRowWatchers() : null");
  for (const r of all) console.log('NOTE R ' + J({ at: r.where, glyph: r.name, rings: r.drawn.length, g: r.glyph && [Math.round(r.glyph.cx * 10) / 10, Math.round(r.glyph.cy * 10) / 10], d: r.drawn.map((d) => ({ by: d.by, size: d.size, c: d.disc && [Math.round(d.disc.cx * 10) / 10, Math.round(d.disc.cy * 10) / 10], wh: d.disc && [d.disc.w, d.disc.h], hard: d.hard.length })) }));
  console.log('NOTE R5 parts at 1366: ' + J({ at: beside, parts }));
  console.log('NOTE W1 body-row watchers: ' + J({ before: watch0, open: watchOpen, shut: watchShut }));

  const names = new Set(all.map((r) => r.name));
  // THE MENU STANDS BESIDE ITS DOOR ONLY WITH 240 PX THERE, AND TAKES THE COLUMN OTHERWISE (Fable, Dec 23, 10:42 am: "240 for 200: yes"): here it was `beside === 'beside'`, and in R5 below
  // SUPERSEDED (NOMAD, Dec 27, as above), kept verbatim: const stood = beside === 'beside' || beside === 'over';
  const stood = beside === 'beside' || beside === 'over' || (beside === null && roomBeside !== null && roomBeside < 204 && !!parts);
  ok('R0 premise: Nomad by day and night at 2560 and 1366, a Page in a Project, both menus opened from their doors at each, the Front menu beside its door at 1366, or over it (frame 9)',
    worn[0] === 'nomad' && seen.front === 4 && seen.back === 4 && ['rail', 'modes', 'cairn', 'front tab', 'part', 'back tab'].every((n) => names.has(n)) && stood, J({ worn, seen, names: [...names], beside, roomBeside }));
  const one = all.filter((r) => r.drawn.length !== 1);
  ok('R1 one ring: every chosen glyph (the rail, the modes\' corner sign, the cairn, both menus\' tabs, the part shown) wears one ring, not two', all.length > 0 && one.length === 0, J(one.map((r) => ({ at: r.where, glyph: r.name, rings: r.drawn.map((d) => `${d.by} ${d.size}`) }))));
  const off = all.filter((r) => !r.glyph || r.drawn.some((d) => !d.disc || Math.abs(d.disc.cx - r.glyph.cx) > 0.5 || Math.abs(d.disc.cy - r.glyph.cy) > 0.5));
  ok('R2 centred: each ring\'s centre within half a pixel of its glyph\'s, across and down', all.length > 0 && off.length === 0, J(off.map((r) => ({ at: r.where, glyph: r.name, off: r.drawn.map((d) => d.disc && r.glyph && [Math.round((d.disc.cx - r.glyph.cx) * 10) / 10, Math.round((d.disc.cy - r.glyph.cy) * 10) / 10]) }))));
  const whole = (d) => !!d.disc && !d.disc.edge && Math.abs(d.disc.w - d.disc.h) <= 1 && Math.abs(d.disc.w - d.size) <= 1.5 && d.disc.area >= 0.95 * Math.PI * (d.size / 2) ** 2;
  const cut = all.filter((r) => r.drawn.some((d) => !whole(d)));
  ok('R3 whole: each ring a whole round disc of its own size, nothing clipping it, no box squeezing it', all.length > 0 && cut.length === 0, J(cut.map((r) => ({ at: r.where, glyph: r.name, d: r.drawn.map((d) => ({ by: d.by, size: d.size, disc: d.disc && { w: d.disc.w, h: d.disc.h, area: Math.round(d.disc.area) } })) }))));
  const hard = all.filter((r) => r.drawn.some((d) => d.hard.length));
  ok('R4 soft: each ring\'s edge steps over at least half a pixel (no hard-edged mask, so no twelve sides)', all.length > 0 && hard.length === 0, J([...new Map(hard.map((r) => [r.name, { glyph: r.name, steps: r.drawn.flatMap((d) => d.hard) }])).values()]));
  const fit = !!parts && !parts.sideways && parts.parts.length >= 2 && parts.parts.every((p) => Math.abs(p.w - 44) <= 0.5 && Math.abs(p.h - 44) <= 0.5 && p.x >= parts.menu[0] - 0.5 && p.x + p.w <= parts.menu[1] + 0.5);
  // and it wraps only when it must: a menu that holds every part side by side (8 kept for a bar) shows them in one row
  const oneRow = !!parts && (parts.menu[1] - parts.menu[0] - 8 < parts.parts.length * 44 || parts.parts.every((p) => p.y === parts.parts[0].y));
  ok('R5 1366, beside or over (frame 9): the parts row holds every part at its own 44 px inside the menu (gap and side padding give way first, then it wraps, and only when it must)', stood && fit && oneRow, J({ at: beside, oneRow, parts }));
  ok('W1 the watcher: no observer of the whole body\'s rows stays connected once both menus are shut', Number.isFinite(watch0) && Number.isFinite(watchShut) && watchShut <= watch0, J({ before: watch0, open: watchOpen, shut: watchShut }));
});

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  [${c.detail}]`}`);
const passed = checks.filter((c) => c.pass).length;
console.log(passed === checks.length && checks.length === EXPECTED ? `NOMAD-N2-RINGS VERIFY: PASS (${checks.length} checks)` : `NOMAD-N2-RINGS VERIFY: FAIL (${checks.length - passed} of ${checks.length}, expected ${EXPECTED})`);
process.exit(passed === checks.length && checks.length === EXPECTED ? 0 : 1);
