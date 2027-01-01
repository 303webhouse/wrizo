// THE SHELF'S ICONS NAME THEMSELVES IN MACHINA AND ARBOR TOO (Fable, Dec 5, 12:53 am: "Machina's and Arbor's Shelf icons: yes, the same pop-up there (the browser's own title does not show
// on keyboard focus)"; Nick, Dec 4: "every icon-only item names itself in a small pop-up on hover and on keyboard focus, and to a screen reader"). Flux's is read by flux-icons-dec4.mjs.
//   ICONS   [Machina, Arbor] a Shelf row's two acts are icons, reachable, named with the page's title to a screen reader, with no native title
//   HOVER   ...each name (File, Trash) comes out under its icon, taking no press, and leaves with the pointer
//   KEY     ...and with the keyboard's focus on an act
//   PRESS   ...File still opens the Add to sheet, and no pop-up is left behind
// Frames: the Shelf row with its pop-up, each theme. Run (from apps/desktop): node scripts/harness/shelf-popup-dec5.mjs
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
// SUPERSEDED (FIX, Dec 25: the menu review's piece E, one list - Nick's yes; the brief: "The ⋯ on every row"): a row's icons (pin, File, Trash) are lines of its ⋯ and right-click in the list. Each old
// line is kept verbatim (//>) with its successor.
import { rowMenu, pick, shutMenu } from './one-list/doors.mjs';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
const FRAMES = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'shelf-popup');
fs.mkdirSync(FRAMES, { recursive: true });

let fails = 0, count = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'} ${name}${pass ? '' : ` :: ${J(got)}`}`); };

const READ = (sel) => `(() => [...document.querySelectorAll('${sel}')].map((b) => { const r = b.getBoundingClientRect(); const svg = b.querySelector('svg'); const sr = svg && getComputedStyle(svg).display !== 'none' ? svg.getBoundingClientRect() : null; const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
  return { name: b.getAttribute('aria-label') || '', words: (b.innerText || '').trim(), icon: !!sr && sr.width >= 10 && sr.height >= 10, title: b.getAttribute('title'), on: b.getAttribute('aria-pressed') === 'true',
    x: Math.round(r.left), w: Math.round(r.width), cx: Math.round(r.left + r.width / 2), cy: Math.round(r.top + r.height / 2), bottom: Math.round(r.bottom), seen: !!hit && (hit === b || b.contains(hit)) }; }))()`;
// the small pop-up that is not the rail's own
const TIP = `(() => { const t = [...document.querySelectorAll('.wz-rail-tip')].find((e) => !e.hasAttribute('data-rail-tip')); if (!t) return null; const r = t.getBoundingClientRect(); const s = getComputedStyle(t);
  return { text: t.textContent.trim(), left: r.left, right: r.right, top: r.top, mid: r.left + r.width / 2, vw: window.innerWidth, press: s.pointerEvents, shown: s.visibility !== 'hidden' && s.display !== 'none' && r.width > 10 }; })()`;
const iconed = (list, names) => Array.isArray(list) && list.length === names.length && list.every((b, i) => b.icon && !b.words && b.seen && b.name === names[i]);
const named = (tip, b, text) => !!tip && tip.shown && tip.text === text && tip.top >= b.bottom - 1 && Math.abs(tip.mid - b.cx) <= 3 && tip.left >= 0 && tip.right <= tip.vw && tip.press === 'none';

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const move = async (x, y) => { await app.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y, button: 'none', pointerType: 'mouse' }); await sleep(400); };
  const click = async (x, y) => { await move(x, y); for (const type of ['mousePressed', 'mouseReleased']) await app.cdp('Input.dispatchMouseEvent', { type, x, y, button: 'left', clickCount: 1, pointerType: 'mouse' }); await sleep(800); };
  const press = async (key, code, vk) => { for (const type of ['rawKeyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type, key, code, windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk }); await sleep(500); };
  const shot = async (name) => fs.writeFileSync(path.join(FRAMES, `${name}.png`), Buffer.from(await app.screenshot(), 'base64'));
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); null");
  await app.reload();
  await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoCreateProject", { label: 'the seams', timeout: 20000 });
  await ev(`(() => { const W = window; const mill = W.wrizoCreateProject('The Mill');
    W.wrizoCreateJournalPage({ id: 'fi-board', text: 'Chapters', pageType: 'board', projectId: mill.id, origin: 'project', source: 'page', createdAt: '2026-04-02T00:00:00.000Z',
      boxes: [{ id: 'b1', kind: 'text', x: 0.05, y: 0.06, w: 0.2, h: 0.105, z: 1, text: 'First', seq: 1 }, { id: 'b2', kind: 'text', x: 0.4, y: 0.2, w: 0.2, h: 0.105, z: 1, text: 'Second', seq: 2 }] });
    W.wrizoCreateJournalPage({ id: 'fi-loose', text: 'A loose page about the river', createdAt: '2026-04-03T00:00:00.000Z', source: 'page', origin: 'loose' });
    W.wrizoFlushNow(); return true; })()`);

  const ACTS = '.wz-reorg-unfiled-row[data-entry-id="fi-loose"] :is([data-unfiled-file], [data-unfiled-trash])';
  for (const [theme, label] of [['machina', 'Machina'], ['plateau', 'Arbor']]) {
    await app.waitFor('!!window.wrizoTheme', { label: 'the theme seam', timeout: 20000 });
    await ev(`window.wrizoTheme.set('${theme}'); history.replaceState(null, '', '/?reorg=1#/page/fi-board'); null`);
    await app.reload();
    await app.waitFor(`!!document.querySelector('[data-reorg-rail] [data-category="reorg-unfiled"]')`, { label: `the rail (${theme})`, timeout: 20000 }).catch(() => {});
    if (theme === 'plateau') await ev("document.documentElement.setAttribute('data-room','light'); null");
    await sleep(1200);
    const worn = await ev("[document.documentElement.getAttribute('data-theme'), document.documentElement.getAttribute('data-arbor2-room')]");
    ok(`THEME [${label}] the page wears ${theme}${theme === 'plateau' ? ', in the day room' : ''}`, worn[0] === theme && (theme !== 'plateau' || worn[1] === 'day'), worn);
    await ev("document.querySelector('[data-reorg-rail] [data-category=\"reorg-unfiled\"]').click(); null");
    //> await app.waitFor(`!!document.querySelector('${ACTS}')`, { label: `the Shelf (${theme})`, timeout: 10000 }).catch(() => {});
    //> await sleep(900);
    //> const first = await ev(READ(ACTS));
    //> if (first.length) await move(first[0].cx - 60, first[0].cy);
    //> await sleep(300);
    //> const rows = await ev(READ(ACTS));
    //> const names = rows.map((b) => b.name);
    //> ok(`ICONS [${label}] a row's two acts are icons, reachable, named with the page's title, with no native title`, rows.length === 2 && iconed(rows, names) && names.every((n) => n.includes('A loose page')) && rows.every((b) => !b.title), rows);
    //> const tips = [];
    //> for (let i = 0; i < rows.length; i += 1) {
      //> await move(rows[i].cx, rows[i].cy);
      //> const tip = await ev(TIP);
      //> if (i === 0) await shot(`${theme}-shelf-hover`);
      //> tips.push({ tip: tip && tip.text, ok: named(tip, rows[i], ['File', 'Trash'][i]) });   // one act, one word in all three themes (Fable, Dec 5, 2:31 am: "Add" reads as making something new)
      //> await move(683, 600);
    //> }
    //> ok(`HOVER [${label}] File and Trash come out under their icons, take no press, and leave with the pointer`, tips.length === 2 && tips.every((t) => t.ok) && (await ev(TIP)) === null, tips);
    //> await ev(`document.querySelector('${ACTS}').focus(); null`);
    //> await press('Tab', 'Tab', 9);
    //> const held = await ev("document.activeElement && document.activeElement.hasAttribute('data-unfiled-trash')");
    //> const keyTip = await ev(TIP);
    //> ok(`KEY [${label}] with the keyboard's focus on an act its name is in the pop-up`, held === true && !!keyTip && keyTip.text === 'Trash', { held, keyTip });
    //> await ev('document.activeElement && document.activeElement.blur(); null');
    //> if (rows.length) await click(rows[0].cx, rows[0].cy);
    //> const sheet = await ev("(() => !!document.querySelector('[role=\"dialog\"]'))()");
    //> ok(`PRESS [${label}] a press on File opens the Add to sheet, and no pop-up is left behind`, sheet === true && (await ev(TIP)) === null, { sheet });
    await app.waitFor("!!document.querySelector('[data-onelist] [data-entry-id=\"fi-loose\"]')", { label: `the Shelf (${theme})`, timeout: 10000 }).catch(() => {});
    await sleep(900);
    const WORDS = "[...document.querySelectorAll('.wz-ctx .wz-ctx-item')].map((b) => b.textContent.trim())";
    const more = await ev("(() => { const b = document.querySelector('[data-onelist] [data-entry-id=\"fi-loose\"] > [data-row-more]'); if (!b) return null; const r = b.getBoundingClientRect(); return { w: Math.round(r.width), h: Math.round(r.height), name: b.getAttribute('aria-label'), x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()");
    ok(`ICONS [successor] [${label}] a Shelf row's ⋯ stands on it, pressable, named with the page's title`, !!more && more.w >= 24 && more.h >= 24 && more.name.includes('A loose page'), more);
    await rowMenu(app, 'fi-loose');
    const words = await ev(WORDS);
    // SUCCESSOR (Fable, Jan 1, 2027: no "a" in the app's menus; Nick, 12:05 am). The old line, verbatim:
    //> ok(`HOVER [successor] [${label}] its list holds Add to a Project… and Trash`, words.includes('Add to a Project…') && words.includes('Trash'), words);
    ok(`HOVER [successor] [${label}] its list holds Add to a Project… and Trash`, words.includes('Add to Project…') && words.includes('Trash'), words);
    await shutMenu(app);
    await ev("document.querySelector('[data-onelist] [data-entry-id=\"fi-loose\"] > button').focus(); null");
    await app.cdp('Input.dispatchKeyEvent', { type: 'keyDown', key: 'F10', code: 'F10', windowsVirtualKeyCode: 121, modifiers: 8 });
    await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: 'F10', code: 'F10', windowsVirtualKeyCode: 121, modifiers: 8 });
    await sleep(500);
    const keyed = await ev(WORDS);
    ok(`KEY [successor] [${label}] Shift+F10 on the row opens the same list`, JSON.stringify(keyed) === JSON.stringify(words), keyed);
    // SUCCESSOR (Fable, Jan 1, 2027: no "a" in the app's menus; Nick, 12:05 am). The old line, verbatim:
    //> await pick(app, '/^Add to a Project…$/'); await sleep(500);
    await pick(app, '/^Add to Project…$/'); await sleep(500);
    // SUPERSEDED (Fable, Dec 26: the one window that adds, moves and copies, reorg/PageActDialog.tsx, in place of the old Add to sheet), verbatim:
    //> const sheet = await ev("(() => !!document.querySelector('[role=\"dialog\"]'))()");
    //> ok(`PRESS [successor] [${label}] Add to a Project… opens the Add to sheet`, sheet === true, { sheet });
    const sheet = await ev("(() => !!document.querySelector('[data-page-act-dialog=\"add\"]'))()");
    ok(`PRESS [successor 2] [${label}] Add to a Project… opens the one window`, sheet === true, { sheet });
    await press('Escape', 'Escape', 27);
  }
});
console.log(`SHELF-POPUP-DEC5 VERIFY: ${fails || !count ? `FAIL - ${fails}/${count} failed` : `PASS (${count}/${count} checks)`}`);
process.exit(fails || !count ? 1 : 0);
