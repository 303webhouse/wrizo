// THE OUTLINE DIET, THE GUIDE, IN THE BROWSER (PRESETS-B, Dec 15; Fable's order, item 2: "every other outline in Arbor by night that doubles an edge a fill or a ground already makes ... Take off the plain
// doublings in your own files"). Arbor's Guide draws its answers, its result and its Or rows as darker green boxes on a lighter green ground, each with a cream line round it as well.
//   TILES   the first question's answers draw no line at rest in Arbor, day and night
//   HOVER   the line still comes up under the pointer
//   RESULT  the result card and the two Or rows draw no line
//   KEEPS   Flux in the dark, where an answer's fill IS the ground, keeps its line
// Arbor's room is chosen and read back. Run: the Actions harness (on the PC it needs a box turn).
import fs from 'node:fs';

// the live defaults, asked for before the driver reads them
process.env.WS_REORG = '1';
process.env.WS_ARBOR2 = 'default';
process.env.WS_MACHINA2 = 'default';
process.env.WS_FLUX3 = 'default';
const PAGES = ['./visual-ink/page.js', './visual-ink/page-1a3.js'].map((f) => fs.readFileSync(new URL(f, import.meta.url), 'utf8'));
const { withHarness } = await import('../runtime-verify.mjs');
// SUPERSEDED (FIX, Dec 25: the menu review's pieces E and F - Nick's yes): the Pages pop-out is the one list and its door cards give way to + New: the Guide is "Not Sure?" there, the presets' search is
// Every Preset's. Each old line is kept verbatim (//>) with its successor.

const WORDS = 'The train was late and the coat stayed on the seat.';
const checks = [];
const J = (v) => JSON.stringify(v);
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : J(detail) });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const run = (app, js) => app.evalJs(`(async () => { ${js} })()`);
const read = (app, js) => run(app, `return ${js};`);

const PAGE_D = `(() => {
  const q = (s) => document.querySelector(s);
  const all = (s) => [...document.querySelectorAll(s)];
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  // 'line' where the box draws its top border, 'none' where the border is absent or fully clear
  const edge = (e) => { const s = getComputedStyle(e); if (!(parseFloat(s.borderTopWidth) > 0) || s.borderTopStyle === 'none') return 'none'; const c = s.borderTopColor; if (c === 'transparent') return 'none';
    const slash = c.match(/\\/\\s*([0-9.]+)\\s*\\)$/); if (slash) return Number(slash[1]) === 0 ? 'none' : 'line';
    const m = c.match(/^rgba\\(.*,\\s*([0-9.]+)\\s*\\)$/); return m && Number(m[1]) === 0 ? 'none' : 'line'; };
  window.__e = {
    //> openDocs: async () => { if (!q('.desk-frame-cascade-anchor .wz-reorg-docs')) { q('[data-reorg-rail] [data-category="reorg-docs"]').click(); await sleep(700); } return !!q('[data-new-doors]'); },
    openDocs: async () => { if (!q('[data-new-window]')) { if (!q('[data-onelist]')) { q('[data-reorg-rail] [data-category="reorg-docs"]').click(); await sleep(700); } q('[data-onelist] [data-new="window"]')?.click(); await sleep(600); } return !!q('[data-new-window]'); },
    edges: (sel) => all(sel).map(edge),
    click: async (sel) => { const e = q(sel); if (!e) return false; e.click(); await sleep(700); return true; },
    at: (sel) => { const e = q(sel); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; },
    room: () => [document.documentElement.getAttribute('data-theme'), document.documentElement.getAttribute('data-arbor2-room')],
  };
})()`;

const inject = async (app) => { for (const p of PAGES) await app.evalJs(p); await app.evalJs(PAGE_D); };
const boot = async (app) => {
  await app.goto('/');
  await app.evalJs("localStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1')");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk before fixture' });
  await app.emulateDpr(1, 1366, 768);
  await inject(app);
};

const N = 'none', L = 'line';
const press = async (app, selector) => {
  await read(app, `(document.querySelector(${J(selector)})?.scrollIntoView({ block: 'nearest' }), 1)`);
  const p = await read(app, `window.__e.at(${J(selector)})`);
  if (!p) throw new Error('nothing to press: ' + selector);
  const send = (type) => app.cdp('Input.dispatchMouseEvent', { type, x: p.x, y: p.y, button: 'left', buttons: type === 'mouseReleased' ? 0 : 1, clickCount: 1 });
  await send('mousePressed'); await send('mouseReleased');
  await sleep(500);
  await app.mouseMove(2, 2);
  await read(app, '(document.activeElement?.blur(), 1)');
  await sleep(350);
};
async function suite(app, theme, tone) {
  const tag = ` [${theme} ${tone}]`;
  const is = (list, want, n = 1) => list.length >= n && list.every((x) => x === want);
  await boot(app);
  await app.evalJs(`localStorage.setItem("wrizo-theme-prefs", JSON.stringify({ voice: "serif", page: "${tone}", fade: "on" }))`);
  await app.reload(); await sleep(1500); await inject(app);
  await run(app, `return await window.__vi3.buildPage(${J(theme)}, ${J(WORDS)});`);
  await sleep(700);
  await read(app, `(document.documentElement.setAttribute("data-room", "${tone}"), await window.__vi.sleep(1500), await window.__e.openDocs())`);
  await sleep(600);
  if (theme === 'plateau') {
    const room = await read(app, 'window.__e.room()');
    ok('ROOM: Arbor wears the room this run chose' + tag, room[0] === 'plateau' && room[1] === (tone === 'dark' ? 'night' : 'day'), room);
  }
  //> await read(app, "await window.__e.click('[data-new-kind=\"guide\"]')");
  await read(app, "await window.__e.click('[data-new-tile=\"unsure\"]')");
  await read(app, '(document.activeElement?.blur(), 1)');
  await app.mouseMove(2, 2); await sleep(500);
  const tiles = await read(app, "window.__e.edges('[data-guide-option]')");
  if (theme === 'flux') { ok('KEEPS: an answer whose fill is the ground keeps its line' + tag, is(tiles, L, 6), tiles); return; }
  ok('TILES: the six answers: no line: the fill is the edge' + tag, tiles.length === 6 && is(tiles, N), tiles);
  const p = await read(app, "window.__e.at('[data-guide-option=\"script\"]')");
  await app.mouseMove(p.x, p.y); await sleep(450);
  const hot = await read(app, "window.__e.edges('[data-guide-option=\"script\"]')");
  ok('HOVER: under the pointer an answer draws its line' + tag, is(hot, L), hot);
  await app.mouseMove(2, 2); await sleep(350);
  for (const id of ['story', 'book', 'person']) await press(app, `[data-guide-option="${id}"]`);
  const card = await read(app, "window.__e.edges('.guide-card')");
  const rows = await read(app, "window.__e.edges('.guide-or')");
  ok('RESULT: the result card: no line: the fill is the edge' + tag, is(card, N), card);
  ok('RESULT: the two Or rows: no line: the fill is the edge' + tag, rows.length === 2 && is(rows, N), rows);
}

await withHarness(async (app) => {
  for (const [theme, tone] of [['plateau', 'dark'], ['plateau', 'light'], ['flux', 'dark']]) {
    try { await suite(app, theme, tone); }
    catch (e) { ok(`RUN [${theme} ${tone}]: the Guide was read to the end`, false, String(e && e.message).slice(0, 900)); }
  }
  return checks;
});

const pass = checks.length > 0 && checks.every((c) => c.pass);
for (const c of checks) console.log(`${c.pass ? 'ok  ' : 'FAIL'} ${c.name}${c.pass ? '' : '  ' + c.detail.slice(0, 900)}`);
console.log(pass ? `\nGUIDE-EDGE-LIVE VERIFY: PASS (${checks.length} checks)` : `\nGUIDE-EDGE-LIVE VERIFY: FAIL - ${checks.filter((c) => !c.pass).length}/${checks.length} failed`);
process.exit(pass ? 0 : 1);
