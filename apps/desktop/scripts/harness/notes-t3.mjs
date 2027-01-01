// TUTOR-B, T3 in the app (the notes brief of Dec 9; Fable, 4:53 pm): Search's Tags tab, in the Back menu, behind ?notes=1, Machina. Real pointer presses. Red first.
//
//   S0  switch off: Search has its three reaches and no Tags tab
//   S1  ?notes=1: a fourth tab, "Tags"; Arbor and Flux with the switch on show none
//   S2  the tab lists her tags, most Cards first: two lines to a row (the tag and its count; the Boards it is on); no finds, no replace; the field filters tags
//   S3  the filter narrows the list, and her search word is back when she leaves the tab
//   S4  one sort control: by count, or by name
//   S5  Rename (the pencil): Enter rewrites the word in every Card that says it, and the foot says so; Pages are untouched
//   S6  Undo puts every Card back exactly
//   S7  Merge (its own icon) moves one tag's Cards to another; the tag that no Card says is gone
//   S8  Esc in the rename box leaves her words and keeps Search open
//   S9  the Board shows the rename and keeps it when it saves again (Search itself is not on a Board's screen)
//   S10 nothing new is saved: no key is added to this device or to the Board's record
//   F   frames for the read, Machina by day and by night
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
const ONE = [card('a1', `${B}#idea at the gate`, 0.04, 0.05), card('a2', 'a #Idea and a #gate', 0.36, 0.05), card('a3', '#gate again', 0.68, 0.05)];
const TWO = [card('b1', 'late #idea', 0.04, 0.05), card('b2', '#warden', 0.36, 0.05)];
const FRAMES = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'notes-t3-frames');

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    // a real pointer: the control's own middle, pressed and let go
    const press = async (sel) => {
      const at = await ev(`(() => { const b = document.querySelector(${J(sel)}); if (!b) return null; b.scrollIntoView({ block: 'nearest' }); const r = b.getBoundingClientRect(); const x = r.left + r.width / 2, y = r.top + r.height / 2; const hit = document.elementFromPoint(x, y); return r.width && r.height && hit && (b === hit || b.contains(hit)) ? { x, y } : null; })()`);
      if (!at) {
        // what stands where she would press, for the read of a miss
        console.log('MISS ' + (await ev(`(() => { const b = document.querySelector(${J(sel)}); if (!b) return ${J(sel)} + ' is not there'; const r = b.getBoundingClientRect(); const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); const menu = document.querySelector('[data-search-menu]')?.getBoundingClientRect(); return ${J(sel)} + ' at ' + JSON.stringify([r.left, r.top, r.width, r.height].map(Math.round)) + ', menu ' + JSON.stringify(menu && [menu.left, menu.width].map(Math.round)) + ', window ' + innerWidth + ', under it ' + (hit ? hit.tagName + '.' + hit.className : 'nothing'); })()`)));
        return false;
      }
      await app.mouseMove(at.x, at.y);
      await app.mouseDown(at.x, at.y);
      await app.mouseUp(at.x, at.y);
      await sleep(350);
      return true;
    };
    const menu = () => ev(`(() => {
      const m = document.querySelector('[data-search-menu]');
      if (!m) return null;
      const q = m.querySelector('[data-search-q]');
      return {
        tabs: [...m.querySelectorAll('.reorg-search-scopes > button')].map((b) => [b.textContent.trim(), b.getAttribute('aria-pressed')]),
        field: q ? [q.value, q.getAttribute('placeholder')] : null,
        rows: [...m.querySelectorAll('[data-tag-row]')].map((r) => ({ key: r.dataset.tagRow, name: r.querySelector('[data-tag-name]')?.textContent.trim(), count: r.querySelector('[data-tag-count]')?.textContent.trim(), where: r.querySelector('[data-tag-where]')?.textContent.trim(),
          lines: r.querySelector('[data-tag-where]') && r.querySelector('[data-tag-name]') ? r.querySelector('[data-tag-where]').getBoundingClientRect().top >= r.querySelector('[data-tag-name]').getBoundingClientRect().bottom - 1 : false })),
        finds: m.querySelectorAll('[data-search-hit]').length,
        replace: !!m.querySelector('[data-replace-toggle]'),
        said: m.querySelector('[data-tag-said]')?.textContent.trim() ?? null,
        undo: !!m.querySelector('[data-tag-undo]'),
        sort: m.querySelector('[data-tag-sort]')?.getAttribute('aria-label') ?? null,
      };
    })()`);
    const words = () => ev("Object.fromEntries(JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').flatMap((e) => e.pageType === 'board' ? (e.boxes || []).filter((b) => b.kind === 'text').map((b) => [b.id, b.text]) : [[e.id, e.text]]))");
    const keys = () => ev("({ device: Object.keys(localStorage).filter((k) => k !== 'wrizo-notes').sort(), board: Object.keys((JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === 'k-one')) || {}).sort(), box: Object.keys((JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === 'k-one')?.boxes || [])[0] || {}).sort() })");
    const open = async (hash, ask) => {
      await ev(`history.replaceState(null, '', '/?reorg=1${ask}#${hash}'); null`);
      await app.reload();
      // SUCCESSOR (FIX; Nick, Dec 30, 10:52 pm: Search has no sign on either rail; it is Ctrl + K, and the first row behind the three dots). The old line, verbatim:
      //> await app.waitFor("!!document.querySelector('[data-top-search]') && !document.querySelector('.wz-splash')", { label: 'the top rail', timeout: 20000 });
      await app.waitFor("!!document.querySelector('.wz-rail-more') && !document.querySelector('.wz-splash')", { label: 'the top rail', timeout: 20000 });
      await sleep(1200);
    };
    // PARKED (TRUST, Dec 25; piece J: the top row opens Find or Do), the old line verbatim:
    //> const search = async () => { await press('[data-top-search]'); await app.waitFor("!!document.querySelector('[data-search-menu] [data-search-q]')", { label: 'Search', timeout: 8000 }); await sleep(600); };
    const search = async () => { await app.evalJs(OPEN_PANEL); await app.waitFor("!!document.querySelector('[data-search-menu] [data-search-q]')", { label: 'Search', timeout: 8000 }); await sleep(600); };
    const type = async (sel, value) => { await ev(`(() => { const i = document.querySelector(${J(sel)}); if (!i) return false; i.focus(); i.select(); return true; })()`); await app.key('Backspace'); await app.typeKeys(value); await sleep(400); };

    await app.emulateDpr(1, 1366, 768);
    await app.goto('/');
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-theme','machina'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-version','5'); null");
    await app.reload();
    await app.waitFor("typeof window.wrizoApplyRemoteBoard === 'function'", { label: 'the seams', timeout: 20000 });
    await ev(`window.wrizoApplyRemoteBoard(${J({ id: 'k-one', text: 'The Drowned Kingdom', pageType: 'board', projectId: null, source: 'page', origin: 'loose', createdAt: AT, updatedAt: AT, boxes: ONE })});
      window.wrizoApplyRemoteBoard(${J({ id: 'k-two', text: 'Research', pageType: 'board', projectId: null, source: 'page', origin: 'loose', createdAt: AT, updatedAt: '2026-04-02T00:00:00.000Z', boxes: TWO })});
      window.wrizoCreateJournalPage({ id: 'k-page', text: 'A page that says #idea', createdAt: ${J(AT)}, source: 'page', origin: 'loose' }); window.wrizoFlushNow(); null`);

    // PARKED (Dec 16: Nick's standing rule, the notes switch is on by default), the old line verbatim:
    //   await open('/page/k-page', '');
    // SUCCESSOR (off is asked for now):
    await open('/page/k-page', '&notes=0');
    await search();
    const off = await menu();
    ok('S0 switch off: three reaches and no Tags tab', off?.tabs.length === 3 && !off.tabs.some(([t]) => t === 'Tags'), off?.tabs);

    await open('/page/k-page', '&notes=1');
    await search();
    const keysBefore = await keys();
    const on = await menu();
    const others = {};
    // PARKED (Dec 16: tags are dressed in Arbor), the old line verbatim:
    //   for (const theme of ['plateau', 'flux']) {
    // SUCCESSOR:
    for (const theme of ['flux']) {
      await ev(`window.wrizoTheme.set('${theme}'); null`);
      await sleep(900);
      others[theme] = (await menu())?.tabs.map(([t]) => t) ?? null;
    }
    await ev("window.wrizoTheme.set('machina'); null");
    await sleep(900);
    // PARKED (Dec 16: tags are dressed in Arbor), the old line verbatim:
    //   ok('S1 a fourth tab, "Tags", in Machina; Arbor and Flux show none', on?.tabs.length === 4 && on.tabs[3][0] === 'Tags' && Object.values(others).every((t) => !t || !t.includes('Tags')), { machina: on?.tabs, others });
    // SUCCESSOR:
    // PARKED (Dec 16: tags are dressed in Flux), the old line verbatim:
    //   ok('S1 a fourth tab, "Tags", in Machina; Flux shows none', on?.tabs.length === 4 && on.tabs[3][0] === 'Tags' && Object.values(others).every((t) => !t || !t.includes('Tags')), { machina: on?.tabs, others });
    // SUCCESSOR:
    ok('S1 a fourth tab, "Tags", in Machina and in Flux', on?.tabs.length === 4 && on.tabs[3][0] === 'Tags' && Object.values(others).every((t) => !!t && t.includes('Tags')), { machina: on?.tabs, others });

    await type('[data-search-q]', 'gate');
    await press('[data-search-tags]');
    const list = await menu();
    ok('S2 her tags, most Cards first, two lines to a row; no finds, no replace; the field filters tags',
      // SUCCESSOR (FIX, Jan 1: L137 calls a Card a Note, and a lane a row). The old line:
      //> J(list?.rows.map((r) => [r.name, r.count])) === J([['#idea', '3 Cards'], ['#gate', '2 Cards'], ['#warden', '1 Card']])
      // SUCCESSOR (FIX, Jan 1: L137 calls a Card a Note). The old line:
      //> J(list?.rows.map((r) => [r.name, r.count])) === J([['#idea', '3 Cards'], ['#gate', '2 Cards'], ['#warden', '1 Note']])
      J(list?.rows.map((r) => [r.name, r.count])) === J([['#idea', '3 Notes'], ['#gate', '2 Notes'], ['#warden', '1 Note']])
      && /Drowned Kingdom/.test(list.rows[0].where) && /Research/.test(list.rows[0].where) && list.rows.every((r) => r.lines) && list.finds === 0 && !list.replace && list.field?.[1] === 'Filter tags' && list.field[0] === '', list);

    await type('[data-search-q]', 'war');
    const narrowed = await menu();
    await press('[data-search-reach="all"]');
    const backToFinds = await menu();
    ok('S3 the filter narrows; her search word is back when she leaves the tab', J(narrowed?.rows.map((r) => r.key)) === J(['warden']) && backToFinds?.field?.[0] === 'gate' && backToFinds.rows.length === 0, { narrowed: narrowed?.rows, back: backToFinds?.field });

    await press('[data-search-tags]');
    await type('[data-search-q]', '');
    const byCount = await menu();
    await press('[data-tag-sort]');
    const byName = await menu();
    ok('S4 one sort control: by count, or by name', J(byName?.rows.map((r) => r.key)) === J(['gate', 'idea', 'warden']) && byName.sort !== byCount.sort && !!byCount.sort, { byName: byName?.rows.map((r) => r.key), sorts: [byCount?.sort, byName?.sort] });

    const first = await words();
    await press('[data-tag-row="idea"] [data-tag-rename]');
    await type('[data-tag-new]', 'thought');
    await app.key('Enter');
    await sleep(700);
    const renamed = await words();
    const after = await menu();
    ok('S5 Rename rewrites every Card that says it, the foot says so, Pages untouched',
      // SUCCESSOR (FIX, Jan 1: L137 calls a Card a Note). The old line:
      //> renamed.a1 === `${B}#thought at the gate` && renamed.a2 === 'a #thought and a #gate' && renamed.b1 === 'late #thought' && renamed['k-page'] === first['k-page'] && after?.said === '#idea is now #thought in 3 Cards.' && after.undo && after.rows.some((r) => r.key === 'thought') && !after.rows.some((r) => r.key === 'idea'),
      renamed.a1 === `${B}#thought at the gate` && renamed.a2 === 'a #thought and a #gate' && renamed.b1 === 'late #thought' && renamed['k-page'] === first['k-page'] && after?.said === '#idea is now #thought in 3 Notes.' && after.undo && after.rows.some((r) => r.key === 'thought') && !after.rows.some((r) => r.key === 'idea'),
      { renamed, said: after?.said, rows: after?.rows.map((r) => r.key) });

    fs.mkdirSync(FRAMES, { recursive: true });
    for (const [name, room] of [['day', 'light'], ['night', 'dark']]) {
      await ev(`document.documentElement.setAttribute('data-room', '${room}'); null`);
      await sleep(900);
      const worn = await ev("document.documentElement.getAttribute('data-room')");
      const shot = await app.cdp('Page.captureScreenshot', { format: 'png' });
      fs.writeFileSync(path.join(FRAMES, `notes-t3-machina-${name}-1366.png`), Buffer.from(shot.data, 'base64'));
      ok(`F ${name}: a frame by ${name} (the room read back)`, worn === room, { worn });
    }

    await press('[data-tag-undo]');
    await sleep(700);
    const undone = await words();
    ok('S6 Undo puts every Card back exactly', J(undone) === J(first), { undone, first });

    await press('[data-tag-row="warden"] [data-tag-merge]');
    const choices = await ev("[...document.querySelectorAll('[data-tag-into]')].map((b) => b.dataset.tagInto)");
    await press('[data-tag-into="gate"]');
    await sleep(700);
    const merged = await words();
    const mergedMenu = await menu();
    // SUCCESSOR (FIX, Jan 1: L137 calls a Card a Note). The old line:
    //> ok('S7 Merge moves the Cards to the other tag; the tag no Card says is gone', J([...choices].sort()) === J(['gate', 'idea']) && merged.b2 === `${B}#gate` && J(mergedMenu?.rows.map((r) => [r.key, r.count])) === J([['gate', '3 Cards'], ['idea', '3 Cards']]), { choices, b2: merged.b2, rows: mergedMenu?.rows });
    ok('S7 Merge moves the Notes to the other tag; the tag no Card says is gone', J([...choices].sort()) === J(['gate', 'idea']) && merged.b2 === `${B}#gate` && J(mergedMenu?.rows.map((r) => [r.key, r.count])) === J([['gate', '3 Notes'], ['idea', '3 Notes']]), { choices, b2: merged.b2, rows: mergedMenu?.rows });
    await press('[data-tag-undo]');
    await sleep(700);

    await press('[data-tag-row="idea"] [data-tag-rename]');
    await type('[data-tag-new]', 'nothing');
    await app.key('Escape');
    await sleep(500);
    const escaped = await menu();
    ok('S8 Esc in the rename box leaves her words and keeps Search open', !!escaped && escaped.rows.some((r) => r.key === 'idea') && (await words()).a1 === first.a1 && !(await ev("document.querySelector('[data-tag-new]')")), escaped?.rows);

    // Search is not on a Board's own screen, so a rename is made beside it and the Board is read after: it shows the new words and keeps them when it saves
    await press('[data-tag-row="idea"] [data-tag-rename]');
    await type('[data-tag-new]', 'seed');
    await app.key('Enter');
    await sleep(700);
    await open('/page/k-one', '&notes=1');
    await app.waitFor("document.querySelectorAll('.board-canvas .board-box[data-box-id] .board-text').length >= 3", { label: 'the Board', timeout: 20000 });
    const face = await ev("(document.querySelector('.board-canvas .board-box[data-box-id=\"a1\"] .board-text') || {}).textContent");
    await ev("location.hash = '#/page/k-page'; null");
    await sleep(2600);
    const kept = await words();
    ok('S9 the Board shows the rename and keeps it when it saves again', face === `${B}#seed at the gate` && kept.a1 === `${B}#seed at the gate` && kept.a2 === 'a #seed and a #gate' && kept.b1 === 'late #seed', { face, kept });

    const keysAfter = await keys();
    // SUCCESSOR (FIX, Dec 31; the sitting's own record is not the Note's: writer-studio-sessions stood before this build and is written sooner now). The old line, verbatim:
//>     const added = keysAfter.device.filter((k) => !keysBefore.device.includes(k) && !/search|prefs|ttfk|resume|scroll|caret|return|drawer|tutor|sync-base/i.test(k));
    const added = keysAfter.device.filter((k) => !keysBefore.device.includes(k) && !/search|prefs|ttfk|resume|scroll|caret|return|drawer|tutor|sync-base|sessions/i.test(k));
    ok('S10 nothing new is saved', added.length === 0 && J(keysAfter.board) === J(keysBefore.board) && J(keysAfter.box) === J(keysBefore.box), { added, board: keysAfter.board, box: keysAfter.box });
  });
} catch (e) {
  fails += 1;
  console.log(`HARNESS ERROR ${e && e.stack ? e.stack : e}`);
}
console.log(`\nNOTES-T3 VERIFY: ${fails ? `FAIL - ${fails}/${count}` : `PASS (${count} checks)`}`);
process.exit(fails ? 1 : 0);
