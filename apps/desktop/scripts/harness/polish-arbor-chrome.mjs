// POLISH — ARBOR'S MENUS: the left rail and the top bar, 20% bigger, the foot as big as the rest, and their own look.
//
// Nick (Oct 27): "differentiate the look of Arbor's left-hand and top menus from Machina and Flux ... make the icons and menu bars in
// Arbor 20% bigger and have the Themes/Settings/Trash icons restored to being the same size as the Pages/Boards icons."
//
// Written BEFORE the CSS (red first on main), then re-run green on the branch. Cosmetic only: every assertion is a computed style.
//
//   P1  rail items (Pages, Boards, Journal) are 20% bigger than the shipped 20.4 / 21.6 / 10.8 px glyph / mark / label
//   P2  the foot (Settings, Themes, Trash) is the SAME size as the rest (it shipped a third smaller)
//   P3  nothing in the rail is clipped at 768 tall (the rail clips what overflows; Trash is the last item and the first to go)
//   P4  the top bar's tabs are 20% bigger (10.4 px -> 12.48 px) and the bar itself did NOT grow past the 63 px the page's height budget
//       (--fx3-chrome-budget: 167) was measured against - the page must not move or resize because a menu got bigger
//   P5  their own look: a lifted hover tile and an olive ribbon on the open item. NO OUTLINING (Nick, later Oct 27): the bronze rules first built here
//       were taken out - the lines are the room's own (--ink-border)
//   P6  the rules of the house: square corners, no drop shadows, labels >= 4.5:1, rail marks >= 4.5:1 (measured)
//   P7  SCOPE: Flux and Machina are untouched (same sizes as shipped, no bronze)
//   P8  THE PAGE DOES NOT MOVE: the paper's rect is the same in the rail's rest state and with the theme switched around (it is a
//       property of the page, not of the menu); the rect is recorded so the evidence names it
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { withHarness } from '../runtime-verify.mjs';
import { freeWriteStage } from './helpers/free-write-stage.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.resolve(here, '..', '..', '..', '..', 'docs', 'evidence', 'polish-arbor-chrome');
const SHOTS = process.env.POLISH_SHOTS ? path.join(OUT, process.env.POLISH_SHOTS) : null; // POLISH_SHOTS=before|after writes screenshots
if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass, detail });
const near = (a, b, tol = 0.35) => typeof a === 'number' && Math.abs(a - b) <= tol;

// The shipped (pre-POLISH) values, from index.css: .wz-strip-glyph 20.4, svg 21.6, label 10.8; foot 13.668 / 14.472 / 7.236; .desk-mode-tab 10.4.
const WAS = { glyph: 20.4, svg: 21.6, label: 10.8, footGlyph: 13.668, footSvg: 14.472, footLabel: 7.236, tab: 10.4 };
const NOW = { glyph: +(WAS.glyph * 1.2).toFixed(3), svg: +(WAS.svg * 1.2).toFixed(3), label: +(WAS.label * 1.2).toFixed(3), tab: +(WAS.tab * 1.2).toFixed(3) };
// SUCCESSOR (the type scale, Nick's yes of Dec 15, 1:45 pm): the top bar's words stand on the scale, 12 px in Arbor and 11 px in Flux and Machina. P4's and P7's tab sizes are read from here; every other claim in them is unchanged.
// The originals, verbatim: P4 asked for near(m.tab.size, NOW.tab) (12.48) under the name "the top bar's tabs are 20% bigger (${NOW.tab} px; shipped ${WAS.tab})"; P7 asked for near(m.tab.size, WAS.tab) (10.4) under "top-bar tab ${WAS.tab} px".
const SCALE_TAB = { arbor: 12, flux: 11, machina: 11 };
const NAV_MAIN_PX = 51; // the top bar's height on main (measured Oct 27; --fx3-chrome-budget's own comment still says 63 - stale, not this ticket's)
const BRONZE = 'rgb(143, 122, 76)'; // #8f7a4c, Arbor's decorative line

const VIEWPORTS = [[1366, 768], [1920, 1080]];

const freshProsePage = async (app, w, h, theme) => {
  await app.goto('/');
  await app.evalJs(`localStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); ${theme ? `localStorage.setItem('wrizo-theme', '${theme}');` : ''}`);
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk' });
  await app.emulateDpr(1, w, h);
  await app.goto('/project/new');
  await app.waitFor("!!document.querySelector('[data-kind=\"book\"]')", { label: 'CreateProject picker (book)' });
  await app.evalJs("document.querySelector('[data-kind=\"book\"]').click()");
  await app.click('Start writing');
  await app.waitFor("!!document.querySelector('.forward-only-editor')", { label: 'PageEditor mounted, framed' });
  await freeWriteStage(app);   // B2: she chooses Free Write (helpers/free-write-stage.mjs)
  await app.waitFor("!document.querySelector('.wz-splash')", { timeout: 20000, label: 'splash gone' }).catch(() => {}); // the splash veils the app for the first seconds; the pictures must be of the app
  await sleep(600);
};

const MEASURE = `(async () => {
  const cs = (el) => getComputedStyle(el);
  const num = (v) => parseFloat(v);
  const rgb = (s) => { const m = /rgba?\\(([^)]+)\\)/.exec(s); if (!m) return null; const p = m[1].split(/[ ,\\/]+/).filter(Boolean).map(Number); return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 }; };
  const lum = (c) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b); };
  const ratio = (a, b) => { const A = lum(a), B = lum(b); return +((Math.max(A, B) + 0.05) / (Math.min(A, B) + 0.05)).toFixed(2); };
  const aside = document.querySelector('.desk-frame-strip');
  const nav = document.querySelector('.sprint-nav');
  const paper = document.querySelector('.mode-page');
  const items = [...document.querySelectorAll('.wz-strip-item')];
  if (!aside || !nav || !paper || items.length < 5) return { ok: false, aside: !!aside, nav: !!nav, paper: !!paper, items: items.length };
  // DRIVER (ARBOR, Nov 10, vw1 check 7): the foot's items stay a collection (place = items not in it); its first, Settings, is read by category below
  const foot = [...document.querySelectorAll('.wz-strip-foot .wz-strip-item')];
  const footSettings = document.querySelector('.wz-strip-foot .wz-strip-item[data-category=settings]');
  const placeBlock = document.querySelector('.wz-place-block');
  const place = items.filter((i) => !foot.includes(i) && i !== placeBlock);
  const sizes = (it) => { const g = it.querySelector('.wz-strip-glyph'), s = it.querySelector('.wz-strip-glyph svg, .wz-strip-glyph .theme-icon-pixels, .wz-strip-glyph img'), l = it.querySelector('.wz-strip-label');
    return { name: (l && l.textContent || '').trim(), glyph: num(cs(g).fontSize), svg: s ? num(cs(s).width) : null, label: num(cs(l).fontSize), labelColor: cs(l).color, glyphColor: cs(g).color }; };
  const ab = aside.getBoundingClientRect(), pr = paper.getBoundingClientRect(), nr = nav.getBoundingClientRect();
  const tab = document.querySelector('.desk-mode-tab');
  const asideBg = rgb(cs(aside).backgroundColor), navBg = rgb(cs(nav).backgroundColor);
  const sep = document.querySelector('.wz-strip-sep');
  // the open item's look, measured by marking one item open (the class the app itself sets) - restored after
  const probe = place[0]; const had = probe.classList.contains('active'); probe.classList.add('active');
  await new Promise((r) => setTimeout(r, 320)); // the item's colour fades in over .15s - read it after the fade, not at its first frame
  const act = { borderLeft: cs(probe).borderLeftColor, bgImage: cs(probe).backgroundImage, color: cs(probe.querySelector('.wz-strip-label')).color };
  if (!had) probe.classList.remove('active');
  const hoverProbe = place[1]; const hoverBgRest = cs(hoverProbe).backgroundColor;
  const lastBottom = Math.max(...items.map((i) => i.getBoundingClientRect().bottom));
  const flat = (el) => ({ radius: cs(el).borderTopLeftRadius + '/' + cs(el).borderBottomRightRadius, shadow: cs(el).boxShadow });
  return {
    ok: true,
    place: place.map(sizes), foot: foot.map(sizes), placeBlock: placeBlock ? sizes(placeBlock) : null,
    aside: { ...flat(aside), right: cs(aside).borderRightColor, top: ab.top, bottom: ab.bottom, w: +ab.width.toFixed(1), bg: cs(aside).backgroundColor },
    lastItemBottom: +lastBottom.toFixed(1),
    clipped: items.filter((i) => i.getBoundingClientRect().bottom > ab.bottom + 0.5).map((i) => (i.textContent || '').trim()),
    sep: sep ? cs(sep).backgroundColor : null,
    nav: { ...flat(nav), h: +nr.height.toFixed(1), bottom: cs(nav).borderBottomColor, bg: cs(nav).backgroundColor },
    navKids: [...nav.children].map((c) => (c.className || c.tagName) + ':' + +c.getBoundingClientRect().height.toFixed(1)),
    tab: tab ? { size: num(cs(tab).fontSize), color: cs(tab).color, shadow: cs(tab).boxShadow, radius: cs(tab).borderTopLeftRadius, tx: cs(tab).textTransform } : null,
    door: (() => { const d = document.querySelector('.sprint-nav .page-plan-door'); return d ? num(cs(d).fontSize) : null; })(),
    toggle: (() => { const d = document.querySelector('.sprint-toggle-btn'); return d ? num(cs(d).fontSize) : null; })(),
    paper: { x: +pr.x.toFixed(1), y: +pr.y.toFixed(1), w: +pr.width.toFixed(1), h: +pr.height.toFixed(1) },
    act, hoverBgRest,
    ratios: {
      railLabelRest: asideBg && rgb(sizes(place[0]).labelColor) ? ratio(rgb(sizes(place[0]).labelColor), asideBg) : null,
      footLabelRest: asideBg && footSettings && rgb(sizes(footSettings).labelColor) ? ratio(rgb(sizes(footSettings).labelColor), asideBg) : null,   // was the foot collection's first item (Settings), by position
      openMark: asideBg && rgb(act.color) ? ratio(rgb(act.color), asideBg) : null,
      tabRest: tab && navBg ? ratio(rgb(cs(tab).color), navBg) : null,
    },
    inkTokens: { ink800: cs(document.documentElement).getPropertyValue('--ink-800').trim() },
  };
})()`;

// A genuine hover (trusted CDP pointer-move onto the second rail item), then its painted background, read while hovered.
// DRIVER (ARBOR, Nov 10, vw1 check 7): Pages by category; was querySelectorAll('.wz-strip-item')[1] (the item after the place block)
const HOVER_AT = `(() => { const r = document.querySelector('.wz-strip-item[data-category=page]').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()`;
const HOVER_BG = `getComputedStyle(document.querySelector('.wz-strip-item[data-category=page]')).backgroundColor`;

const snap = async (app, name) => {
  if (!SHOTS) return;
  const b64 = (await app.cdp('Page.captureScreenshot', { format: 'png' })).data;
  fs.writeFileSync(path.join(SHOTS, `${name}.png`), Buffer.from(b64, 'base64'));
};

await withHarness(async (app) => {
  const papers = {};
  for (const [w, h] of VIEWPORTS) {
    const tag = `@ ${w}x${h}`;
    await freshProsePage(app, w, h, null);
    const m = await app.evalJs(MEASURE);
    ok(`POLISH ${tag}: the rail, the top bar and the paper are present to measure (Arbor)`, !!m && m.ok === true, JSON.stringify(m));
    if (!m || !m.ok) continue;
    await snap(app, `arbor-${w}x${h}`);
    papers[`${w}x${h}`] = m.paper;

    // P1 / P2
    const allOf = (list, key, want) => list.length > 0 && list.every((s) => near(s[key], want));
    ok(`P1 ${tag}: the rail's places (Pages, Boards, Journal) are 20% bigger - glyph ${NOW.glyph}, mark ${NOW.svg}, label ${NOW.label} px (shipped ${WAS.glyph} / ${WAS.svg} / ${WAS.label})`,
      allOf(m.place, 'glyph', NOW.glyph) && allOf(m.place, 'svg', NOW.svg) && allOf(m.place, 'label', NOW.label), JSON.stringify(m.place));
    ok(`P2 ${tag}: Settings, Themes and Trash are the SAME size as the places (they shipped a third smaller: ${WAS.footGlyph} / ${WAS.footSvg} / ${WAS.footLabel} px)`,
      allOf(m.foot, 'glyph', NOW.glyph) && allOf(m.foot, 'svg', NOW.svg) && allOf(m.foot, 'label', NOW.label) && m.foot.length === 3, JSON.stringify(m.foot));

    ok(`P1 ${tag}: the place block's name is 20% bigger too (13.8 px; shipped 11.5)`, !!m.placeBlock && near(m.placeBlock.label, 13.8), JSON.stringify(m.placeBlock));

    // P3
    ok(`P3 ${tag}: nothing in the rail is cut off at the bottom (Trash is the last item; the rail clips what overflows)`,
      m.clipped.length === 0, JSON.stringify({ clipped: m.clipped, lastItemBottom: m.lastItemBottom, asideBottom: m.aside.bottom }));

    // P4
    ok(`P4 ${tag}: the top bar's tabs stand on the type scale (${SCALE_TAB.arbor} px; 12.48 before it)`, !!m.tab && near(m.tab.size, SCALE_TAB.arbor), JSON.stringify(m.tab));
    ok(`P4 ${tag}: the top bar is EXACTLY as tall as main painted it (${NAV_MAIN_PX} px) - the stage sits under it, so a taller bar pushes the PAGE down (the first build of this change did: 6.6 px at 1366, 9 px at 1920)`,
      Math.abs(m.nav.h - NAV_MAIN_PX) <= 0.5, JSON.stringify({ nav: m.nav, kids: m.navKids }));

    ok(`P4 ${tag}: the Plan door is the SAME size as the tabs (its own rule says so; the first build made it 15.6) and the Pages switch on the right is 20% bigger`,
      !!m.tab && near(m.door, m.tab.size) && near(m.toggle, w >= 1700 ? 18 : 15.6), JSON.stringify({ door: m.door, tab: m.tab && m.tab.size, toggle: m.toggle }));

    // P5
    ok(`P5 ${tag}: NO OUTLINING - the rail's edge, its dividers and the top bar's rule are NOT bronze (the committee reviews the menus' look; the lines are the room's own)`,
      m.aside.right !== BRONZE && m.sep !== BRONZE && m.nav.bottom !== BRONZE, JSON.stringify({ rail: m.aside.right, sep: m.sep, nav: m.nav.bottom }));
    ok(`P5 ${tag}: the open item wears an olive ribbon (the full-height bar and the wash are Flux's), its label stays olive`,
      m.act.borderLeft === 'rgba(0, 0, 0, 0)' && /gradient/.test(m.act.bgImage) && /rgb\(150, 160, 90\)/.test(m.act.color), JSON.stringify(m.act));
    const at = await app.evalJs(HOVER_AT);
    await app.mouseMove(at.x - 6, at.y - 6); await app.mouseMove(at.x, at.y); await sleep(260);
    const hov = await app.evalJs(HOVER_BG);
    await snap(app, `arbor-${w}x${h}-hover`);
    await app.mouseMove(w - 5, h - 5);
    ok(`P5 ${tag}: a hovered item lifts to a visible tile (it shipped as the rail's own colour, so hover showed nothing)`,
      !!hov && hov !== m.aside.bg && hov !== 'rgba(0, 0, 0, 0)', JSON.stringify({ hov, rail: m.aside.bg }));

    // P6
    ok(`P6 ${tag}: square corners and NO drop shadow on the rail, the top bar and its tabs`,
      m.aside.shadow === 'none' && m.nav.shadow === 'none' && (!m.tab || m.tab.shadow === 'none')
        && /^0px\/0px$/.test(m.aside.radius) && /^0px\/0px$/.test(m.nav.radius) && (!m.tab || m.tab.radius === '0px'),
      JSON.stringify({ aside: m.aside, nav: m.nav, tab: m.tab }));
    ok(`P6 ${tag}: labels >= 4.5:1 (rail rest, foot rest, open mark, top-bar tab rest) - measured`,
      Object.values(m.ratios).every((r) => typeof r === 'number' && r >= 4.5), JSON.stringify(m.ratios));
  }

  // P7 - SCOPE. Flux and Machina keep their shipped sizes and carry no bronze.
  for (const theme of ['flux', 'machina']) {
    await freshProsePage(app, 1366, 768, theme);
    const m = await app.evalJs(MEASURE);
    ok(`P7 ${theme}: untouched - places ${WAS.glyph} px, foot ${WAS.footGlyph} px (smaller), top-bar tab ${SCALE_TAB[theme]} px (the type scale), no bronze rule`,
      !!m && m.ok === true
        && m.place.every((s) => near(s.glyph, WAS.glyph)) && m.foot.every((s) => near(s.glyph, WAS.footGlyph))
        && !!m.tab && near(m.tab.size, SCALE_TAB[theme]) && m.aside.right !== BRONZE && m.nav.bottom !== BRONZE,
      JSON.stringify(m && m.ok ? { place: m.place.map((s) => s.glyph), foot: m.foot.map((s) => s.glyph), tab: m.tab, rail: m.aside.right, nav: m.nav.bottom } : m));
    if (m && m.ok) { await snap(app, `${theme}-1366x768`); papers[`${theme}-1366x768`] = m.paper; }
  }

  // P8 - the page is the same box in every skin at the same window: the paper's size does not depend on which menu is drawn.
  // Arbor's paper as `main` painted it BEFORE this change (measured Oct 27 on the box, red run: docs/evidence/polish-arbor-chrome/red-on-main.txt).
  // (Arbor sits 1 px higher than Flux and Machina on main already - a separate matter - so Arbor is held to ITS OWN old rect, and to the others' size.)
  // SUCCESSOR (#143, Q1 A): the page is a new Doc in Free Write, whose zoom now goes further so that her smaller-laid type reads large, as far as the rail's clearance allows. These are those
  // rects; the claim is the same (the menus change nothing about the page). The original, verbatim:
  // const MAIN = { '1366x768': { x: 187, y: 107, w: 992, h: 897.6 }, '1920x1080': { x: 420.4, y: 107, w: 1079.3, h: 1396.7 } };
  const MAIN = { '1366x768': { x: 92, y: 107, w: 1182, h: 897.6 }, '1920x1080': { x: 174.2, y: 107, w: 1571.5, h: 1396.8 } };
  for (const k of Object.keys(MAIN)) {
    const p = papers[k], w = MAIN[k];
    ok(`P8 @ ${k}: THE PAGE DOES NOT MOVE OR RESIZE - Arbor's paper is the very rect main painted (${JSON.stringify(w)}); the menus changed, the page did not`,
      !!p && near(p.x, w.x, 0.6) && near(p.y, w.y, 0.6) && near(p.w, w.w, 0.6) && near(p.h, w.h, 0.6), JSON.stringify(p));
  }
  const a = papers['1366x768'], f = papers['flux-1366x768'], mc = papers['machina-1366x768'];
  // SUCCESSOR (#143, Fable's Q5 B): Flux's Free Write is Wire In, where only her words keep clear and the paper's blank margins may pass the window, so its paper is wider. Arbor and Machina stay alike,
  // and all three are as tall. The original, verbatim:
  // ok('P8 @ 1366x768: the paper is the same SIZE in Arbor, Flux and Machina (the page-size law)',
  // !!a && !!f && !!mc && near(a.w, f.w, 0.6) && near(a.h, f.h, 0.6) && near(a.w, mc.w, 0.6) && near(a.h, mc.h, 0.6),
  // JSON.stringify({ arbor: a, flux: f, machina: mc }));
  ok('P8 @ 1366x768: Arbor and Machina paint the same page; Flux (Wire In) paints it as tall and wider',
    !!a && !!f && !!mc && near(a.w, mc.w, 0.6) && near(a.h, mc.h, 0.6) && near(a.h, f.h, 0.6) && f.w > a.w, JSON.stringify({ arbor: a, flux: f, machina: mc }));

  return checks;
}, { label: 'polish-arbor-chrome' });

// eslint-disable-next-line no-console
console.log(JSON.stringify(checks, null, 2));
const pass = checks.every((c) => c.pass);
// eslint-disable-next-line no-console
console.log(pass
  ? `\nPOLISH-ARBOR-CHROME VERIFY: PASS (${checks.length} checks)`
  : `\nPOLISH-ARBOR-CHROME VERIFY: FAIL — ${checks.filter((c) => !c.pass).length}/${checks.length} failed`);
process.exit(pass ? 0 : 1);
