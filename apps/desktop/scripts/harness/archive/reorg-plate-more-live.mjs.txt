// "IT MAKES" ON MORE'S PRESET ROWS (PRESETS-B, Nov 28; Fable 6:58 pm: yes, the same plate with the same rules; one plate in the whole tab; never by touch; More's search box keeps its focus), IN THE BROWSER.
// Browserless: reorg-doors-unit.mjs (MOREPLATE).
//   REST    resting on a preset row in More opens it into the plate; a Plan structure's row opens nothing
//   STAYS   one plate at a time, and the preset under a resting pointer is the one plated
//   LEAVE   it closes when the pointer leaves the list
//   SEARCH  resting on a found preset leaves the caret in the search box, and she can go on typing
//   KEYS    it follows keyboard focus and closes when focus leaves
// Run: node scripts/harness/reorg-plate-more-live.mjs   (from apps/desktop; dist-web built; needs a box turn on the PC)
import fs from 'node:fs';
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

const PAGE_Q = `(() => {
  const q = (s) => document.querySelector(s);
  const all = (s) => [...document.querySelectorAll(s)];
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const key = (el) => el?.getAttribute('data-more-item') ?? el?.getAttribute('data-more-result') ?? null;
  window.__q = {
    openDocs: async () => { if (!q('.desk-frame-cascade-anchor .wz-reorg-docs')) { q('[data-reorg-rail] [data-category="reorg-docs"]').click(); await sleep(700); } return !!q('[data-new-doors]'); },
    plates: () => all('[data-door-plate]').map((p) => ({ id: p.getAttribute('data-door-plate'), parts: [...p.querySelectorAll('.wz-plate-part-name')].length, row: key(p.closest('button')) })),
    spot: (k) => { const el = q('[data-more-item="' + k + '"], [data-more-result="' + k + '"]'); if (!el) return null; el.scrollIntoView({ block: 'nearest' }); const r = el.getBoundingClientRect(); return { x: r.left + 40, y: r.top + Math.min(14, r.height / 2) }; },
    under: (x, y) => key(document.elementFromPoint(x, y)?.closest('button')),
    search: () => ({ focused: document.activeElement?.hasAttribute('data-more-search') ?? false, value: q('[data-more-search]')?.value ?? null }),
    active: () => key(document.activeElement),
  };
})()`;

const inject = async (app) => { for (const p of PAGES) await app.evalJs(p); await app.evalJs(PAGE_Q); };
const boot = async (app) => {
  await app.goto('/');
  await app.evalJs("localStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1')");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk before fixture' });
  await app.emulateDpr(1, 1366, 768);
  await inject(app);
};
const openMore = async (app, theme) => {
  await run(app, `return await window.__vi3.buildPage(${J(theme)}, ${J(WORDS)});`);
  await sleep(700);
  await read(app, 'await window.__q.openDocs()');
  await run(app, "document.querySelector('[data-new-kind=\"more\"]').click();"); await sleep(500);
  await app.mouseMove(1200, 650); await sleep(200);
};
const rest = async (app, k, ms = 700) => { const p = await read(app, `window.__q.spot(${J(k)})`); if (!p) throw new Error('no row ' + k); await app.mouseMove(p.x, p.y); await sleep(ms); return p; };

async function suite(app, theme) {
  const tag = ` [${theme}]`;
  await boot(app);
  await openMore(app, theme);
  await run(app, "document.querySelector('[data-family=\"fiction\"]').click();"); await sleep(500);
  await rest(app, 'preset:novel');
  const novel = await read(app, 'window.__q.plates()');
  ok('REST: resting on Novel in More opens that row into the plate with its four Parts' + tag, novel.length === 1 && novel[0].id === 'novel' && novel[0].row === 'preset:novel' && novel[0].parts === 4, novel);
  const walked = [];
  for (const k of ['preset:short-story', 'preset:flash-fiction', 'preset:novel']) {
    const at = await rest(app, k);
    walked.push({ k, plated: (await read(app, 'window.__q.plates()')).map((p) => p.row), under: await read(app, `window.__q.under(${at.x}, ${at.y})`) });
  }
  ok('STAYS: one plate at a time, on the row under the resting pointer' + tag, walked.every((w) => w.plated.length === 1 && w.plated[0] === w.under), walked);
  await rest(app, 'structure:three');
  const st = await read(app, 'window.__q.plates()');
  ok('REST: a Plan structure\'s row opens nothing of its own' + tag, st.every((p) => p.row !== 'structure:three'), st);
  await app.mouseMove(1200, 650); await sleep(600);
  ok('LEAVE: it closes when the pointer leaves the list' + tag, (await read(app, 'window.__q.plates()')).length === 0);

  await run(app, "document.querySelector('[data-more-search]').focus();");
  await app.typeKeys('nov'); await sleep(500);
  await rest(app, 'preset:novella');
  const s1 = await read(app, '({ plates: window.__q.plates(), search: window.__q.search() })');
  await app.typeKeys('el'); await sleep(500);
  const s2 = await read(app, 'window.__q.search()');
  ok('SEARCH: resting on a found preset opens it and the caret stays in the search box; she goes on typing' + tag,
    s1.plates.length === 1 && s1.plates[0].id === 'novella' && s1.search.focused && s2.focused && s2.value === 'novel', { s1, s2 });

  await app.mouseMove(1200, 650); await sleep(300);
  await app.key('ArrowDown'); await sleep(400);
  const k1 = await read(app, '({ plates: window.__q.plates(), active: window.__q.active() })');
  await run(app, "document.querySelector('[data-more-search]').focus();"); await sleep(400);
  const k2 = await read(app, 'window.__q.plates()');
  ok('KEYS: Down from the search onto a preset opens it; focus going back to the search closes it' + tag,
    k1.plates.length === 1 && !!k1.active && k1.plates[0].row === k1.active && k2.length === 0, { k1, k2 });
}

await withHarness(async (app) => {
  for (const theme of ['machina', 'plateau', 'flux']) {
    try { await suite(app, theme); }
    catch (e) { ok(`RUN [${theme}]: More ran to the end`, false, String(e && e.message).slice(0, 900)); }
  }
  return checks;
});

const pass = checks.length > 0 && checks.every((c) => c.pass);
for (const c of checks) console.log(`${c.pass ? 'ok  ' : 'FAIL'} ${c.name}${c.pass ? '' : '  ' + c.detail.slice(0, 900)}`);
console.log(pass ? `\nREORG-PLATE-MORE-LIVE VERIFY: PASS (${checks.length} checks)` : `\nREORG-PLATE-MORE-LIVE VERIFY: FAIL - ${checks.filter((c) => !c.pass).length}/${checks.length} failed`);
process.exit(pass ? 0 : 1);
