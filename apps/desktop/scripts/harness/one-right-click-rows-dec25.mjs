// ONE RIGHT-CLICK, THE LAST TWO PLACES (TRUST; Fable, Dec 25, 8:17 am): a Section's row in Sections, and a person or a place in Names, say what they do in the one right-click: each line its sign and its
// word, Trash alone at the foot. Real presses, seeded through the app's own seams. Machina and Arbor.
//   N1  a right-click on a person says Next Place, Her Card, Where Did I Say That? and Rename Everywhere
//   N2  a right-click on a place says Her Card among them
//   N3  Rename Everywhere from there asks her for the new name
//   N4  Her Card from there opens her Card on its Board
//   S1  a Section's ⋯ opens the one menu, with words for each act, and no small row of signs under the row
//   S2  a right-click on a Section's row opens the same menu
//   S3  Move up from there moves the Section
//   S4  the ⋯ pressed again shuts it
// Run (from apps/desktop, after build:web): node scripts/harness/one-right-click-rows-dec25.mjs (a box turn)
import { withHarness } from '../runtime-verify.mjs';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
const FRAMES = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'right-click-rows');
fs.mkdirSync(FRAMES, { recursive: true });
const WIDTHS = [[1366, 768], [1920, 970], [2560, 1300]];

Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = JSON.stringify;
const THEMES = [['machina', 'machina'], ['plateau', 'arbor']];
const EXPECTED = THEMES.length * 8;
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${J(got).slice(0, 600)}`}`); };

const ONE = 'Maren Oake watched the harbour from the Anchor.\n\nJonah came late.';
const TWO = "Jonah's boat was gone. Maren Oake did not wait at the Anchor.";
const def = (id, name, fields = []) => ({ id: `kind-${id}`, kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 0, cardKindDef: { id, name, fields } });
const card = (id, text, x, y, extra) => ({ id, kind: 'text', x, y, w: 0.2, h: 0.1, z: 1, text, ...extra });
const BOXES = [
  def('person', 'Person'), def('studio-place', 'Place'),
  card('maren', 'Maren Oake\nKeeps the harbour.', 0.05, 0.05, { cardKind: 'person' }),
  card('anchor', 'The Anchor\nA pub.', 0.05, 0.3, { cardKind: 'studio-place' }),
];

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const soft = (cond, timeout = 8000) => app.waitFor(cond, { label: cond.slice(0, 60), timeout }).then(() => true, () => false);
    const at = (sel) => ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return r.width && r.height ? { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) } : null; })()`);
    const press = async (sel, wait = 500) => { const p = await at(sel); if (!p) return false; await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(wait); return true; };
    const right = async (sel, wait = 500) => {
      const p = await at(sel);
      if (!p) return false;
      await app.mouseMove(p.x, p.y);
      for (const type of ['mousePressed', 'mouseReleased']) await app.cdp('Input.dispatchMouseEvent', { type, x: p.x, y: p.y, button: 'right', buttons: type === 'mousePressed' ? 2 : 0, clickCount: 1 });
      await sleep(wait);
      return true;
    };
    const esc = async () => { await app.cdp('Input.dispatchKeyEvent', { type: 'rawKeyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 }); await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 }); await sleep(400); };
    // the menu's lines as it says them (a line of color picks has no word of its own here)
    const said = () => ev("[...document.querySelectorAll('.wz-ctx .wz-ctx-item')].map((b) => ({ word: b.textContent.trim(), sign: !!b.querySelector('svg') }))");
    const words = (rows) => rows.map((r) => r.word);
    const pick = async (word) => {
      const i = await ev(`[...document.querySelectorAll('.wz-ctx .wz-ctx-item')].findIndex((b) => b.textContent.trim().toLowerCase() === ${J(word.toLowerCase())})`);
      if (i < 0) return false;
      await ev(`document.querySelectorAll('.wz-ctx .wz-ctx-item')[${i}].setAttribute('data-test-pick', ''); null`);
      return press('.wz-ctx [data-test-pick]', 700);
    };
    const fresh = async () => { await ev('window.__was = 1; null'); await app.reload(); await app.waitFor("!window.__was && document.readyState === 'complete' && typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoTheme", { label: 'a new document', timeout: 30000 }); await sleep(400); };
    await app.emulateDpr(1, 1920, 970);
    await app.goto('/');

    for (const [theme, name] of THEMES) {
      await ev("location.hash = '#/'; null"); await sleep(400);
      await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-first-run-done','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); null");
      await fresh();
      const one = `orr-${name}-1`, two = `orr-${name}-2`;
      await ev(`(() => { const W = window; const p = W.wrizoCreateProject('Salt Road'); W.wrizoPatchProject(p.id, { docSettings: { menuType: 'story' } });
        W.wrizoCreateJournalPage({ id: ${J(one)}, text: ${J(ONE)}, projectId: p.id, origin: 'project', source: 'page', orderIndex: 0, createdAt: '2026-04-01T00:00:00.000Z' });
        W.wrizoCreateJournalPage({ id: ${J(two)}, text: ${J(TWO)}, projectId: p.id, origin: 'project', source: 'page', orderIndex: 1, createdAt: '2026-04-01T00:00:01.000Z' });
        W.wrizoCreateJournalPage({ id: 'orr-${name}-b', text: 'People', pageType: 'board', projectId: p.id, origin: 'project', source: 'page', createdAt: '2026-04-02T00:00:00.000Z', boxes: ${J(BOXES)} });
        for (const id of ${J([one, two])}) localStorage.setItem('wrizo-mode-page-' + id, 'drafting');
        W.wrizoFlushNow(); return null; })()`);
      await ev(`window.wrizoTheme.set(${J(theme)}); history.replaceState(null, '', '/?reorg=1&plans=1#/page/${one}'); null`);
      await fresh();
      await soft("!!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", 60000);
      await sleep(1500);
      const openTab = async (tab) => {
        if (await ev("document.querySelector('.wz-sliver')?.getAttribute('data-open') !== 'true'")) await press('.wz-sliver-grip', 1100);
        if (await ev(`document.querySelector('#wz-sliver-tab-${tab}')?.getAttribute('aria-selected') !== 'true'`)) await press(`#wz-sliver-tab-${tab}`, 1100);
      };

      // ---- Names
      await openTab('names');
      await soft("!!document.querySelector('[data-story-names] [data-name-row=\"Maren Oake\"]')", 9000);
      await right('[data-story-names] [data-name-row="Maren Oake"] [data-name]');
      const person = await said();
      // SUCCESSOR (FIX, Jan 1: L137, the row that opens a person's or place's note reads Open Note). The old line:
      //> ok(`[${name}] N1 a right-click on a person says Next Place, Her Card, Where Did I Say That? and Rename Everywhere, each with its sign`,
      ok(`[${name}] N1 a right-click on a person says Next Place, Open Note, Where Did I Say That? and Rename Everywhere, each with its sign`,
        //> ['Next Place', 'Her Card', 'Where Did I Say That?', 'Rename Everywhere'].every((w) => words(person).includes(w)) && person.every((r) => r.sign), person);
        ['Next Place', 'Open Note', 'Where Did I Say That?', 'Rename Everywhere'].every((w) => words(person).includes(w)) && person.every((r) => r.sign), person);
      await esc();
      await right('[data-story-names] [data-name-row="The Anchor"] [data-name]');
      const place = await said();
      // SUCCESSOR (FIX, Jan 1: L137, the row that opens a person's or place's note reads Open Note). The old line:
      //> ok(`[${name}] N2 a right-click on a place says Her Card among them`, words(place).includes('Her Card'), place);
      ok(`[${name}] N2 a right-click on a place says Open Note among them`, words(place).includes('Open Note'), place);
      await esc();
      await right('[data-story-names] [data-name-row="Maren Oake"] [data-name]');
      await pick('Rename Everywhere');
      const asks = await ev("(() => { const i = document.querySelector('[data-cast-newname]'); return i ? i.getAttribute('placeholder') : null; })()");
      ok(`[${name}] N3 Rename Everywhere from there asks her for the new name`, /Maren Oake/.test(asks ?? ''), asks);
      await esc();

      // ---- Sections
      await openTab('parts');
      await soft(`!!document.querySelector('[data-part-row="${two}"]')`, 9000);
      await sleep(400);
      await press(`[data-part-more="${two}"]`, 600);
      const more = await said();
      const inline = await ev("document.querySelectorAll('.reorg-part-menu').length");
      ok(`[${name}] S1 a Section's ⋯ opens the one menu, a word and a sign for each act, and no small row of signs under the row`,
        ['move up', 'move down', 'trash'].every((w) => words(more).some((x) => x.toLowerCase() === w)) && words(more).some((x) => /^(Merge|Join)/.test(x)) && more.every((r) => r.sign) && words(more).at(-1) === 'Trash' && inline === 0, { more, inline });
      await press(`[data-part-more="${two}"]`, 600);
      const shut = await ev("!document.querySelector('.wz-ctx')");
      ok(`[${name}] S4 the ⋯ pressed again shuts it`, shut, shut);
      if (!shut) await esc();
      await right(`[data-part-row="${two}"]`);
      const byRight = await said();
      ok(`[${name}] S2 a right-click on a Section's row opens the same menu`, more.length > 0 && words(byRight).join('|') === words(more).join('|'), { byRight: words(byRight) });
      const order = () => ev("[...document.querySelectorAll('[data-part-row]')].map((e) => e.getAttribute('data-part-row'))");
      const was = await order();
      await pick('Move up');
      await sleep(600);
      const now = await order();
      ok(`[${name}] S3 Move up from there moves the Section`, was.indexOf(two) === 1 && now.indexOf(two) === 0, { was, now });

      // ---- the frames she is shown (no verdict of their own): a Section's menu and a person's, at three widths
      for (const [w, h] of WIDTHS) {
        await app.emulateDpr(1, w, h); await sleep(900);
        const snap = async (tag) => fs.writeFileSync(path.join(FRAMES, `${name}-${tag}-${w}.png`), Buffer.from(await app.screenshot(), 'base64'));
        await openTab('parts'); await right('[data-part-row]'); await snap('section'); if (await ev("!!document.querySelector('.wz-ctx')")) await esc();
        await openTab('names'); await right('[data-story-names] [data-name-row="Maren Oake"] [data-name]'); await snap('person'); if (await ev("!!document.querySelector('.wz-ctx')")) await esc();
      }
      await app.emulateDpr(1, 1920, 970); await sleep(600);

      // ---- and Her Card, last: it leaves the Page
      await openTab('names');
      await soft("!!document.querySelector('[data-story-names] [data-name-row=\"Maren Oake\"]')", 9000);
      await right('[data-story-names] [data-name-row="Maren Oake"] [data-name]');
      // SUCCESSOR (FIX, Jan 1: L137 calls a Card a Note). The old line:
      //> await pick('Her Card');
      await pick('Open Note');
      const card = await soft(`location.hash.includes('orr-${name}-b') && !!document.querySelector('.board-popup')`, 12000);
      ok(`[${name}] N4 Her Card from there opens her Card on its Board`, card, await ev('location.hash'));
      await esc();
    }
  });
} catch (e) {
  fails += 1;
  console.log(`HARNESS ERROR ${e && e.stack ? e.stack : e}`);
}
const pass = fails === 0 && count === EXPECTED;
console.log(pass ? `\nONE-RIGHT-CLICK-ROWS-DEC25 VERIFY: PASS (${count} checks)` : `\nONE-RIGHT-CLICK-ROWS-DEC25 VERIFY: FAIL - ${fails}/${count} failed (of ${EXPECTED})`);
process.exit(pass ? 0 : 1);
