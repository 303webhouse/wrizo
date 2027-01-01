// TUTOR-B, T4 in the app (the notes brief of Dec 9, drawing N5; Fable, 4:53 pm): one tag's Cards, as a view, behind ?notes=1, Machina. Real pointer presses. Red first.
//
//   V0  switch off: the address of a tag's view shows no view
//   V1  pressing a tag in Search's Tags tab opens its Cards from every Board, each naming its Board; looking writes nothing
//   V2  the reach: This Project shows only that Project's Boards; Everything shows all
//   V3  Group by Board gathers them under each Board's name
//   V4  selecting Cards raises the bar: how many, and Move, Copy, Place on a Page, Make Plan Rows, Add a Tag, Remove, each naming itself
//   V5  Copy: a copy on the Board she picks, the Cards where they were; Undo takes the copies away
//   V6  Move: copied there, the Card to the Trash, bold kept; one Undo puts both back
//   V7  Make Plan Rows: she picks the Plan, each Card's first line is a row, the Cards stay; Undo takes the rows away
//   V8  Add a Tag writes it into her words; Remove takes this view's tag out of them; each has Undo
//   V9  a double click opens the Card's editor, and what she types is saved on its Board
//   V10 Back returns to the Page she came from, with Search still on Tags
//   V11 a Journal Card is not offered Move
//   V17 a tag on 400 Cards draws its first screenful at once, and the count says all 400 (Fable, Dec 10, 8:23 am)
//   V18 scrolling draws the rest, in the same order, to the last
//   V19 a Card drawn after scrolling is selected with a press; an act leaves what is drawn drawn
//   V20 Group by Board draws in batches too, and scrolling reaches every group
//   F   frames for the read, Machina by day and by night
//   V12 the Card's words read on the Card, by day and by night
//   V13 the corner links (Full screen, Sign out) lie over nothing in the view's head
//   V14 This Project is the app's Project, as Search reads it: another story's Board in the same Project shows too
//   V16 the rail lies over nothing of the view, at 1366 and at 1100
//   V15 the view stands in a Board's frame: the top bar with the tag where a Board's name stands and the count beside it, and the rail; no older rail, no corner links
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
import { OPEN_PANEL } from './find-panel-door.mjs';
const { withHarness } = await import('../runtime-verify.mjs');
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${JSON.stringify(got)}`}`); };

const B = String.fromCharCode(92);
const AT = '2026-04-01T00:00:00.000Z';
const card = (id, text, x, y, over = {}) => ({ id, kind: 'text', text, x, y, w: 0.22, h: 0.1, z: 0, ...over });
const FRAMES = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'notes-t4-frames');

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const at = (sel) => ev(`(() => { const b = document.querySelector(${J(sel)}); if (!b) return null; b.scrollIntoView({ block: 'nearest' }); const r = b.getBoundingClientRect(); const x = r.left + r.width / 2, y = r.top + r.height / 2; const hit = document.elementFromPoint(x, y); return r.width && r.height && hit && (b === hit || b.contains(hit)) ? { x, y } : null; })()`);
    const press = async (sel) => {
      const p = await at(sel);
      if (!p) return false;
      await app.mouseMove(p.x, p.y);
      await app.mouseDown(p.x, p.y);
      await app.mouseUp(p.x, p.y);
      await sleep(450);
      return true;
    };
    const view = () => ev(`(() => {
      const v = document.querySelector('[data-tag-view]');
      if (!v) return null;
      return {
        tag: v.dataset.tagView,
        head: v.querySelector('[data-view-count]')?.textContent.trim() ?? null,
        reach: v.querySelector('[data-view-reach]')?.value ?? null,
        cards: [...v.querySelectorAll('[data-view-card]')].map((c) => ({ id: c.dataset.viewCard, on: c.querySelector('[data-view-on]')?.textContent.trim(), words: c.querySelector('.board-text')?.textContent ?? null, picked: c.getAttribute('aria-pressed') })),
        groups: [...v.querySelectorAll('[data-view-group]')].map((g) => g.querySelector('h2')?.textContent.trim()),
        bar: v.querySelector('[data-view-bar]') ? { many: v.querySelector('[data-view-many]')?.textContent.trim(), acts: [...v.querySelectorAll('[data-view-act]')].map((a) => [a.dataset.viewAct, a.getAttribute('aria-label'), a.disabled]) } : null,
        said: v.querySelector('[data-view-said]')?.textContent.trim() ?? null,
        choices: [...document.querySelectorAll('[data-view-choice]')].map((c) => [c.dataset.viewChoice, c.textContent.trim()]),
      };
    })()`);
    const store = () => ev("Object.fromEntries(JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').filter((e) => e.pageType === 'board').map((e) => [e.id, (e.boxes || []).filter((b) => b.kind === 'text').map((b) => ({ id: b.id, text: b.text, gone: !!b.deletedAt, marks: b.textMarks || null, from: b.copiedFromBoardId || null }))]))");
    const live = (s, board) => (s[board] || []).filter((b) => !b.gone).map((b) => b.text);
    const open = async (hash, ask) => {
      await ev(`history.replaceState(null, '', '/?reorg=1${ask}#${hash}'); null`);
      await app.reload();
      await app.waitFor("!document.querySelector('.wz-splash')", { label: 'the app', timeout: 20000 });
      await sleep(1500);
    };
    const toView = async () => {
      await open('/page/v-page', '&notes=1');
      // SUCCESSOR (FIX; Nick, Dec 30, 10:52 pm: Search has no sign on either rail; it is Ctrl + K, and the first row behind the three dots). The old line, verbatim:
      //> await app.waitFor("!!document.querySelector('[data-top-search]')", { label: 'the top rail', timeout: 20000 });
      await app.waitFor("!!document.querySelector('.wz-rail-more')", { label: 'the top rail', timeout: 20000 });
      // PARKED (TRUST, Dec 25; piece J: the top row opens Find or Do), the old line verbatim:
      //> await press('[data-top-search]');
      await app.evalJs(OPEN_PANEL);
      await app.waitFor("!!document.querySelector('[data-search-menu] [data-search-tags]')", { label: 'Search', timeout: 8000 });
      await press('[data-search-tags]');
      await press('[data-tag-row="idea"] [data-tag-open]');
      await app.waitFor("!!document.querySelector('[data-tag-view]')", { label: 'the view', timeout: 8000 });
      await sleep(600);
    };
    const pick = async (id) => press(`[data-view-card="${id}"]`);
    const choose = async (id) => { const hit = await press(`[data-view-choice="${id}"]`); await sleep(700); return hit; };
    const undo = async () => { await press('[data-view-undo]'); await sleep(700); };

    await app.emulateDpr(1, 1366, 768);
    await app.goto('/');
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-theme','machina'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-version','5'); null");
    await app.reload();
    await app.waitFor("typeof window.wrizoApplyRemoteBoard === 'function'", { label: 'the seams', timeout: 20000 });
    await ev(`(() => {
      const W = window;
      const salt = W.wrizoCreateProject('Salt Crown');
      const tide = W.wrizoCreateProject('Tidebreak');
      const fiction = W.wrizoCreateDrawer('Fiction');
      W.wrizoSetProjectDrawer(salt.id, fiction.id);
      W.wrizoSetProjectDrawer(tide.id, fiction.id);
      localStorage.setItem('t4-tide', tide.id);
      const board = (id, text, projectId, boxes) => W.wrizoApplyRemoteBoard({ id, text, pageType: 'board', projectId, source: 'page', origin: projectId ? 'project' : 'loose', createdAt: ${J(AT)}, updatedAt: ${J(AT)}, boxes });
      W.wrizoCreateJournalPage({ id: 'v-page', text: 'Chapter one', createdAt: ${J(AT)}, source: 'page', origin: 'project', projectId: salt.id });
      board('v-one', 'The Drowned Kingdom', salt.id, ${J([card('a1', `${B}#idea at the gate\nand more`, 0.04, 0.05, { textMarks: [{ start: 14, end: 18, b: true }] }), card('a2', 'no tag', 0.36, 0.05)])});
      board('v-two', 'Research', null, ${J([card('b1', 'late #idea', 0.04, 0.05)])});
      board('v-keep', 'Keepsakes', null, []);
      board('v-plan', 'Three Acts', salt.id, []);
      W.wrizoPatchEntry('v-page', { planBoardId: 'v-plan' });
      W.wrizoFlushNow();
      return null;
    })()`);

    // PARKED (Dec 16: Nick's standing rule, the notes switch is on by default), the old line verbatim:
    //   await open('/tags/idea', '');
    // SUCCESSOR (off is asked for now):
    await open('/tags/idea', '&notes=0');
    ok('V0 switch off: no view at a tag\'s address', (await view()) === null);

    const before = await store();
    await toView();
    const v1 = await view();
    ok('V1 its Cards from every Board, each naming its Board; looking writes nothing',
      // SUCCESSOR (FIX, Jan 1: L137 calls a Card a Note). The old line:
      //> v1?.tag === 'idea' && v1.head === '2 Cards from 2 Boards' && J(v1.cards.map((c) => c.id).sort()) === J(['a1', 'b1']) && v1.cards.find((c) => c.id === 'a1').on === 'on The Drowned Kingdom' && v1.cards.find((c) => c.id === 'b1').on === 'on Research' && J(await store()) === J(before), v1);
      v1?.tag === 'idea' && v1.head === '2 Notes from 2 Boards' && J(v1.cards.map((c) => c.id).sort()) === J(['a1', 'b1']) && v1.cards.find((c) => c.id === 'a1').on === 'on The Drowned Kingdom' && v1.cards.find((c) => c.id === 'b1').on === 'on Research' && J(await store()) === J(before), v1);

    const frame = await ev(`(() => { const top = document.querySelector('[data-tag-view] [data-reorg-top="view"]'); return { top: !!top, name: top?.querySelector('[data-top-name="view"]')?.textContent.trim() ?? null, place: top?.querySelector('[data-top-place]')?.textContent.trim() ?? null, rail: !!document.querySelector('[data-reorg-rail]'), older: !!document.querySelector('.desk-rail'), corner: !!document.querySelector('[data-corner-inline] button') }; })()`);
    // SUCCESSOR (FIX, Jan 1: L137 calls a Card a Note). The old line:
    //> ok('V15 the view stands in a Board\'s frame', frame.top && frame.name === '#idea' && frame.place === '2 Cards from 2 Boards' && frame.rail && !frame.older && !frame.corner, frame);
    ok('V15 the view stands in a Board\'s frame', frame.top && frame.name === '#idea' && frame.place === '2 Notes from 2 Boards' && frame.rail && !frame.older && !frame.corner, frame);

    await ev("(() => { const s = document.querySelector('[data-view-reach]'); Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value').set.call(s, 'project'); s.dispatchEvent(new Event('change', { bubbles: true })); })()");
    await sleep(500);
    const project = await view();
    await ev("(() => { const s = document.querySelector('[data-view-reach]'); Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value').set.call(s, 'all'); s.dispatchEvent(new Event('change', { bubbles: true })); })()");
    await sleep(500);
    ok('V2 This Project shows only that Project\'s Boards', J(project?.cards.map((c) => c.id)) === J(['a1']) && (await view()).cards.length === 2, project);

    await press('[data-view-group-by]');
    const grouped = await view();
    await press('[data-view-group-by]');
    ok('V3 Group by Board gathers them under each Board', J(grouped?.groups) === J(['Research', 'The Drowned Kingdom']) && (await view()).groups.length === 0, grouped?.groups);

    await pick('a1');
    await pick('b1');
    const bar = (await view()).bar;
    // SUPERSEDED (Fable, Dec 10, 9:25 am: the act reads "Remove #idea From These Cards"), verbatim:
    //   ok('V4 the bar says how many and offers six acts that name themselves', bar?.many === '2 selected' && J(bar.acts.map((a) => a[1])) === J(['Move', 'Copy', 'Place on a Page', 'Make Plan Rows', 'Add a Tag', 'Remove #idea']) && bar.acts.every((a) => !a[2]), bar);
    // SUCCESSOR (FIX, Jan 1: L137 calls a Card a Note). The old line:
    //> ok('V4 the bar says how many and offers six acts that name themselves', bar?.many === '2 selected' && J(bar.acts.map((a) => a[1])) === J(['Move', 'Copy', 'Place on a Page', 'Make Plan Rows', 'Add a Tag', 'Remove #idea From These Cards']) && bar.acts.every((a) => !a[2]), bar);
    // SUCCESSOR (Fable, Jan 1, 2027: no "a" in the app's menus; Nick, 12:05 am). The old line, verbatim:
    //> ok('V4 the bar says how many and offers six acts that name themselves', bar?.many === '2 selected' && J(bar.acts.map((a) => a[1])) === J(['Move', 'Copy', 'Place on a Page', 'Make Plan Rows', 'Add a Tag', 'Remove #idea From These Notes']) && bar.acts.every((a) => !a[2]), bar);
    ok('V4 the bar says how many and offers six acts that name themselves', bar?.many === '2 selected' && J(bar.acts.map((a) => a[1])) === J(['Move', 'Copy', 'Place on Page', 'Make Plan Rows', 'Add Tag', 'Remove #idea From These Notes']) && bar.acts.every((a) => !a[2]), bar);

    await press('[data-view-act="copy"]');
    await choose('v-keep');
    const copied = await store();
    const said5 = (await view()).said;
    await undo();
    const back5 = await store();
    // SUCCESSOR (FIX, Jan 1: L137 calls a Card a Note). The old line:
    //> ok('V5 Copy, the Cards where they were; Undo takes the copies away', live(copied, 'v-keep').length === 2 && live(copied, 'v-one').length === 2 && live(copied, 'v-two').length === 1 && said5 === '2 Cards copied to Keepsakes.' && live(back5, 'v-keep').length === 0, { keep: live(copied, 'v-keep'), said5, after: live(back5, 'v-keep') });
    ok('V5 Copy, the Cards where they were; Undo takes the copies away', live(copied, 'v-keep').length === 2 && live(copied, 'v-one').length === 2 && live(copied, 'v-two').length === 1 && said5 === '2 Notes copied to Keepsakes.' && live(back5, 'v-keep').length === 0, { keep: live(copied, 'v-keep'), said5, after: live(back5, 'v-keep') });

    await toView();
    await pick('a1');
    await press('[data-view-act="move"]');
    await choose('v-keep');
    const moved = await store();
    await undo();
    const back6 = await store();
    const gone = moved['v-one'].find((b) => b.id === 'a1');
    const there = (moved['v-keep'] || []).find((b) => !b.gone);
    ok('V6 Move: copied, bold kept, the Card to the Trash; one Undo puts both back', !!gone?.gone && !!there && there.text.startsWith(`${B}#idea at the gate`) && J(there.marks) === J([{ start: 14, end: 18, b: true }]) && live(back6, 'v-keep').length === 0 && live(back6, 'v-one').length === 2, { gone, there, back: live(back6, 'v-one') });

    await toView();
    await pick('a1');
    await pick('b1');
    await press('[data-view-act="rows"]');
    const plans = (await view()).choices;
    await choose('v-plan');
    const rowed = await store();
    await undo();
    const back7 = await store();
    ok('V7 she picks the Plan; each first line is a row; the Cards stay; Undo takes the rows away', J(plans.map((c) => c[0])) === J(['v-plan']) && J(live(rowed, 'v-plan').sort()) === J([`${B}#idea at the gate`, 'late #idea'].sort()) && live(rowed, 'v-one').length === 2 && live(back7, 'v-plan').length === 0, { plans, rows: live(rowed, 'v-plan') });

    await toView();
    await pick('b1');
    await press('[data-view-act="tag"]');
    await ev("document.querySelector('[data-view-newtag]')?.focus(); null");
    await app.typeKeys('warden');
    await app.key('Enter');
    await sleep(700);
    const tagged = await store();
    await undo();
    const back8 = await store();
    await toView();
    await pick('b1');
    await press('[data-view-act="remove"]');
    await sleep(500);
    const removed = await store();
    const left = (await view()).cards.map((c) => c.id);
    await undo();
    const back9 = await store();
    ok('V8 Add a Tag and Remove write her words, each with Undo', live(tagged, 'v-two')[0] === 'late #idea #warden' && live(back8, 'v-two')[0] === 'late #idea' && live(removed, 'v-two')[0] === 'late ' && J(left) === J(['a1']) && live(back9, 'v-two')[0] === 'late #idea', { tagged: live(tagged, 'v-two'), removed: live(removed, 'v-two'), left });

    await toView();
    const p = await at('[data-view-card="b1"]');
    if (p) await app.doubleClick(p.x, p.y);
    await sleep(900);
    const editor = await ev("!!document.querySelector('[role=\"dialog\"] [contenteditable=\"true\"]')");
    await ev("(() => { const el = document.querySelector('[role=\"dialog\"] [contenteditable=\"true\"]'); if (!el) return; el.focus(); const r = document.createRange(); r.selectNodeContents(el); r.collapse(false); const s = getSelection(); s.removeAllRanges(); s.addRange(r); })()");
    await app.typeKeys(' still');
    await sleep(600);
    await app.key('Escape');
    await sleep(900);
    const typed = await store();
    ok('V9 a double click opens the Card\'s editor; her words are saved on its Board', editor && live(typed, 'v-two')[0] === 'late #idea still', { editor, words: live(typed, 'v-two') });

    fs.mkdirSync(FRAMES, { recursive: true });
    await pick('a1');
    for (const [name, room] of [['day', 'light'], ['night', 'dark']]) {
      await ev(`document.documentElement.setAttribute('data-room', '${room}'); null`);
      await sleep(900);
      const worn = await ev("document.documentElement.getAttribute('data-room')");
      const shot = await app.cdp('Page.captureScreenshot', { format: 'png' });
      fs.writeFileSync(path.join(FRAMES, `notes-t4-machina-${name}-1366.png`), Buffer.from(shot.data, 'base64'));
      ok(`F ${name}: a frame by ${name} (the room read back)`, worn === room, { worn });
      const read = await ev(`(() => {
        const lum = (c) => { const [r, g, b] = c.match(/[\\d.]+/g).slice(0, 3).map((v) => { const s = v / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
        const el = document.querySelector('[data-view-card] .board-text');
        if (!el) return null;
        const s = getComputedStyle(el); const a = lum(s.color), b = lum(s.backgroundColor);
        return { ratio: (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05), color: s.color, back: s.backgroundColor };
      })()`);
      ok(`V12 the Card's words read on the Card by ${name}`, !!read && read.ratio >= 4.5, read);
      const over = await ev(`(() => {
        const head = [...document.querySelectorAll('.wz-tagview-head > *')].map((e) => e.getBoundingClientRect());
        return [...document.querySelectorAll('[data-corner-inline] button')].map((e) => [e.textContent, e.getBoundingClientRect()])
          .filter(([, c]) => head.some((h) => c.left < h.right && h.left < c.right && c.top < h.bottom && h.top < c.bottom)).map(([t]) => t);
      })()`);
      ok(`V13 the corner links lie over nothing in the head by ${name}`, Array.isArray(over) && over.length === 0, over);
    }

    const under = () => ev(`(() => { const rail = document.querySelector('[data-reorg-rail]')?.getBoundingClientRect(); if (!rail) return 'no rail'; return [...document.querySelectorAll('.wz-tagview-head > *, [data-view-card]')].filter((e) => { const r = e.getBoundingClientRect(); return r.left < rail.right && rail.left < r.right && r.top < rail.bottom && rail.top < r.bottom; }).length; })()`);
    const at1366 = await under();
    await app.emulateDpr(1, 1100, 768);
    await sleep(900);
    const at1100 = await under();
    await app.emulateDpr(1, 1366, 768);
    await sleep(700);
    ok('V16 the rail lies over nothing of the view, at 1366 and at 1100', at1366 === 0 && at1100 === 0, { at1366, at1100 });

    await press('[data-view-back]');
    await sleep(1500);
    const home = await ev("({ hash: location.hash, tags: !!document.querySelector('[data-search-menu] [data-tag-row=\"idea\"]') })");
    ok('V10 Back returns to the Page she came from, with Search on Tags', /#\/page\/v-page/.test(home.hash) && home.tags, home);

    await ev("window.wrizoApplyRemoteBoard({ id: 'v-journal', text: 'Journal', pageType: 'board', projectId: null, source: 'page', origin: 'loose', createdAt: '2026-04-01T00:00:00.000Z', updatedAt: '2026-04-01T00:00:00.000Z', boxes: [{ id: 'j1', kind: 'text', text: 'a #idea kept', x: 0.05, y: 0.05, w: 0.22, h: 0.1, z: 0 }, { id: 'm', kind: 'board-meta', systemKind: 'journal', x: 0, y: 0, w: 0, h: 0, z: 0 }] }); window.wrizoFlushNow(); null");
    await toView();
    await pick('j1');
    const journal = (await view()).bar;
    ok('V11 a Journal Card is not offered Move', journal?.acts.find((a) => a[0] === 'move')?.[2] === true && journal.acts.find((a) => a[0] === 'copy')?.[2] === false, journal?.acts);

    await ev("window.wrizoApplyRemoteBoard({ id: 'v-tide', text: 'Bell Tower', pageType: 'board', projectId: localStorage.getItem('t4-tide'), source: 'page', origin: 'project', createdAt: '2026-04-01T00:00:00.000Z', updatedAt: '2026-04-01T00:00:00.000Z', boxes: [{ id: 't1', kind: 'text', text: 'rung #idea', x: 0.05, y: 0.05, w: 0.22, h: 0.1, z: 0 }] }); window.wrizoFlushNow(); null");
    await toView();
    await ev("(() => { const s = document.querySelector('[data-view-reach]'); Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value').set.call(s, 'project'); s.dispatchEvent(new Event('change', { bubbles: true })); })()");
    await sleep(600);
    const wide = (await view()).cards.map((c) => c.id).sort();
    ok('V14 This Project is the whole Project, as Search reads it', J(wide) === J(['a1', 't1']), wide);

    // a tag on many Cards: 300 on one Board, 100 on another
    await ev(`(() => {
      for (const [id, text, head, n] of [['v-many-a', 'Alpha pile', 'a', 300], ['v-many-b', 'Beta pile', 'b', 100]]) {
        const boxes = [...Array(n)].map((_, i) => ({ id: head + 'm' + i, kind: 'text', text: 'one of #many, number ' + i, x: (i % 4) * 0.24, y: Math.floor(i / 4) * 0.11, w: 0.22, h: 0.1, z: 0 }));
        window.wrizoApplyRemoteBoard({ id, text, pageType: 'board', projectId: null, source: 'page', origin: 'loose', createdAt: '2026-04-01T00:00:00.000Z', updatedAt: '2026-04-01T00:00:00.000Z', boxes });
      }
      window.wrizoFlushNow();
      return null;
    })()`);
    const drawn = () => ev(`(() => { const all = [...document.querySelectorAll('[data-view-card]')]; return { n: all.length, ids: all.map((c) => c.dataset.viewCard), below: all.length ? all[all.length - 1].getBoundingClientRect().top > innerHeight : false, head: document.querySelector('[data-view-count]')?.textContent.trim() ?? null, groups: [...document.querySelectorAll('[data-view-group] > h2')].map((h) => h.textContent.trim()) }; })()`);
    const wheel = async () => { await app.cdp('Input.dispatchMouseEvent', { type: 'mouseWheel', x: 683, y: 420, deltaX: 0, deltaY: 2400, pointerType: 'mouse' }); await sleep(300); };
    const toEnd = async () => { for (let i = 0; i < 60 && (await drawn()).n < 400; i += 1) await wheel(); return drawn(); };

    await open('/tags/many', '&notes=1');
    await app.waitFor("!!document.querySelector('[data-view-card]')", { label: 'the view of #many', timeout: 20000 });
    await sleep(900);
    const first = await drawn();
    // SUCCESSOR (FIX, Jan 1: L137 calls a Card a Note). The old line:
    //> ok('V17 the first screenful at once, not all 400; the count says all 400', first.n > 0 && first.n <= 120 && first.below && first.head === '400 Cards from 2 Boards', { n: first.n, below: first.below, head: first.head });
    ok('V17 the first screenful at once, not all 400; the count says all 400', first.n > 0 && first.n <= 120 && first.below && first.head === '400 Notes from 2 Boards', { n: first.n, below: first.below, head: first.head });

    const end = await toEnd();
    const order = [...Array(400)].map((_, i) => (i < 300 ? 'am' + i : 'bm' + (i - 300)));
    const inOrder = J(end.ids) === J(order) || J(end.ids) === J([...order.slice(300), ...order.slice(0, 300)]);
    ok('V18 scrolling draws the rest, in the same order, to the last', end.n === 400 && inOrder && J(first.ids) === J(end.ids.slice(0, first.n)), { n: end.n, first: end.ids.slice(0, 3), last: end.ids.slice(-3) });

    const late = end.ids[250] ?? 'am0';
    await pick(late);
    const selected = (await view()).bar?.many ?? null;
    await press('[data-view-act="tag"]');
    await ev("document.querySelector('[data-view-newtag]')?.focus(); null");
    await app.typeKeys('later');
    await app.key('Enter');
    await sleep(900);
    const after = await drawn();
    const words = (await view()).cards.find((c) => c.id === late)?.words ?? null;
    ok('V19 a Card drawn after scrolling is selected with a press; an act leaves what is drawn drawn', selected === '1 selected' && after.n === 400 && !!words && words.includes('#later'), { late, selected, n: after.n, words });
    await undo();

    await open('/tags/many', '&notes=1');
    await app.waitFor("!!document.querySelector('[data-view-card]')", { label: 'the view of #many again', timeout: 20000 });
    await sleep(900);
    await press('[data-view-group-by]');
    await sleep(600);
    const g1 = await drawn();
    const g2 = await toEnd();
    ok('V20 Group by Board draws in batches too, and scrolling reaches every group', g1.n > 0 && g1.n <= 120 && J(g1.groups) === J(['Alpha pile']) && g2.n === 400 && J(g2.groups) === J(['Alpha pile', 'Beta pile']), { first: [g1.n, g1.groups], end: [g2.n, g2.groups] });
  });
} catch (e) {
  fails += 1;
  console.log(`HARNESS ERROR ${e && e.stack ? e.stack : e}`);
}
console.log(`\nNOTES-T4 VERIFY: ${fails ? `FAIL - ${fails}/${count}` : `PASS (${count} checks)`}`);
process.exit(fails ? 1 : 0);
