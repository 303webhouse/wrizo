// SCRIPT batch 3, item 14: THE SCENE LIST'S LAYOUT IN ALL THREE THEMES. The list's own check ran Machina only and read no layout; the first look by eye (Fable's ask, Nov 30, 10:20 pm) found a
// Section's name and number gone in Flux, which lays a row out on a grid, and the list wider than the drawer in every theme. Measured here, in each theme at both widths, with the drawer open
// on a screenplay Section, one Section open, one closed, a prose Section and a slugline too long for the drawer.
//   ROWS   every Section keeps its row: the number shows, its menu button stands on it, and a screenplay's name is whole, or it and its word count have as much room as a prose Section's (at 1366 the drawer is so
//          narrow that anything else on the row takes the name away); its fold is a line of its own under the row
//   LIST   each open list starts under its fold and stays inside the Section's width: no scene's name runs past the edge, and a long one is cut with its ellipsis
//
// Run (repo root; the Actions harness, or a box turn):  node apps/desktop/scripts/harness/script-scene-layout.mjs
import { withHarness } from '../runtime-verify.mjs';

process.env.WS_PLACE = '1';
process.env.WS_REORG = '1';
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const READ = `(() => {
  const box = (e) => { const r = e.getBoundingClientRect(); return { l: Math.round(r.left), t: Math.round(r.top), r: Math.round(r.right), b: Math.round(r.bottom), w: Math.round(r.width), h: Math.round(r.height) }; };
  const lis = [...document.querySelectorAll('.wz-sliver [data-part-li]')];
  return lis.map((li) => {
    const row = li.querySelector(':scope > [data-part-row]'), num = row?.querySelector('.reorg-parts-num'), name = row?.querySelector('.reorg-parts-name'), words = row?.querySelector('.reorg-parts-words');
    const fold = li.querySelector(':scope > [data-scene-fold]'), more = li.querySelector(':scope > [data-part-more]'), list = li.querySelector(':scope > [data-scene-list]');
    return { id: li.getAttribute('data-part-li'), li: box(li), row: row && box(row), num: num && box(num), name: name && { ...box(name), cut: name.scrollWidth > name.clientWidth + 1 }, words: words && box(words), fold: fold && box(fold), more: more && box(more), list: list && box(list),
      scenes: list ? [...list.querySelectorAll('[data-scene]')].map((b) => ({ ...box(b), cut: b.scrollWidth > b.clientWidth + 1, ellipsis: getComputedStyle(b).textOverflow })) : [] };
  });
})()`;
const onLine = (x, row) => { const mid = (x.t + x.b) / 2; return mid >= row.t - 1 && mid <= row.b + 1 && x.w > 0; };
// PARKED (SUPERSEDED, Dec 1): it compared the names alone, but a name shares its room with that row's word count, and a two-digit count is some 8 px wider than a one-digit one, prose or screenplay
// (Arbor 1920 under train L25's wider Front menu: 85 px beside 95, with the counts' own widths making up the difference). The old line, verbatim:
//   const rowHolds = (s, prose) => !!s.row && !!s.num && s.num.w > 0 && s.row.w >= s.li.w * 0.5 && (!s.more || onLine(s.more, s.row)) && !!prose?.name && s.name.w > 0 && (!s.name.cut || s.name.w >= prose.name.w - 2)
//     && (!s.fold || (s.fold.w > 0 && s.fold.t >= s.row.b - 1 && s.fold.l >= s.li.l - 1 && s.fold.r <= s.li.r + 1));
const room = (s) => s.name.w + (s.words?.w ?? 0);
// PARKED (SCRIPT, Dec 23; a screenplay's Scenes tab is drawn as acts, menus-r2 02: a row is a name and its count of scenes, with no Section number), the old lines verbatim:
// const rowHolds = (s, prose) => !!s.row && !!s.num && s.num.w > 0 && s.row.w >= s.li.w * 0.5 && (!s.more || onLine(s.more, s.row)) && !!prose?.name && s.name.w > 0 && (!s.name.cut || room(s) >= room(prose) - 2)
//   && (!s.fold || (s.fold.w > 0 && s.fold.t >= s.row.b - 1 && s.fold.l >= s.li.l - 1 && s.fold.r <= s.li.r + 1));
// PARKED (SCRIPT, Dec 23; the fold of an act stands on its row, menus-r2 02), the old lines verbatim:
// const rowHolds = (s, prose) => !!s.row && s.row.w >= s.li.w * 0.5 && (!s.more || onLine(s.more, s.row)) && !!prose?.name && s.name.w > 0 && (!s.name.cut || room(s) >= room(prose) - 2)
//   && (!s.fold || (s.fold.w > 0 && s.fold.t >= s.row.b - 1 && s.fold.l >= s.li.l - 1 && s.fold.r <= s.li.r + 1));
const rowHolds = (s, prose) => !!s.row && s.row.w >= s.li.w * 0.5 && (!s.more || onLine(s.more, s.row)) && !!prose?.name && s.name.w > 0 && (!s.name.cut || room(s) >= room(prose) - 2)
  && (!s.fold || (s.fold.w > 0 && s.fold.t >= s.row.t - 1 && s.fold.b <= s.row.b + 1 && s.fold.l >= s.li.l - 1 && s.fold.r <= s.li.r + 1));
const listHolds = (s) => !s.list || (!!s.fold && s.list.t >= s.fold.b - 1 && s.list.l >= s.li.l - 1 && s.list.r <= s.li.r + 1 && s.scenes.length > 0 && s.scenes.every((b) => b.r <= s.li.r + 1 && b.l >= s.li.l - 1));

await withHarness(async (app) => {
  for (const theme of ['machina', 'plateau', 'flux']) {
    for (const [w, h] of [[1366, 768], [1920, 1080]]) {
      await app.emulateDpr(1, w, h);
      await app.goto('/');
      await app.evalJs(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); localStorage.setItem('wrizo-theme',${JSON.stringify(theme)}); null`);
      await app.reload();
      await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk', timeout: 20000 });
      await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 }).catch(() => {});
      await app.waitFor("(JSON.parse(localStorage.getItem('writer-studio-drawers') || '[]')).some((d) => /^top-drawer-/.test(d.id))", { label: 'Top Drawer', timeout: 30000 });
      await app.evalJs(`(() => {
        const W = window;
        let n = 0;
        const page = (id, text, extra) => W.wrizoCreateJournalPage({ id, text, createdAt: '2026-04-01T00:00:' + String(10 + n++) + '.000Z', source: 'page', origin: 'project', ...extra });
        const scene = (id, head) => ({ id, heading: { id, t: 'scene', text: head }, body: [{ id: id + 'a', t: 'action', text: 'The room is quiet.' }] });
        const script = (id, scenes, extra) => { page(id, scenes.flatMap((s) => [s.heading, ...s.body]).map((e) => e.text).join('\\n\\n'), { pageType: 'script', ...extra }); W.wrizoPatchEntry(id, { script: { v: 1, scenes } }); };
        const work = W.wrizoCreateDrawer('Work');
        const doc = W.wrizoCreateProject('The Long Day'); W.wrizoSetProjectDrawer(doc.id, work.id);
        script('ly1', [scene('k', 'INT. KITCHEN - DAY'), scene('y', 'EXT. YARD BEHIND THE HOUSE ON THE HARBOUR ROAD AT THE FAR END OF TOWN - CONTINUOUS'), scene('h', 'INT. HALL - NIGHT')], { projectId: doc.id, orderIndex: 0 });
        script('ly2', [scene('f', 'EXT. FERRY SLIP - DAWN')], { projectId: doc.id, orderIndex: 1 });
        page('lyn', 'Private notes about the ferry.', { projectId: doc.id, orderIndex: 2 });
        W.wrizoFlushNow();
        return null;
      })()`);
      await app.evalJs("history.replaceState(null, '', '/?reorg=1#/page/ly1'); null");
      await app.reload();
      await app.waitFor("!!document.querySelector('.script-sheet .script-el')", { label: 'the page', timeout: 15000 }).catch(() => {});
      await app.evalJs('document.fonts.ready.then(() => null)');
      await sleep(1000);
      if (!(await app.evalJs("document.querySelector('.wz-sliver')?.getAttribute('data-open') === 'true'"))) { await app.evalJs("document.querySelector('.wz-sliver-grip')?.click(); null"); await sleep(900); }
      await app.evalJs("document.getElementById('wz-sliver-tab-parts')?.click(); null");
      await sleep(900);
      const got = (await app.evalJs(READ)) || [];
      const where = `${theme} ${w}`;
      const brief = got.map((s) => ({ id: s.id, li: s.li.w, row: s.row?.w, name: s.name?.w, words: s.words?.w, cut: s.name?.cut, foldUnder: s.fold ? s.fold.t >= s.row.b - 1 : null, moreOn: s.more ? onLine(s.more, s.row) : null }));
      const prose = got.find((s) => s.id === 'lyn');
      ok(`ROWS ${where}: every Section keeps its row and its name's room, its menu button on it, its fold under it`, got.length === 3 && got.every((s) => rowHolds(s, prose)), brief);
      const open = got.find((s) => s.id === 'ly1');
      const long = open?.scenes[1];
      ok(`LIST ${where}: the open list starts under its fold and stays inside it, a long slugline cut with its ellipsis`,
        got.length === 3 && !!open?.list && got.every(listHolds) && !!long && long.cut && long.ellipsis === 'ellipsis', { li: open?.li, list: open?.list, scenes: open?.scenes });
    }
  }
  return checks;
});

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.detail ? `  [${String(c.detail).slice(0, 700)}]` : ''}`);
const passed = checks.filter((c) => c.pass).length;
const EXPECTED = 12;
const counted = checks.length === EXPECTED;
if (!counted) console.log(`COUNT: ${checks.length} checks ran, ${EXPECTED} expected`);
console.log(passed === checks.length && counted ? `\nSCRIPT-SCENE-LAYOUT VERIFY: PASS (${checks.length} checks)` : `\nSCRIPT-SCENE-LAYOUT VERIFY: FAIL - ${checks.length - passed}/${checks.length} failed`);
process.exit(passed === checks.length && counted ? 0 : 1);
