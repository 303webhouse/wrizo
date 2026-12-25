// THE SHAPE MARKS ON THE ROWS (PRESETS-B, Nov 28; presets-look-part2-brief-nov28.md section B5; which preset wears which is read off the approved sheets), IN THE BROWSER. Browserless: reorg-doors-unit.mjs (ROWMARK).
//   STORY   each of Story's five wears its mark at 16 px, left of its name, in the theme's own small frame
//   NONE    a row with no drawn mark shows none and leaves no hole: its name starts where the row does
//   MORE    More's rows wear them too, a Plan structure its own
//   FLOOR   every mark reads 3:1 or better against what it sits on, night and day
//   Frames (WS_FRAMES=<dir>)
// Run: node scripts/harness/reorg-row-marks-live.mjs   (from apps/desktop; dist-web built; needs a box turn on the PC)
import fs from 'node:fs';
import path from 'node:path';
// the live defaults, asked for before the driver reads them
process.env.WS_REORG = '1';
process.env.WS_ARBOR2 = 'default';
process.env.WS_MACHINA2 = 'default';
process.env.WS_FLUX3 = 'default';
const { withHarness } = await import('../runtime-verify.mjs');

const PAGES = ['./visual-ink/page.js', './visual-ink/page-1a3.js'].map((f) => fs.readFileSync(new URL(f, import.meta.url), 'utf8'));
const WORDS = 'The train was late and the coat stayed on the seat.';
const checks = [];
const J = (v) => JSON.stringify(v);
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : J(detail) });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const run = (app, js) => app.evalJs(`(async () => { ${js} })()`);
const read = (app, js) => run(app, `return ${js};`);

const PAGE_M = `(() => {
  const q = (s) => document.querySelector(s);
  const all = (s) => [...document.querySelectorAll(s)];
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const parse = (s) => { const m = (s.match(/[0-9.]+/g) || []).map(Number); return { r: m[0] || 0, g: m[1] || 0, b: m[2] || 0, a: m.length > 3 ? m[3] : 1 }; };
  const lum = (c) => { const f = [c.r, c.g, c.b].map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * f[0] + 0.7152 * f[1] + 0.0722 * f[2]; };
  const ground = (el) => { for (let n = el; n; n = n.parentElement) { const b = parse(getComputedStyle(n).backgroundColor); if (b.a > 0.9) return b; } return { r: 255, g: 255, b: 255, a: 1 }; };
  const row = (b) => { const box = b.querySelector('.wz-row-mark'); const svg = box?.querySelector('svg'); const name = b.querySelector('.wz-door-pick-name'); const pad = parseFloat(getComputedStyle(b).paddingLeft);
    const framed = box ? (() => { const s = getComputedStyle(box); return parseFloat(s.borderTopWidth) >= 1 || s.boxShadow !== 'none'; })() : false;
    const ratio = svg ? (() => { const a = lum(parse(getComputedStyle(svg).color)), g = lum(ground(box)); return Math.round(((Math.max(a, g) + 0.05) / (Math.min(a, g) + 0.05)) * 100) / 100; })() : null;
    return { id: b.getAttribute('data-door-preset') ?? b.getAttribute('data-more-item') ?? b.getAttribute('data-more-result'), mark: svg?.getAttribute('data-mark') ?? null, h: svg ? Math.round(svg.getBoundingClientRect().height) : 0, seen: svg ? getComputedStyle(svg).opacity === '1' : false, left: box ? box.getBoundingClientRect().right <= name.getBoundingClientRect().left + 1 : false, framed, ratio, inset: Math.round(name.getBoundingClientRect().left - b.getBoundingClientRect().left - pad), clipped: name.scrollWidth > name.clientWidth + 1 }; };
  window.__m = {
    openDocs: async () => { if (!q('.desk-frame-cascade-anchor .wz-reorg-docs')) { q('[data-reorg-rail] [data-category="reorg-docs"]').click(); await sleep(700); } return !!q('[data-new-doors]'); },
    rows: () => all('[data-door-list] [data-door-preset]').map(row),
    more: (sel) => all(sel).map(row),
    page: () => { const r = q('.mode-page').getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)]; },
  };
})()`;

const inject = async (app) => { for (const p of PAGES) await app.evalJs(p); await app.evalJs(PAGE_M); };
const boot = async (app, tone) => {
  await app.goto('/');
  await app.evalJs("localStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1')");
  if (tone) await app.evalJs('localStorage.setItem("wrizo-theme-prefs", JSON.stringify({ voice: "serif", page: "' + tone + '", fade: "on" }))');
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk before fixture' });
  await app.emulateDpr(1, 1366, 768);
  await inject(app);
};
const frame = async (app, name) => {
  const dir = process.env.WS_FRAMES;
  if (!dir) return;
  fs.mkdirSync(dir, { recursive: true });
  const shot = await app.cdp('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync(path.join(dir, `${name}.png`), Buffer.from(shot.data, 'base64'));
};
const openDocs = async (app, theme, tone) => {
  await run(app, `return await window.__vi3.buildPage(${J(theme)}, ${J(WORDS)});`);
  await sleep(700);
  await read(app, 'await window.__m.openDocs()');
  if (tone) { await read(app, '(document.documentElement.setAttribute("data-room", "' + tone + '"), await window.__vi.sleep(1200), await window.__m.openDocs())'); }
};
const door = async (app, name) => { await run(app, `document.querySelector('[data-door="${name}"]').click();`); await sleep(600); };

const STORY = ['shortStory', 'threeAct', 'situation', 'poem', 'thenNow'];
async function suite(app, theme) {
  const tag = ` [${theme}]`;
  await boot(app);
  await openDocs(app, theme);
  const page0 = await read(app, 'window.__m.page()');
  await door(app, 'story');
  const s = await read(app, 'window.__m.rows()');
  await frame(app, `marks-${theme}-story`);
  ok('STORY: each of the five wears its sheet\'s mark at 16 px, left of its name, framed' + tag, J(s.map((r) => r.mark)) === J(STORY) && s.every((r) => r.h === 16 && r.seen && r.left && r.framed && !r.clipped), s);
  ok('STORY: the page does not move' + tag, J(await read(app, 'window.__m.page()')) === J(page0));
  await door(app, 'script');
  const sc = await read(app, 'window.__m.rows()');
  ok('NONE: Script\'s rows have no mark and no hole: each name starts where its row does' + tag, sc.length === 5 && sc.every((r) => r.mark === null && Math.abs(r.inset) <= 1), sc);
  await run(app, "document.querySelector('[data-new-kind=\"more\"]').click();"); await sleep(500);
  await run(app, "document.querySelector('[data-more-search]').focus();");
  await app.typeKeys('three'); await sleep(500);
  const found = await read(app, "window.__m.more('[data-more-result]')");
  await frame(app, `marks-${theme}-search`);
  ok('MORE: the Three-Act structure found by search wears its mark' + tag, found.some((r) => r.id === 'structure:three' && r.mark === 'threeAct' && r.h === 16 && r.left), found);
}
async function floor(app, theme, tone) {
  await boot(app, tone);
  await openDocs(app, theme, tone);
  await door(app, 'story');
  const s = await read(app, 'window.__m.rows()');
  await frame(app, `marks-${theme}-${tone}-story`);
  ok(`FLOOR: in the ${tone} room every mark reads 3:1 or better [${theme}]`, s.length === 5 && s.every((r) => r.ratio >= 3), s.map((r) => [r.id, r.ratio]));
}

await withHarness(async (app) => {
  for (const theme of ['machina', 'plateau', 'flux']) {
    for (const [name, fn] of [['the rows', suite], ['the dark room', (a, t) => floor(a, t, 'dark')], ['the light room', (a, t) => floor(a, t, 'light')]]) {
      try { await fn(app, theme); }
      catch (e) { ok(`RUN [${theme}]: ${name} ran to the end`, false, String(e && e.message).slice(0, 900)); }
    }
  }
  return checks;
});

const pass = checks.length > 0 && checks.every((c) => c.pass);
for (const c of checks) console.log(`${c.pass ? 'ok  ' : 'FAIL'} ${c.name}${c.pass ? '' : '  ' + c.detail.slice(0, 900)}`);
console.log(pass ? `\nREORG-ROW-MARKS-LIVE VERIFY: PASS (${checks.length} checks)` : `\nREORG-ROW-MARKS-LIVE VERIFY: FAIL - ${checks.filter((c) => !c.pass).length}/${checks.length} failed`);
process.exit(pass ? 0 : 1);
