// THE BOARD'S VIEW ICONS DO NOT CHANGE UNDER A POINTER (Nick, Dec 4, 7:40 pm; Fable, 7:42 pm). Each grew a word beside its icon on hover, which moved the others.
// They stay icons; the view's name comes out in the small pop-up (the rail's own look) on hover and on keyboard focus. Flux writes the words on its buttons all the
// time, so it needs no pop-up and only has to hold still.
//   STILL  a pointer resting on a view, and the keyboard's focus on one, move and widen nothing in the strip
//   NAME   [Machina, Arbor] the view's name is in the pop-up, under its icon and inside the window; it leaves with the pointer and on a press
//   PRESS  a press still switches the view
//   PAGE   on a Page's top bar, no button grows under a pointer either
// Run (from apps/desktop): node scripts/harness/view-icons-dec4.mjs
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
const FRAMES = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'view-icons');
fs.mkdirSync(FRAMES, { recursive: true });

let fails = 0, count = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'} ${name}${pass ? '' : ` :: ${J(got)}`}`); };

const BTN = '.reorg-top .show-as button';
const STRIP = `(() => [...document.querySelectorAll('${BTN}')].map((b) => { const r = b.getBoundingClientRect(); const w = b.querySelector('.show-as-word'); const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
  return { view: b.getAttribute('data-view') || 'stack', name: b.getAttribute('aria-label') || (b.textContent || '').trim(), title: b.getAttribute('title'), x: Math.round(r.left), w: Math.round(r.width), cx: Math.round(r.left + r.width / 2), cy: Math.round(r.top + r.height / 2), bottom: Math.round(r.bottom),
    word: !!w && getComputedStyle(w).display !== 'none', on: b.getAttribute('aria-pressed') === 'true', seen: !!hit && (hit === b || b.contains(hit)) }; }))()`;
const TIP = `(() => { const t = document.querySelector('[data-view-tip]'); if (!t) return null; const r = t.getBoundingClientRect(); const s = getComputedStyle(t);
  const hit = s.pointerEvents; return { text: t.textContent.trim(), left: Math.round(r.left), right: Math.round(r.right), top: Math.round(r.top), mid: Math.round(r.left + r.width / 2), w: Math.round(r.width), press: hit, vw: window.innerWidth, shown: s.visibility !== 'hidden' && s.display !== 'none' && r.width > 10 }; })()`;
const places = (s) => J((s || []).map((b) => [b.view, b.x, b.w, b.word]));

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const move = async (x, y) => { await app.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y, button: 'none', pointerType: 'mouse' }); await sleep(600); };
  const click = async (x, y) => { await move(x, y); for (const type of ['mousePressed', 'mouseReleased']) await app.cdp('Input.dispatchMouseEvent', { type, x, y, button: 'left', clickCount: 1, pointerType: 'mouse' }); await sleep(800); };
  const tab = async () => { for (const type of ['rawKeyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type, key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9, nativeVirtualKeyCode: 9 }); await sleep(500); };
  const shot = async (name) => fs.writeFileSync(path.join(FRAMES, `${name}.png`), Buffer.from(await app.screenshot(), 'base64'));
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); null");
  await app.reload();
  await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoCreateProject", { label: 'the seams', timeout: 20000 });
  await ev(`(() => { const W = window; const mill = W.wrizoCreateProject('The Mill');
    W.wrizoCreateJournalPage({ id: 'vi-page', text: 'The mill at Harrow', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', projectId: mill.id });
    W.wrizoCreateJournalPage({ id: 'vi-board', text: 'Chapters', pageType: 'board', projectId: mill.id, origin: 'project', source: 'page', createdAt: '2026-04-02T00:00:00.000Z',
      boxes: [{ id: 'b1', kind: 'text', x: 0.05, y: 0.06, w: 0.2, h: 0.105, z: 1, text: 'First', seq: 1 }, { id: 'b2', kind: 'text', x: 0.4, y: 0.2, w: 0.2, h: 0.105, z: 1, text: 'Second', seq: 2 }] });
    return true; })()`);

  for (const [theme, name] of [['machina', 'Machina'], ['plateau', 'Arbor'], ['flux', 'Flux']]) {
    const open = async (id, sel) => {
      await app.waitFor('!!window.wrizoTheme', { label: 'the theme seam', timeout: 20000 });
      await ev(`window.wrizoTheme.set('${theme}'); history.replaceState(null, '', '/?reorg=1#/page/${id}'); null`);
      await app.reload();
      await app.waitFor(`!!document.querySelector('${sel}')`, { label: `${id} (${theme})`, timeout: 20000 }).catch(() => {});
      if (theme === 'plateau') await ev("document.documentElement.setAttribute('data-room','light'); null");
      await sleep(1200);
    };
    await open('vi-board', BTN);
    const worn = await ev("[document.documentElement.getAttribute('data-theme'), document.documentElement.getAttribute('data-arbor2-room')]");
    ok(`THEME [${name}]: the Board wears ${theme}${theme === 'plateau' ? ', its day room' : ''}`, worn[0] === theme && (theme !== 'plateau' || worn[1] === 'day'), worn);

    await move(683, 600);
    const rest = await ev(STRIP);
    // SUPERSEDED (Nick, Dec 4: icons before words; Fable, 8:32 pm: Flux's Board views and Shelf acts become icons).  The line(s) as they stood, verbatim:
    // const worded = theme === 'flux';
    // SUCCESSOR (VISUAL-B, Dec 26; L120's table and piece H: a Board's views are words in the top row, the rest under More), verbatim:
    //> const worded = false;   // [successor] Flux draws icons too: the same STILL, NAME and PRESS hold in all three
    const worded = true;
    // SUCCESSOR (VISUAL-B, Dec 26; L120's table and piece H: a Board's views are words in the top row, the rest under More); a Board of loose Cards offers Cards, Storyboard and More, verbatim:
    //> ok(`REST [${name}]: the strip shows ${worded ? 'its words' : 'icons only'}, each button reachable and named`, rest.length >= 4 && rest.every((b) => b.seen && !!b.name && (worded || !b.word)), rest);
    ok(`REST [${name}]: the strip shows ${worded ? 'its words' : 'icons only'}, each button reachable and named`, rest.length >= 3 && rest.every((b) => b.seen && !!b.name && (worded || !b.word)), rest);
    const other = rest.find((b) => !b.on && b.view !== 'stack');
    await move(other.cx, other.cy);
    await sleep(400);
    const hover = await ev(STRIP);
    const tipH = await ev(TIP);
    await shot(`${theme}-hover`);
    ok(`STILL [${name}]: with the pointer resting on a view, nothing in the strip moves or widens`, places(hover) === places(rest), { rest: places(rest), hover: places(hover) });
    if (worded) {
      ok(`NAME [${name}]: its words are on the buttons already, so no pop-up comes`, tipH === null, tipH);
    } else {
      ok(`NAME [${name}]: the view's name comes out under its icon, inside the window, taking no press`, !!tipH && tipH.shown && tipH.text === other.name && tipH.top >= other.bottom && (Math.abs(tipH.mid - other.cx) <= 2) && tipH.left >= 0 && tipH.right <= tipH.vw && tipH.press === 'none', { tipH, other });
      ok(`NAME [${name}]: no second, native pop-up is asked for (no title on the buttons)`, rest.every((b) => !b.title), rest.map((b) => b.title));
    }
    await move(683, 600);
    ok(`NAME [${name}]: the pop-up leaves with the pointer`, (await ev(TIP)) === null, await ev(TIP));

    // the keyboard: from the first view, Tab to the next
    await ev(`document.querySelector('${BTN}').focus(); null`);
    await tab();
    const held = await ev("(() => { const a = document.activeElement; return a && a.closest('.show-as') ? a.getAttribute('aria-label') || (a.textContent || '').trim() : null; })()");
    const keyed = await ev(STRIP);
    const tipK = await ev(TIP);
    ok(`STILL [${name}]: with the keyboard's focus on a view, nothing in the strip moves or widens`, !!held && places(keyed) === places(rest), { held, keyed: places(keyed) });
    if (!worded) ok(`NAME [${name}]: the focused view's name is in the pop-up`, !!tipK && tipK.shown && tipK.text === held, { tipK, held });

    await click(other.cx, other.cy);
    const pressed = await ev(STRIP);
    ok(`PRESS [${name}]: a press still switches the view, and the pop-up is gone`, !!pressed.find((b) => b.view === other.view && b.on) && (await ev(TIP)) === null, { pressed: pressed.filter((b) => b.on).map((b) => b.view) });
    await click(rest[0].cx, rest[0].cy);

    // the Page's top bar: rest the pointer on each of its buttons and see that none of the row moves or widens
    await open('vi-page', '.reorg-top button');
    const ROW = "(() => [...document.querySelectorAll('.reorg-top button')].filter((b) => b.getClientRects().length).map((b) => { const r = b.getBoundingClientRect(); return [Math.round(r.left + r.width / 2), Math.round(r.top + r.height / 2), Math.round(r.left), Math.round(r.width)]; }))()";
    await move(683, 600);
    const row = await ev(ROW);
    const grew = [];
    for (const [x, y] of row) {
      await move(x, y);
      const now = await ev(ROW);
      const was = J(row.map((r) => r.slice(2))), is = J(now.map((r) => r.slice(2)));
      if (was !== is) grew.push({ at: [x, y], is });
      await move(683, 600);
    }
    ok(`PAGE [${name}]: no button on a Page's top bar moves or widens under a pointer (${row.length} read)`, row.length >= 4 && grew.length === 0, grew.slice(0, 2));
  }
});

console.log(`\nVIEW-ICONS-DEC4 VERIFY: ${fails ? 'FAIL' : 'PASS'} (${count - fails}/${count} checks)`);
process.exit(fails ? 1 : 0);
