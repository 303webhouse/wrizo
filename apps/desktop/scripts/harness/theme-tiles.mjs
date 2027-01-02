// THE FIVE THEME TILES (the Wrizors' final page, theme-thumbnails-concept.html; Nick's notes to 2:43 am, Dec 6; Fable, Dec 6, 2:52 am: "VISUAL-B: build the five tiles as one component (the tile, its states, reduced motion,
// touch), from that page, with frames for me before you name it. Run the flash guard."). Shown here on the intake's own preview page, #/intake/tiles (behind ?intake=1), 1366 x 768 unless a check says otherwise.
//   T0  (premise) the page stands; five tiles in the order Arbor, Machina, Flux, Nomad, Fugue; the four faces the art is written in are loaded
//   T1  the pictures are 206 x 150 with a gap of 22; one row from 1180 wide, three over two below it; all inside the screen and centred
//   T2  the words: the heading and the line under the row are the app's own words; Arbor and Machina read "Start in <name> >", Machina wears "Just unlocked"; Flux, Nomad and Fugue read their names (Fugue none) and are greyed
//   T3  AT REST every tile is still: not one change in its picture over 1.5 s; each shows its own finished moment
//   T4  UNDER A REAL POINTER the tile plays and the others stay still; the greyed ones play in grey and their label grows its count; moving off puts the tile back exactly as it was; Fugue plays once and holds
//   T5  KEYBOARD: Tab reaches each tile in order; a focused tile does what the pointer does; Enter opens Arbor and Machina and does nothing on the greyed three
//   T6  A PRESS (real pointer) on Arbor or Machina picks it; on a greyed tile nothing happens
//   T7  TOUCH: counts always shown (Fugue's without its name), nothing plays, a tap on Arbor picks it and on Flux does nothing
//   T8  REDUCED MOTION: nothing plays under the pointer, the count still shows; with it off the same pointer plays the tile (the premise)
//   T9  THE FLASH GUARD (scripts/lib/flash-guard.mjs) over each tile while it plays: at most 3 turns of the light in any second
//   T10 every word reads at 4.5:1 or better on the tile's ground, and the picture of each tile on screen is not its blank (the finished moment has ink)
//   M1  (mutant) the greying taken off a greyed tile: T3's read goes red
// Run (repo root; the Actions harness, or a box turn):  node apps/desktop/scripts/harness/theme-tiles.mjs
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_ANON: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const { flashGuard } = await import('../lib/flash-guard.mjs');

const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? `  [${typeof detail === 'string' ? detail : JSON.stringify(detail)}]` : ''}`); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);

const TILES = [
  { id: 'plateau', name: 'Arbor', open: true, rest: 'Start in Arbor ›', play: 'Start in Arbor ›', touch: 'Start in Arbor ›' },
  { id: 'machina', name: 'Machina', open: true, rest: 'Start in Machina ›', play: 'Start in Machina ›', touch: 'Start in Machina ›', tag: 'Just unlocked' },
  { id: 'flux', name: 'Flux', open: false, rest: 'Flux', play: 'Flux · At 1,500 words', touch: 'Flux · At 1,500 words' },
  { id: 'nomad', name: 'Nomad', open: false, rest: 'Nomad', play: 'Nomad · At 5,000 words', touch: 'Nomad · At 5,000 words' },
  { id: 'volant', name: 'Fugue', open: false, secret: true, rest: '', play: 'Fugue · At 20,000 words', touch: 'At 20,000 words' },
];
const SEL = (id) => `.wz-tiles .wz-tile[data-tile="${id}"]`;
const PIC = (id) => `${SEL(id)} .wz-tile-pic`;
const norm = (s) => String(s ?? '').replace(/’/g, "'").replace(/\s+/g, ' ').trim();

// where a real pointer lands on a tile's picture: the tile's own, and nothing over it
const REACH = (sel) => `(() => { const b = document.querySelector(${J(sel)}); if (!b) return null; const r = b.getBoundingClientRect(); const x = r.left + r.width / 2, y = r.top + r.height / 2; const t = document.elementFromPoint(x, y); return t && (t === b || b.contains(t)) ? { x: Math.round(x), y: Math.round(y), w: Math.round(r.width), h: Math.round(r.height), l: Math.round(r.left), t: Math.round(r.top) } : null; })()`;
// every tile: its picture's hash (the art as drawn), the label as it reads, its name for a screen reader, whether it plays, and how it is greyed
const READ = `(() => [...document.querySelectorAll('.wz-tiles .wz-tile')].map((el) => {
  const svg = el.querySelector('.wz-tile-pic svg'), s = svg ? svg.outerHTML : '', lab = el.querySelector('.wz-tile-label'), tag = el.querySelector('.wz-tile-tag'), pic = el.querySelector('.wz-tile-pic');
  let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  const r = pic ? pic.getBoundingClientRect() : null, cs = svg ? getComputedStyle(svg) : null, ps = pic ? getComputedStyle(pic) : null;
  return { id: el.getAttribute('data-tile'), tag: el.tagName, hash: h, len: s.length, label: lab ? lab.innerText.replace(/\\s+/g, ' ').trim() : null, name: el.getAttribute('aria-label'), disabled: el.getAttribute('aria-disabled'),
    open: el.getAttribute('data-open'), playing: el.getAttribute('data-playing'), tagText: tag ? tag.innerText.trim() : null, filter: cs ? cs.filter : null, outlineW: ps ? ps.outlineWidth : null, outlineC: ps ? ps.outlineColor : null,
    rect: r ? { l: Math.round(r.left), t: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height) } : null };
}))()`;
// how many different pictures a tile draws in the next 2.4 s (one read a frame)
const DISTINCT = (id, ms = 2400) => `(async () => { const svg = document.querySelector(${J(`${SEL(id)} .wz-tile-pic svg`)}); const seen = new Set(); const t0 = performance.now();
  await new Promise((done) => { const f = () => { seen.add(svg.outerHTML.length + ':' + svg.outerHTML.split('').reduce((h, c) => (h * 31 + c.charCodeAt(0)) | 0, 0)); if (performance.now() - t0 < ${ms}) requestAnimationFrame(f); else done(); }; f(); }); return seen.size; })()`;
const FINISHED = `(() => {
  const q = (id) => document.querySelector('.wz-tiles .wz-tile[data-tile="' + id + '"] .wz-tile-pic svg');
  const arbor = q('plateau'), mach = q('machina'), flux = q('flux'), nomad = q('nomad'), fug = q('volant');
  const fill = (e) => (e && getComputedStyle(e).fill) || null, words = (svg) => [...svg.querySelectorAll('text')];
  const aName = arbor && words(arbor).find((t) => /Arbor/.test(t.textContent)), aPaths = arbor ? [...arbor.querySelectorAll('path')].filter((p) => (p.getAttribute('d') || '').length > 40).length : 0;
  const mTop = mach && words(mach).find((t) => t.getAttribute('clip-path')), mRect = mach && [...mach.querySelectorAll('rect')].filter((r) => r.getAttribute('height') === '2.4')[0];
  let underLast = null;
  if (mTop && mRect) { const e = mTop.getExtentOfChar(6), x = +mRect.getAttribute('x'), w = +mRect.getAttribute('width'); underLast = Math.abs(x - e.x) < 4 && Math.abs(x + w - (e.x + e.width)) < 6; }
  const fWord = flux && words(flux).filter((t) => t.textContent === 'FLUX');
  // SUCCESSOR (Fable, Jan 2, L139C: Nomad's name is in small letters here too, as on its tile in Themes). The old line, verbatim:
  //> const nStars = nomad ? [...nomad.querySelectorAll(':scope > circle')].map((e) => e.getAttribute('opacity')) : [], nLines = nomad ? [...nomad.querySelectorAll(':scope > line')].map((e) => +e.getAttribute('opacity')) : [], nName = nomad && words(nomad).find((t) => t.textContent === 'NOMAD');
  const nStars = nomad ? [...nomad.querySelectorAll(':scope > circle')].map((e) => e.getAttribute('opacity')) : [], nLines = nomad ? [...nomad.querySelectorAll(':scope > line')].map((e) => +e.getAttribute('opacity')) : [], nName = nomad && words(nomad).find((t) => t.textContent === 'nomad');
  const fName = fug && words(fug).find((t) => /FUGUE/i.test(t.textContent));
  return { aName: fill(aName), aPaths, mTop: fill(mTop), underLast, fluxFills: (fWord || []).filter((t) => getComputedStyle(t).opacity === '1').map(fill), fluxOnce: (fWord || []).filter((t) => getComputedStyle(t).opacity === '1').length === 2, nomadLit: nStars.length === 9 && nStars.every((o) => o === '1') && nLines.length === 8 && nLines.every((o) => o > 0.35 && o < 0.5) && fill(nName) === 'rgb(240, 233, 214)' && !!nomad.querySelector('g[transform] path'), fugueNameOpacity: fName ? getComputedStyle(fName).opacity : null };
})()`;
const FACES = `(() => [...document.fonts].filter((f) => f.status === 'loaded').map((f) => f.family.replace(/"/g, '') + ' ' + f.weight))()`;
const CONTRAST = `(() => {
  const lum = (c) => { const [r, g, b] = c.map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const parse = (s) => { const m = s.match(/[\\d.]+/g).map(Number); return { c: m.slice(0, 3), a: m.length > 3 ? m[3] : 1 }; };
  const ground = (e) => { let n = e; while (n) { const b = parse(getComputedStyle(n).backgroundColor); if (b.a > 0.98) return b.c; n = n.parentElement; } return [27, 18, 12]; };
  const ratio = (fg, bg) => { const a = lum(fg) + 0.05, b = lum(bg) + 0.05; return Math.round((Math.max(a, b) / Math.min(a, b)) * 100) / 100; };
  const out = {};
  const pick = (key, e) => { if (!e) { out[key] = null; return; } const fg = parse(getComputedStyle(e).color); out[key] = ratio(fg.c, ground(e)); };
  const t = (id) => document.querySelector('.wz-tiles .wz-tile[data-tile="' + id + '"]');
  pick('head', document.querySelector('.wz-tiles-head')); pick('foot', document.querySelector('.wz-tiles-foot'));
  pick('openLabel', t('plateau')?.querySelector('.wz-tile-name')); pick('greyLabel', t('flux')?.querySelector('.wz-tile-name'));
  const ct = t('flux')?.querySelector('.wz-tile-count'); pick('count', ct);
  const tag = document.querySelector('.wz-tile-tag'); if (tag) { const fg = parse(getComputedStyle(tag).color), bg = parse(getComputedStyle(tag).backgroundColor); out.tag = ratio(fg.c, bg.c); } else out.tag = null;
  return out;
})()`;
const GRID = `(() => { const r = [...document.querySelectorAll('.wz-tiles .wz-tile .wz-tile-pic')].map((p) => { const b = p.getBoundingClientRect(); return { l: Math.round(b.left), t: Math.round(b.top), w: Math.round(b.width), h: Math.round(b.height), r: Math.round(b.right) }; });
  return { r, vw: innerWidth, vh: innerHeight, sw: document.documentElement.scrollWidth }; })()`;

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const soft = async (expr, timeout = 20000) => { try { await app.waitFor(expr, { label: expr.slice(0, 70), timeout }); return true; } catch { return false; } };
  const at = async (id) => ev(REACH(PIC(id)));
  const hoverOn = async (id) => { const p = await at(id); if (!p) return null; await app.mouseMove(p.x - 12, p.y - 9); await app.mouseMove(p.x, p.y); return p; };
  const away = async () => { await app.mouseMove(5, 5); await sleep(450); };
  const tilesRead = async () => ev(READ);
  // Enter as a keyboard sends it: the key down with its character (a button is pressed by the keypress; the harness's key() sends no character)
  const enter = async () => { const p = { key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13, nativeVirtualKeyCode: 13 }; await app.cdp('Input.dispatchKeyEvent', { type: 'keyDown', text: '\r', ...p }); await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', ...p }); };
  const one = (read, id) => read.find((x) => x.id === id);

  const open = async (w = 1366) => {
    await app.emulateDpr(1, w, 768);
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); history.replaceState(null, '', '/?intake=1&arbor2room=night#/intake/tiles'); null");
    await app.reload();
    await soft("!document.querySelector('.wz-splash')", 25000);
    await soft("!!document.querySelector('.wz-tiles .wz-tile')", 25000);
    await soft("[...document.querySelectorAll('.wz-tiles .wz-tile')].length === 5", 6000);
    await sleep(1500);   // the faces and each tile's finished moment settle
    await app.mouseMove(5, 5);
  };

  try {
    await open();
    const rest0 = await tilesRead();
    const faces = await ev(FACES);
    ok('T0 (premise) five tiles, in the order Arbor, Machina, Flux, Nomad, Fugue', rest0.length === 5 && rest0.map((t) => t.id).join() === TILES.map((t) => t.id).join(), rest0.map((t) => t.id));
    const want = [['EB Garamond Variable', null], ['IBM Plex Sans', '500'], ['Rajdhani', '700'], ['Figtree Variable', null]];
    ok('T0b (premise) the faces the art is written in are loaded: the Garamond, Plex Sans 500, Rajdhani 700 and Figtree', want.every(([fam, wt]) => faces.some((f) => f.startsWith(fam + ' ') && (!wt || f.endsWith(' ' + wt)))), faces);

    // ---- T1 layout
    const g1366 = await ev(GRID);
    const lefts = g1366.r.map((p) => p.l), gaps = lefts.slice(1).map((l, i) => l - lefts[i]);
    const left = g1366.r[0].l, rightSpace = g1366.vw - g1366.r[4].r;
    ok('T1 at 1366: five pictures 206 x 150, 22 apart, one row, centred, inside the screen', g1366.r.every((p) => p.w === 206 && p.h === 150 && p.t === g1366.r[0].t) && gaps.every((d) => d === 228) && Math.abs(left - rightSpace) <= 2 && g1366.sw <= g1366.vw, { gaps, left, rightSpace, sw: g1366.sw });
    await open(1180);
    const g1180 = await ev(GRID);
    ok('T1b at 1180 (the least for one row): still one row, inside the screen', g1180.r.length === 5 && g1180.r.every((p) => p.t === g1180.r[0].t) && g1180.sw <= g1180.vw, g1180);
    await open(1024);
    const g1024 = await ev(GRID);
    const tops = [...new Set(g1024.r.map((p) => p.t))].sort((a, b) => a - b);
    ok('T1c at 1024: three over two, the two centred under the three, inside the screen', g1024.r.length === 5 && tops.length === 2 && g1024.r.slice(0, 3).every((p) => p.t === tops[0]) && g1024.r.slice(3).every((p) => p.t === tops[1]) && Math.abs((g1024.r[3].l + g1024.r[4].r) / 2 - g1024.vw / 2) <= 2 && g1024.sw <= g1024.vw, g1024);
    await open();

    // ---- T2 the words
    const words = await ev("({ head: document.querySelector('.wz-tiles-head')?.innerText, foot: document.querySelector('.wz-tiles-foot')?.innerText })");
    ok('T2 the heading and the line under the row are the app\'s words', norm(words.head) === "Pick where you'll write." && norm(words.foot) === 'Wrizo rewards writing. More themes open as you keep going.', words);
    const r2 = await tilesRead();
    ok('T2b Arbor and Machina are buttons named "Start in <name>", read "Start in <name> >"; Machina wears "Just unlocked", Arbor none', ['plateau', 'machina'].every((id) => { const t = one(r2, id); const w = TILES.find((x) => x.id === id); return t.tag === 'BUTTON' && t.open === 'true' && t.disabled !== 'true' && norm(t.name) === `Start in ${w.name}` && norm(t.label) === w.rest; }) && one(r2, 'machina').tagText === 'Just unlocked' && one(r2, 'plateau').tagText === null, r2.slice(0, 2));
    ok('T2c Flux, Nomad and Fugue are greyed and do nothing (aria-disabled), read their names at rest, Fugue none, and a screen reader hears their count (Fugue\'s name stays secret)', ['flux', 'nomad', 'volant'].every((id) => { const t = one(r2, id), w = TILES.find((x) => x.id === id); return t.open === 'false' && t.disabled === 'true' && norm(t.label) === w.rest && /words/.test(t.name || '') && (id !== 'volant' || !/fugue/i.test(t.name || '')); }) && one(r2, 'flux').filter.includes('grayscale') && one(r2, 'plateau').filter === 'none', r2.slice(2));

    // ---- T3 at rest: still; the finished moment
    const stillOf = async () => { const out = {}; for (const w of TILES) out[w.id] = await ev(DISTINCT(w.id, 1500)); return out; };
    const still = await stillOf();
    ok('T3 at rest not one tile changes its picture over 1.5 s', Object.values(still).every((n) => n === 1), still);
    const fin = await ev(FINISHED);
    // PARKED, NOT DELETED (NOMAD, Dec 26; Fable, 7:31 am: the tile shows the land as it is drawn now, and a figure of stars over it): Nomad's five glyphs, by their stroke
    //> const nGlyphs = nomad ? [...nomad.querySelectorAll('g[transform]')].map((g) => g.getAttribute('stroke')) : [];
    //> nomadLit: nGlyphs.length === 5 && nGlyphs.every((c) => /C9B79E/i.test(c || ''))
    ok('T3b each tile shows its finished moment: Arbor\'s name cream over a drawn rhizome; Machina cool white with the underline under the last A; Flux\'s name whole; Nomad\'s land with its name on it, nine stars out and their eight lines quiet; Fugue\'s two slashes without a name',
      fin.aName === 'rgb(239, 228, 203)' && fin.aPaths === 3 && fin.mTop === 'rgb(230, 233, 241)' && fin.underLast === true && fin.fluxOnce && fin.fluxFills.every((f) => f === 'rgb(227, 241, 236)') && fin.nomadLit && fin.fugueNameOpacity === '0', fin);

    // ---- T4 under a real pointer
    for (const w of TILES) {
      await away();
      const before = await tilesRead();
      const p = await hoverOn(w.id);
      await sleep(350);
      const during = await tilesRead();
      const n = await ev(DISTINCT(w.id, 2400));
      const me = one(during, w.id), was = one(before, w.id);
      const others = during.filter((t) => t.id !== w.id).every((t) => t.hash === one(before, t.id).hash && t.playing !== 'true');
      ok(`T4 ${w.name}: under a real pointer it plays (${n} different pictures in 2.4 s), says so (data-playing), reads "${w.play}", and the other four do not move`, !!p && n >= 3 && me.playing === 'true' && norm(me.label) === w.play && others, { n, label: me.label, playing: me.playing, others });
      if (!w.open) ok(`T4b ${w.name}: greyed, it plays in a lighter grey, and nothing but the count is added to its label`, me.filter.includes('grayscale') && me.filter !== was.filter, { was: was.filter, now: me.filter });
      else ok(`T4b ${w.name}: open, it plays in colour and the picture takes a cream outline`, me.filter === 'none' && !/239, 228, 203/.test(was.outlineC || '') && /239, 228, 203/.test(me.outlineC || ''), { was: [was.outlineW, was.outlineC], now: [me.outlineW, me.outlineC] });
      if (w.secret) {
        await sleep(3100);
        const h1 = one(await tilesRead(), w.id).hash; await sleep(1100); const h2 = one(await tilesRead(), w.id).hash;
        ok('T4c Fugue plays once and holds: its picture is the same 1.1 s apart after the glow has built, and is not the rest picture', h1 === h2 && h1 !== was.hash, { h1, h2, rest: was.hash });
      }
      await away();
      const after = await tilesRead();
      ok(`T4d ${w.name}: moved off, it is back exactly as it was at rest (picture, label, not playing)`, one(after, w.id).hash === was.hash && norm(one(after, w.id).label) === w.rest && one(after, w.id).playing !== 'true', { rest: was.hash, now: one(after, w.id).hash, label: one(after, w.id).label });
    }

    // ---- T5 keyboard
    await ev('document.activeElement && document.activeElement.blur && document.activeElement.blur(); document.querySelector(\'.wz-tiles .wz-tile\').focus(); null');
    const order = [];
    for (let i = 0; i < 5; i++) { order.push(await ev("document.activeElement?.getAttribute('data-tile') || null")); if (i < 4) { await app.key('Tab'); await sleep(120); } }
    ok('T5 Tab reaches the five tiles in order', order.join() === TILES.map((t) => t.id).join(), order);
    await ev("document.querySelector('.wz-tiles .wz-tile[data-tile=\"flux\"]').focus(); null"); await app.key('Tab', { shift: true }); await app.key('Tab'); await sleep(450);
    // focus by keyboard, on the greyed Flux: it plays and shows its count
    const kb = one(await tilesRead(), 'flux');
    const kbN = await ev(DISTINCT('flux', 2400));
    ok('T5b a tile focused by the keyboard does what the pointer does: Flux plays and reads its count', kb.playing === 'true' && norm(kb.label) === 'Flux · At 1,500 words' && kbN >= 3, { playing: kb.playing, label: kb.label, kbN });
    const ring = await ev("(() => { const e = document.querySelector('.wz-tiles .wz-tile[data-tile=\"flux\"]'); const p = getComputedStyle(e.querySelector('.wz-tile-pic')); return { matches: e.matches(':focus-visible'), outline: p.outlineStyle + ' ' + p.outlineWidth, shadow: p.boxShadow }; })()");
    ok('T5c the focus is visible on the picture', ring.matches && ((ring.outline && !/^none/.test(ring.outline) && !/ 0px$/.test(ring.outline)) || ring.shadow !== 'none'), ring);
    await ev("document.querySelector('.wz-tiles .wz-tile[data-tile=\"plateau\"]').focus(); null");
    await enter(); await sleep(300);
    const kPick1 = await ev("document.querySelector('.wz-intake-tiles')?.getAttribute('data-picked')");
    await ev("document.querySelector('.wz-tiles .wz-tile[data-tile=\"flux\"]').focus(); null");
    await enter(); await sleep(300);
    const kPick2 = await ev("document.querySelector('.wz-intake-tiles')?.getAttribute('data-picked')");
    ok('T5d Enter on Arbor picks it; Enter on the greyed Flux does nothing', kPick1 === 'plateau' && kPick2 === 'plateau', { kPick1, kPick2 });
    await ev('document.activeElement.blur(); null');

    // ---- T6 a real press
    await open();
    const presses = [];
    for (const id of ['flux', 'nomad', 'volant', 'plateau', 'machina', 'volant']) {
      const p = await at(id);
      if (p) { await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(350); }
      presses.push(await ev("document.querySelector('.wz-intake-tiles')?.getAttribute('data-picked') || ''"));
    }
    ok('T6 a real press: the greyed Flux, Nomad and Fugue pick nothing; Arbor picks Arbor; Machina picks Machina; Fugue after it changes nothing', presses.join() === ',,,plateau,machina,machina', presses);
    await away();

    // ---- T7 touch
    await app.cdp('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
    await sleep(600);
    const touchOn = await ev("matchMedia('(hover: none) and (pointer: coarse)').matches");
    const rT = await tilesRead();
    ok('T7 (premise) the page reads a touch screen', touchOn === true, touchOn);
    ok('T7b on touch every greyed tile shows its count all the time (Fugue\'s without its name) and the open two read as before', TILES.every((w) => norm(one(rT, w.id).label) === w.touch), rT.map((t) => t.label));
    const flux = await ev(REACH(PIC('flux')));
    if (flux) { await app.cdp('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: flux.x, y: flux.y }] }); await app.cdp('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); }
    await sleep(500);
    const nTouch = await ev(DISTINCT('flux', 1500));
    const pickT1 = await ev("document.querySelector('.wz-intake-tiles')?.getAttribute('data-picked') || ''");
    ok('T7c on touch nothing plays: a tap on Flux changes no picture and picks nothing new (Machina, picked in T6, stays)', nTouch === 1 && pickT1 === 'machina' && one(await tilesRead(), 'flux').playing !== 'true', { nTouch, pickT1 });
    await ev("document.querySelector('.wz-intake-tiles')?.setAttribute('data-picked', ''); null");
    const arb = await ev(REACH(PIC('plateau')));
    if (arb) { await app.cdp('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: arb.x, y: arb.y }] }); await app.cdp('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); }
    await sleep(500);
    ok('T7d a tap on Arbor picks it', (await ev("document.querySelector('.wz-intake-tiles')?.getAttribute('data-picked') || ''")) === 'plateau');
    await app.cdp('Emulation.setTouchEmulationEnabled', { enabled: false });
    await sleep(500);

    // ---- T8 reduced motion
    await app.cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
    await sleep(500);
    for (const id of ['plateau', 'flux', 'volant']) {
      await away();
      const p = await hoverOn(id);
      await sleep(350);
      const n = await ev(DISTINCT(id, 1500));
      const me = one(await tilesRead(), id);
      const w = TILES.find((x) => x.id === id);
      ok(`T8 reduced motion, ${w.name}: under the pointer nothing plays (1 picture in 1.5 s)${w.open ? '' : ' and the count still shows'}`, !!p && n === 1 && me.playing !== 'true' && (w.open || norm(me.label) === w.play), { n, label: me.label, playing: me.playing });
    }
    await away();
    await app.cdp('Emulation.setEmulatedMedia', { features: [] });
    await sleep(500);
    await hoverOn('flux');
    await sleep(350);
    const nBack = await ev(DISTINCT('flux', 2400));
    ok('T8b (premise) with the setting off the same pointer plays the tile again', nBack >= 3, nBack);
    await away();

    // ---- T9 the flash guard, over each tile while it plays
    for (const w of TILES) {
      await away();
      const p = await at(w.id);
      const rect = p ? { x: p.l, y: p.t, w: p.w, h: p.h } : null;
      const guard = await flashGuard(app, { ms: 5600, rect, during: async () => { if (p) { await app.mouseMove(p.x - 10, p.y - 8); await app.mouseMove(p.x, p.y); } } });
      ok(`T9 ${w.name}: while it plays, at most 3 turns of the light in any second (worst ${guard.worst}, ${guard.rate} pictures a second)`, guard.pass && !!p, guard);
      await away();
    }
    await ev("(() => { const d = document.createElement('div'); d.id = 'tiles-blink'; d.style.cssText = 'position:fixed;inset:0;z-index:2147483647;pointer-events:none;background:#000'; document.body.appendChild(d); let on = false; window.__blink = setInterval(() => { on = !on; d.style.background = on ? '#fff' : '#000'; }, 90); })(); null");
    const blink = await flashGuard(app, { ms: 2600 });
    await ev("clearInterval(window.__blink); document.getElementById('tiles-blink')?.remove(); null");
    ok('T9c the guard itself catches a blinking screen', blink.pass === false && blink.worst > 3, blink);

    // ---- T10 words you can read
    const con = await ev(CONTRAST);
    ok('T10 every word reads at 4.5:1 or better: heading, line under the row, open and greyed labels, the count, the "Just unlocked" tag', Object.values(con).every((v) => typeof v === 'number' && v >= 4.5), con);

    // ---- M1 mutant
    await ev("(() => { const s = document.createElement('style'); s.id = 'm1'; s.textContent = '.wz-tiles .wz-tile svg{ filter:none !important; }'; document.head.appendChild(s); })(); null");
    await sleep(300);
    const m1 = one(await tilesRead(), 'flux');
    ok('M1 (mutant) the greying taken off Flux: the greyed read goes red', !m1.filter.includes('grayscale'), m1.filter);
    await ev("document.getElementById('m1')?.remove(); null");
  } catch (e) {
    ok('threw', false, String((e && e.message) || e).slice(0, 300));
  }
});

const failed = checks.filter((c) => !c.pass).length;
console.log(`\nTHEME-TILES VERIFY: ${failed ? `FAIL - ${failed}/${checks.length} failed` : `PASS - ${checks.length}/${checks.length}`}`);
process.exit(failed || !checks.length ? 1 : 0);
