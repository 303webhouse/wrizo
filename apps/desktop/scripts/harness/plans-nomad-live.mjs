// plans-nomad-live.mjs - PLANS AND MY PRESETS IN NOMAD, LIVE (Fable, Dec 22, 3:10 pm: "Plans in Nomad, square corners, no outline where a fill makes the edge. Same screens list"). PRESETS-B's plans-flux-live walks the same
// screens; what is measured here is Nomad's own dress, off the screen, night and day, at 2560 x 1250 and 1366 x 768:
//   each of PLAN, KINDS, BOARD, MINE, EDITOR, ANALYZE, TABLE, GUIDE, and once each ROOM, ROWS and STORY: it opens in Nomad, by a real press, and in it
//     EDGE    nothing wears a line all round it that can be seen (a line on one side divides, and may stay; a line in the thing's own fill colour is not seen): a tone makes the edge
//     SQUARE  no corner is rounded but a button's: a word that is a button is a capsule (Fable, Dec 23, 3:16 am: "Capsules in Plans' windows ... too: one theme, one button"), and each one is
//     WORDS   every word reads at 4.5 or better on what is behind it (a control that is off is not counted)
//     OFF     a control that is off can still be read: 3 or better, its own faintness counted (Fable, Dec 22, 5:32 pm: Make Page was 1 to 1 at night, From My Sections 2.7)
//     ORANGE  her act is Nomad's own orange: by day nothing is the night's #FF9800
//   RAIL  the rail's New Page doors, More and My Presets: the same four
//   EDGE TO EDGE  the Project's window runs from the window's left edge to its right, and the corner sign can still be pressed over it; the page's word count, which stands half above it, is not seen (Fable, Dec 22, 6:25 pm)
//   TABS  the Back menu's tabs, beside a Page, are one height
//   OFF   ?plans=0: no three doors on an empty Plan, no My Presets
// Run (the Actions harness):  node apps/desktop/scripts/harness/plans-nomad-live.mjs
import { withHarness } from '../runtime-verify.mjs';
import { menuAt, openFoot } from '../menu-at.mjs';

process.env.WS_PLACE = '1';
const SIZES = [[2560, 1250], [1366, 768]], ROOMS = ['dark', 'light'];
const WANT = 9 * SIZES.length * ROOMS.length + 5 * ROOMS.length + 1;
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || !detail ? '' : `  [${String(typeof detail === 'string' ? detail : JSON.stringify(detail)).slice(0, 1300)}]`}`); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const q = (s) => JSON.stringify(s);

const AT = '2026-04-01T00:00:00.000Z';
const card = (id, text, at, extra = {}) => ({ id, kind: 'text', x: 0.04 + (at % 4) * 0.23, y: 0.08, w: 0.2, h: 0.14, z: 1, text, updatedAt: AT, ...extra });
const def = (id, name, fields) => ({ id: `kind-${id}`, kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 0, updatedAt: AT, cardKindDef: { id, name, fields } });
const BOXES = [
  card('odren', 'Ser Odren', 0, { cardKind: 'p', fields: { role: 'Guild captain' } }), card('ilse', 'Ilse Varro', 1, { cardKind: 'p' }),
  { id: 'meta', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, homeView: 'open', canvasW: 1600, canvasH: 1000, updatedAt: AT },
  def('p', 'Person', [{ id: 'role', name: 'Role', type: 'text' }]),
];

async function press(app, sel, wait = 700) {
  const at = await app.evalJs(`(() => { const e = [...document.querySelectorAll(${q(sel)})].find((x) => x.getBoundingClientRect().width > 0); if (!e) return { why: 'absent: ' + ${q(sel)} }; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()`);
  if (!at || at.why) return at || { why: 'null' };
  await app.mouseMove(at.x, at.y); await app.mouseDown(at.x, at.y); await app.mouseUp(at.x, at.y); await sleep(wait);
  return { pressed: true };
}

// open a Page or a Board in Nomad, in a room; what it wears is returned
async function open(app, id, room, { plans = null } = {}) {
  await app.waitFor('!!window.wrizoTheme', { label: 'the theme seam', timeout: 20000 });
  await app.evalJs(`window.wrizoFlushNow && window.wrizoFlushNow(); window.wrizoTheme.set('nomad'); localStorage.removeItem('wrizo-plans'); localStorage.setItem('wrizo-mode-page-' + ${q(id)}, 'drafting'); history.replaceState(null, '', '/?reorg=1${plans === null ? '' : `&plans=${plans}`}#/page/' + ${q(id)}); null`);
  await app.reload();
  await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!document.querySelector('[data-reorg-rail], [data-box-id], [data-card-table]')", { label: `${id} in Nomad`, timeout: 20000 }).catch(() => {});
  await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 }).catch(() => {});
  await app.evalJs(`document.documentElement.setAttribute('data-room', ${q(room)}); null`);
  await app.waitFor(`document.documentElement.getAttribute('data-nomad-room') === ${q(room)}`, { label: 'the room', timeout: 8000 }).catch(() => {});
  await sleep(900);
  return app.evalJs("[window.wrizoTheme.get(), document.documentElement.getAttribute('data-nomad-room')].join('|')");
}
// a door in the rail or a tab in the Back menu: Nomad keeps both folded, so it is asked for as the app's own handlers hear it
const ask = async (app, sel, wait = 1000) => { const hit = await app.evalJs(`(() => { const e = document.querySelector(${q(sel)}); if (!e) return false; e.click(); return true; })()`); await sleep(wait); return hit; };
//> const back = async (app, tab) => { if (!(await app.evalJs("document.querySelector('.wz-tutor-panel')?.getAttribute('data-open') === 'true'"))) await ask(app, '.wz-tutor-grip', 900); return ask(app, `#wz-tutor-tab-${tab}`, 900); };
const back = async (app, tab) => { const pressed = await menuAt(app, 'right', tab); if (tab === 'tutor') await openFoot(app, ['checks']); return pressed; };   // (menus of Dec 25: the menu at its tab; Analyze under Checks)
const docs = async (app) => { if (!(await app.evalJs("!!document.querySelector('[data-new-doors]')"))) await ask(app, '[data-reorg-rail] [data-category="reorg-docs"]', 1100); };

// what a screen wears, everything drawn inside `roots`
const READ = (roots) => `(() => {
  const rgb = (v) => { const c = /^color\\(srgb ([-\\d.e]+) ([-\\d.e]+) ([-\\d.e]+)(?: \\/ ([-\\d.e]+))?/.exec(v || ''); if (c) return [c[1] * 255, c[2] * 255, c[3] * 255, c[4] === undefined ? 1 : +c[4]]; const n = (v || '').match(/[-\\d.]+/g); return n ? [+n[0], +n[1], +n[2], n[3] === undefined ? 1 : +n[3]] : [0, 0, 0, 0]; };
  const over = (a, b) => [0, 1, 2].map((i) => a[i] * a[3] + b[i] * (1 - a[3])).concat(1);
  const lum = (c) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
  const behind = (e) => { const stack = []; for (let p = e; p; p = p.parentElement) { const c = rgb(getComputedStyle(p).backgroundColor); if (c[3] > 0) stack.push(c); if (c[3] >= 0.99) break; } let at = rgb(getComputedStyle(document.documentElement).getPropertyValue('--nomad-ground').trim().replace(/^#(..)(..)(..)$/, (_, r, g, b) => 'rgb(' + [r, g, b].map((h) => parseInt(h, 16)).join(',') + ')')); at[3] = 1; for (const c of stack.reverse()) at = over(c, at); return at; };
  const name = (e) => (e.className && e.className.baseVal === undefined ? String(e.className).split(' ')[0] : e.tagName) + (e.textContent ? ':' + e.textContent.trim().slice(0, 14) : '');
  const seen = (e) => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 1 && r.height > 1 && s.visibility !== 'hidden' && +s.opacity > 0; };
  const all = [...document.querySelectorAll(${q(roots)})].filter(seen).flatMap((r) => [r, ...r.querySelectorAll('*')]).filter((e) => e.namespaceURI.endsWith('xhtml') && seen(e) && !e.closest('[aria-hidden="true"], .reorg-part-swatch'));
  const act = 'rgb(255, 152, 0)', out = { n: all.length, flat: all.filter((e) => e.matches('.wz-pfs-btn, .wz-newboard-btn, .wz-an-solid, .wz-an-prev, .wz-an-go button, .wz-plan-empty-btn, .wz-sap-make, .wz-psap-make, .wz-mine-act, .wz-mine-new, .wz-story-btn, .wz-story-from, .wz-story-make, .wz-story-cancel, .wz-room-close, .wz-ct-add, .wz-ct-chip, .wz-pe-chip, .wz-plan-switch-btn, .wz-plan-switch-plus, .wz-back-plan-presets .wz-back-plan-btn') && parseFloat(getComputedStyle(e).borderTopLeftRadius) < e.getBoundingClientRect().height / 2 - 1).map(name), edge: [], round: [], low: [], off: [], pale: [] };
  for (const e of all) { const s = getComputedStyle(e), fill = rgb(s.backgroundColor)[3] > 0.02;
    const sides = ['Top', 'Right', 'Bottom', 'Left'].filter((d) => parseFloat(s['border' + d + 'Width']) >= 0.5 && s['border' + d + 'Style'] !== 'none' && rgb(s['border' + d + 'Color'])[3] > 0.03);
    const own = rgb(s.backgroundColor), shows = (c) => !(fill && own[3] > 0.95 && [0, 1, 2].every((i) => Math.abs(c[i] - own[i]) < 3));
    if (sides.length === 4 && sides.every((d) => shows(rgb(s['border' + d + 'Color'])))) out.edge.push(name(e));
    if (['TopLeft', 'TopRight', 'BottomRight', 'BottomLeft'].some((c) => parseFloat(s['border' + c + 'Radius']) > 0)) { if (!e.closest('.wz-kind-chip, .wz-pfs-btn, .wz-newboard-btn, .wz-an-solid, .wz-an-prev, .wz-an-go button, .wz-plan-empty-btn, .wz-sap-make, .wz-psap-make, .wz-mine-act, .wz-mine-new, .wz-story-btn, .wz-story-from, .wz-story-make, .wz-story-cancel, .wz-room-close, .wz-ct-add, .wz-ct-chip, .wz-pe-chip, .wz-plan-switch-btn, .wz-plan-switch-plus, .wz-back-plan-presets .wz-back-plan-btn')) out.round.push(name(e)); }   // the Board's kind on the top row is a word that is a button: a capsule (Fable, Dec 23, 12:39 am)
    if ([s.color, s.backgroundColor, ...sides.map((d) => s['border' + d + 'Color'])].some((v) => v === act) || s.boxShadow.includes(act)) out.pale.push(name(e));
    if ([...e.childNodes].some((n) => n.nodeType === 3 && n.data.trim()) && !e.closest(':disabled, [aria-disabled="true"]')) { const b = behind(e), ink = over(rgb(s.color), b), x = lum(ink), y = lum(b), r = (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); if (r < 4.5) out.low.push(name(e) + ' ' + r.toFixed(2)); }
    if ([...e.childNodes].some((n) => n.nodeType === 3 && n.data.trim()) && e.closest(':disabled, [aria-disabled="true"]')) { let dim = 1; for (let p = e; p; p = p.parentElement) dim *= +getComputedStyle(p).opacity; const b = behind(e), c = rgb(s.color), ink = over([c[0], c[1], c[2], c[3] * dim], b), x = lum(ink), y = lum(b), r = (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); if (r < 3) out.off.push(name(e) + ' ' + r.toFixed(2)); } }
  return out;
})()`;
// WANT lines come from here: one for each screen, room and size, holding the four measures
const judge = async (app, label, worn, room, roots, steps, least = 4) => {
  await app.evalJs('document.activeElement && document.activeElement.blur(); null'); await app.mouseMove(6, 6); await sleep(350);
  const r = await app.evalJs(READ(roots));
  const day = room === 'light', bad = { edge: r.edge.slice(0, 8), round: r.round.slice(0, 6), flat: r.flat.slice(0, 6), low: r.low.slice(0, 8), off: r.off.slice(0, 6), pale: day ? r.pale.slice(0, 6) : [] };
  ok(label, worn === `nomad|${room}` && r.n >= least && Object.values(bad).every((l) => l.length === 0), { worn, n: r.n, ...bad, steps });
};

await withHarness(async (app) => {
  await app.emulateDpr(1, 1920, 1080);
  await app.goto('/');
  await app.evalJs("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); localStorage.setItem('wrizo-nomad','1'); localStorage.setItem('wrizo-nomad-doors-named','1'); null");
  await app.reload();
  await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && typeof window.wrizoParts === 'object' && typeof window.wrizoCreateBinder === 'function'", { label: 'the seams', timeout: 20000 });
  await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 }).catch(() => {});
  await app.evalJs(`window.wrizoCreateJournalPage({ id: 'pg-1', text: 'A page she is on', createdAt: ${q(AT)}, source: 'page', origin: 'loose' }); window.wrizoCreateJournalPage({ id: 'bd-1', text: 'People of Corrow', createdAt: ${q(AT)}, source: 'page', origin: 'loose', pageType: 'board', boxes: ${JSON.stringify(BOXES)} });
    const drawer = window.wrizoCreateDrawer('Nomad drawer').id, doc = window.wrizoCreateBinder('Tidebreak', 'book', drawer).id, part = window.wrizoParts.newPart(doc); window.wrizoPatchEntry(part, { text: 'one two three four five' }); window.wrizoSetBook = part; localStorage.setItem('zz-section', part); window.wrizoFlushNow(); null`);
  const section = await app.evalJs("localStorage.getItem('zz-section')");

  for (const size of SIZES) for (const room of ROOMS) {
    await app.emulateDpr(1, size[0], size[1]);
    const tag = ` [${room === 'dark' ? 'night' : 'day'}, ${size[0]}]`;
    let worn = await open(app, 'pg-1', room), s;
    s = await back(app, 'plan');
    await judge(app, `PLAN an empty Plan and its three doors${tag}`, worn, room, '.wz-plan-empty, .wz-back-plan-add', { s });

    await open(app, 'pg-1', room); await docs(app);
    await judge(app, `RAIL the New Page doors, More and My Presets${tag}`, worn, room, '[data-new-doors] .wz-door, [data-new-doors] [data-new-kind]', {}, 7);
    s = await ask(app, '[data-new-kind="mine"]', 1200);
    await judge(app, `MINE the My Presets window${tag}`, worn, room, '.wz-mine', { s });
    s = await ask(app, '[data-mine-new]', 1200);
    const typed = await press(app, '.wz-pe-add', 500);
    await judge(app, `EDITOR a new preset, with a row in it${tag}`, worn, room, '.wz-pe', { s, typed });

    worn = await open(app, 'pg-1', room);
    s = [await ask(app, '[data-reorg-rail] [data-category="plan"]', 1100), await ask(app, '.wz-cascade-panel .wz-cascade-action-door', 1100)];
    await judge(app, `BOARD the New Board window and its six kinds${tag}`, worn, room, '.wz-newboard', { s }, 12);

    worn = await open(app, 'pg-1', room);
    // SUCCESSOR (Fable, Jan 1: + New in Projects opens the gallery (reorg/newWindow/ProjectNew.tsx), and the Guide is behind its Not Sure?). The old line, verbatim:
    //> s = [await ask(app, '[data-reorg-rail] [data-category=reorg-projects]', 1000), await ask(app, '[data-new=project]', 1000), await ask(app, '[data-guide] [data-guide-more]', 700)];
    s = [await ask(app, '[data-reorg-rail] [data-category=reorg-projects]', 1000), await ask(app, '[data-new=project]', 1000), await ask(app, '[data-project-guide]', 800), await ask(app, '[data-guide] [data-guide-more]', 700)];
    await judge(app, `GUIDE New Project's own questions${tag}`, worn, room, '.guide-panel', { s }, 12);

    worn = await open(app, section, room);
    s = [await back(app, 'tutor')];
    await judge(app, `CARD the Analyze My Project card in Feedback${tag}`, worn, room, '.wz-an-card', { s }, 2);
    s.push(await ask(app, '[data-analyze-card]', 1200));
    await judge(app, `ANALYZE its drawer over the Page${tag}`, worn, room, '.wz-an', { s }, 12);

    worn = await open(app, 'bd-1', room);
    if (!(await app.evalJs("!!document.querySelector('[data-card-table]')"))) await ask(app, '.show-as [data-board-mode-tab="table"]', 1200);
    await judge(app, `TABLE a Board's Cards as a table, and the Board's kind${tag}`, worn, room, '.board-table, .wz-kind-chip', {}, 8);
  }

  await app.emulateDpr(1, 1920, 1080);
  for (const room of ROOMS) {
    const tag = ` [${room === 'dark' ? 'night' : 'day'}]`;
    let worn = await open(app, 'pg-1', room);
    const made = await app.evalJs("(() => { const g = (k) => JSON.parse(localStorage.getItem(k) || '[]'); const set = g('writer-studio-projects').find((p) => p.title === 'Session Notes'); return !!set; })()");
    // SUCCESSOR (Fable, Jan 1: + New in Projects opens the gallery (reorg/newWindow/ProjectNew.tsx), and the Guide is behind its Not Sure?). The old line, verbatim:
    //> const s = [await ask(app, '[data-reorg-rail] [data-category=reorg-projects]', 1000), await ask(app, '[data-new=project]', 1000), await ask(app, '[data-guide] [data-guide-more]', 700), await ask(app, '[data-guide] [data-guide-option=game]', 900), await ask(app, '[data-guide] [data-guide-start]', 3000)];
    const s = [await ask(app, '[data-reorg-rail] [data-category=reorg-projects]', 1000), await ask(app, '[data-new=project]', 1000), await ask(app, '[data-project-guide]', 800), await ask(app, '[data-guide] [data-guide-more]', 700), await ask(app, '[data-guide] [data-guide-option=game]', 900), await ask(app, '[data-guide] [data-guide-start]', 3000)];
    await judge(app, `ROOM Game, then Start, opens the Project room${tag}`, worn, room, '.wz-room-sheet', { s, made }, 20);
    const wide = await app.evalJs("(() => { const e = document.querySelector('.wz-room'), g = document.querySelector('.nomad-here'); if (!e) return null; const r = e.getBoundingClientRect(), q = g && g.getBoundingClientRect(), at = q && document.elementFromPoint(q.left + 16, q.top + q.height / 2); const count = [...document.querySelectorAll('.wz-quiet-words, .wz-pagecount')]; return { l: r.left, r: r.right, vw: innerWidth, counts: count.length, seen: count.filter((x) => x.getBoundingClientRect().width > 0 && getComputedStyle(x).visibility !== 'hidden').map((x) => x.textContent), sign: !!(at && at.closest('.nomad-here')) }; })()");
    ok(`EDGE TO EDGE the Project's window, the corner sign still over it, no word count cut off above it${tag}`, !!wide && wide.counts > 0 && wide.seen.length === 0 && Math.abs(wide.l) <= 1 && Math.abs(wide.r - wide.vw) <= 1 && wide.sign, wide);
    // the Plan of the Game's own Bible: rows, their Section doors, the Plan's name, Presets and the row she types
    const bible = await app.evalJs("(() => { window.wrizoFlushNow(); const g = (k) => JSON.parse(localStorage.getItem(k) || '[]'); const set = g('writer-studio-projects').find((p) => p.title === 'Campaign Bible'); const e = set && g('writer-studio-journal-entries').find((x) => x.projectId === set.id && x.pageType !== 'board'); return e ? e.id : null; })()");
    worn = bible ? await open(app, bible, room) : null;
    const planTab = bible ? await back(app, 'plan') : 'no Campaign Bible Page';
    await judge(app, `ROWS a Plan with rows in it${tag}`, worn, room, '.wz-back-plan', { bible, planTab }, 20);
    const tabs = await app.evalJs("[...document.querySelectorAll('.wz-tutor-panel[data-open=\"true\"] .wz-drawer-tab')].map((e) => [e.id.replace('wz-tutor-tab-', ''), Math.round(e.getBoundingClientRect().height * 10) / 10]).filter((q) => q[1] > 0)");
    ok(`TABS the Back menu's tabs are one height${tag}`, tabs.length >= 3 && tabs.every((q) => Math.abs(q[1] - tabs[0][1]) <= 0.5), tabs);
    const session = await app.evalJs("(() => { window.wrizoFlushNow(); const g = (k) => JSON.parse(localStorage.getItem(k) || '[]'); const set = g('writer-studio-projects').find((p) => p.title === 'Session Notes'); const e = set && g('writer-studio-journal-entries').find((x) => x.projectId === set.id && x.pageType !== 'board'); return e ? e.id : null; })()");
    worn = session ? await open(app, session, room) : null;
    const opened = session ? await ask(app, `[data-story-open=${q(session)}]`, 1000) : 'no Session Notes Page';
    await judge(app, `STORY Session to Story's box${tag}`, worn, room, '.wz-story-box, .wz-story-btn', { session, opened }, 4);
  }

  let worn = await open(app, 'pg-1', 'dark', { plans: 0 });
  await back(app, 'plan');
  const head = await app.evalJs("(document.querySelector('.wz-plan-empty-head') || {}).textContent || null");
  worn = await open(app, 'pg-1', 'dark', { plans: 0 }); await docs(app);
  const mine = await app.evalJs("!!document.querySelector('[data-new-kind=\"mine\"]')");
  ok('OFF ?plans=0 in Nomad: no three doors on an empty Plan, no My Presets', worn === 'nomad|dark' && head === null && !mine, { worn, head, mine });
});

const passed = checks.filter((c) => c.pass).length;
console.log(passed === checks.length && checks.length === WANT ? `\nPLANS-NOMAD-LIVE VERIFY: PASS (${checks.length} checks)` : `\nPLANS-NOMAD-LIVE VERIFY: FAIL - ${checks.length - passed}/${checks.length} failed (${WANT} expected)`);
process.exit(passed === checks.length && checks.length === WANT ? 0 : 1);
