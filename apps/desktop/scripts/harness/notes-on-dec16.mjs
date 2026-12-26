// INK: TAGS AND FINDING NOTES ARE ON FOR EVERYONE (Nick's standing rule, Dec 16, 6:18 pm; Fable's order, 6:29 pm). Machina, a device that was never given a switch. Red first.
//
//   D1  no switch in the address, nothing kept on the device: a tag draws as a chip and a "[ ]" line as a box
//   D2  ...the Board has its filter's funnel, in reach
//   D3  ...Search has its Tags tab
//   D4  ...and a tag's own address shows its Cards
//   O1  ?notes=0 turns all of it off
//   O2  ...and the device keeps it off at the next load, with no switch in the address
//   O3  ?notes=1 turns it on again, and it stays on at the next load with no switch in the address
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
import { openTags } from './find-box/doors.mjs';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${JSON.stringify(got)}`}`); };

const AT = '2026-04-01T00:00:00.000Z';
const card = (id, text, x, y) => ({ id, kind: 'text', text, x, y, w: 0.22, h: 0.12, z: 0 });
const CARDS = [card('n-a', 'at the gate #odren', 0.04, 0.08), card('n-b', '[ ] call the guild', 0.4, 0.08)];

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const open = async (ask, hash = '/page/n-board') => {
      await ev(`history.replaceState(null, '', '/?reorg=1${ask}#${hash}'); null`);
      await app.reload();
      await app.waitFor("!document.querySelector('.wz-splash')", { label: 'the app', timeout: 20000 });
      if (hash === '/page/n-board') await app.waitFor("document.querySelectorAll('.board-canvas .board-box[data-box-id] .board-text').length >= 2", { label: 'the Board', timeout: 20000 });
      await sleep(1500);
    };
    // SUPERSEDED (Dec 25, piece H: no funnel stands until she asks; the filter is Filter Cards, under More), verbatim:
    //> const drawn = () => ev(`(() => {
    const drawn = async () => {
      await ev("document.querySelector('[data-board-more]')?.click(); null"); await sleep(400);
      const got = await ev(`(() => {
      // SUPERSEDED (Dec 25, piece H: no funnel stands until she asks; the filter is Filter Cards, under More), verbatim:
      //> const f = document.querySelector('[data-filter-funnel]');
      const f = document.querySelector('[data-board-filter-door]');
      let reach = false;
      if (f) { const r = f.getBoundingClientRect(); const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); reach = r.width > 0 && !!hit && (hit === f || f.contains(hit)); }
      return { theme: localStorage.getItem('wrizo-theme'), kept: localStorage.getItem('wrizo-notes'), search: location.search, chips: document.querySelectorAll('.board-canvas [data-box-id="n-a"] .wz-tag').length, boxes: document.querySelectorAll('.board-canvas [data-box-id="n-b"] .wz-tick-box').length, funnel: !!f, reach };
    })()`);
      await ev("document.querySelector('[data-board-more][aria-expanded=\"true\"]')?.click(); null"); await sleep(200);
      return got;
    };
    const press = async (sel) => {
      const at = await ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; const r = e.getBoundingClientRect(); if (!r.width) return null; const x = r.left + r.width / 2, y = r.top + r.height / 2; const hit = document.elementFromPoint(x, y); return hit && (hit === e || e.contains(hit)) ? { x, y } : null; })()`);
      if (!at) return false;
      for (const t of ['mousePressed', 'mouseReleased']) await app.cdp('Input.dispatchMouseEvent', { type: t, x: at.x, y: at.y, button: 'left', clickCount: 1 });
      await sleep(700);
      return true;
    };

    await app.emulateDpr(1, 1366, 768);
    await app.goto('/');
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-theme','machina'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-version','5'); null");
    await app.reload();
    await app.waitFor("typeof window.wrizoApplyRemoteBoard === 'function'", { label: 'the seams', timeout: 20000 });
    await ev(`window.wrizoApplyRemoteBoard(${J({ id: 'n-board', text: 'Notes board', pageType: 'board', projectId: null, source: 'page', origin: 'loose', createdAt: AT, updatedAt: AT, boxes: CARDS })}); window.wrizoCreateJournalPage({ id: 'n-page', text: 'Chapter one.', createdAt: ${J(AT)}, source: 'page', origin: 'loose' }); window.wrizoFlushNow(); null`);

    await open('');
    const d = await drawn();
    const bare = d.theme === 'machina' && !d.search.includes('notes') && d.kept === null;
    ok('D1 no switch, nothing kept: a tag draws as a chip and a "[ ]" line as a box', bare && d.chips > 0 && d.boxes === 1, d);
    ok('D2 the Board has its filter\'s funnel, in reach', bare && d.funnel && d.reach, d);

    await open('', '/page/n-page');
    // PARKED (EXPORT; piece J, Dec 25: the top row's Search opens the box, "Find or Do"; the Search panel opens now only from the box's "Find and Replace"). As the lines stood, verbatim:
    //   const searchOpened = await press('[data-top-search]');
    // PARKED (EXPORT, Dec 25: the box has its own Tags line now (Fable, Dec 25, 5:13 am)). As it stood, verbatim:
    //   const searchOpened = await findAndReplace(app, { replace: false, press });
    const searchOpened = await openTags(app, { press });
    const tab = await press('[data-search-menu] [data-search-tags]');
    const row = await ev("!!document.querySelector('[data-tag-row=\"odren\"]')");
    ok('D3 Search has its Tags tab, and it lists her tag', searchOpened && tab && row, { searchOpened, tab, row });

    await open('', '/tags/odren');
    const view = await ev("({ tag: document.querySelector('[data-tag-view]')?.dataset.tagView ?? null, cards: [...document.querySelectorAll('[data-view-card]')].map((c) => c.dataset.viewCard) })");
    ok('D4 a tag\'s own address shows its Cards', view.tag === 'odren' && J(view.cards) === J(['n-a']), view);

    await open('&notes=0');
    const off = await drawn();
    ok('O1 ?notes=0: no chip, no box, no funnel', off.chips === 0 && off.boxes === 0 && !off.funnel, off);
    await open('');
    const still = await drawn();
    ok('O2 the device keeps it off at the next load', !still.search.includes('notes') && still.kept === '0' && still.chips === 0 && still.boxes === 0 && !still.funnel, still);

    await open('&notes=1');
    const on = await drawn();
    await open('');
    const later = await drawn();
    ok('O3 ?notes=1 turns it on again, and it stays on', on.chips > 0 && on.boxes === 1 && on.funnel && !later.search.includes('notes') && later.chips > 0 && later.boxes === 1 && later.funnel, { on, later });
  });
} catch (e) {
  fails += 1;
  console.log(`HARNESS ERROR ${e && e.stack ? e.stack : e}`);
}
const EXPECTED = 7;
const pass = count === EXPECTED && fails === 0;
console.log(pass ? `\nNOTES-ON-DEC16 VERIFY: PASS (${count} checks)` : `\nNOTES-ON-DEC16 VERIFY: FAIL - ${fails}/${count} failed${count === EXPECTED ? '' : ` (expected ${EXPECTED} checks)`}`);
process.exit(pass ? 0 : 1);
