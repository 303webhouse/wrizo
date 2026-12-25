// THE GUIDE IN THE DOOR CARDS' DRESS (PRESETS-B, Nov 28; presets-look-part2-brief-nov28.md sections B1, C, D and E), IN THE BROWSER. Real presses and keys, in Machina, Arbor and Flux, the live defaults. Browserless: reorg-guide-unit.mjs.
//   HEAD    each theme's header: Arbor "The Guide" and three leaves, Flux "Guide // Diagnostic" and three nodes, Machina "Guide · Intake" and "01 / 03"; the marks light as she answers
//   TILES   the first question's six tiles in three columns, each with its picture; the heading, the tiles and the line under them as Nick worded them
//   KEYS    Machina answers to 1-9; Arbor and Flux do not
//   LAND    the plate: picture, name, "with ... in its Plan", size, Start in the theme's guide colour (not brass); "Or", the alternative and "Just Start Blank", each with Start
//   FLOOR   every word on the panel reads 4.5:1 or better; a focused tile wears a 2 px ring
//   FIT     the panel stands whole on the screen at 1366 x 768 and 1536 x 706
//   LIGHT   Machina's light room and Flux's light page dress the panel as the brief says; Arbor's alcove stays olive by day
//   ESC     Esc closes it and focus returns to the Guide card; nothing was made
//   Frames (WS_FRAMES=<dir>)
// Run: node scripts/harness/reorg-guide-dress-live.mjs   (from apps/desktop; dist-web built; needs a box turn on the PC)
import fs from 'node:fs';
import path from 'node:path';
// the live defaults, asked for before the driver reads them
process.env.WS_REORG = '1';
process.env.WS_ARBOR2 = 'default';
process.env.WS_MACHINA2 = 'default';
process.env.WS_FLUX3 = 'default';
const { withHarness } = await import('../runtime-verify.mjs');
// SUPERSEDED (FIX, Dec 25: the menu review's pieces E and F - Nick's yes): the Pages pop-out is the one list and its door cards give way to + New (the one window): Story's presets under its mark, the Guide
// behind Not Sure?. Each old line is kept verbatim (//>) with its successor.

const PAGES = ['./visual-ink/page.js', './visual-ink/page-1a3.js'].map((f) => fs.readFileSync(new URL(f, import.meta.url), 'utf8'));
const WORDS = 'The train was late and the coat stayed on the seat.';
const checks = [];
const J = (v) => JSON.stringify(v);
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : J(detail) });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const run = (app, js) => app.evalJs(`(async () => { ${js} })()`);
const read = (app, js) => run(app, `return ${js};`);

const PAGE_G = `(() => {
  const q = (s) => document.querySelector(s);
  const all = (s) => [...document.querySelectorAll(s)];
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const text = (el) => (el ? el.textContent.replace(/\\s+/g, ' ').trim() : null);
  const css = (el) => (el ? getComputedStyle(el) : null);
  const parse = (s) => { const m = (s.match(/[0-9.]+/g) || []).map(Number); return { r: m[0] || 0, g: m[1] || 0, b: m[2] || 0, a: m.length > 3 ? m[3] : 1 }; };
  const lum = (c) => { const f = [c.r, c.g, c.b].map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * f[0] + 0.7152 * f[1] + 0.0722 * f[2]; };
  // a picture counts only if it is really drawn: some size, and not faded out
  const seenArt = (el) => !!el && el.getBoundingClientRect().width > 10 && el.getBoundingClientRect().width <= 100 && getComputedStyle(el).opacity === '1' && getComputedStyle(el).visibility === 'visible';
  const ground = (el) => { for (let n = el; n; n = n.parentElement) { const b = parse(getComputedStyle(n).backgroundColor); if (b.a > 0.9) return b; } return { r: 255, g: 255, b: 255, a: 1 }; };
  const ratio = (el) => { const a = lum(parse(getComputedStyle(el).color)), b = lum(ground(el)); return Math.round(((Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)) * 100) / 100; };
  window.__g = {
    //> openDocs: async () => { if (!q('.desk-frame-cascade-anchor .wz-reorg-docs')) { q('[data-reorg-rail] [data-category="reorg-docs"]').click(); await sleep(700); } return !!q('[data-new-doors]'); },
    openDocs: async () => { if (!q('[data-new-window]')) { if (!q('[data-onelist]')) { q('[data-reorg-rail] [data-category="reorg-docs"]').click(); await sleep(700); } q('[data-onelist] [data-new="window"]')?.click(); await sleep(600); } return !!q('[data-new-window]'); },
    head: () => { const h = q('[data-guide-head]'); if (!h) return null; return { variant: h.getAttribute('data-guide-head'), name: text(h.querySelector('.guide-top-name')), count: text(h.querySelector('.guide-top-count')), marks: [...h.querySelectorAll('.guide-marks i')].map((i) => i.getAttribute('data-lit')) }; },
    view: () => q('[data-guide-view]')?.getAttribute('data-guide-view') ?? null,
    question: () => q('[data-guide-question]')?.getAttribute('data-guide-question') ?? null,
    heading: () => text(q('.guide-panel .guide-q')),
    nothing: () => text(q('.guide-nothing')),
    tiles: () => all('[data-guide-option]').map((b) => { const r = b.getBoundingClientRect(); const art = b.querySelector('[data-guide-art] svg, svg[data-guide-art]'); return { id: b.getAttribute('data-guide-option'), word: text(b.querySelector('.guide-ans-word')), x: Math.round(r.left), y: Math.round(r.top), art: seenArt(art) }; }),
    foot: () => all('.guide-panel .guide-foot button').map(text),
    land: () => { const c = q('.guide-card'); if (!c) return null; const start = c.querySelector('[data-guide-start]'); const art = c.querySelector('[data-guide-plate-art] svg'); const alt = q('[data-guide-alt]'), blank = q('[data-guide-blank]');
      return { name: text(c.querySelector('.guide-card-name')), with: text(c.querySelector('.guide-with')), facts: text(c.querySelector('.guide-card-facts')), art: seenArt(art), start: start ? { word: text(start), bg: css(start).backgroundColor } : null,
        or: text(q('.guide-or-head')), alt: alt ? { name: text(alt.querySelector('.guide-or-name')), start: !!alt.querySelector('[data-guide-start-alt]') } : null, blank: blank ? { name: text(blank.querySelector('.guide-or-name')), start: !!blank.querySelector('[data-guide-start-blank]') } : null }; },
    ratios: () => all('.guide-panel *').filter((el) => !el.closest('.guide-sr') && [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()) && el.getBoundingClientRect().width > 1).map((el) => [text(el).slice(0, 30), ratio(el)]),
    ring: () => { const a = document.activeElement; const s = css(a); return { opt: a?.getAttribute('data-guide-option') ?? null, style: s.outlineStyle, width: parseFloat(s.outlineWidth) }; },
    fit: () => { const p = q('.guide-panel'); const r = p.getBoundingClientRect(); return { inside: r.left >= 0 && r.top >= 0 && r.right <= innerWidth + 1 && r.bottom <= innerHeight + 1, scroll: p.scrollHeight - p.clientHeight, h: Math.round(r.height), vh: innerHeight }; },
    paint: () => { const p = q('.guide-panel'), t = q('[data-guide-option]'), h = q('[data-guide-head]'); return { panel: css(p).backgroundColor, tile: css(t).backgroundColor, edge: css(t).borderTopColor, head: css(h).backgroundColor }; },
    made: () => (JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]')).length,
    at: (s) => { const el = q(s); if (!el) return null; el.scrollIntoView({ block: 'nearest' }); const r = el.getBoundingClientRect(); return r.width && r.height ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : null; },
  };
})()`;

const inject = async (app) => { for (const p of PAGES) await app.evalJs(p); await app.evalJs(PAGE_G); };
const boot = async (app, width, height) => {
  await app.goto('/');
  await app.evalJs("localStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1')");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk before fixture' });
  await app.emulateDpr(1, width, height);
  await inject(app);
};
const press = async (app, selector) => {
  const p = await read(app, `window.__g.at(${J(selector)})`);
  if (!p) throw new Error('nothing to press: ' + selector);
  const send = (type) => app.cdp('Input.dispatchMouseEvent', { type, x: p.x, y: p.y, button: 'left', buttons: type === 'mouseReleased' ? 0 : 1, clickCount: 1 });
  await send('mousePressed'); await send('mouseReleased');
  await sleep(450);
};
const digit = async (app, n) => {
  const k = { key: String(n), code: 'Digit' + n, windowsVirtualKeyCode: 48 + n, nativeVirtualKeyCode: 48 + n };
  await app.cdp('Input.dispatchKeyEvent', { type: 'keyDown', ...k, text: String(n), unmodifiedText: String(n) });
  await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', ...k });
  await sleep(350);
};
const frame = async (app, name) => {
  const dir = process.env.WS_FRAMES;
  if (!dir) return;
  fs.mkdirSync(dir, { recursive: true });
  const shot = await app.cdp('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync(path.join(dir, `${name}.png`), Buffer.from(shot.data, 'base64'));
};
const origin = async (app, theme) => {
  await run(app, `return await window.__vi3.buildPage(${J(theme)}, ${J(WORDS)});`);
  await sleep(700);
  await read(app, 'await window.__g.openDocs()');
};
//> const openGuide = async (app) => { await read(app, 'await window.__g.openDocs()'); await press(app, '[data-new-kind="guide"]'); await sleep(500); };
const openGuide = async (app) => { await read(app, 'await window.__g.openDocs()'); await press(app, '[data-new-tile="unsure"]'); await sleep(500); };

// SUPERSEDED (Fable, Dec 4, 5:41 pm: the last old names read Presets, Guide and Card): the line as it stood, verbatim:
// const HEAD = { machina: 'Guide · Intake', plateau: 'The Guide', flux: 'Guide // Diagnostic' };
// SUPERSEDED (PRESETS-B, Dec 25: the window that "Not Sure?" opens is headed "Not Sure?", one name for one thing (Fable, 11:09 am)). As it stood:
//> const HEAD = { machina: 'Guide', plateau: 'Guide', flux: 'Guide' };
const HEAD = { machina: 'Not Sure?', plateau: 'Not Sure?', flux: 'Not Sure?' };
const SIX = ['Story', 'Script', 'Poem', 'Essay or Memoir', 'Paper for School', 'Something for Work'];
const BRASS = /rgb\((255, 152, 0|179, 95, 0|201, 162, 39)\)/;

async function suite(app, theme) {
  const tag = ` [${theme}]`;
  await boot(app, 1366, 768);
  await origin(app, theme);
  const before = await read(app, 'window.__g.made()');
  await openGuide(app);
  await frame(app, `guide-${theme}-1366-q1`);
  const h1 = await read(app, 'window.__g.head()');
  const marksOk = theme === 'machina' ? h1?.count === '01 / 03' : J(h1?.marks) === J(['true', 'false', 'false']);
  ok('HEAD: the first question wears the theme\'s header and shows where she is' + tag, h1?.name === HEAD[theme] && marksOk, h1);
  const tiles = await read(app, 'window.__g.tiles()');
  const cols = new Set(tiles.map((t) => t.x)).size, rows = new Set(tiles.map((t) => t.y)).size;
  const heading = await read(app, 'window.__g.heading()');
  ok('TILES: six tiles in three columns and two rows, each with its picture, in Nick\'s words under "What Are You Writing?"' + tag,
    J(tiles.map((t) => t.word)) === J(SIX) && cols === 3 && rows === 2 && tiles.every((t) => t.art) && heading === 'What Are You Writing?', { heading, tiles });
  const foot = await read(app, 'window.__g.foot()');
  const nothing = await read(app, 'window.__g.nothing()');
  ok('TILES: the line under them is Something Else, Not Sure Yet, Close (and Arbor and Flux say what is kept)' + tag,
    J(foot) === J(['Something Else ›', 'Not Sure Yet', 'Close']) && (theme === 'machina' ? nothing === null : theme === 'flux' ? nothing === '3 Queries Max · Nothing Stored' : nothing === 'Three questions at most. Nothing is kept.'), { foot, nothing });
  const ratios1 = await read(app, 'window.__g.ratios()');
  ok('FLOOR: every word on the first question reads 4.5:1 or better' + tag, ratios1.length >= 9 && ratios1.every((r) => r[1] >= 4.5), ratios1.filter((r) => r[1] < 4.5));
  await app.key('ArrowRight'); await sleep(250);
  const ring = await read(app, 'window.__g.ring()');
  ok('FLOOR: the arrows walk the tiles and the focused one wears a 2 px ring' + tag, ring.opt === 'script' && ring.style !== 'none' && ring.width >= 2, ring);
  const fit1 = await read(app, 'window.__g.fit()');
  ok('FIT: the first question stands whole at 1366 x 768' + tag, fit1.inside && fit1.scroll <= 1, fit1);

  await digit(app, 1);
  const q2 = await read(app, 'window.__g.question()');
  ok(theme === 'machina' ? 'KEYS: pressing 1 answers the first tile [machina]' : 'KEYS: a number key does nothing outside Machina' + tag, theme === 'machina' ? q2 === 'story-length' : q2 === 'what', { q2 });
  if (theme !== 'machina') await press(app, '[data-guide-option="story"]');
  const h2 = await read(app, 'window.__g.head()');
  ok('HEAD: the second question moves her on' + tag, theme === 'machina' ? h2?.count === '02 / 03' : J(h2?.marks) === J(['true', 'true', 'false']), h2);
  await frame(app, `guide-${theme}-1366-q2`);
  await press(app, '[data-guide-option="book"]');
  await press(app, '[data-guide-option="person"]');
  await frame(app, `guide-${theme}-1366-landing`);
  const land = await read(app, 'window.__g.land()');
  // PARKED (POLISH, Dec 9; the NAME is "Plan" and a sentence takes "a Plan", "your Plan" or "its Plan" - Fable, 6:00 pm; mend asked 10:30 pm). The former, verbatim:
  //>ok('LAND: the plate names the preset, says "with ... in the" Plan, gives its size and carries a picture' + tag,
  //>  land?.name === 'Novel' && /^with .+ in the (Plan|Spine)$/.test(land.with ?? '') && /\d/.test(land.facts ?? '') && land.art, land);
  ok('LAND: the plate names the preset, says "with ... in its Plan", gives its size and carries a picture' + tag,
    land?.name === 'Novel' && /^with .+ in its Plan$/.test(land.with ?? '') && /\d/.test(land.facts ?? '') && land.art, land);
  ok('LAND: Start is filled in the theme\'s guide colour, never brass' + tag, !!land?.start && !/rgba\(0, 0, 0, 0\)|transparent/.test(land.start.bg) && !BRASS.test(land.start.bg), land?.start);
  ok('LAND: then "Or": the alternative as "Novel with ..." and "Just Start Blank", each with Start' + tag,
    !!land && land.or === (theme === 'flux' ? 'Alternatives' : 'Or') && /^Novel with .+/.test(land.alt?.name ?? '') && land.alt.start && land.blank?.name === 'Just Start Blank' && land.blank.start, land);
  const h3 = await read(app, 'window.__g.head()');
  ok('HEAD: at the landing every mark is lit (Machina says Result)' + tag, theme === 'machina' ? h3?.count === 'Result' : J(h3?.marks) === J(['true', 'true', 'true']), h3);
  const ratios2 = await read(app, 'window.__g.ratios()');
  ok('FLOOR: every word on the landing reads 4.5:1 or better' + tag, ratios2.length >= 8 && ratios2.every((r) => r[1] >= 4.5), ratios2.filter((r) => r[1] < 4.5));
  const fit2 = await read(app, 'window.__g.fit()');
  ok('FIT: the landing stands on the screen at 1366 x 768' + tag, fit2.inside, fit2);
  await app.key('Escape'); await sleep(500);
  //> const after = await read(app, '({ open: !!document.querySelector("[data-guide]"), focus: document.activeElement?.getAttribute("data-new-kind") ?? null, made: window.__g.made() })');
  const after = await read(app, '({ open: !!document.querySelector("[data-guide]"), focus: document.activeElement?.getAttribute("data-new-tile") ?? null, made: window.__g.made() })');
  // SUPERSEDED (PRESETS-B, Dec 25: on the way back from a view of the New window the first tile takes the focus (Fable's line)). As it stood:
  //> ok('ESC: Esc closes it, focus returns to the Guide card, and nothing was made' + tag, !after.open && after.focus === 'guide' && after.made === before, { before, after });
  ok('ESC: Esc closes it, focus returns to the Guide card, and nothing was made' + tag, !after.open && after.focus === 'blank' && after.made === before, { before, after });
}

async function short(app, theme) {
  await boot(app, 1536, 706);
  await origin(app, theme);
  await openGuide(app);
  await frame(app, `guide-${theme}-1536-q1`);
  const fit = await read(app, 'window.__g.fit()');
  ok(`FIT: the first question stands whole at 1536 x 706 [${theme}]`, fit.inside && fit.scroll <= 1, fit);
  await press(app, '[data-guide-more]');
  await frame(app, `guide-${theme}-1536-more`);
  const more = await read(app, '({ fit: window.__g.fit(), tiles: window.__g.tiles() })');
  ok(`FIT: "Something Else" adds its tiles and the panel stays on the screen [${theme}]`, more.fit.inside && more.tiles.length >= 9 && more.tiles.every((t) => t.art), more);
}

// the room and the page she chose, set as the app itself sets them
async function light(app, theme) {
  await boot(app, 1366, 768);
  await app.evalJs('localStorage.setItem("wrizo-theme-prefs", JSON.stringify({ voice: "serif", page: "light", fade: "on" }))');
  await app.reload(); await sleep(1500); await inject(app);
  await origin(app, theme);
  await read(app, '(document.documentElement.setAttribute("data-room", "light"), await window.__vi.sleep(1500), await window.__g.openDocs())');
  await sleep(600);
  await openGuide(app);
  await frame(app, `guide-${theme}-light-q1`);
  const p = await read(app, 'window.__g.paint()');
  const ratios = await read(app, 'window.__g.ratios()');
  const want = theme === 'machina' ? p.panel === 'rgb(244, 245, 246)' && p.tile === 'rgb(237, 239, 241)' && p.edge === 'rgb(124, 132, 140)'
    : theme === 'flux' ? p.panel === 'rgb(227, 236, 236)' && p.tile === 'rgb(247, 250, 250)' && p.edge === 'rgb(85, 134, 140)' && p.head === 'rgb(220, 232, 234)'
      : p.tile === 'rgb(75, 83, 41)';
  ok(`LIGHT: the panel wears the light version (Arbor's alcove stays olive), every word 4.5:1 or better [${theme}]`, want && ratios.every((r) => r[1] >= 4.5), { p, low: ratios.filter((r) => r[1] < 4.5) });
  await press(app, '[data-guide-option="story"]');
  await press(app, '[data-guide-option="book"]');
  await press(app, '[data-guide-option="person"]');
  await frame(app, `guide-${theme}-light-landing`);
  const r2 = await read(app, 'window.__g.ratios()');
  ok(`LIGHT: the landing reads 4.5:1 or better too [${theme}]`, r2.length >= 8 && r2.every((r) => r[1] >= 4.5), r2.filter((r) => r[1] < 4.5));
}

await withHarness(async (app) => {
  for (const theme of ['machina', 'plateau', 'flux']) {
    for (const [name, fn] of [['the Guide', suite], ['the short window', short], ['the light version', light]]) {
      try { await fn(app, theme); }
      catch (e) { ok(`RUN [${theme}]: ${name} ran to the end`, false, String(e && e.message).slice(0, 900)); }
    }
  }
  return checks;
});

const pass = checks.length > 0 && checks.every((c) => c.pass);
for (const c of checks) console.log(`${c.pass ? 'ok  ' : 'FAIL'} ${c.name}${c.pass ? '' : '  ' + c.detail.slice(0, 900)}`);
console.log(pass ? `\nREORG-GUIDE-DRESS-LIVE VERIFY: PASS (${checks.length} checks)` : `\nREORG-GUIDE-DRESS-LIVE VERIFY: FAIL - ${checks.filter((c) => !c.pass).length}/${checks.length} failed`);
process.exit(pass ? 0 : 1);
