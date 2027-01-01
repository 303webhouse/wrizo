// HER TIMELINE ON HER PAGE, BY REAL PRESSES (FIX; Fable, Dec 24; world-sections-build-brief-dec23.md, its section 3, pictures 01, 07, 08; OP9, OP10, and OP14's two Cards). Machina at 1920, then the page in four themes.
//   P1  Special Sections offers Timeline under From Your World, with its count of events (never the Tutor's Card, never one holding only the app's question)
//   P2  just added: no events, a grey line that never leaves the app; What Shows lists all twelve, off; nothing of them goes out
//   P3  OP9: Up to Here on the fourth: four, each with its When and first line, in her order; nothing shows where eight were left out, on the page or in a copy
//   P4  her line at its head stands on the page and goes out
//   P5  Words: each let-in event's other words join it
//   P6  OP10: on the Board she moves the second, changes its When, adds one before the third: the Page is as it was; What Shows says what changed; the new one waits
//   P7  Take It: the new When, at its new place
//   P8  a tick takes one off and leaves no trace
//   P9  nothing is written in the Section but her presses, and none of it is counted
//   P10 Edit It Yourself makes what shows her words, and nothing more; four themes, a picture of each
// Run (from apps/desktop): node scripts/harness/fix-world-timeline-dec24.mjs (a box turn, or Actions)
import fs from 'node:fs';
import path from 'node:path';
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const { menuAt } = await import('../menu-at.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
const FRAMES = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'world-timeline') : path.join(process.cwd(), 'world-timeline'));
fs.mkdirSync(FRAMES, { recursive: true });
const EXPECTED = 10;
const checks = [];
const ok = (name, pass, detail) => { checks.push(!!pass); console.log((pass ? 'PASS ' : 'FAIL ') + name + (pass || detail === undefined ? '' : ' | ' + J(detail).slice(0, 700))); };

const T = '2026-04-01T00:00:00.000Z';
const def = { id: 'kind-event', kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 0, updatedAt: T, cardKindDef: { id: 'event', name: 'Event', fields: [{ id: 'when', name: 'When', type: 'text' }] } };
const event = (id, i, text, when, extra = {}) => ({ id, kind: 'text', x: 40, y: 40 + i * 110, w: 240, h: 90, z: i + 1, updatedAt: T, cardKind: 'event', text, ...(when ? { fields: { when } } : {}), ...extra });
const YEARS = Array.from({ length: 12 }, (_, i) => `Ledger ${371 + i * 5}`);
const TWELVE = YEARS.map((y, i) => event(`e${i + 1}`, i, `Event number ${i + 1}\nWhat came of number ${i + 1}.`, y));
const BOARD = [def, ...TWELVE, event('talk', 12, 'What the Tutor said', 'Ledger 1', { talk: true }),
  { id: 'ask', kind: 'text', x: 40, y: 1500, w: 240, h: 90, z: 20, updatedAt: T, text: '', prompt: 'What happened first?', deckStep: { deck: 'timeline', step: 1 } }];

const ON_PAGE = `(() => { const s = document.querySelector('[data-built-list]'); if (!s) return null; return { title: (s.querySelector('[data-built-title]') || {}).textContent || '', head: (s.querySelector('[data-tl-head]') || {}).textContent || '', none: (s.querySelector('[data-built-none]') || {}).textContent || '',
  rows: [...s.querySelectorAll('[data-tl-row]')].map((r) => [(r.querySelector('[data-tl-when]') || {}).textContent || '', (r.querySelector('[data-tl-line]') || {}).textContent || '', (r.querySelector('[data-tl-words]') || {}).textContent || '']) }; })()`;
const SHOWS = `(() => { const s = document.querySelector('.wz-sliver [data-timeline-shows]'); if (!s) return null; return { title: s.querySelector('.wz-shows-title').textContent, from: (s.querySelector('[data-shows-from]') || {}).selectedOptions?.[0]?.textContent || null, builds: !!s.querySelector('[data-builds]'), count: (s.querySelector('[data-shows-count="events"]') || {}).textContent,
  rows: [...s.querySelectorAll('[data-shows-card]')].map((li) => [li.dataset.showsCard, li.querySelector('input').checked, (li.querySelector('[data-shows-changed]') || {}).textContent || '']) }; })()`;

try {
  await withHarness(async (app) => {
    const js = (e) => app.evalJs(e);
    const shot = async (name) => { fs.writeFileSync(path.join(FRAMES, `${name}.png`), Buffer.from(await app.screenshot(), 'base64')); };
    const stored = async () => { await js('window.wrizoFlushNow && window.wrizoFlushNow(); null'); return js("JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((e) => e.id === 'time')"); };
    const press = async (sel) => { const p = await js(`(() => { const b = document.querySelector(${J(sel)}); if (!b) return null; b.scrollIntoView({ block: 'nearest' }); const r = b.getBoundingClientRect(); return r.width ? { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) } : null; })()`); if (!p) return false; await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(800); return true; };
    const hover = async (sel) => { const p = await js(`(() => { const b = document.querySelector(${J(sel)}); if (!b) return null; b.scrollIntoView({ block: 'nearest' }); const r = b.getBoundingClientRect(); return { x: Math.round(r.left + 60), y: Math.round(r.top + r.height / 2) }; })()`); if (p) { await app.mouseMove(p.x, p.y); await sleep(300); } };
    const set = async (sel, value) => { await js(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; e.focus(); Object.getOwnPropertyDescriptor(Object.getPrototypeOf(e), 'value').set.call(e, ${J(value)}); e.dispatchEvent(new Event(e.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true })); e.blur(); return null; })()`); await sleep(800); };
    const copy = () => js("(() => { const c = window.wrizoPublish.copy('time', 'text', null); return c ? c.plain : ''; })()");
    const openTools = async () => {
      //> if (!(await js("document.querySelector('.wz-sliver')?.getAttribute('data-open') === 'true'"))) { await js("document.querySelector('.wz-sliver-grip')?.click(); null"); await sleep(700); }
      //> await js("document.getElementById('wz-sliver-tab-parts')?.click(); null"); await sleep(900);
      // SUPERSEDED (FIX, Dec 25; the Edge: a press on the open menu's own tab shuts it): the menu is opened at its tab by the helper every check uses now; the old line stands above
      await menuAt(app, 'left', 'parts');
    };
    await app.emulateDpr(1, 1920, 1080);
    await app.goto('/');
    await js("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-intake','0'); localStorage.setItem('wrizo-splash-hold','50'); null");
    await app.reload();
    await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && typeof window.wrizoCreateBinder === 'function' && typeof window.wrizoCreateDrawer === 'function' && !!window.wrizoTheme && !!window.wrizoPublish", { label: 'the seams', timeout: 30000 });
    await js(`(() => { const W = window; const d = W.wrizoCreateDrawer('Salt Road'); const p = W.wrizoCreateBinder('Draft One', 'book', d.id ?? d);
      const mk = (row, i) => W.wrizoCreateJournalPage({ createdAt: '2026-04-01T00:00:0' + i + '.000Z', origin: 'project', source: 'page', projectId: p.id ?? p, ...row });
      mk({ id: 'ch-1', text: 'The abbey bell rang twice.', orderIndex: 0, pageType: 'manuscript' }, 0);
      mk({ id: 'tl', pageType: 'board', text: 'Timeline', boxes: ${J(BOARD)} }, 1);
      W.wrizoPatchEntry('ch-1', { orderIndex: 0, pageSettings: { name: 'The Ninth Berth' } }); W.wrizoFlushNow(); return true; })()`);
    await js("window.wrizoTheme.set('machina'); localStorage.setItem('wrizo-mode-page-ch-1', 'drafting'); location.hash = '#/page/ch-1'; null");
    await app.reload();
    await app.waitFor("!!document.querySelector('[contenteditable=\"true\"]') && !document.querySelector('.wz-splash')", { label: 'her page', timeout: 25000 }).catch(() => {}); await sleep(1300);
    await openTools();
    await press('.wz-sliver [data-doc-menu-item="special"]');
    const offer = await js("(() => { const b = document.querySelector('[data-world-pick=\"timeline\"]'); return b ? [b.textContent.trim(), !!document.querySelector('[data-world-head]')] : null; })()");
    ok('P1 Special Sections offers Timeline under From Your World, with its twelve events', !!offer && /Timeline/.test(offer[0]) && /12 Events/.test(offer[0]) && offer[1], offer);
    await press('[data-world-pick="timeline"]');
    await sleep(1200);
    const id = await js("window.wrizoFlushNow(); (JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((e) => e.pageSettings?.builds?.kind === 'timeline') || {}).id || null");
    await js(`location.hash = '#/page/${id}'; null`); await sleep(1500);
    await openTools();
    await js(`window.__tlid = ${J(id)}; null`);
    const readStored = async () => { await js('window.wrizoFlushNow(); null'); return js("JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((e) => e.id === window.__tlid)"); };
    const out = () => js("(() => { const c = window.wrizoPublish.copy(window.__tlid, 'text', null); return c ? c.plain : ''; })()");
    const first = { page: await js(ON_PAGE), shows: await js(SHOWS), out: await out() };
    await shot('timeline-added');
    ok('P2 just added: no events, a grey line; all twelve listed and off; nothing of them goes out', !!first.page && first.page.rows.length === 0 && /No Events Yet/.test(first.page.none) && !!first.shows && first.shows.title === 'Timeline' && first.shows.from === 'Timeline' && first.shows.builds && first.shows.count === '12' && first.shows.rows.length === 12 && first.shows.rows.every((r) => !r[1]) && !/Event number|Ledger 371|No Events Yet/.test(first.out), first);
    await hover('.wz-sliver [data-shows-card="e4"]');
    await press('.wz-sliver [data-shows-card="e4"] [data-shows-upto]');
    const four = { page: await js(ON_PAGE), out: await out(), text: await js("document.querySelector('[data-built-list]')?.textContent || ''") };
    ok('P3 OP9: Up to Here on the fourth shows four, each with its When and first line, in her order; nothing of the other eight', !!four.page && J(four.page.rows) === J([0, 1, 2, 3].map((i) => [YEARS[i], `Event number ${i + 1}`, ''])) && four.page.none === '' && !/number (5|6|7|8|9|10|11|12)\b|Ledger 391|\.\.\.|…/.test(four.text) && /Event number 4/.test(four.out) && !/Event number (5|6|7|8|9|10|11|12)\b|Ledger 391|What came of/.test(four.out), four);
    await set('.wz-sliver [data-shows-headline]', 'A ledger is begun each spring.');
    const headed = { page: await js(ON_PAGE), out: await out() };
    ok('P4 her line at its head stands on the page and goes out', headed.page?.head === 'A ledger is begun each spring.' && headed.out.includes('A ledger is begun each spring.'), headed);
    await press('.wz-sliver [data-shows-words]');
    const worded = await js(ON_PAGE);
    await shot('timeline-words');
    ok('P5 Words: each let-in event\'s other words join it', !!worded && worded.rows.length === 4 && worded.rows.every((r, i) => r[2] === `What came of number ${i + 1}.`), worded);
    const before = J(worded);
    const moved = { ...TWELVE[1], fields: { when: 'Ledger 500' } };
    const fresh = event('n1', 30, 'A new thing\nNot yet let in.', 'Ledger 377');
    await js(`window.wrizoPatchEntry('tl', { boxes: ${J([def, TWELVE[0], fresh, TWELVE[2], TWELVE[3], moved, ...TWELVE.slice(4)])} }); window.wrizoFlushNow(); null`);
    await sleep(900);
    const after = { page: await js(ON_PAGE), shows: await js(SHOWS) };
    // SUCCESSOR (FIX, Jan 1: what she calls a card is a Note). The old line:
    //> ok('P6 OP10: the Page is as it was; What Shows says what changed; the new one waits', J(after.page) === before && !!after.shows && after.shows.count === '13' && /Card Changed|Moved/.test(after.shows.rows.find((r) => r[0] === 'e2')?.[2] || '') && after.shows.rows.filter((r) => r[2]).length === 1 && after.shows.rows.find((r) => r[0] === 'n1')?.[1] === false, after);
    ok('P6 OP10: the Page is as it was; What Shows says what changed; the new one waits', J(after.page) === before && !!after.shows && after.shows.count === '13' && /Note Changed|Moved/.test(after.shows.rows.find((r) => r[0] === 'e2')?.[2] || '') && after.shows.rows.filter((r) => r[2]).length === 1 && after.shows.rows.find((r) => r[0] === 'n1')?.[1] === false, after);
    await press('.wz-sliver [data-shows-card="e2"] [data-shows-take]');
    const took = await js(ON_PAGE);
    ok('P7 Take It: the new When, at its new place', !!took && J(took.rows.map((r) => [r[0], r[1]])) === J([[YEARS[0], 'Event number 1'], [YEARS[2], 'Event number 3'], [YEARS[3], 'Event number 4'], ['Ledger 500', 'Event number 2']]), took);
    await press('.wz-sliver [data-shows-card="e3"] input');
    const less = { page: await js(ON_PAGE), out: await out() };
    ok('P8 a tick takes one off and leaves no trace', J(less.page?.rows.map((r) => r[1])) === J(['Event number 1', 'Event number 4', 'Event number 2']) && !/number 3\b/.test(less.out), less);
    const kept = await readStored();
    const count = await js("window.wrizoPublish.read(window.__tlid).parts.find((p) => p.id === window.__tlid).words");
    ok('P9 nothing is written in the Section but her presses, and none of it is counted', !!kept && kept.text === '' && kept.pageSettings.builds.kind === 'timeline' && kept.pageSettings.builds.cards.e3.who.in === false && kept.pageSettings.builds.cards.e2.held.when.mine === 'Ledger 500' && !('all' in kept.pageSettings.builds) && count === 0, [kept?.text, kept?.pageSettings?.builds, count]);
    for (const theme of ['machina', 'plateau', 'flux', 'nomad']) {
      await js(`window.wrizoTheme.set('${theme}'); null`); await sleep(1500);
      if (theme === 'nomad') { await app.keyCombo('[', { ctrl: true }); await sleep(900); await js("document.getElementById('wz-sliver-tab-parts')?.click(); null"); await sleep(900); } else await openTools();
      await shot(`timeline-${theme}`);
    }
    await js("window.wrizoTheme.set('machina'); null"); await sleep(1200);
    const shown = await js(ON_PAGE);
    await press('[data-built-edit]');
    await sleep(1200);
    const own = await readStored();
    const words = own?.text || '';
    ok('P10 Edit It Yourself: what showed became her words, and nothing more', !!shown && /A ledger is begun each spring\./.test(words) && /Ledger 500/.test(words) && /Event number 4/.test(words) && !/number 3\b|number (5|6|7|8|9|10|11|12)\b|A new thing/.test(words) && own.pageSettings.builds.own.v === true, words);
  });
} catch (e) { ok('the walk finished', false, e && e.stack ? e.stack.split('\n').slice(0, 4).join(' | ') : String(e)); }
const passed = checks.filter(Boolean).length;
console.log(passed === checks.length && checks.length === EXPECTED ? `\nWORLD-TIMELINE-DEC24 VERIFY: PASS (${checks.length} checks)` : `\nWORLD-TIMELINE-DEC24 VERIFY: FAIL - ${checks.length - passed}/${checks.length} failed (of ${EXPECTED})`);
process.exit(passed === checks.length && checks.length === EXPECTED ? 0 : 1);
