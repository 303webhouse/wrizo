// #151 (Nick, Nov 28, 1:47 pm: "Yes" to "the Plan tab's '→ Part' opens Text (Draft), never Free Write or Wire In"), IN THE BROWSER (PRESETS-B). The same rule as #146 and the same path (openInText); nothing new is stored.
// Free Write is what Flux calls Wire In; Draft is Text. Real presses and keys, in Machina, Arbor and Flux, the live defaults. Page side: visual-ink/page.js, page-1a3.js, guide-walk/page.js. Browserless: reorg-guide-walk-unit.mjs (TEXT).
//   N1  "→ Part" on a Plan row with no Part yet opens the new page in Draft: the Draft tab lit, no typewriter, not wired in
//   N2  her first words make the Part, and after a reload it is still in Draft
//   N3  she can still go to Free Write from there
//   N4  "Open Part" on a Part she left in Free Write lands in Draft, and a reload agrees
// Run: node scripts/harness/reorg-plan-part-text-live.mjs   (from apps/desktop; dist-web built; needs a box turn on the PC)
import { menuAt } from '../menu-at.mjs';
import fs from 'node:fs';
// the live defaults, asked for before the driver reads them
process.env.WS_REORG = '1';
process.env.WS_ARBOR2 = 'default';
process.env.WS_MACHINA2 = 'default';
process.env.WS_FLUX3 = 'default';
const { withHarness } = await import('../runtime-verify.mjs');

const PAGES = ['./visual-ink/page.js', './visual-ink/page-1a3.js', './guide-walk/page.js'].map((f) => fs.readFileSync(new URL(f, import.meta.url), 'utf8'));
const WORDS = 'The train was late and the coat stayed on the seat.';
const checks = [];
const J = (v) => JSON.stringify(v);
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : J(detail) });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const run = (app, js) => app.evalJs(`(async () => { ${js} })()`);
const read = (app, js) => run(app, `return ${js};`);

const PAGE_T = `(() => {
  const q = (s) => document.querySelector(s);
  window.__t = {
    where: () => ({
      page: location.hash,
      tab: q('.desk-mode-tab.active')?.getAttribute('data-mode-key') ?? null,
      typewriter: q('[data-typewriter]')?.getAttribute('data-typewriter') ?? null,
      wired: document.documentElement.hasAttribute('data-flux3-jacked'),
      editor: !!q('.forward-only-editor'),
    }),
    at: (s) => { const el = q(s); if (!el) return null; el.scrollIntoView({ block: 'nearest' }); const r = el.getBoundingClientRect(); return r.width && r.height ? { x: r.left + Math.min(r.width / 2, 60), y: r.top + Math.min(r.height / 2, 12) } : null; },
  };
})()`;
const inject = async (app) => { for (const p of PAGES) await app.evalJs(p); await app.evalJs(PAGE_T); };
const boot = async (app) => {
  await app.goto('/');
  await app.evalJs("localStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1')");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk before fixture' });
  await app.emulateDpr(1, 1536, 864);
  await inject(app);
};
const where = (app) => read(app, 'window.__t.where()');
const press = async (app, selector) => {
  const p = await read(app, `window.__t.at(${J(selector)})`);
  if (!p) throw new Error('nothing to press: ' + selector);
  // SUCCESSOR (CHAT 1, Dec 23; the row's doors lie over the row and take no press until it is under the pointer): the pointer arrives first
  await app.mouseMove(p.x, p.y); await sleep(250);
  const send = (type) => app.cdp('Input.dispatchMouseEvent', { type, x: p.x, y: p.y, button: 'left', buttons: type === 'mouseReleased' ? 0 : 1, clickCount: 1 });
  await send('mousePressed'); await send('mouseReleased');
};
const inDraft = (w) => w.editor && w.tab === 'draft' && w.typewriter !== 'true' && !w.wired;
const partDoor = async (app, hash) => {
  await run(app, `location.hash = ${J(hash)}; await window.__vi.sleep(1500); await window.__gw.toDoor(); await window.__vi.sleep(500);`);
  // PARKED, NOT DELETED (NOMAD, Dec 25: the way into a side menu is the Edge now; a press on the open menu's own icon shuts it). It stood as
  //> await press(app, '[data-plan-row="gw-a"] [data-plan-part]');
  await menuAt(app, 'right', 'plan'); await press(app, '[data-plan-row="gw-a"] [data-plan-part]');
  await sleep(2200);
};

async function doors(app, theme) {
  const tag = ` [${theme}]`;
  await boot(app);
  const s = await run(app, `return await window.__gw.setup(${J(theme)}, ${J(WORDS)});`);
  const origin = `#/page/${s.id}`;
  await partDoor(app, origin);
  const fresh = await where(app);
  ok('N1: "→ Part" on a row with no Part yet opens the new page in Draft' + tag, fresh.page !== origin && inDraft(fresh), fresh);
  await run(app, "document.querySelector('.forward-only-editor')?.focus();");
  await app.typeKeys('Once upon a time'); await sleep(2000);
  const born = await where(app);
  await app.reload(); await sleep(2000); await inject(app);
  const again = await where(app);
  ok('N2: her first words make the Part, and after a reload it is still in Draft' + tag, born.page !== origin && !/\/page\/new/.test(again.page) && inDraft(again), { born, again });
  const part = again.page;

  await press(app, '.desk-mode-tab[data-mode-key="freewrite"]');
  await sleep(1500);
  const free = await where(app);
  ok('N3: she can still go to Free Write from there' + tag, free.typewriter === 'true' || free.tab === 'freewrite' || free.wired, free);
  // leaving Free Write's quiet screen is not the point here: the address takes her back to the first page
  await partDoor(app, origin);
  const sent = await where(app);
  await app.reload(); await sleep(2000); await inject(app);
  const kept = await where(app);
  ok('N4: "Open Part" on a Part she left in Free Write lands in Draft, and a reload agrees' + tag, sent.page === part && inDraft(sent) && inDraft(kept), { sent, kept, part });
}

await withHarness(async (app) => {
  for (const theme of ['machina', 'plateau', 'flux']) {
    try { await doors(app, theme); }
    catch (e) { ok(`RUN [${theme}]: the doors ran to the end`, false, String(e && e.message).slice(0, 900)); }
  }
  return checks;
});

const pass = checks.length > 0 && checks.every((c) => c.pass);
for (const c of checks) console.log(`${c.pass ? 'ok  ' : 'FAIL'} ${c.name}${c.pass ? '' : '  ' + c.detail.slice(0, 900)}`);
console.log(pass ? `\nREORG-PLAN-PART-TEXT-LIVE VERIFY: PASS (${checks.length} checks)` : `\nREORG-PLAN-PART-TEXT-LIVE VERIFY: FAIL - ${checks.filter((c) => !c.pass).length}/${checks.length} failed`);
process.exit(pass ? 0 : 1);
