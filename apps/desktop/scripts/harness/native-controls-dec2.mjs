// NO CONTROL WEARS THE BROWSER'S OWN LOOK (POLISH; Nick, Dec 2, note C8/C10; Fable, Dec 2, 4:17 pm: "Every white browser control takes the theme's own style, in every theme: the Board's 'Cards ▾' (C8)
// and Search's 'Find and Replace' (C10). Sweep for others and list them"). Read live in each theme on the redesign as it ships (?reorg=1), at 1366 x 768: the page's two menus, the search with its replace
// open, every rail pop-out (Settings with its folds open), a Board with lanes in each of its views, the publishing view and a screenplay. A control wears the browser's look when its border is the
// browser's outset or inset, when it is the browser's grey face, when a drop-down is the browser's white box, or when a tick box or slider has no colour of the theme's.
//
//   S-n  what was opened was really there (so an empty sweep cannot pass)
//   N-n  no visible control wears the browser's own look; every one that does is named, with where it stood
//
// Run (repo root; the Actions harness, or a box turn):  node apps/desktop/scripts/harness/native-controls-dec2.mjs
import { withHarness } from '../runtime-verify.mjs';
import { findAndReplace } from './find-box/doors.mjs';

const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const THEMES = [['plateau', 'Arbor'], ['flux', 'Flux'], ['machina', 'Machina']];

const SWEEP = (where) => `(() => { const out = [];
  const solid = (el) => { for (let e = el; e; e = e.parentElement) { const s = getComputedStyle(e); if (s.visibility === 'hidden' || s.display === 'none' || parseFloat(s.opacity) < 0.05) return false; } return true; };
  for (const el of document.querySelectorAll('button, select, input, textarea')) {
    const r = el.getBoundingClientRect(); if (r.width < 3 || r.height < 3 || r.right < 0 || r.left > innerWidth || !solid(el)) continue;
    const s = getComputedStyle(el), tag = el.tagName.toLowerCase(), type = (el.getAttribute('type') || '').toLowerCase();
    let why = null;
    if (/^(outset|inset)$/.test(s.borderTopStyle) && parseFloat(s.borderTopWidth) > 0) why = 'browser border';
    else if (tag !== 'textarea' && type !== 'color' && /^rgb\\((239, 239, 239|240, 240, 240)\\)$/.test(s.backgroundColor)) why = 'browser grey face';
    else if (tag === 'select' && s.appearance !== 'none' && s.backgroundColor === 'rgb(255, 255, 255)') why = 'browser white drop-down';
    else if (/^(checkbox|radio|range)$/.test(type) && s.appearance !== 'none' && s.accentColor === 'auto') why = 'browser ' + type;
    if (why) out.push({ where: ${JSON.stringify(where)}, why, what: tag + (type ? '[' + type + ']' : '') + '.' + String(el.className).trim().split(/\\s+/)[0], says: (el.getAttribute('aria-label') || el.textContent || '').replace(/\\s+/g, ' ').trim().slice(0, 28) });
  }
  return out; })()`;

const click = (app, sel) => app.evalJs(`(() => { const b = document.querySelector(${JSON.stringify(sel)}); if (!b) return false; b.click(); return true; })()`);
const there = (app, sel) => app.evalJs(`!!document.querySelector(${JSON.stringify(sel)})`);

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); null");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk', timeout: 20000 });
  await ev(`(() => {
    const W = window;
    const d = W.wrizoCreateDrawer('Grants');
    const p = W.wrizoCreateProject('Budget'); W.wrizoSetProjectDrawer(p.id, d.id);
    W.wrizoCreateJournalPage({ id: 'nc-a', text: 'The rain had not stopped for three days.', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'project', projectId: p.id, orderIndex: 0 });
    W.wrizoCreateJournalPage({ id: 'nc-b', text: 'A second Section, with rain in it too.', createdAt: '2026-04-02T00:00:00.000Z', source: 'page', origin: 'project', projectId: p.id, orderIndex: 1 });
    W.wrizoCreateJournalPage({ id: 'nc-board', text: 'A board', pageType: 'board', createdAt: '2026-04-03T00:00:00.000Z', source: 'page', origin: 'project', projectId: p.id, orderIndex: 2, boxes: [
      { id: 'nc-meta', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, lanes: [{ id: 'l1', title: 'Act one' }] },
      { id: 'nc-1', kind: 'text', x: 0.1, y: 0.1, w: 0.2, h: 0.14, z: 1, text: 'First card' }, { id: 'nc-2', kind: 'text', x: 0.4, y: 0.1, w: 0.2, h: 0.14, z: 2, text: 'Second card', parentId: undefined } ] });
    const f = W.wrizoCreateProject('A film');
    W.wrizoCreateJournalPage({ id: 'nc-script', text: 'INT. MILL - DAY', pageType: 'script', createdAt: '2026-04-04T00:00:00.000Z', source: 'page', origin: 'project', projectId: f.id, orderIndex: 0 });
    W.wrizoPatchEntry('nc-script', { script: { v: 1, scenes: [{ id: 'nc-s', heading: { id: 'nc-s', t: 'scene', text: 'INT. MILL - DAY' }, body: [{ id: 'nc-l', t: 'action', text: 'The wheel turns.' }] }] } });
    W.wrizoFlushNow(); return true; })()`);

  for (const [theme, name] of THEMES) {
    const found = [], seen = {};
    const sweep = async (where) => { found.push(...(await ev(SWEEP(where)))); };
    const open = async (id) => {
      await app.waitFor("typeof window.wrizoTheme === 'object' && !!window.wrizoTheme", { label: 'the theme seam', timeout: 20000 });
      await ev(`window.wrizoTheme.set('${theme}'); localStorage.setItem('wrizo-mode-page-nc-a', 'drafting'); history.replaceState(null, '', '/?reorg=1#/page/${id}'); null`);
      await app.reload();
      await app.waitFor("!!document.querySelector('[data-reorg-rail]')", { label: 'the rail', timeout: 20000 }).catch(() => {});
      await sleep(1200);
    };

    // the page's two menus
    await open('nc-a');
    await sweep('page');
    await click(app, '.wz-sliver-grip'); await sleep(800);
    for (const tab of ['text', 'ink', 'parts']) { await click(app, `#wz-sliver-tab-${tab}`); await sleep(700); await sweep('front menu, ' + tab); }
    await open('nc-a');
    await click(app, '.desk-frame-host .wz-tutor-grip'); await sleep(900);
    for (const tab of ['plan', 'links', 'tutor']) { await ev(`document.querySelector('.desk-frame-host .wz-drawer-tabs [role="tab"][id$="-tab-${tab}"]')?.click(); null`); await sleep(800); await sweep('back menu, ' + tab); }

    // the search, with a match and its replace line open
    await open('nc-a');
    // PARKED (EXPORT; piece J, Dec 25: the top row's Search opens the box, "Find or Do"; the Search panel opens now only from the box's "Find and Replace"). As the lines stood, verbatim:
    //   await click(app, '[data-top-search]'); await sleep(900);
    await findAndReplace(app, { replace: false, press: (sel) => click(app, sel) }); await sleep(900);
    await ev("(() => { const i = document.querySelector('[data-search-q]'); if (!i) return false; const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; set.call(i, 'rain'); i.dispatchEvent(new Event('input', { bubbles: true })); return true; })()"); await sleep(900);
    await sweep('search');
    seen.replace = await there(app, '[data-replace-toggle]');
    await click(app, '[data-replace-toggle]'); await sleep(700);
    await sweep('search, replace open');

    // every rail pop-out
    for (const door of ['reorg-docs', 'reorg-projects', 'plan', 'journal', 'reorg-unfiled', 'trash', 'theme', 'settings']) {
      await open('nc-a');
      await click(app, `[data-reorg-rail] [data-category="${door}"]`); await sleep(900);
      if (door === 'settings') { await click(app, '[data-defaults-fold]'); await click(app, '[data-session-fold]'); await sleep(500); seen.settings = await there(app, '[data-rail-names-switch], [data-session-fold]'); }
      await sweep('rail, ' + door);
    }

    // a Board with lanes, in each of its views
    await open('nc-board');
    await sweep('board');
    const views = await ev("[...document.querySelectorAll('.show-as [data-view]')].map((b) => b.getAttribute('data-view'))");
    seen.views = views;
    for (const v of views) { await click(app, `.show-as [data-view="${v}"]`); await sleep(1100); if (v === 'storyboard') seen.lanes = await there(app, '.board-sb-lane'); await sweep('board, ' + v); }

    // publishing and a screenplay
    await open('nc-a');
    await click(app, '.reorg-top [data-mode-key="publish"]'); await sleep(1200);
    await sweep('publish');
    await open('nc-script');
    await sweep('screenplay');
    await click(app, '.wz-sliver-grip'); await sleep(800);
    await sweep('screenplay, front menu');

    ok(`S [${name}]: the sweep had its subjects: the Find and Replace line, the Board's lane drop-down, Settings`, seen.replace === true && seen.lanes === true && seen.settings === true, seen);
    const kinds = [...new Map(found.map((f) => [f.what + '|' + f.why, f])).values()];
    ok(`N [${name}]: no visible control wears the browser's own look`, kinds.length === 0, { count: kinds.length, found: kinds });
    for (const k of kinds) console.log(`NATIVE [${name}] ${k.why} · ${k.what} · "${k.says}" · ${k.where}`);
  }
});

let bad = 0;
for (const c of checks) { console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  -- ${c.detail.slice(0, 1500)}`}`); if (!c.pass) bad += 1; }
console.log(bad ? `\nNATIVE-CONTROLS-DEC2 VERIFY: FAIL - ${bad}/${checks.length} failed` : `\nNATIVE-CONTROLS-DEC2 VERIFY: PASS (${checks.length} checks)`);
process.exit(bad || !checks.length ? 1 : 0);
