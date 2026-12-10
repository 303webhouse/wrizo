// POLISH, Fable Dec 10, 6:29 am: walk the notes slices as one thing (a "#" typed in a Card, the list, the chip, a tick, the filter, the Tags tab, a tag's view, Rename and Merge), by day and by night in
// Machina. A LOOK, not a check: it writes frames and prints what it finds (FACT lines). NEVER MERGE (branch polish/notes-walk).
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
const AT = '2026-04-01T00:00:00.000Z';
const FRAMES = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'notes-walk');
fs.mkdirSync(FRAMES, { recursive: true });
let shots = 0, missed = 0;
const fact = (name, value) => console.log(`FACT  ${name}  ${J(value)}`);
const card = (id, text, x, y, over = {}) => ({ id, kind: 'text', text, x, y, w: 0.22, h: 0.2, z: 0, ...over });

const WORLD = [
  card('w1', 'The Warden\nKeeper of the gate. #warden #ch3', 0.03, 0.05, { color: 'c' }),
  card('w2', 'Corrow\nHarbour town, bell tower. #corrow #ch3', 0.27, 0.05, { color: 'd' }),
  card('w3', '[ ] ask who rings the bell #todo\n[x] name the guild captain', 0.51, 0.05),
  card('w4', '- [ ] salt coat\n- [x] rope rites', 0.75, 0.05),
  card('w5', 'Ser Odren\nGuild captain. #odren', 0.03, 0.33, { color: 'c' }),
  card('w6', '', 0.27, 0.33),
  card('w7', 'A note with no tag yet', 0.51, 0.33),
  card('w8', 'The bells ring the last tide. #Ch3 #place/gate', 0.75, 0.33),
];
const RESEARCH = [card('r1', 'Tides run 300 years apart. #lore #ch3', 0.04, 0.05), card('r2', '[ ] read about diving bells #todo', 0.3, 0.05)];

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    let room = 'day', n = 0;
    const shot = async (name) => {
      n += 1; shots += 1;
      const s = await app.cdp('Page.captureScreenshot', { format: 'png' });
      fs.writeFileSync(path.join(FRAMES, `${room}-${String(n).padStart(2, '0')}-${name}.png`), Buffer.from(s.data, 'base64'));
    };
    const at = (sel) => ev(`(() => { const b = document.querySelector(${J(sel)}); if (!b) return null; b.scrollIntoView({ block: 'nearest' }); const r = b.getBoundingClientRect(); const x = r.left + r.width / 2, y = r.top + r.height / 2; const h = document.elementFromPoint(x, y); return r.width && r.height && h && (b === h || b.contains(h)) ? { x, y } : null; })()`);
    const press = async (sel, wait = 500) => {
      const p = await at(sel);
      if (!p) { missed += 1; fact('MISSED', { room, sel }); return false; }
      await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y);
      await sleep(wait);
      return true;
    };
    const hover = async (sel) => { const p = await at(sel); if (p) { await app.mouseMove(p.x, p.y); await sleep(700); } return !!p; };
    const rest = async () => { await app.mouseMove(683, 740); await sleep(200); };
    const type = async (t) => { await app.typeKeys(t); await sleep(400); };
    const key = async (k) => { await app.key(k); await sleep(450); };
    const words = async (board, id) => { await sleep(2400); return ev(`window.wrizoFlushNow(); ((JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === '${board}') || {}).boxes || []).find((b) => b.id === '${id}')?.text ?? null`); };
    const open = async (hash, wait) => {
      await ev(`history.replaceState(null, '', '/?reorg=1&notes=1#${hash}'); null`);
      await app.reload();
      await app.waitFor(`!document.querySelector('.wz-splash') && !!document.querySelector(${J(wait)})`, { label: wait, timeout: 20000 });
      await sleep(1500);
    };
    const board = () => open('/page/w-world', '.board-canvas [data-box-id="w8"]');
    const openCard = async (id) => {
      const p = await at(`.board-canvas [data-box-id="${id}"] .board-text`);
      if (p) await app.doubleClick(p.x, p.y);
      await app.waitFor("!!document.querySelector('.board-popup-editor')", { label: 'the Card editor', timeout: 8000 });
      await sleep(500);
      await ev("(() => { const el = document.querySelector('.board-popup-editor'); el.focus(); const s = getSelection(); s.selectAllChildren(el); s.collapseToEnd(); })()");
      await sleep(250);
    };
    const closeCard = async () => { await ev("(document.querySelector('.board-popup-done') || document.querySelector('.board-popup-close'))?.click(); null"); await sleep(700); };
    const search = async () => {
      await open('/page/w-page', '[data-top-search]');
      await press('[data-top-search]', 800);
      await press('[data-search-tags]', 800);
    };
    const faces = () => ev(`({ ticks: document.querySelectorAll('.wz-tick-box').length, deadTicks: document.querySelectorAll('.wz-tick-box[aria-disabled="true"]').length, chips: document.querySelectorAll('.wz-tag').length, funnel: !!document.querySelector('[data-filter-funnel]'), searchOnTop: !!document.querySelector('[data-top-search]') })`);

    await app.emulateDpr(1, 1366, 768);
    for (const [name, attr] of [['day', 'light'], ['night', 'dark']]) {
      room = name; n = 0;
      await ev("history.replaceState(null, '', '/#/'); null").catch(() => {});
      await app.goto('/');
      await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-theme','machina'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-version','5'); null");
      await app.reload();
      await app.waitFor("typeof window.wrizoApplyRemoteBoard === 'function'", { label: 'the seams', timeout: 20000 });
      await ev(`(() => {
        const W = window;
        const salt = W.wrizoCreateProject('Salt Crown');
        const mk = (id, text, projectId, boxes) => W.wrizoApplyRemoteBoard({ id, text, pageType: 'board', projectId, source: 'page', origin: projectId ? 'project' : 'loose', createdAt: ${J(AT)}, updatedAt: ${J(AT)}, boxes });
        W.wrizoCreateJournalPage({ id: 'w-page', text: 'The tide went out further than anyone had seen.', createdAt: ${J(AT)}, source: 'page', origin: 'project', projectId: salt.id });
        mk('w-world', 'The Drowned Kingdom', salt.id, ${J(WORLD)});
        mk('w-notes', 'Research', null, ${J(RESEARCH)});
        mk('w-plan', 'Three Acts', salt.id, []);
        W.wrizoPatchEntry('w-page', { planBoardId: 'w-plan' });
        W.wrizoFlushNow();
        return null;
      })()`);
      await ev(`document.documentElement.setAttribute('data-room', '${attr}'); null`);
      await sleep(900);
      await ev("window.wrizoFlushNow(); null");

      // 1. the Board as she finds it
      await board();
      fact(`${room} room`, await ev("document.documentElement.getAttribute('data-machina2-room')"));
      await shot('board');
      fact(`${room} board`, await faces());
      // a press on a tag's chip
      const chipBefore = await ev("({ hash: location.hash, popup: !!document.querySelector('.board-popup-editor') })");
      await press('.board-canvas [data-box-id="w1"] .wz-tag', 700);
      fact(`${room} press on a chip`, { before: chipBefore, after: await ev("({ hash: location.hash, popup: !!document.querySelector('.board-popup-editor'), selected: document.querySelector('.board-canvas [data-box-id=\"w1\"]')?.getAttribute('data-selected') })") });

      // 2. "#" typed in a Card
      await board();
      await openCard('w7');
      await type(' #');
      await shot('picker');
      await type('wa');
      await shot('picker-letters');
      await key('Tab');
      await type(' #tid');
      await shot('picker-new-tag');
      await key('Enter');
      await closeCard();
      fact(`${room} words after the list`, await words('w-world', 'w7'));

      // 3. tick lines while she writes
      await openCard('w3');
      await shot('editor-ticks');
      await key('Enter');
      await type('[ ] third thing');
      await key('Enter');
      await shot('editor-after-enter');
      await closeCard();
      fact(`${room} words after Enter on a tick line`, await words('w-world', 'w3'));
      await openCard('w4');
      await key('Enter');
      await type('lantern oil');
      await closeCard();
      fact(`${room} words after Enter on a "- [ ]" list line`, await words('w-world', 'w4'));
      await shot('faces-after-typing');

      // 4. a tick
      await press('.board-canvas [data-box-id="w3"] [data-tick="0"]', 800);
      await shot('ticked');
      fact(`${room} after a tick`, { words: await words('w-world', 'w3'), popup: await ev("!!document.querySelector('.board-popup-editor')") });

      // 5. the filter
      await board();
      await press('[data-filter-funnel]', 700);
      await shot('filter-row');
      await press('[data-filter-tag-add]', 700);
      await shot('filter-tag-list');
      await press('[data-filter-tag="ch3"]', 800);
      await hover('[data-filter-tag-chip="ch3"]');
      await shot('filter-ch3');
      await rest();
      const dimTick = '.board-canvas [data-box-id="w4"] [data-tick="0"]';
      const before5 = await words('w-world', 'w4');
      await press(dimTick, 600);
      fact(`${room} a tick pressed on a dimmed Card`, { changed: (await words('w-world', 'w4')) !== before5 });
      await board();
      await press('[data-filter-funnel]', 700);
      await press('[data-filter-tag-add]', 700);
      await press('[data-filter-tag="todo"]', 800);
      await press('[data-filter-view="only"]', 900);
      await shot('only-matches');
      const before6 = await words('w-world', 'w3');
      const had6 = await press('[data-gather-id="w3"] [data-tick="0"]', 600);
      fact(`${room} a tick pressed in Only Matches`, { there: had6, changed: (await words('w-world', 'w3')) !== before6, faces: await ev("({ boxes: document.querySelectorAll('[data-board-gather] .wz-tick-box').length, dead: document.querySelectorAll('[data-board-gather] .wz-tick-box[aria-disabled=\"true\"]').length })") });
      await press('[data-filter-close]', 700);

      // 6. the same Cards in the Board's other views
      await board();
      const views = await ev("[...document.querySelectorAll('[data-board-mode-tab]')].map((b) => b.dataset.boardModeTab)");
      fact(`${room} views`, views);
      for (const view of views.filter((v) => v !== 'open')) {
        await press(`[data-board-mode-tab="${view}"]`, 1300);
        await rest();
        await shot(`view-${view}`);
        fact(`${room} view ${view}`, { ...(await faces()), rawMarks: await ev("(document.body.innerText.match(/\\[[ x]?\\]/g) || []).length"), rawBackslash: await ev("(document.body.innerText.match(/\\\\[#\\[\\]-]/g) || []).length") });
      }
      await press('[data-board-mode-tab="open"]', 900);

      // 7. Search's Tags tab, Rename and Merge
      await search();
      await shot('tags-tab');
      fact(`${room} rows`, await ev("[...document.querySelectorAll('[data-tag-row]')].map((r) => r.querySelector('[data-tag-name]')?.textContent + ' | ' + r.querySelector('[data-tag-count]')?.textContent + ' | ' + r.querySelector('[data-tag-where]')?.textContent)"));
      await hover('[data-tag-row="todo"] [data-tag-rename]');
      await shot('tags-rename-name');
      await press('[data-tag-row="todo"] [data-tag-rename]', 700);
      await shot('tags-rename-box');
      await type('to do');
      await key('Enter');
      await shot('tags-rename-bad');
      await ev("(() => { const i = document.querySelector('[data-search-menu] [data-tag-new]'); if (i) { i.focus(); i.select(); } })()");
      await type('tasks');
      await key('Enter');
      await rest();
      await shot('tags-renamed');
      await press('[data-tag-row="odren"] [data-tag-merge]', 700);
      await shot('tags-merge-list');
      await press('[data-tag-into="warden"]', 900);
      await rest();
      await shot('tags-merged');
      await press('[data-tag-undo]', 900);
      await shot('tags-undone');
      fact(`${room} said after Undo`, await ev("document.querySelector('[data-tag-said]')?.textContent ?? null"));

      // 8. one tag's Cards
      await press('[data-tag-row="ch3"] [data-tag-open]', 1200);
      await app.waitFor("!!document.querySelector('[data-tag-view]')", { label: 'the view', timeout: 8000 });
      await rest();
      await shot('tag-view');
      await press('[data-view-card="w1"]', 500);
      await press('[data-view-card="r1"]', 500);
      await hover('[data-view-act="move"]');
      await shot('tag-view-selected');
      await press('[data-view-act="tag"]', 700);
      await shot('tag-view-add-tag');
      fact(`${room} Add a Tag asks`, await ev("(() => { const i = document.querySelector('[data-view-newtag]'); return i ? [i.getAttribute('placeholder'), i.getAttribute('aria-label')] : null; })()"));
      await press('[data-view-act="copy"]', 700);
      await shot('tag-view-copy-places');
      fact(`${room} Copy offers`, await ev("[...document.querySelectorAll('[data-view-choice]')].map((c) => c.textContent.trim())"));
      await press('[data-view-act="page"]', 700);
      await shot('tag-view-page-places');
      await press('[data-view-act="copy"]', 500);
      await press('[data-view-choice="w-notes"]', 1200);
      await shot('tag-view-copied');
      await press('[data-view-undo]', 1200);
      await shot('tag-view-copy-undone');
      await press('[data-view-group-by]', 800);
      await shot('tag-view-grouped');

      // 9. a tick box on the view of the tag that holds her tick lines
      await search();
      await press('[data-tag-row="tasks"] [data-tag-open]', 1200);
      await app.waitFor("!!document.querySelector('[data-tag-view]')", { label: 'the view', timeout: 8000 });
      await rest();
      await shot('tag-view-ticks');
      const before9 = await words('w-world', 'w3');
      const had9 = await press('[data-view-card="w3"] [data-tick="0"]', 700);
      fact(`${room} a tick pressed in a tag's view`, { there: had9, changed: (await words('w-world', 'w3')) !== before9, selected: await ev("document.querySelector('[data-view-card=\"w3\"]')?.getAttribute('aria-pressed')") });

      // 10. a Page card of the same Board beside the Page, and the way back
      await press('[data-view-back]', 1500);
      await shot('back-on-page');
      fact(`${room} back`, await ev("({ hash: location.hash, search: !!document.querySelector('[data-search-menu]') })"));
    }
  });
} catch (e) {
  missed += 1;
  console.log(`HARNESS ERROR ${e && e.stack ? e.stack : e}`);
}
fact('frames', shots);
console.log(`\nNOTES-WALK-POLISH VERIFY: ${missed ? `FAIL - ${missed} missed` : `PASS (${shots} checks)`}`);
process.exit(missed ? 1 : 0);
