// NEW FROM HER WORLD MADE A PAGE OUTSIDE IT (MAPS, the walk, Dec 25). The World room and a person's own screen name no page in the address, so New said "On Its Own": her story
// went to the Shelf, outside the world, and Special Sections offered it no Map. New goes where she stands, as it does from a Page or a Board of the Project.
//   D1  on the World room, New says it goes in that Project
//   D2  Blank from there, typed in: the Page is stored in that Project
//   D3  on a person's own screen of that world, New says the same
//   D4  on the Shelf it still says On Its Own
// RED on l121-joined without the mend (D1 to D3). Run (from apps/desktop; dist-web built; needs a box turn on the PC): node scripts/harness/new-from-world-dec25.mjs
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1', WS_FLOURISH: '1', WS_ANON: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const J = (v) => JSON.stringify(v);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const AT = '2026-04-01T00:00:00.000Z';
const meta = (id, boardKind) => ({ id, kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, boardKind, updatedAt: AT });
const PERSON = { id: 'p1', kind: 'text', x: 0.1, y: 0.1, w: 0.2, h: 0.1, z: 1, text: 'Ysolde Vane', cardKind: 'person', updatedAt: AT };
const WRITTEN = 'Written from the world itself.';
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: J(detail) });

await withHarness(async (app) => {
  const q = (js) => app.evalJs(js);
  const until = (cond, label, timeout = 20000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
  const go = async (hash) => {
    await q(`window.__was = 1; history.replaceState(null, '', '/?reorg=1${hash}'); null`);
    await app.reload();
    return until("!window.__was && document.readyState === 'complete' && !document.querySelector('.wz-splash')", hash, 45000);
  };
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await q("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); null");
  await go('#/');
  await until("typeof window.wrizoCreateDrawer === 'function'", 'the seams');
  const drawer = await q(`(() => { const d = window.wrizoCreateDrawer('The Salt Road'), set = window.wrizoCreateProject('Chapters', 'creative'); window.wrizoSetProjectDrawer(set.id, d.id);
    const page = (e) => window.wrizoCreateJournalPage({ ...e, createdAt: ${J(AT)}, source: 'page', origin: 'project', projectId: set.id });
    page({ id: 'nf-map', text: 'Map', pageType: 'board', boxes: ${J([meta('nf-map-meta', 'map')])} });
    page({ id: 'nf-people', text: 'People', pageType: 'board', boxes: ${J([meta('nf-people-meta', 'family'), PERSON])} });
    window.wrizoFlushNow(); return d.id; })()`);
  await sleep(400);
  // the rail's Pages, then its New; what the window says, and it is left open
  const openNew = async () => {
    await until("[...document.querySelectorAll('[data-category][data-rail-word]')].some((b) => b.textContent.trim() === 'Pages')", 'the rail', 15000);
    await q("[...document.querySelectorAll('[data-category][data-rail-word]')].find((b) => b.textContent.trim() === 'Pages')?.click(); null"); await sleep(900);
    await q("document.querySelector('[data-new=\"window\"]')?.click(); null");
    await until("!!document.querySelector('[data-new-window] [data-new-place]')", 'the New window', 10000); await sleep(300);
    return q("document.querySelector('[data-new-window] [data-new-place]')?.textContent.replace(/\\s+/g, ' ').trim() ?? null");
  };
  await go(`#/world/${drawer}`);
  await until("!!document.querySelector('[data-world-panel=\"map\"]')", 'the World room');
  const fromWorld = await openNew();
  ok('D1: on the World room, New says it goes in that Project', /It goes in The Salt Road/.test(fromWorld ?? ''), fromWorld);
  await q("document.querySelector('[data-new-window] [data-new-tile=\"blank\"]')?.click(); null");
  await until("!!document.querySelector('.forward-only-editor')", 'the blank Page', 15000);
  await sleep(800);
  await q("document.querySelector('.forward-only-editor')?.focus(); null");
  await app.typeKeys(WRITTEN);
  const found = `(() => { const get = (k) => JSON.parse(localStorage.getItem(k) || '[]'); const e = get('writer-studio-journal-entries').find((x) => !x.deletedAt && (x.text || '').includes(${J(WRITTEN)}));
    if (!e) return null; const set = get('writer-studio-projects').find((p) => p.id === e.projectId); return { inDrawer: !!set && set.drawerId === ${J(drawer)}, origin: e.origin ?? null }; })()`;
  await until(found, 'the words stored', 15000);
  const stored = await q(found);
  ok('D2: Blank from there, typed in: the Page is stored in that Project', !!stored && stored.inDrawer, stored);
  await go('#/who/nf-people/p1');
  await until("!!document.querySelector('.wz-who')", "the person's screen", 20000);
  const fromWho = await openNew();
  ok("D3: on a person's own screen of that world, New says the same", /It goes in The Salt Road/.test(fromWho ?? ''), fromWho);
  await go('#/shelf-board');
  await until("!!document.querySelector('.board-canvas')", 'the Shelf');
  const fromShelf = await openNew();
  ok('D4: on the Shelf it still says On Its Own', /On Its Own/.test(fromShelf ?? ''), fromShelf);
});

let fails = 0;
for (const c of checks) { if (!c.pass) fails += 1; console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  [${c.detail.slice(0, 900)}]`}`); }
console.log(fails === 0 && checks.length === 4 ? `\nNEW-FROM-WORLD-DEC25 VERIFY: PASS (${checks.length} checks)` : `\nNEW-FROM-WORLD-DEC25 VERIFY: FAIL - ${fails}/${checks.length} failed`);
if (process.env.HARNESS_PARKED === '1') console.log('\nNEW-FROM-WORLD-DEC25 PARKED: PASS (0 records) - a new file; it parks nothing');
process.exit(fails === 0 && checks.length === 4 ? 0 : 1);
