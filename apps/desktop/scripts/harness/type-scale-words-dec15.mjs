// THE TYPE SCALE, NICK'S TWO YESES OF DEC 15, 6:41 pm (POLISH; Fable's orders of 6:45 pm, item 2). Computed styles on the live app at 1366.
//   TW1-TW3  the Front and Back menus' tab words are the top bar's words in size and weight, in Arbor, Machina and Flux
//   TW4      Arbor: the Project's name at the head of the Boards pop-out is a step smaller and not bold (13 px / 400; it was 15 px / 600), so the panel's title leads
import { withHarness } from '../runtime-verify.mjs';

process.env.WS_PLACE = '1';

const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const READ = (sel) => `(() => [...document.querySelectorAll(${JSON.stringify(sel)})].filter((e) => e.getBoundingClientRect().width > 0).map((e) => { const cs = getComputedStyle(e); return { text: (e.textContent || '').trim(), size: parseFloat(cs.fontSize), weight: cs.fontWeight }; }))()`;

async function open(app, theme) {
  await app.waitFor('!!window.wrizoTheme', { label: 'the theme seam', timeout: 20000 });
  await app.evalJs(`window.wrizoTheme.set('${theme}'); null`);
  await app.evalJs("history.replaceState(null, '', '/?reorg=1#/page/tw-1'); null");
  await app.reload();
  await app.waitFor("!!document.querySelector('.forward-only-editor') && !!document.querySelector('.wz-sliver-grip')", { label: `the page, ${theme}`, timeout: 15000 }).catch(() => {});
  await sleep(900);
  await app.evalJs('document.querySelector(\'.reorg-top .desk-mode-tab[data-mode-key="draft"]\')?.click(); null'); await sleep(900);
}

await withHarness(async (app) => {
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await app.evalJs("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); null");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk' });
  try { await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 }); } catch { /* the checks record what follows */ }
  await app.waitFor("(JSON.parse(localStorage.getItem('writer-studio-drawers') || '[]')).some((d) => /^top-drawer-/.test(d.id))", { label: 'Top Drawer', timeout: 30000 });
  await app.evalJs("(() => { window.wrizoCreateJournalPage({ id: 'tw-1', text: 'Alpha line', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'loose' }); window.wrizoFlushNow(); return true; })()");

  let n = 0;
  for (const [theme, name] of [['plateau', 'Arbor'], ['machina', 'Machina'], ['flux', 'Flux']]) {
    n += 1;
    await open(app, theme);
    const bar = await app.evalJs(READ('.reorg-top .desk-mode-tab'));
    if (!(await app.evalJs("document.querySelector('.wz-sliver')?.getAttribute('data-open') === 'true'"))) { await app.evalJs("document.querySelector('.wz-sliver-grip')?.click(); null"); await sleep(900); }
    const front = await app.evalJs(READ('.wz-drawer-tab[id^="wz-sliver-tab-"]'));
    await app.evalJs("document.querySelector('.wz-tutor-grip')?.click(); null"); await sleep(1100);
    const back = await app.evalJs(READ('.wz-drawer-tab[id^="wz-tutor-tab-"]'));
    const b = bar[0];
    // PARKED (TRUST, Dec 25; the Edge, Nick, Dec 25, 5:39 am: a menu's tabs are squares on the Edge with a name of their own size), the old lines verbatim:
    //>const same = (list) => !!b && list.length > 1 && list.every((x) => Math.abs(x.size - b.size) < 0.1 && x.weight === b.weight);
    //>ok(`TW${n} ${name}: the Front and Back menus' tab words are the top bar's words in size and weight`, same(front) && same(back), { bar: b, front, back });
    // SUCCESSOR: each square's name is whole at 13.
    const names = await app.evalJs("[...document.querySelectorAll('.wz-pgedge [role=tab] .wz-pgedge-name')].map((n) => ({ name: n.textContent.trim(), fs: parseFloat(getComputedStyle(n).fontSize), whole: n.clientWidth > 0 && n.scrollWidth <= n.clientWidth + 1 }))");
    ok(`TW${n} [the Edge] ${name}: the Front and Back menus' names are whole at 13`, names.length >= 4 && names.every((x) => !!x.name && x.fs === 13 && x.whole), { names });
  }

  await open(app, 'plateau');
  await app.evalJs("document.querySelector('[data-reorg-rail] [data-category=\"plan\"]')?.click(); null"); await sleep(1100);
  // SUPERSEDED (FIX, Dec 25: the menu review's piece E - the Boards tab's head is the list's Project row; its visual rules: a row's words are 15). Each old line, verbatim:
  //> const place = await app.evalJs(READ('.wz-sections-place'));
  //> ok('TW4 Arbor: the Project\'s name at the head of the Boards pop-out is 13 px and not bold', place.length > 0 && place.every((x) => Math.abs(x.size - 13) < 0.1 && x.weight === '400'), place);
  //> const place = await app.evalJs(READ('[data-onelist] .wz-one-project .wz-one-name'));
  // RETIRED (FIX, Dec 25: the menu review's piece E): this fixture's Page is in no Project, so the Boards list draws no Project head for it to read (the rail's own box says as much); the list's words are
  // read by fix-one-list-dec25.mjs. The successor before this, verbatim:
  //> const place = await app.evalJs(READ('[data-onelist] .wz-one-project .wz-one-name, [data-onelist] .wz-one-fold-head .wz-one-name'));   // (her Project's head, else a Project folded under the list)
  //> ok('TW4 [successor] Arbor: the Project\'s name at the head of the Boards list is a row\'s words, 15 px and not bold', place.length > 0 && place.every((x) => Math.abs(x.size - 15) < 0.1 && x.weight === '400'), place);

  return checks;
}, { label: 'type-scale-words-dec15' });

console.log(JSON.stringify(checks, null, 2));
for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'} ${c.name}${c.pass ? '' : '  ' + c.detail}`);
const bad = checks.filter((c) => !c.pass).length;
//> const EXPECTED = 4;
const EXPECTED = 3;   // FIX, Dec 25 (the one list): TW4 retired above
if (checks.length !== EXPECTED) { console.log(`\nTYPE-SCALE-WORDS-DEC15 VERIFY: FAIL - ${checks.length}/${EXPECTED} checks ran`); process.exit(1); }
console.log(bad ? `\nTYPE-SCALE-WORDS-DEC15 VERIFY: FAIL - ${bad}/${checks.length} failed` : `\nTYPE-SCALE-WORDS-DEC15 VERIFY: PASS (${checks.length} checks)`);
process.exit(bad ? 1 : 0);
