// THE OUTLINE DIET, IN THE BROWSER (PRESETS-B, Dec 15; Nick 1:40 pm, Fable's order): "there way too much unnecessary outlining going on. The dark green background of the preset boxes, e.g., seems like it
// creates enough of a border without needing the white additional border around it." The rule drawn here: where a preset box's own fill differs from the ground under it, the fill is the edge and no line is
// drawn at rest; where the fill IS the ground, the line is the only edge and stays. The search box keeps its line everywhere.
// (Since Dec 23, 1:11 pm, not in a pop-out of the rail: there every button and box is a fill with no line, and MORE and SEARCH ask that the fill is seen.)
//   REST    the six door cards at rest
//   LIST    an open door's list, and the open door it hangs from
//   MORE    the More button
//   CARDS   a Board's preset cards, inside an open door
//   SEARCH  More's search field and the Board presets' search field keep their line
//   HOVER   Arbor's brass line still comes up under the pointer
// Arbor's room is chosen and read back. Run: the Actions harness (on the PC it needs a box turn).
import fs from 'node:fs';

// the live defaults, asked for before the driver reads them
process.env.WS_REORG = '1';
process.env.WS_ARBOR2 = 'default';
process.env.WS_MACHINA2 = 'default';
process.env.WS_FLUX3 = 'default';
const PAGES = ['./visual-ink/page.js', './visual-ink/page-1a3.js'].map((f) => fs.readFileSync(new URL(f, import.meta.url), 'utf8'));
const { withHarness } = await import('../runtime-verify.mjs');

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
    openDocs: async () => { if (!q('.desk-frame-cascade-anchor .wz-reorg-docs')) { q('[data-reorg-rail] [data-category="reorg-docs"]').click(); await sleep(700); } return !!q('[data-new-doors]'); },
    edges: (sel) => all(sel).map(edge),
    // how far a box's own fill stands off what is painted under it: the widest of the three colours, 0 where the fill IS the ground
    off: (sel) => all(sel).map((e) => { const c = document.createElement('canvas').getContext('2d', { willReadFrequently: true }); const paint = (x) => { c.fillStyle = getComputedStyle(x).backgroundColor; c.fillRect(0, 0, 1, 1); }; const up = []; for (let x = e.parentElement; x; x = x.parentElement) up.unshift(x); up.forEach(paint); const a = [...c.getImageData(0, 0, 1, 1).data]; paint(e); const b = [...c.getImageData(0, 0, 1, 1).data]; return Math.max(...[0, 1, 2].map((i) => Math.abs(a[i] - b[i]))); }),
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
const FILL = 6;   // of 255: the least a fill stands off its ground and is still seen as a box
// what each theme draws at rest, by tone
const WANT = {
  plateau: { dark: { door: N, more: N, list: N, open: N, card: N }, light: { door: N, more: N, list: N, open: N, card: N } },
  machina: { dark: { door: N, more: L, list: N, open: N, card: N }, light: { door: N, more: L, list: L, open: L, card: L } },
  flux: { dark: { door: L, more: L, list: L, open: L, card: L }, light: { door: N, more: N, list: N, open: N, card: N } },
};
const DOOR = '[data-new-doors] [data-door]';

async function suite(app, theme, tone) {
  const tag = ` [${theme} ${tone}]`;
  const w = WANT[theme][tone];
  const is = (list, want, n = 1) => list.length >= n && list.every((x) => x === want);
  const say = (want) => (want === N ? 'no line: the fill is the edge' : 'keeps its line');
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
  await app.mouseMove(2, 2); await sleep(400);
  const doors = await read(app, `window.__e.edges(${J(DOOR)})`);
  ok(`REST: the six door cards: ${say(w.door)}` + tag, doors.length === 6 && is(doors, w.door), doors);
  const more = await read(app, "window.__e.edges('[data-new-kind=\"more\"]')");
  // PARKED - SUPERSEDED (Fable, Dec 23, 1:11 pm: every pop-out of the rail wears the drawn look, "a FILL with NO OUTLINE", Nick's Dec 15 note), so More is a box with a fill of its own, no longer the ground with a line round it. The former line, verbatim:
  //> ok(`MORE: the More button: ${say(w.more)}` + tag, is(more, w.more), more);
  const moreOff = await read(app, "window.__e.off('[data-new-kind=\"more\"]')");
  ok('MORE [the drawn look]: the More button is a fill that stands off its ground, and draws no line' + tag, is(more, N) && moreOff.length > 0 && moreOff.every((n) => n >= FILL), { more, moreOff });
  if (theme === 'plateau') {
    const p = await read(app, "window.__e.at('[data-new-doors] [data-door=\"script\"]')");
    await app.mouseMove(p.x, p.y); await sleep(450);
    const hot = await read(app, "window.__e.edges('[data-new-doors] [data-door=\"script\"]')");
    ok('HOVER: under the pointer a door card draws its brass line' + tag, is(hot, L), hot);
    await app.mouseMove(2, 2); await sleep(400);
  }
  await read(app, "await window.__e.click('[data-new-doors] [data-door=\"story\"]')");
  await read(app, '(document.activeElement?.blur(), 1)');
  await app.mouseMove(2, 2); await sleep(450);
  const list = await read(app, "window.__e.edges('[data-door-list]')");
  const open = await read(app, "window.__e.edges('[data-new-doors] [data-door=\"story\"]')");
  ok(`LIST: the open door's list: ${say(w.list)}; the open door: ${say(w.open)}` + tag, is(list, w.list) && is(open, w.open), { list, open });
  await read(app, "await window.__e.click('[data-new-kind=\"more\"]')");
  const field = await read(app, "window.__e.edges('[data-more-search]')");
  const fieldOff = await read(app, "window.__e.off('[data-more-search]')");
  await app.evalJs("location.hash = '#/'; null"); await sleep(400);
  await app.evalJs("location.hash = '#/page/new?kind=board&deck=library'; null");
  await app.waitFor("!!document.querySelector('[data-board-presets]')", { label: 'the Board presets', timeout: 20000 });
  await read(app, `(document.documentElement.setAttribute("data-room", "${tone}"), await window.__vi.sleep(900))`);
  await read(app, "await window.__e.click('.wz-bp [data-door=\"story\"]')");
  await read(app, '(document.activeElement?.blur(), 1)');
  await app.mouseMove(2, 2); await sleep(450);
  const cards = await read(app, "window.__e.edges('.wz-bp-card')");
  ok(`CARDS: a Board's preset cards: ${say(w.card)}` + tag, is(cards, w.card, 2), cards);
  const bp = await read(app, "window.__e.edges('.wz-bp-search')");
  // PARKED - SUPERSEDED (the same: More's search field is a fill in a pop-out now; the Board presets' field is on the Board, not in a pop-out, and keeps its line). The former line, verbatim:
  //> ok('SEARCH: both search fields keep their line' + tag, is(field, L) && is(bp, L), { more: field, board: bp });
  ok("SEARCH [the drawn look]: More's search field is a fill that stands off its ground, and draws no line; the Board presets' search field keeps its line" + tag, is(field, N) && fieldOff.length > 0 && fieldOff.every((n) => n >= FILL) && is(bp, L), { more: field, fieldOff, board: bp });
}

await withHarness(async (app) => {
  for (const theme of ['plateau', 'machina', 'flux']) {
    for (const tone of ['dark', 'light']) {
      try { await suite(app, theme, tone); }
      catch (e) { ok(`RUN [${theme} ${tone}]: the boxes were read to the end`, false, String(e && e.message).slice(0, 900)); }
    }
  }
  return checks;
});

const pass = checks.length > 0 && checks.every((c) => c.pass);
for (const c of checks) console.log(`${c.pass ? 'ok  ' : 'FAIL'} ${c.name}${c.pass ? '' : '  ' + c.detail.slice(0, 900)}`);
console.log(pass ? `\nPRESET-BOXES-EDGE-LIVE VERIFY: PASS (${checks.length} checks)` : `\nPRESET-BOXES-EDGE-LIVE VERIFY: FAIL - ${checks.filter((c) => !c.pass).length}/${checks.length} failed`);
process.exit(pass ? 0 : 1);
