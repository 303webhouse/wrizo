// A FILTER ON A BOARD (the notes build brief, T5; behind ?notes=1, Machina; Fable's GO, Dec 9, 4:03 pm: colour and "no words yet" first, the tag field when T1 is named - it is: TRUST's T1, Dec 9, 8:21 pm). Read live with a real pointer at 1366x768:
//   F1  the switch off: no funnel, nothing dimmed. The switch on, the row shut: every Card and the Board's own rect are where they were
//   F2  the row opens above the Board and moves nothing; a colour, two colours, "no words yet", and both together dim exactly the others, and no Card moves
//   F3  Only Matches gathers the matches for looking (a drag and Delete there change nothing); shutting the row puts the Board back: rects, the stored Board byte for byte, nothing queued to sync
//   F4  a Card that dims loses its selection, and Delete takes no dimmed Card (the same key on a matching Card still asks)
//   F5  a dimmed Card still opens          F6  the Walk steps over dimmed Cards          F7  Arbor and Flux draw nothing, switch on          F8  the row is in reach at 1920
//   F9  the Storyboard and the Outline wear the same dim mark
//   G1-G10 THE TAG FIELD (on a second Board): a Board whose Cards say no tag has no tag button; its list is this Board's tags, most used first, a ported Card not counted; a tag dims exactly the Cards that do not
//       say it (case, and the backslash typing stores, both read by TRUST's one reader); two tags: either; a tag and a colour: both; the chip takes it out; typing narrows, Enter picks, Escape shuts the list alone;
//       the field's keys never touch the Board; the Walk follows; nothing is saved
//   F10 in Only Matches a tick box ticks as it does on the Board: a press, Space, Enter and Ctrl+Z, and never opens the Card
//   G11 the list and the chip spell a tag as her other surfaces do (herTags()), not as this Board's first Card does
//   P   every icon names itself in the pop-up; the six colours are named by the letter each draws, none by a view's name; the chip's act is "Clear Tag Filter"
//   M2, M3 (mutants, asserted landed): the dim mark taken off one Card, and one stored place moved: F2's and F3's reads go red
// Run (from apps/desktop; the Actions harness, or a box turn):  node scripts/harness/board-filter-t5.mjs
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
const FRAMES = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'board-filter-t5');
fs.mkdirSync(FRAMES, { recursive: true });

let fails = 0, count = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass ? '' : `  -- ${J(got)}`}`); };

const ALL = ['c1', 'c2', 'c3', 'c4', 'c5', 'c6'];
const PROBE = `(() => {
  const R = (el) => { if (!el) return null; const r = el.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)]; };
  const cards = {}; for (const el of document.querySelectorAll('.board-canvas [data-box-id]')) cards[el.getAttribute('data-box-id')] = { rect: R(el), out: el.getAttribute('data-filtered-out') === 'true', selected: el.getAttribute('data-selected') === 'true', opacity: Number(getComputedStyle(el).opacity) };
  const row = document.querySelector('.board-filter[data-open="true"]');
  const controls = row ? [...row.querySelectorAll('button')].map((b) => { const r = b.getBoundingClientRect(); const h = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !!h && (h === b || b.contains(h)); }) : [];
  return { theme: document.documentElement.getAttribute('data-theme'), cards, board: R(document.querySelector('.board-area')), funnel: !!document.querySelector('[data-filter-funnel]'), row: R(row), controls,
    count: document.querySelector('.board-filter-count')?.textContent || null, gather: document.querySelector('[data-board-gather]') ? [...document.querySelectorAll('[data-gather-id]')].map((e) => e.getAttribute('data-gather-id')).sort() : null,
    popup: !!document.querySelector('.board-popup'), ask: !!document.querySelector('.wz-delete-dialog') };
})()`;
const STORED = `(() => { window.wrizoFlushNow(); const all = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]'); const e = all.find((x) => x.id === 'flt-board'); return { row: e ? JSON.stringify(e) : null, dirty: localStorage.getItem('writer-studio-dirty-v1') }; })()`;

const rects = (m) => J(ALL.map((id) => m.cards[id]?.rect ?? null));
const dimmedAre = (m, ids) => J(ALL.filter((id) => m.cards[id]?.out)) === J(ids) && ALL.every((id) => !!m.cards[id] && (m.cards[id].out ? m.cards[id].opacity < 0.5 : m.cards[id].opacity === 1));

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const S = () => ev(PROBE);
  const at = (sel) => ev(`(() => { const b = document.querySelector(${J(sel)}); if (!b) return null; const r = b.getBoundingClientRect(); const x = r.left + r.width / 2, y = r.top + r.height / 2; const h = document.elementFromPoint(x, y); return h && (h === b || b.contains(h)) ? { x, y } : null; })()`);
  const press = async (sel, wait = 500) => {
    const p = await at(sel);
    if (!p) return false;
    await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y);
    await sleep(wait);
    return true;
  };
  const card = (id) => `.board-canvas [data-box-id="${id}"]`;
  const colour = (s) => press(`[data-filter-colour="${s}"]`);
  const noWords = () => press('[data-filter-nowords]');
  // a view's word in the row, or under More
  const toView = async (v) => ((await at(`[data-board-mode-tab="${v}"]`)) ? press(`[data-board-mode-tab="${v}"]`, 1200) : (await press('[data-board-more]', 400)) && press(`[data-board-more-menu] [data-view="${v}"]`, 1200));
  // SUPERSEDED (Dec 25, piece H (Fable, 1:15 and 4:00 am): a Board's views are words, its other views, its page door and its filter stand under More), verbatim:
  //> const funnel = () => press('[data-filter-funnel]');
  // the funnel stands only while the row is open; shut, she asks for it by Filter Cards under More
  const funnel = async () => ((await at('[data-filter-funnel]')) ? press('[data-filter-funnel]') : (await press('[data-board-more]', 300)) && press('[data-board-filter-door]'));
  const offered = async () => { await press('[data-board-more]', 300); const got = await ev("!!document.querySelector('[data-board-filter-door]')"); await app.key('Escape'); await sleep(300); return got; };
  const enter = async () => {
    await ev("location.hash = '#/'"); await sleep(500);
    await ev("location.hash = '#/page/flt-board'");
    await app.waitFor("!!document.querySelector('.board-canvas [data-box-id=\"c6\"]') || !!document.querySelector('[data-walk]')", { label: 'the Board', timeout: 12000 }).catch(() => {});
    await sleep(1800);
  };
  const shot = async (name) => fs.writeFileSync(path.join(FRAMES, `${name}.png`), Buffer.from(await app.screenshot(), 'base64'));
  const wear = async (theme, on) => {
    await ev("location.hash = '#/'"); await sleep(400);
    // PARKED (Dec 16: Nick's standing rule, the notes switch is on by default), the old line verbatim:
    //   await ev(`localStorage.setItem('wrizo-theme', '${theme}'); ${on ? "localStorage.setItem('wrizo-notes', '1')" : "localStorage.removeItem('wrizo-notes')"}; null`);
    // SUCCESSOR (off is asked for now):
    await ev(`localStorage.setItem('wrizo-theme', '${theme}'); localStorage.setItem('wrizo-notes', '${on ? '1' : '0'}'); null`);
    await app.reload();
    await app.waitFor("!document.querySelector('.wz-splash') && typeof window.wrizoCreateJournalPage === 'function'", { label: 'splash gone', timeout: 20000 }).catch(() => {});
  };

  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); null");
  await app.reload();
  await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 20000 });
  await wear('machina', false);
  const box = (id, text, x, y, more = '') => `{ id: '${id}', kind: 'text', text: '${text}', x: ${x}, y: ${y}, w: 0.2, h: 0.14, z: ${Number(id.slice(1))}${more} }`;
  await ev("window.wrizoCreateJournalPage({ id: 'flt-page', text: 'The ferry house' }); null");
  await ev(`window.wrizoCreateJournalPage({ id: 'flt-board', text: 'The Crossing', pageType: 'board', boxes: [
    ${box('c1', 'Low water', 0.04, 0.05, ", color: 'c'")}, ${box('c2', '', 0.3, 0.05)}, ${box('c3', 'The road', 0.56, 0.05, ", color: 'd'")},
    ${box('c4', '', 0.04, 0.25, ", color: 'c'")}, { id: 'c5', kind: 'page-pin', entryId: 'flt-page', x: 0.3, y: 0.25, w: 0.2, h: 0.14, z: 5 }, ${box('c6', 'The inn', 0.56, 0.25)}] }); null`);

  await enter();
  const off = await S();
  ok('F1 the switch off: no funnel, no row, nothing dimmed, nothing gathered', off.theme === 'machina' && !off.funnel && !off.row && off.gather === null && ALL.every((id) => off.cards[id] && !off.cards[id].out), off);

  await wear('machina', true);
  await enter();
  const on = await S();
  // SUPERSEDED (Dec 25, piece H (Fable, 1:15 and 4:00 am): a Board's views are words, its other views, its page door and its filter stand under More), verbatim:
  //> ok('F1 the switch on, the row shut: the funnel stands and every Card and the Board are where they were', on.funnel && !on.row && rects(on) === rects(off) && J(on.board) === J(off.board), { off: rects(off), on: rects(on), board: [off.board, on.board] });
  const inMore = await offered();
  ok('F1 [successor] the switch on, the row shut: no funnel stands, Filter Cards is under More, and every Card and the Board are where they were', !on.funnel && !on.row && inMore && rects(on) === rects(off) && J(on.board) === J(off.board), { inMore, off: rects(off), on: rects(on), board: [off.board, on.board] });

  const opened = await funnel();
  const open = await S();
  await shot('row-open');
  ok('F2 the row opens above the Board, every control in reach, and nothing moves', opened && !!open.row && open.row[1] >= 0 && open.row[1] + open.row[3] <= open.board[1] && open.controls.length >= 9 && open.controls.every(Boolean) && rects(open) === rects(off) && J(open.board) === J(off.board),
    { opened, row: open.row, board: open.board, controls: open.controls, moved: rects(open) !== rects(off) });

  const p1 = await colour('c');
  const one = await S();
  await shot('colour');
  // SUCCESSOR (FIX, Jan 1: L137 calls a Card a Note). The old line:
  //> ok('F2 a colour dims exactly the others; nothing moves; the count reads 2 of 6 Cards', p1 && dimmedAre(one, ['c2', 'c3', 'c5', 'c6']) && rects(one) === rects(off) && one.count === '2 of 6 Cards', { p1, one });
  ok('F2 a colour dims exactly the others; nothing moves; the count reads 2 of 6 Notes', p1 && dimmedAre(one, ['c2', 'c3', 'c5', 'c6']) && rects(one) === rects(off) && one.count === '2 of 6 Notes', { p1, one });
  const p2 = await colour('d');
  const two = await S();
  // SUCCESSOR (FIX, Jan 1: L137 calls a Card a Note). The old line:
  //> ok('F2 a second colour: either one matches', p2 && dimmedAre(two, ['c2', 'c5', 'c6']) && rects(two) === rects(off) && two.count === '3 of 6 Cards', { p2, two });
  ok('F2 a second colour: either one matches', p2 && dimmedAre(two, ['c2', 'c5', 'c6']) && rects(two) === rects(off) && two.count === '3 of 6 Notes', { p2, two });
  await colour('c'); await colour('d');
  const p3 = await noWords();
  const bare = await S();
  ok('F2 "no words yet": only the Cards with no words stay lit (a Page card dims)', p3 && dimmedAre(bare, ['c1', 'c3', 'c5', 'c6']) && rects(bare) === rects(off), { p3, bare });
  await colour('c');
  const both = await S();
  // SUCCESSOR (FIX, Jan 1: L137 calls a Card a Note). The old line:
  //> ok('F2 a colour and "no words yet" together: both must hold', dimmedAre(both, ['c1', 'c2', 'c3', 'c5', 'c6']) && both.count === '1 of 6 Cards', both);
  ok('F2 a colour and "no words yet" together: both must hold', dimmedAre(both, ['c1', 'c2', 'c3', 'c5', 'c6']) && both.count === '1 of 6 Notes', both);
  const landed = await ev(`(() => { const el = document.querySelector(${J(card('c3'))}); const was = el?.getAttribute('data-filtered-out'); el?.removeAttribute('data-filtered-out'); return was === 'true'; })()`);
  const mutant = await S();
  ok('M2 (mutant) the dim mark taken off one Card: the dim read goes red', landed && !dimmedAre(mutant, ['c1', 'c2', 'c3', 'c5', 'c6']), { landed, mutant });

  // F4: selection and Delete
  await enter();
  await press(card('c3'));
  const chosen = await S();
  await funnel(); await colour('c');
  const lost = await S();
  ok('F4 a selected Card that dims loses its selection', chosen.cards.c3.selected && lost.cards.c3.out && !lost.cards.c3.selected, { chosen: chosen.cards.c3, lost: lost.cards.c3 });
  const before = await ev(STORED);
  await press(card('c3'));
  await app.key('Delete'); await sleep(600);
  const spared = await S();
  const kept = await ev(STORED);
  ok('F4 a dimmed Card pressed, then Delete: nothing is asked and the Card stands', !spared.ask && !!spared.cards.c3 && kept.row === before.row, { ask: spared.ask, c3: spared.cards.c3 });
  await press(card('c1'));
  await app.key('Delete'); await sleep(600);
  const asked = await S();
  await app.key('Escape'); await sleep(500);
  const quiet = await S();
  ok('F4 (control) the same key on a matching Card still asks', asked.ask && !quiet.ask && !!quiet.cards.c1, { asked: asked.ask, quiet: quiet.ask });

  // F5: a dimmed Card opens
  const p = await at(card('c6'));
  if (p) { await app.doubleClick(p.x, p.y); await sleep(900); }
  const inside = await S();
  await press('.board-popup-close', 900);
  const shut = await S();
  ok('F5 a dimmed Card still opens on a double press', !!p && inside.popup && !shut.popup && shut.cards.c6.out, { p, inside: inside.popup, shut: shut.popup });

  // F3: Only Matches, then shut
  await enter();
  await sleep(600);
  const home = await S();
  const stored = await ev(STORED);
  await funnel(); await colour('c');
  const picked = await press('[data-filter-view="only"]', 800);
  const gathered = await S();
  await shot('only-matches');
  // nothing of the Board shows through the gathered layer (a Card's own stacking can be any height), and a gathered Card wears the paper it wears on the Board
  const through = await ev(`[...document.querySelectorAll('.board-canvas [data-box-id]')].filter((e) => { const r = e.getBoundingClientRect(); const h = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !h?.closest('[data-board-gather]'); }).map((e) => e.getAttribute('data-box-id'))`);
  const paper = await ev(`['[data-box-id="c1"]', '[data-gather-id="c1"]'].map((sel) => { const b = document.querySelector(sel); if (!b) return null; return [b, b.querySelector('.board-text')].map((e) => e ? getComputedStyle(e).backgroundColor + '/' + getComputedStyle(e).color : null).join(' '); })`);
  ok('F3 the gathered layer hides the whole Board, and a gathered Card wears its own paper and ink', Array.isArray(through) && through.length === 0 && !!paper[0] && paper[0] === paper[1], { through, paper });
  const g = await at('[data-gather-id="c1"]');
  if (g) { await app.mouseMove(g.x, g.y); await app.mouseDown(g.x, g.y); await app.mouseMove(g.x + 140, g.y + 90); await app.mouseUp(g.x + 140, g.y + 90); await sleep(500); }
  await app.key('Delete'); await sleep(600);
  const still = await S();
  ok('F3 Only Matches gathers the matches; a drag and Delete there change nothing', picked && J(gathered.gather) === J(['c1', 'c4']) && !!g && J(still.gather) === J(['c1', 'c4']) && !still.ask, { picked, gathered: gathered.gather, g, still: still.gather, ask: still.ask });
  const left = await press('[data-filter-close]', 800);
  const back = await S();
  const storedAfter = await ev(STORED);
  const sameStore = (a, b) => !!a.row && a.row === b.row && a.dirty === b.dirty;
  ok('F3 the row shut: every Card is back, the stored Board is byte for byte the same, nothing new is queued to sync', left && !back.row && back.gather === null && rects(back) === rects(home) && ALL.every((id) => !back.cards[id].out) && sameStore(stored, storedAfter),
    { left, moved: rects(back) !== rects(home), row: stored.row === storedAfter.row, dirty: [stored.dirty, storedAfter.dirty] });
  const moved = await ev(`(() => { const all = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]'); const e = all.find((x) => x.id === 'flt-board'); if (!e) return false; const boxes = e.boxes.map((b) => b.id === 'c1' ? { ...b, x: b.x + 0.01 } : b); return !!window.wrizoPatchEntry('flt-board', { boxes }); })()`);
  ok('M3 (mutant) one stored place moved: the stored read goes red', moved && !sameStore(stored, await ev(STORED)), { moved });

  // F6: the Walk
  const steps = async () => {
    const seen = [];
    for (let i = 0; i < 8; i += 1) {
      seen.push(await ev("document.querySelector('.walk-card')?.textContent ?? null"));
      if (await ev("document.querySelector('.walk-nav[data-dir=\"next\"]')?.getAttribute('aria-disabled') !== 'false'")) break;
      await ev("document.querySelector('.walk-nav[data-dir=\"next\"]').click()"); await sleep(600);
    }
    return seen;
  };
  await enter();
  // SUPERSEDED (Dec 25, piece H: the Walk and the Outline stand under More), verbatim:
  //> await press('[data-board-mode-tab="walk"]', 1200);
  await toView('walk');
  const whole = await steps();
  await funnel(); await colour('c'); await sleep(600);
  const walked = await steps();
  ok('F6 the Walk steps over dimmed Cards', whole.length > 2 && walked.length === 2 && String(walked[0]).toLowerCase().includes('low water') && !walked.some((x) => ['the road', 'the inn'].includes(String(x).toLowerCase())), { whole, walked });
  await press('[data-filter-close]', 600);
  // F9: the Storyboard and the Outline wear the same mark; Only Matches is the Open view's alone
  for (const [view, mark] of [['storyboard', 'data-sb-card'], ['outline', 'data-outline-row']]) {
    // SUPERSEDED (Dec 25, piece H: the Walk and the Outline stand under More), verbatim:
    //> await press(`[data-board-mode-tab="${view}"]`, 1200);
    await toView(view);
    const had = await funnel(); await colour('c');
    const read = await ev(`(() => ({ all: [...document.querySelectorAll('[${mark}]')].map((e) => e.getAttribute('${mark}')).sort(), out: [...document.querySelectorAll('[${mark}][data-filtered-out="true"]')].map((e) => e.getAttribute('${mark}')).sort(), faint: [...document.querySelectorAll('[${mark}][data-filtered-out="true"]')].every((e) => [e, ...e.children].some((k) => Number(getComputedStyle(k).opacity) < 0.5)), only: !!document.querySelector('[data-filter-view="only"]') }))()`);
    ok(`F9 the ${view}: exactly the others are dimmed, and Only Matches is not offered`, had && read.all.length >= 5 && J(read.out) === J(read.all.filter((id) => id !== 'c1' && id !== 'c4')) && read.faint && !read.only, { had, read });
    await press('[data-filter-close]', 600);
  }
  await press('[data-board-mode-tab="open"]', 1200);

  // THE TAG FIELD (G1-G10), on a Board of its own so the checks above stand as they were
  const TAGGED = ['t1', 't2', 't3', 't4', 't5', 't6'];
  const tagCard = (id, text, x, y, more = {}) => ({ id, kind: 'text', text, x, y, w: 0.2, h: 0.14, z: Number(id.slice(1)), ...more });
  await ev(`window.wrizoCreateJournalPage(${J({ id: 'flt-tags', text: 'The Gate', pageType: 'board', boxes: [
    tagCard('t1', 'Low water #ch3', 0.04, 0.05, { color: 'c' }), tagCard('t2', 'Corrow #ch3 #place/gate', 0.3, 0.05), tagCard('t3', 'The road #road', 0.56, 0.05, { color: 'd' }),
    tagCard('t4', '', 0.04, 0.25, { color: 'c' }), tagCard('t5', 'Copied #ch3 #ported', 0.3, 0.25, { sourceEntryId: 'flt-page' }), tagCard('t6', '\\#CH3 the inn', 0.56, 0.25)] })}); null`);
  // her other Board says "#ch3" twice more, so her own spelling of that tag is "ch3" whether it is counted by the Board last changed or by the most Cards
  await ev(`window.wrizoCreateJournalPage(${J({ id: 'flt-other', text: 'The Inn', pageType: 'board', boxes: [tagCard('o1', 'one #ch3', 0.04, 0.05), tagCard('o2', 'two #ch3', 0.3, 0.05)] })}); null`);
  const enterTags = async () => {
    await ev("location.hash = '#/'"); await sleep(500);
    await ev("location.hash = '#/page/flt-tags'");
    await app.waitFor("!!document.querySelector('.board-canvas [data-box-id=\"t6\"]')", { label: 'the tagged Board', timeout: 12000 }).catch(() => {});
    await sleep(1800);
  };
  const T = () => ev(`(() => {
    const R = (el) => { const r = el.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)]; };
    const reach = (b) => { const r = b.getBoundingClientRect(); const h = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !!h && (h === b || b.contains(h)); };
    const cards = [...document.querySelectorAll('.board-canvas [data-box-id]')];
    const list = document.querySelector('[data-filter-tags]');
    return { out: cards.filter((e) => e.getAttribute('data-filtered-out') === 'true').map((e) => e.getAttribute('data-box-id')).sort(), rects: JSON.stringify(cards.map((e) => [e.getAttribute('data-box-id'), R(e)]).sort()), n: cards.length,
      row: !!document.querySelector('.board-filter[data-open="true"]'), add: !!document.querySelector('[data-filter-tag-add]'), chips: [...document.querySelectorAll('[data-filter-tag-chip]')].map((e) => e.textContent.trim()),
      list: list ? [...list.querySelectorAll('[data-filter-tag]')].map((e) => e.getAttribute('data-filter-tag') + ':' + e.getAttribute('data-count')) : null, reach: list ? [...list.querySelectorAll('input, button')].every(reach) : false,
      count: document.querySelector('.board-filter-count')?.textContent || null, ask: !!document.querySelector('.wz-delete-dialog') };
  })()`);
  const addTag = async (key) => { const a = await press('[data-filter-tag-add]'); return a && press(`[data-filter-tag="${key}"]`); };
  const storedTags = () => ev(`(() => { window.wrizoFlushNow(); const e = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === 'flt-tags'); return { row: e ? JSON.stringify(e) : null, dirty: localStorage.getItem('writer-studio-dirty-v1') }; })()`);

  await enter();
  await funnel();
  const none = await T();
  await enterTags();
  await sleep(600);
  const plain = await T();
  const saved = await storedTags();
  await funnel();
  const has = await T();
  ok('G1 a Board whose Cards say no tag has no tag button; a Board that says one has', none.row && !none.add && has.row && has.add && has.rects === plain.rects, { none: none.add, has: has.add });

  const listed = await press('[data-filter-tag-add]');
  const menu = await T();
  await shot('tag-list');
  ok("G2 the list is this Board's tags, most used first, a ported Card not counted; it is in reach and moves nothing", listed && J(menu.list) === J(['ch3:3', 'place/gate:1', 'road:1']) && menu.reach && menu.rects === plain.rects && menu.out.length === 0, { listed, menu });
  const g3 = await press('[data-filter-tag="ch3"]');
  const tagged = await T();
  await shot('tag');
  // SUCCESSOR (FIX, Jan 1: L137 calls a Card a Note). The old line:
  //> ok('G3 a tag: its chip stands, the list shuts, exactly the Cards that do not say it dim (another case and a stored backslash both read), nothing moves', g3 && J(tagged.chips) === J(['#ch3']) && tagged.list === null && J(tagged.out) === J(['t3', 't4', 't5']) && tagged.count === '3 of 6 Cards' && tagged.rects === plain.rects, { g3, tagged });
  ok('G3 a tag: its chip stands, the list shuts, exactly the Cards that do not say it dim (another case and a stored backslash both read), nothing moves', g3 && J(tagged.chips) === J(['#ch3']) && tagged.list === null && J(tagged.out) === J(['t3', 't4', 't5']) && tagged.count === '3 of 6 Notes' && tagged.rects === plain.rects, { g3, tagged });
  await press('[data-filter-tag-add]');
  const rest = await T();
  const g4 = await press('[data-filter-tag="road"]');
  const either = await T();
  // SUCCESSOR (FIX, Jan 1: L137 calls a Card a Note). The old line:
  //> ok('G4 a second tag: either one matches, and a picked tag leaves the list', g4 && J(rest.list) === J(['place/gate:1', 'road:1']) && J(either.chips) === J(['#ch3', '#road']) && J(either.out) === J(['t4', 't5']) && either.count === '4 of 6 Cards', { rest: rest.list, either });
  ok('G4 a second tag: either one matches, and a picked tag leaves the list', g4 && J(rest.list) === J(['place/gate:1', 'road:1']) && J(either.chips) === J(['#ch3', '#road']) && J(either.out) === J(['t4', 't5']) && either.count === '4 of 6 Notes', { rest: rest.list, either });
  const g5 = await press('[data-filter-tag-chip="road"]');
  const taken = await T();
  ok('G5 the chip takes its tag out', g5 && J(taken.chips) === J(['#ch3']) && J(taken.out) === J(['t3', 't4', 't5']), { g5, taken });
  await colour('c');
  const bothT = await T();
  // SUCCESSOR (FIX, Jan 1: L137 calls a Card a Note). The old line:
  //> ok('G6 a tag and a colour: both must hold', J(bothT.out) === J(['t2', 't3', 't4', 't5', 't6']) && bothT.count === '1 of 6 Cards', bothT);
  ok('G6 a tag and a colour: both must hold', J(bothT.out) === J(['t2', 't3', 't4', 't5', 't6']) && bothT.count === '1 of 6 Notes', bothT);
  await colour('c');
  await press('[data-filter-tag-chip="ch3"]');

  await press('[data-filter-tag-add]');
  await app.type('ro'); await sleep(350);
  const narrowed = await T();
  await app.key('Enter'); await sleep(500);
  const picked7 = await T();
  await press('[data-filter-tag-add]');
  await app.key('Escape'); await sleep(500);
  const escaped = await T();
  ok('G7 typing narrows the list, Enter picks the first, Escape shuts the list alone', J(narrowed.list) === J(['road:1']) && J(picked7.chips) === J(['#road']) && picked7.list === null && escaped.list === null && escaped.row && J(escaped.chips) === J(['#road']), { narrowed: narrowed.list, picked: picked7, escaped });

  await press(card('t3'));
  await press('[data-filter-tag-add]');
  await app.type('x'); await app.key('Backspace'); await app.key('Delete'); await sleep(600);
  const typedIn = await T();
  await app.key('Escape'); await sleep(400);
  ok("G8 the field's keys never touch the Board: a Card chosen, Backspace and Delete in the field ask nothing", !!typedIn.list && !typedIn.ask && typedIn.n === 6, typedIn);
  await press('[data-filter-close]', 600);
  const savedAfter = await storedTags();
  ok('G9 nothing of the tag filter is saved: the stored Board byte for byte, nothing new queued to sync', !!saved.row && saved.row === savedAfter.row && saved.dirty === savedAfter.dirty, { row: saved.row === savedAfter.row, dirty: [saved.dirty, savedAfter.dirty] });

  await enterTags();
  // SUPERSEDED (Dec 25, piece H: the Walk and the Outline stand under More), verbatim:
  //> await press('[data-board-mode-tab="walk"]', 1200);
  await toView('walk');
  await funnel(); await addTag('road'); await sleep(600);
  const onRoad = await steps();
  await press('[data-filter-tag-chip="road"]', 600); await addTag('place/gate'); await sleep(600);
  const onGate = await steps();
  ok('G10 the Walk follows the tags she changes', onRoad.length === 1 && /the road/i.test(String(onRoad[0])) && onGate.length === 1 && /corrow/i.test(String(onGate[0])), { onRoad, onGate });
  await press('[data-filter-close]', 600);
  await press('[data-board-mode-tab="open"]', 1200);

  // G11: THE LIST AND THE CHIP SPELL A TAG AS HER OTHER SURFACES DO (herTags(), the notes walk's line 7). This Board says "#Bells" once; her other Board, saved after it, says "#bells" twice.
  await ev(`window.wrizoCreateJournalPage(${J({ id: 'flt-spell', text: 'The Tower', pageType: 'board', boxes: [tagCard('b1', 'one #Bells', 0.04, 0.05)] })}); null`);
  await sleep(50);
  await ev(`window.wrizoCreateJournalPage(${J({ id: 'flt-spell2', text: 'The Tide', pageType: 'board', boxes: [tagCard('b2', 'two #bells', 0.04, 0.05), tagCard('b3', 'three #bells', 0.3, 0.05)] })}); null`);
  const open1 = async (board, boxId) => {
    await ev("location.hash = '#/'"); await sleep(500);
    await ev(`location.hash = '#/page/${board}'`);
    await app.waitFor(`!!document.querySelector('.board-canvas [data-box-id="${boxId}"]')`, { label: board, timeout: 12000 }).catch(() => {});
    await sleep(1800);
  };
  await open1('flt-spell', 'b1');
  await funnel(); await press('[data-filter-tag-add]');
  const offeredAs = await ev("[...document.querySelectorAll('[data-filter-tags] [data-filter-tag] span:first-child')].map((e) => e.textContent)");
  const g11 = await press('[data-filter-tag="bells"]');
  const spelt = await T();
  await shot('tag-spelling');
  ok('G11 the list and the chip spell the tag as her other surfaces do, and her Card that says it another way still matches', g11 && J(offeredAs) === J(['#bells']) && J(spelt.chips) === J(['#bells']) && spelt.out.length === 0, { offeredAs, chips: spelt.chips, out: spelt.out });
  await press('[data-filter-close]', 600);

  // F10: ONLY MATCHES, A TICK BOX TICKS AS IT DOES ON THE BOARD (the notes walk's line 2)
  const TODO = '\\[ \\] salt coat\n\\[x\\] rope rites';
  const DONE = '\\[x\\] salt coat\n\\[x\\] rope rites';
  await ev(`window.wrizoCreateJournalPage(${J({ id: 'flt-tick', text: 'To Do', pageType: 'board', boxes: [tagCard('k1', TODO, 0.04, 0.05, { color: 'c' }), tagCard('k2', 'plain', 0.3, 0.05, { color: 'd' })] })}); null`);
  const TK = () => ev(`(() => { window.wrizoFlushNow(); const e = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === 'flt-tick');
    const box = (n) => document.querySelector('[data-gather-id="k1"] .wz-tick-box[data-tick="' + n + '"]');
    return { text: e?.boxes.find((b) => b.id === 'k1')?.text ?? null, checked: [0, 1].map((n) => box(n)?.getAttribute('aria-checked') ?? null), off: !!box(0)?.getAttribute('aria-disabled'), focused: !!box(0) && document.activeElement === box(0),
      gather: [...document.querySelectorAll('[data-gather-id]')].map((x) => x.getAttribute('data-gather-id')), popup: !!document.querySelector('.board-popup') }; })()`);
  const SAVED = 2600;   // a Board saves two seconds after a change (geometry.ts AUTOSAVE_MS): what is stored is read after that, never before
  await open1('flt-tick', 'k2');
  await funnel(); await colour('c'); await press('[data-filter-view="only"]', 800);
  const waiting = await TK();
  const pressed = await press('[data-gather-id="k1"] .wz-tick-box[data-tick="0"]', SAVED);
  const ticked = await TK();
  await shot('only-matches-ticked');
  ok('F10 Only Matches: a press on a tick box ticks her line, the layer stands, the Card does not open', pressed && waiting.text === TODO && !waiting.off && ticked.text === DONE && J(ticked.checked) === J(['true', 'true']) && J(ticked.gather) === J(['k1']) && !ticked.popup, { pressed, waiting, ticked });
  await app.typeKeys(' '); await sleep(SAVED);
  const spaced = await TK();
  await app.keyCombo('z'); await sleep(700);
  const undone = await TK();
  ok('F10 Space on the box unticks it and Ctrl+Z puts the tick back, with the box still under the keyboard', ticked.focused && spaced.text === TODO && spaced.checked[0] === 'false' && spaced.focused && undone.text === DONE && undone.checked[0] === 'true', { focused: ticked.focused, spaced, undone });
  await ev(`document.querySelector('[data-gather-id="k1"] .wz-tick-box[data-tick="0"]')?.focus(); null`);
  await app.key('Enter'); await sleep(SAVED);
  const entered = await TK();
  const q10 = await at('[data-gather-id="k1"] .wz-tick-box[data-tick="1"]');
  if (q10) { await app.doubleClick(q10.x, q10.y); await sleep(900); }
  const twice = await TK();
  ok('F10 Enter on the box ticks and does not open the Card, and a double press on a box does not either', entered.text === TODO && entered.checked[0] === 'false' && !entered.popup && !!q10 && !twice.popup && J(twice.gather) === J(['k1']), { entered, q10, twice });
  await press('[data-filter-close]', 600);

  // P: every icon names itself
  await enter();
  await funnel(); await colour('c');
  const named = [];
  for (const sel of ['[data-filter-funnel]', '[data-filter-colour="d"]', '[data-filter-nowords]', '[data-filter-view="dim"]', '[data-filter-view="only"]', '[data-filter-close]']) {
    const q = await at(sel);
    if (q) { await app.mouseMove(q.x, q.y); await sleep(350); }
    named.push(await ev("document.querySelector('[data-filter-tip]')?.textContent ?? null"));
    await app.mouseMove(683, 500); await sleep(150);
  }
  // PARKED 2026-12-10 (POLISH, the notes walk as Fable ruled it, Dec 10, 9:25 am: line 10: six plain names for the filter's colours, none of them a view's name). The line as it stood, verbatim; live successor below:
  // ok('P every icon names itself in the pop-up', J(named) === J(['Filter', 'Yellow', 'No Words Yet', 'Dim the Rest', 'Only Matches', 'Close Filter']), named);
  // SUCCESSOR (POLISH, Dec 24; Fable, 1:29 pm: American spelling in every word she reads). As it stood, verbatim:
  //> ok('P every icon names itself in the pop-up', J(named) === J(['Filter', 'Colour D', 'No Words Yet', 'Dim the Rest', 'Only Matches', 'Close Filter']), named);
  ok('P every icon names itself in the pop-up', J(named) === J(['Filter', 'Color D', 'No Words Yet', 'Dim the Rest', 'Only Matches', 'Close Filter']), named);
  const six = await ev("[...document.querySelectorAll('[data-filter-colour]')].map((b) => [b.getAttribute('aria-label'), b.textContent.trim()])");
  // SUPERSEDED (Dec 25, piece H: the Walk and the Outline stand under More), verbatim:
  //> const views = await ev("[...document.querySelectorAll('[data-board-mode-tab]')].map((b) => (b.getAttribute('aria-label') || b.textContent).trim().toLowerCase())");
  const words = () => ev("[...document.querySelectorAll('[data-board-mode-tab][data-view]')].map((b) => (b.getAttribute('aria-label') || b.textContent).trim().toLowerCase())");
  const row = await words();
  await press('[data-board-more]', 400);
  const views = [...new Set([...row, ...(await words())])];
  await app.key('Escape'); await sleep(300);
  // SUCCESSOR (POLISH, Dec 24; Fable, 1:29 pm: American spelling in every word she reads). As it stood, verbatim:
  //> ok("P the six colours are named by the letter each draws, and none by a view's name", J(six) === J(['A', 'B', 'C', 'D', 'E', 'F'].map((l) => ['Colour ' + l, l])) && views.length >= 4 && !six.some(([name]) => views.includes(String(name).toLowerCase())), { six, views });
  ok("P the six colours are named by the letter each draws, and none by a view's name", J(six) === J(['A', 'B', 'C', 'D', 'E', 'F'].map((l) => ['Color ' + l, l])) && views.length >= 4 && !six.some(([name]) => views.includes(String(name).toLowerCase())), { six, views });
  await enterTags();
  await funnel(); await addTag('road');
  const tagNames = [];
  for (const sel of ['[data-filter-tag-add]', '[data-filter-tag-chip="road"]']) {
    const q = await at(sel);
    if (q) { await app.mouseMove(q.x, q.y); await sleep(350); }
    tagNames.push(await ev("document.querySelector('[data-filter-tip]')?.textContent ?? null"));
    await app.mouseMove(683, 500); await sleep(150);
  }
  // PARKED 2026-12-10 (POLISH, the notes walk as Fable ruled it, Dec 10, 9:25 am: line 9: the chip's "Remove Tag" becomes "Clear Tag Filter"). The line as it stood, verbatim; live successor below:
  // ok('P the tag button and a chip name themselves in the pop-up', J(tagNames) === J(['Tag', 'Remove Tag']), tagNames);
  const chipSays = await ev("document.querySelector('[data-filter-tag-chip=\"road\"]')?.getAttribute('aria-label') ?? null");
  ok('P the tag button and a chip name themselves in the pop-up, and the chip says what it does: it clears the filter', J(tagNames) === J(['Tag', 'Clear Tag Filter']) && chipSays === 'Clear Tag Filter #road', { tagNames, chipSays });


  // F8: wider
  await app.emulateDpr(1, 1920, 1080);
  await enter();
  await funnel();
  const wide = await S();
  await shot('row-open-1920');
  ok('F8 at 1920 the row stands above the Board and every control is in reach', !!wide.row && wide.row[1] >= 0 && wide.row[1] + wide.row[3] <= wide.board[1] && wide.controls.every(Boolean), { row: wide.row, board: wide.board, controls: wide.controls });
  await app.emulateDpr(1, 1366, 768);

  // PARKED (Dec 16: tags are dressed in Arbor), the old line verbatim:
  //   for (const theme of ['plateau', 'flux']) {
  // SUCCESSOR:
  for (const theme of ['flux']) {
    await wear(theme, true);
    await enter();
    const o = await S();
    // PARKED (Dec 16: tags are dressed in Flux), the old line verbatim:
    //   ok(`F7 [${theme}] the switch on: nothing is drawn`, o.theme === theme && !!o.cards.c1 && !o.funnel && !o.row && o.gather === null, o);
    // SUCCESSOR:
    // SUPERSEDED (Dec 25, piece H (Fable, 1:15 and 4:00 am): a Board's views are words, its other views, its page door and its filter stand under More), verbatim:
    //> ok(`F7 [${theme}] the switch on: the funnel stands, and no row is open until she presses it`, o.theme === theme && !!o.cards.c1 && !!o.funnel && !o.row && o.gather === null, o);
    ok(`F7 [${theme}] [successor] the switch on: no funnel and no row until she asks, and Filter Cards is under More`, o.theme === theme && !!o.cards.c1 && !o.funnel && !o.row && o.gather === null && (await offered()), o);
  }
});

if (process.env.HARNESS_PARKED === '1') console.log('\nBOARD-FILTER-T5 PARKED: PASS (0 records) - a new file; it parks nothing of its own');
// SUPERSEDED (Dec 10, the notes walk's mends): const EXPECTED = 34;
// PARKED (Dec 16: tags are dressed in Arbor), the old line verbatim:
//   const EXPECTED = 39;
// SUCCESSOR:
const EXPECTED = 38;
const pass = count === EXPECTED && fails === 0;
console.log(pass ? `\nBOARD-FILTER-T5 VERIFY: PASS (${count} checks)` : `\nBOARD-FILTER-T5 VERIFY: FAIL - ${fails}/${count} failed${count === EXPECTED ? '' : ` (expected ${EXPECTED} checks)`}`);
process.exit(pass ? 0 : 1);
