// BLANK'S OWN LIST, EVERYDAY (PRESETS-B; Fable, Dec 27, 12:00 am: "Blank gets a ▾ named Everyday with the eight ... The tile itself makes a blank Page at one press, as now, and nothing about its size or place changes").
// Machina, 1366 x 768; + New at the real doors.
//   E1  Blank has a ▾ named Everyday, holding the eight and nothing more; the tile is as big as its neighbors
//   E2  pressing the tile itself still makes a blank Page
//   E3  a kind picked there is made (Eulogy)
//   E4  Cover Letter stands in Work's short list
// Run:  node apps/desktop/scripts/harness/new-everyday-dec27.mjs   (on the runner; a box turn on this machine)
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), J = JSON.stringify;
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${J(got).slice(0, 900)}`}`); };
try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js), soft = async (e, timeout = 9000) => { try { await app.waitFor(e, { label: e.slice(0, 50), timeout }); return true; } catch { return false; } };
    const press = async (sel, wait = 800) => {
      const at = await ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); const x = Math.round(r.left + r.width / 2), y = Math.round(r.top + r.height / 2); const hit = document.elementFromPoint(x, y); return e === hit || e.contains(hit) ? { x, y } : null; })()`);
      if (!at) { console.log(`  no press on ${sel}`); return false; }
      await app.mouseMove(at.x, at.y); await app.mouseDown(at.x, at.y); await app.mouseUp(at.x, at.y); await sleep(wait);
      return true;
    };
    const boot = async () => {
      await app.emulateDpr(1, 1366, 768);
      await app.goto('/');
      await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-first-run-done','1'); localStorage.setItem('wrizo-splash-hold','50'); null");
      await app.reload();
      await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 20000 });
      await ev("window.wrizoCreateJournalPage({ id: 'ne-a', text: 'Her own words.', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'loose' }); window.wrizoFlushNow(); null");
      await ev("history.replaceState(null, '', '/?reorg=1#/page/ne-a'); null");
      await app.reload();
      await soft("!!document.querySelector('[data-reorg-rail]')", 20000);
      await soft("!document.querySelector('.wz-splash')", 15000);
      await sleep(900);
    };
    const openNew = async () => {
      if (!(await ev("!!document.querySelector('[data-onelist]')"))) await press('[data-reorg-rail] [data-category="reorg-docs"]', 900);
      await press('[data-onelist] [data-new="window"]', 900);
    };
    const made = () => ev(`(() => { window.wrizoFlushNow && window.wrizoFlushNow(); const id = (/#\\/page\\/([^/?#]+)/.exec(location.hash) || [])[1]; const e = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === id);
      return { id: id || null, parts: e && e.projectId ? window.wrizoParts.partsOfDoc(e.projectId).map((p) => (p.named ? p.name : '')) : [] }; })()`);

    await boot();
    await openNew();
    const tiles = await ev("(() => { const size = (id) => { const r = document.querySelector('[data-new-tile=\"' + id + '\"]')?.getBoundingClientRect(); return r ? [Math.round(r.width), Math.round(r.height)] : null; }; const mark = document.querySelector('[data-new-more=\"blank\"]'); return { blank: size('blank'), story: size('story'), mark: mark ? mark.getAttribute('aria-label') : null }; })()");
    let list = [];
    if (await press('[data-new-more="blank"]', 600)) list = await ev("[...document.querySelectorAll('[data-new-list=\"blank\"] li > button:first-child')].map((b) => b.textContent.trim())");
    ok('E1 Blank has a ▾ named Everyday, holding the eight and nothing more; the tile is as big as its neighbors',
      /Everyday/.test(tiles.mark || '') && J(list) === J(['Eulogy', 'Letter', 'Obituary', 'Recipe', 'Sermon', 'Speech', 'Toast', 'Wedding Vows']) && J(tiles.blank) === J(tiles.story), { tiles, list });

    let eulogy = { parts: [] };
    if (await press('[data-new-list="blank"] [data-new-preset="eulogy"]', 2500)) eulogy = await made();
    ok('E3 a kind picked there is made: a eulogy with its four Sections', J(eulogy.parts) === J(['Who They Were', 'A Story', 'What They Leave', 'Goodbye']), eulogy);

    await boot();
    await openNew();
    const before = await ev('location.hash');
    await press('[data-new-tile="blank"]', 2000);
    const blank = await made();
    ok('E2 pressing the tile itself still makes a blank Page', (await ev('location.hash')) !== before && blank.parts.length <= 1 && blank.parts.every((n) => !n), { blank, before });

    await boot();
    await openNew();
    let work = [];
    if (await press('[data-new-more="work"]', 600)) work = await ev("[...document.querySelectorAll('[data-new-list=\"work\"] [data-new-preset]')].map((b) => b.getAttribute('data-new-preset'))");
    ok('E4 Cover Letter stands in Work\'s short list', work.includes('cover-letter') && work.length === 7, { work });
  });
} catch (e) { ok('the run ended', false, String(e).slice(0, 300)); }
console.log(`NEW-EVERYDAY-DEC27 VERIFY: ${fails || count !== 4 ? 'FAIL' : 'PASS'} - ${count - fails} of ${count}, 4 expected`);
process.exitCode = fails || count !== 4 ? 1 : 0;
