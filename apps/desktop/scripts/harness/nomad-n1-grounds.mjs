// nomad-n1-grounds.mjs - NOMAD ROUND 2, N1a: THE GROUNDS (Nick, Dec 19, 12:54 pm: round 2 "Approved"; his note A, Dec 18: "keep [the horizon] very low in dark mode, very high in light mode. Light mode
// also needs a bit of gradient color ... Think sand dunes or Arizona canyons ... in day mode, there are no stars; instead, the path is speckled with points of light glistening off the crystals
// in the sand"; the Wrizors' round 2, F:\wrizo-work\fable-orders\nomad-round2-dec18.md, A night and A day; Fable, Dec 19, 12:56 pm, item 2).
// On a Page in Nomad, at 2560 x 1250 and at 1366 x 768, read live from what the browser draws:
//   G1  night: the horizon sits nine-tenths of the way down (its height 0.10 of the screen from the foot), and dark dunes stand below it, from side to side, darker than the sky's ground,
//       with a last light along their edge: a rim drawn in the horizon's own colour of the hour (red at dusk and midnight, violet before dawn)
//   G2  night: the horizon's light fades UP into the sky: a gradient standing on the horizon line, rising at least 40% of the screen
//   G3  day: the horizon sits near the top (its height 0.86 from the foot, 14% down), with pale mesas standing on it (two or more shapes rising from the horizon line)
//   G4  day: five soft dune bands sweep across the sand below the horizon, from side to side, in two tones (sand and pale terracotta) taken in turn, and their crests are lit (lighter than the sand)
//   G5  day: a path switchbacks up each side: it starts below the screen's foot, passes through every point of light on that side, ends on the horizon line, and is wider near her than far off;
//       with one door a side (a new Page) and with six (held still)
//   G6  day: every point of light is a glint whose outline is #8A6E36 (the Wrizors' "a day glint is small and pale")
//   G7  day: no stars - no star of the sky, no kept star, and no round point among the doors
//   G8  the points of light stand in the same places by night and by day (the path is drawn through today's door places, so the first door never moves)
//   G9  night, contrast on the gradient (the Wrizors' build note): under every point of light, the corner signs and the names, the WORST pixel behind it, photographed with the thing itself
//       hidden, holds 4.5:1 for words and 3:1 for glyphs against what is drawn there
//   G10 day, the same on the sand, the bands and the path
//   G11 no door stands on the sheet: on eight Pages held still (six doors a side), at both sizes, by day, every door's press area lies wholly off the Page's sheet (.mode-page), so the path
//       runs in the margins and never under the paper (N1a's frames at 1366: a door 12 px in from the sheet's edge, the doors' margins then ending at the words' column)
// Verdict: `NOMAD-N1-GROUNDS VERIFY: PASS|FAIL`. Run on Actions (harness.yml), never on the box.
import zlib from 'node:zlib';
import { withHarness } from '../runtime-verify.mjs';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail });
const J = JSON.stringify;
const EXPECTED = 11;

const lum = ([r, g, b]) => { const f = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
const mix = (fg, bg, a) => [0, 1, 2].map((i) => fg[i] * a + bg[i] * (1 - a));
const GROUND = { dark: [20, 7, 8], light: [245, 244, 230] };
const WORDS = 'The bell rang at low water and nobody owned up to it. Mara counted the steps from the quay to the gate and wrote the number on her wrist.';
const decodeShot = (buf) => { let o = 8, w = 0, h = 0, ct = 0; const idat = []; while (o < buf.length) { const n = buf.readUInt32BE(o), ty = buf.toString('latin1', o + 4, o + 8), d = buf.subarray(o + 8, o + 8 + n); if (ty === 'IHDR') { w = d.readUInt32BE(0); h = d.readUInt32BE(4); ct = d[9]; if (d[8] !== 8 || d[12] !== 0 || (ct !== 2 && ct !== 6)) throw new Error('unsupported PNG: depth ' + d[8] + ', colour type ' + ct + ', interlace ' + d[12]); } else if (ty === 'IDAT') idat.push(d); o += n + 12; } const bpp = ct === 6 ? 4 : 3, stride = w * bpp, raw = zlib.inflateSync(Buffer.concat(idat)), px = Buffer.alloc(stride * h); for (let y = 0, p = 0; y < h; y += 1) { const f = raw[p]; p += 1; for (let x = 0; x < stride; x += 1, p += 1) { const a = x >= bpp ? px[y * stride + x - bpp] : 0, b = y ? px[(y - 1) * stride + x] : 0, c = x >= bpp && y ? px[(y - 1) * stride + x - bpp] : 0; let v = raw[p]; if (f === 1) v += a; else if (f === 2) v += b; else if (f === 3) v += (a + b) >> 1; else if (f === 4) { const q = a + b - c, pa = Math.abs(q - a), pb = Math.abs(q - b), pc = Math.abs(q - c); v += pa <= pb && pa <= pc ? a : pb <= pc ? b : c; } px[y * stride + x] = v & 255; } } const data = Buffer.alloc(w * h * 4, 255); for (let i = 0, j = 0; i < px.length; i += bpp, j += 4) { data[j] = px[i]; data[j + 1] = px[i + 1]; data[j + 2] = px[i + 2]; } return { width: w, height: h, data }; };

// THE PRODUCT LOOK, as she has it and as the frames job draws it: the reorg's chrome and the flourish on, no account
Object.assign(process.env, { WS_REORG: '1', WS_FLOURISH: '1', WS_ANON: '1' });

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const soft = async (expr, timeout = 10000) => { try { await app.waitFor(expr, { label: expr.slice(0, 60), timeout }); return true; } catch { return false; } };

  // open a Page in Nomad at this size, in this room; `held` presets Distraction Free (the doors hold still, six a side)
  const open = async (size, room, held) => {
    await app.emulateDpr(1, size[0], size[1]);
    await app.goto('/');
    const prefs = held ? J({ distractionFree: { on: true, at: '2026-12-01T00:00:00.000Z' } }) : null;
    await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); localStorage.setItem('wrizo-nomad','1'); localStorage.setItem('wrizo-theme','nomad'); ${prefs ? `localStorage.setItem('wrizo-reorg-prefs', ${J(prefs)});` : ''} history.replaceState(null, '', '/#/')`);
    await app.reload();
    await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 20000 });
    await soft("!document.querySelector('.wz-splash')", 20000);
    await ev(`window.wrizoCreateJournalPage(${J({ id: 'gr-page', text: WORDS, createdAt: '2026-12-01T00:00:00.000Z', origin: null, source: null })}); window.wrizoFlushNow && window.wrizoFlushNow();`);
    await sleep(400);
    await ev("location.hash = '#/page/gr-page'");
    if (!(await soft("!!document.querySelector('.mode-page .forward-only-editor')", 20000))) throw new Error('the Page did not open');
    const worn = await ev("document.documentElement.getAttribute('data-theme')");
    if (worn !== 'nomad') throw new Error(`the page wears ${worn}, not nomad`);
    await ev(`document.documentElement.setAttribute('data-room', '${room}')`);
    if (!(await soft(`document.documentElement.getAttribute('data-nomad-room') === '${room}'`))) throw new Error(`the room is not ${room}`);
    await soft("!!document.querySelector('.nomad-door')", 8000);
    await app.mouseMove(Math.round(size[0] / 2), Math.round(size[1] / 2));
    await sleep(1600);
  };

  // what is drawn: the room's horizon and land, the doors, the path, the sky's stars
  const READ = `(() => {
    const rgb = (c) => { const m = String(c || '').match(/rgba?\\(([^)]+)\\)/); if (!m) return null; return m[1].split(',').slice(0, 3).map((x) => Math.round(parseFloat(x))); };
    const shown = (e) => { if (!e) return false; for (let p = e; p && p.nodeType === 1; p = p.parentElement) { const s = getComputedStyle(p); if (s.display === 'none' || s.visibility === 'hidden' || parseFloat(s.opacity) === 0) return false; } const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
    const box = (e) => { const r = e.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)]; };
    const vw = innerWidth, vh = innerHeight, room = document.getElementById('nomad-room');
    const hz = room ? parseFloat(getComputedStyle(room).getPropertyValue('--nomad-horizon-y')) : null;
    const hzEl = document.querySelector('#nomad-room .nomad-horizon');
    const glow = hzEl ? { box: box(hzEl), img: getComputedStyle(hzEl).backgroundImage.slice(0, 40), shown: shown(hzEl) } : null;
    const part = (sel) => [...document.querySelectorAll(sel)].filter(shown).map((e) => { const s = getComputedStyle(e); return { box: box(e), fill: rgb(s.fill), stroke: s.stroke === 'none' ? null : rgb(s.stroke), sw: parseFloat(s.strokeWidth) }; });
    const doors = [...document.querySelectorAll('.nomad-door')].filter(shown).map((d) => { const r = d.getBoundingClientRect(), b = getComputedStyle(d, '::before'); return { id: d.getAttribute('data-door'), side: d.getAttribute('data-side'), x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2), img: b.backgroundImage.slice(0, 400), radius: b.borderRadius, bg: b.backgroundColor }; });
    const paths = {};
    for (const side of ['left', 'right']) {
      const segs = [...document.querySelectorAll('.nomad-path[data-side="' + side + '"] .nomad-path-core')].filter(shown).map((l) => ({ x1: +l.getAttribute('x1'), y1: +l.getAttribute('y1'), x2: +l.getAttribute('x2'), y2: +l.getAttribute('y2'), w: parseFloat(getComputedStyle(l).strokeWidth) }));
      paths[side] = segs;
    }
    const stars = [...document.querySelectorAll('#nomad-sky .nomad-star')].filter(shown).length;
    const kept = [...document.querySelectorAll('.nomad-kept-star')].filter(shown).length;
    const hzCol = room ? (() => { const v = getComputedStyle(room).getPropertyValue('--nomad-horizon').trim(); const m = /^#([0-9a-f]{6})$/i.exec(v); return m ? [0, 2, 4].map((i) => parseInt(m[1].slice(i, i + 2), 16)) : rgb(v); })() : null;
    return { vw, vh, hz, hzCol, glow, theme: document.documentElement.getAttribute('data-theme'), room: document.documentElement.getAttribute('data-nomad-room'),
      ridgeFar: part('#nomad-room .nomad-ridge-far'), ridgeNear: part('#nomad-room .nomad-ridge-near'), rim: part('#nomad-room .nomad-ridge-rim'),
      mesas: part('#nomad-room .nomad-mesa'), bands: part('#nomad-room .nomad-band'), crests: part('#nomad-room .nomad-dunes path'), doors, paths, stars, kept };
  })()`;

  // the things whose ground the gradient changes: every point of light, the corner signs and the names (words); each with its drawn colour, its opacity, and whether it is words or a glyph
  const TARGETS = `(() => {
    const rgb = (c) => { const m = String(c || '').match(/rgba?\\(([^)]+)\\)/); if (!m) return null; const p = m[1].split(',').map((x) => parseFloat(x)); return p.slice(0, 3).map(Math.round).concat([p.length > 3 ? p[3] : 1]); };
    const alpha = (e) => { let a = 1; for (let p = e; p && p.nodeType === 1; p = p.parentElement) { const s = getComputedStyle(p); if (s.display === 'none' || s.visibility === 'hidden') return 0; a *= parseFloat(s.opacity); } return a; };
    const vw = innerWidth, vh = innerHeight, out = [];
    let n = 0;
    const mark = (e, kind, col) => { const r = e.getBoundingClientRect(); if (r.width < 2 || r.height < 2 || r.right < 0 || r.left > vw || r.bottom < 0 || r.top > vh) return; const a = alpha(e); if (a < 0.05) return; const id = 'gr' + (n++); e.setAttribute('data-gr-target', id); out.push({ id, kind, box: [r.left, r.top, r.width, r.height].map(Math.round), col, a }); };
    for (const d of document.querySelectorAll('.nomad-door')) { const b = getComputedStyle(d, '::before'); const m = /%23([0-9a-f]{6})/i.exec(b.backgroundImage); const col = m ? [1, 3, 5].map((i) => parseInt(m[1].slice(i - 1, i + 1), 16)).concat([1]) : rgb(getComputedStyle(d).color); mark(d, 'glyph', col); }
    for (const e of document.querySelectorAll('.nomad-here svg')) mark(e, 'glyph', rgb(getComputedStyle(e).color));
    for (const e of document.querySelectorAll('button, a')) { if (e.closest('.mode-page, .nomad-doors, [data-gr-target]')) continue; const r = e.getBoundingClientRect(); const corner = r.top > vh * 0.86 && (r.right < 260 || r.left > vw - 260); if (corner && e.querySelector('svg')) mark(e, 'glyph', rgb(getComputedStyle(e).color)); }
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let t = w.nextNode(); t; t = w.nextNode()) { const host = t.parentElement; if (!host || !t.textContent.trim() || host.closest('.mode-page, [data-gr-target], script, style')) continue; const g = document.createRange(); g.selectNodeContents(t); const r = g.getBoundingClientRect(); if (r.top > vh * 0.12 || r.left > vw * 0.32 || r.width < 2) continue; mark(host, 'words', rgb(getComputedStyle(host).color)); }
    return out;
  })()`;
  // under each target, with it hidden: the worst pixel against what it draws (its colour laid over that pixel at its own opacity)
  const worst = async (targets) => {
    const out = [];
    for (const t of targets) {
      const [x, y, w, h] = t.box;
      if (!t.col) { out.push({ ...t, ratio: null }); continue; }
      await ev(`(() => { const e = document.querySelector('[data-gr-target="${t.id}"]'); if (e) e.style.setProperty('visibility', 'hidden', 'important'); })()`);
      await sleep(60);
      let shot = null;
      try { shot = await app.cdp('Page.captureScreenshot', { format: 'png', clip: { x: Math.max(0, x), y: Math.max(0, y), width: Math.max(1, w), height: Math.max(1, h), scale: 1 } }); } catch { shot = null; }
      await ev(`(() => { const e = document.querySelector('[data-gr-target="${t.id}"]'); if (e) e.style.removeProperty('visibility'); })()`);
      if (!shot || !shot.data) { out.push({ ...t, ratio: null }); continue; }
      const img = decodeShot(Buffer.from(shot.data, 'base64'));
      const a = Math.min(1, t.a * (t.col[3] ?? 1));
      let low = Infinity, at = null;
      for (let i = 0; i < img.data.length; i += 4) { const bg = [img.data[i], img.data[i + 1], img.data[i + 2]]; const r = ratio(mix(t.col, bg, a), bg); if (r < low) { low = r; at = bg; } }
      out.push({ id: t.id, kind: t.kind, box: t.box, col: t.col.slice(0, 3), a: Math.round(a * 100) / 100, ratio: Math.round(low * 100) / 100, behind: at });
    }
    return out;
  };
  const contrast = async () => worst(await ev(TARGETS));

  const near = (a, b, tol) => typeof a === 'number' && Math.abs(a - b) <= tol;
  const g1 = (s) => near(s.hz, 0.10, 0.006) && s.ridgeFar.length > 0 && s.ridgeFar.every((p) => p.box[0] <= 1 && p.box[0] + p.box[2] >= s.vw - 1 && p.box[1] + p.box[3] >= s.vh - 1 && Math.abs(p.box[1] - s.vh * (1 - s.hz)) <= s.vh * 0.03 && !!p.fill && lum(p.fill) <= lum(GROUND.dark))
    && s.rim.length > 0 && !!s.hzCol && s.rim.every((p) => !!p.stroke && [0, 1, 2].every((i) => Math.abs(p.stroke[i] - s.hzCol[i]) <= 2));
  const g2 = (s) => !!s.glow && s.glow.shown && /^linear-gradient/.test(s.glow.img) && Math.abs(s.glow.box[1] + s.glow.box[3] - s.vh * (1 - s.hz)) <= 3 && s.glow.box[3] >= s.vh * 0.4;
  const g3 = (s) => near(s.hz, 0.86, 0.006) && s.mesas.length >= 2 && s.mesas.every((p) => { const line = s.vh * (1 - s.hz); return p.box[1] < line - 2 && p.box[1] + p.box[3] >= line - 2 && p.box[1] + p.box[3] <= line + s.vh * 0.03; });
  const g4 = (s) => { const line = s.vh * (1 - s.hz); const tones = s.bands.map((b) => J(b.fill)); return s.bands.length === 5 && s.bands.every((b) => b.box[1] >= line - 2 && b.box[0] <= 1 && b.box[0] + b.box[2] >= s.vw - 1 && !!b.fill)
    && new Set(tones).size === 2 && tones.every((t, i) => i === 0 || t !== tones[i - 1]) && s.crests.length > 0 && s.crests.every((c) => !!c.stroke && lum(c.stroke) > lum(GROUND.light)); };
  const g5 = (s) => { const line = s.vh * (1 - s.hz); const sides = ['left', 'right'].filter((side) => s.doors.some((d) => d.side === side));
    return sides.length > 0 && sides.every((side) => { const segs = s.paths[side]; if (!segs || !segs.length) return false; const pts = [[segs[0].x1, segs[0].y1], ...segs.map((g) => [g.x2, g.y2])];
      const through = s.doors.filter((d) => d.side === side).every((d) => pts.some(([x, y]) => Math.hypot(x - d.x, y - d.y) <= 3));
      return through && pts[0][1] >= s.vh && Math.abs(pts[pts.length - 1][1] - line) <= s.vh * 0.02 && segs[0].w > segs[segs.length - 1].w; }); };
  const g6 = (s) => s.doors.length > 0 && s.doors.every((d) => /%238a6e36/i.test(d.img));
  const g7 = (s) => s.stars === 0 && s.kept === 0 && s.doors.every((d) => d.radius !== '50%');
  const brief = (s) => ({ hz: s.hz, hzCol: s.hzCol, vh: s.vh, glow: s.glow, ridgeFar: s.ridgeFar.slice(0, 2), rim: s.rim.slice(0, 1), mesas: s.mesas.slice(0, 3), bands: s.bands.map((b) => ({ box: b.box, fill: b.fill })), crests: s.crests.slice(0, 2), doors: s.doors.slice(0, 3).map((d) => ({ side: d.side, x: d.x, y: d.y, img: d.img.slice(0, 80), radius: d.radius })), paths: { left: s.paths.left.length, right: s.paths.right.length }, stars: s.stars, kept: s.kept });
  const low = (list) => list.filter((t) => t.ratio === null || t.ratio < (t.kind === 'words' ? 4.5 : 3));

  const R = { g1: [], g2: [], g3: [], g4: [], g5: [], g6: [], g7: [], g8: [], g9: [], g10: [], g11: [] };
  for (const size of [[2560, 1250], [1366, 768]]) {
    await open(size, 'dark', false);
    const night = await ev(READ);
    console.log('READ night ' + size[0] + ' ' + J(brief(night)));
    R.g1.push([size[0], g1(night), brief(night)]); R.g2.push([size[0], g2(night), night.glow]);
    const cn = await contrast();
    console.log('CONTRAST night ' + size[0] + ' ' + J(cn));
    R.g9.push([size[0], cn.length > 0 && low(cn).length === 0, { n: cn.length, low: low(cn) }]);
    await ev("document.documentElement.setAttribute('data-room', 'light')");
    await soft("document.documentElement.getAttribute('data-nomad-room') === 'light'");
    await sleep(1200);
    const day = await ev(READ);
    console.log('READ day ' + size[0] + ' ' + J(brief(day)));
    R.g3.push([size[0], g3(day), brief(day)]); R.g4.push([size[0], g4(day), brief(day)]); R.g5.push([size[0] + ' one a side', g5(day), brief(day)]);
    R.g6.push([size[0], g6(day), day.doors.slice(0, 3)]); R.g7.push([size[0], g7(day), { stars: day.stars, kept: day.kept, radius: day.doors.map((d) => d.radius) }]);
    const at = (s) => Object.fromEntries(s.doors.map((d) => [d.id, [d.x, d.y]]));
    const an = at(night), ad = at(day), ids = Object.keys(an);
    R.g8.push([size[0], ids.length > 0 && ids.every((id) => ad[id] && Math.abs(ad[id][0] - an[id][0]) <= 1 && Math.abs(ad[id][1] - an[id][1]) <= 1), { night: an, day: ad }]);
    const cd = await contrast();
    console.log('CONTRAST day ' + size[0] + ' ' + J(cd));
    R.g10.push([size[0], cd.length > 0 && low(cd).length === 0, { n: cd.length, low: low(cd) }]);
    // held still: six doors a side, and the path through every one of them
    await open(size, 'light', true);
    const held = await ev(READ);
    console.log('READ held ' + size[0] + ' ' + J(brief(held)));
    R.g5.push([size[0] + ' held', g5(held) && held.doors.length >= 6, brief(held)]);
    // eight more Pages, each with its own field of doors
    const on = [];
    for (let k = 0; k < 8; k += 1) {
      const pid = 'gr-sheet-' + k;
      await ev(`window.wrizoCreateJournalPage(${J({ id: pid, text: WORDS, createdAt: '2026-12-01T00:00:00.000Z', origin: null, source: null })}); window.wrizoFlushNow && window.wrizoFlushNow(); location.hash = '#/page/${pid}';`);
      await soft(`location.hash === '#/page/${pid}' && !!document.querySelector('.mode-page .forward-only-editor') && [...document.querySelectorAll('.nomad-door')].some((d) => (d.getAttribute('data-door') || '').startsWith('${pid}'))`, 8000);
      await sleep(900);
      const seen = await ev("(() => { const s = document.querySelector('.mode-page'); if (!s) return null; const p = s.getBoundingClientRect(); return { sheet: [p.left, p.top, p.right, p.bottom].map(Math.round), doors: [...document.querySelectorAll('.nomad-door')].map((d) => { const r = d.getBoundingClientRect(); return { id: d.getAttribute('data-door'), box: [r.left, r.top, r.right, r.bottom].map(Math.round) }; }) }; })()");
      if (!seen || !seen.doors.length) { on.push({ pid, seen: 'no doors' }); continue; }
      for (const d of seen.doors) { const [l, tp, r, b] = d.box, [sl, st, sr, sb] = seen.sheet; if (l < sr && r > sl && tp < sb && b > st) on.push({ pid, door: d.id, box: d.box, sheet: seen.sheet }); }
    }
    R.g11.push([size[0], on.length === 0, on.slice(0, 6)]);
  }
  const all = (k) => R[k].length > 0 && R[k].every((r) => r[1]);
  const why = (k) => J(R[k].filter((r) => !r[1]).map((r) => [r[0], r[2]])).slice(0, 2400);
  ok('G1 night: the horizon nine-tenths down, dark dunes below it from side to side, a red rim on their edge', all('g1'), why('g1'));
  ok('G2 night: the horizon\'s light fades up into the sky, standing on the horizon line, 40% of the screen or more', all('g2'), why('g2'));
  ok('G3 day: the horizon 14% down, pale mesas standing on it', all('g3'), why('g3'));
  ok('G4 day: five soft dune bands below the horizon, side to side, two tones in turn, with lit crests', all('g4'), why('g4'));
  ok('G5 day: a path up each side, from below the foot through every point of light to the horizon, wider near her (one a side, and six held still)', all('g5'), why('g5'));
  ok('G6 day: every point of light is a glint outlined in #8A6E36', all('g6'), why('g6'));
  ok('G7 day: no stars (the sky\'s, the kept ones, or a round point among the doors)', all('g7'), why('g7'));
  ok('G8 the points of light stand in the same places by night and by day', all('g8'), why('g8'));
  ok('G9 night: the worst pixel behind every point of light, corner sign and name holds 4.5:1 for words, 3:1 for glyphs', all('g9'), why('g9'));
  ok('G10 day: the same on the sand, the bands and the path', all('g10'), why('g10'));
  ok('G11 no door stands on the sheet: on eight Pages held still, at both sizes, every press area lies wholly off the Page\'s paper', all('g11'), why('g11'));
});

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : '  ' + c.detail}`);
const failed = checks.filter((c) => !c.pass).length + (checks.length === EXPECTED ? 0 : 1);
console.log(failed === 0 ? `\nNOMAD-N1-GROUNDS VERIFY: PASS (${checks.length} checks)` : `\nNOMAD-N1-GROUNDS VERIFY: FAIL (${failed} of ${checks.length}${checks.length === EXPECTED ? '' : `, expected ${EXPECTED}`})`);
process.exitCode = failed === 0 ? 0 : 1;
