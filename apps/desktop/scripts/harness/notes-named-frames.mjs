// TUTOR-B, frames for Fable's read of T3 and T4 (Dec 10, 12:09 am, item 4): the Tags tab (list, Rename open, after a Merge with its Undo) and one tag's view (Cards from two Boards,
// Group by Board on, three Cards selected with the row of acts). Machina by day and by night, 1366. Real pointer presses. Frames only: never merged.
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${JSON.stringify(got)}`}`); };
const AT = '2026-04-01T00:00:00.000Z';
const card = (id, text, x, y, over = {}) => ({ id, kind: 'text', text, x, y, w: 0.22, h: 0.12, z: 0, ...over });
const FRAMES = process.env.FRAMES_DIR || path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'notes-named-frames');

const DROWNED = [
  card('a1', "Odren's coat: salt dried white on the shoulders. Use it when he meets them at the bell tower. #ch3 #odren", 0.04, 0.05),
  card('a2', 'Ser Odren, guild captain. Owes a life from the wreck of the Gull. #ch3 #odren', 0.36, 0.05),
  card('a3', 'The Drowned Gate. Under the old sea floor; opens at the lowest tide. #ch3 #gate', 0.68, 0.05),
];
const RESEARCH = [
  card('b1', 'Bell-ringing words: rounds, call changes, tolling, the tenor. #ch3 #research', 0.04, 0.05),
  card('b2', 'Ilse should hear the bell before she sees the road. #ch3', 0.36, 0.05),
];

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const at = (sel) => ev(`(() => { const b = document.querySelector(${J(sel)}); if (!b) return null; b.scrollIntoView({ block: 'nearest' }); const r = b.getBoundingClientRect(); const x = r.left + r.width / 2, y = r.top + r.height / 2; const hit = document.elementFromPoint(x, y); return r.width && r.height && hit && (b === hit || b.contains(hit)) ? { x, y } : null; })()`);
    const press = async (sel) => {
      const p = await at(sel);
      if (!p) { console.log(`MISS ${sel}`); return false; }
      await app.mouseMove(p.x, p.y);
      await app.mouseDown(p.x, p.y);
      await app.mouseUp(p.x, p.y);
      await sleep(550);
      return true;
    };
    const open = async (hash, ask) => {
      await ev(`history.replaceState(null, '', '/?reorg=1${ask}#${hash}'); null`);
      await app.reload();
      await app.waitFor("!document.querySelector('.wz-splash')", { label: 'the app', timeout: 20000 });
      await sleep(1500);
    };
    const shot = async (name, room, there) => {
      await app.mouseMove(683, 740);
      await ev(`document.documentElement.setAttribute('data-room', ${J(room)}); null`);
      await sleep(900);
      const worn = await ev("document.documentElement.getAttribute('data-room')");
      const has = await ev(`!!(${there})`);
      const day = room === 'light' ? 'day' : 'night';
      const png = await app.cdp('Page.captureScreenshot', { format: 'png' });
      fs.writeFileSync(path.join(FRAMES, `${name}-${day}-1366.png`), Buffer.from(png.data, 'base64'));
      ok(`${name} by ${day}`, worn === room && has, { worn, has });
    };

    fs.mkdirSync(FRAMES, { recursive: true });
    await app.emulateDpr(1, 1366, 768);
    await app.goto('/');
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-theme','machina'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-version','5'); null");
    await app.reload();
    await app.waitFor("typeof window.wrizoApplyRemoteBoard === 'function'", { label: 'the seams', timeout: 20000 });
    await ev(`(() => {
      const W = window;
      const salt = W.wrizoCreateProject('Salt Crown');
      const board = (id, text, projectId, boxes) => W.wrizoApplyRemoteBoard({ id, text, pageType: 'board', projectId, source: 'page', origin: projectId ? 'project' : 'loose', createdAt: ${J(AT)}, updatedAt: ${J(AT)}, boxes });
      W.wrizoCreateJournalPage({ id: 'v-page', text: 'Chapter one', createdAt: ${J(AT)}, source: 'page', origin: 'project', projectId: salt.id });
      board('v-one', 'The Drowned Kingdom', salt.id, ${J(DROWNED)});
      board('v-two', 'Research', null, ${J(RESEARCH)});
      W.wrizoFlushNow();
      return null;
    })()`);

    for (const room of ['light', 'dark']) {
      await open('/page/v-page', '&notes=1');
      await app.waitFor("!!document.querySelector('[data-top-search]')", { label: 'the top rail', timeout: 20000 });
      await press('[data-top-search]');
      await app.waitFor("!!document.querySelector('[data-search-menu] [data-search-tags]')", { label: 'Search', timeout: 8000 });
      await press('[data-search-tags]');
      await shot('tags-1-list', room, "document.querySelector('[data-tag-row=\"ch3\"]')");

      await press('[data-tag-row="odren"] [data-tag-rename]');
      await shot('tags-2-rename-open', room, "document.querySelector('[data-tag-new]')");
      await ev("document.querySelector('[data-tag-new]')?.focus(); null");
      await app.key('Escape');
      await sleep(600);

      await press('[data-tag-row="gate"] [data-tag-merge]');
      await press('[data-tag-into="odren"]');
      await sleep(700);
      await shot('tags-3-after-merge', room, "document.querySelector('[data-tag-undo]') && !document.querySelector('[data-tag-row=\"gate\"]')");
      await press('[data-tag-undo]');
      await sleep(700);

      await press('[data-tag-row="ch3"] [data-tag-open]');
      await app.waitFor("!!document.querySelector('[data-tag-view]')", { label: 'the view', timeout: 8000 });
      await sleep(700);
      await shot('view-1-two-boards', room, "document.querySelectorAll('[data-view-card]').length === 5");
      await press('[data-view-group-by]');
      await shot('view-2-group-by-board', room, "document.querySelectorAll('[data-view-group]').length === 2");
      await press('[data-view-group-by]');
      for (const id of ['a1', 'a2', 'b1']) await press(`[data-view-card="${id}"]`);
      await shot('view-3-three-selected', room, "document.querySelector('[data-view-many]')?.textContent.trim() === '3 selected'");
    }
  });
} catch (e) {
  fails += 1;
  console.log(`HARNESS ERROR ${e && e.stack ? e.stack : e}`);
}
console.log(`\nNOTES-NAMED-FRAMES VERIFY: ${fails ? `FAIL - ${fails}/${count}` : `PASS (${count} checks)`}`);
process.exit(fails ? 1 : 0);
