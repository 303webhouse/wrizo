// RAIL WORDS ONLY ON HOVER (VISUAL-B; Nick, Dec 13, 2:58 am: "I don't like the text sitting next to the rail menu buttons. It should only appear when the buttons are hovered over."; Fable, 2:59 am: RULED, build it).
// At rest the rail shows its icons alone. A door's word comes out beside the rail while a pointer or the keyboard's focus rests on it, and (a touch screen has no hover) while a finger is on it.
// Every door keeps its accessible name. The rail does not change width and nothing beside it moves when a word appears. Every theme (the rail is one component). The Rail names switch stays, so a writer can still have the words drawn.
// Read live in Arbor, Flux and Machina on the redesign (?reorg=1) at 1366 x 768. Run on Actions (never on the box without a grant):  node apps/desktop/scripts/harness/rail-hover-dec13.mjs
//
//   H1  untouched: no rail name is drawn, yet every door, her place and the foot hold their word (not display:none, not hidden); the switch reads off; nothing was saved
//   H2  a pointer on a door brings its word out beside the rail, whole and on top, level with the button; moving away takes it back; the rail's width and the page do not move
//   H3  keyboard focus brings the word out too; leaving takes it back
//   H4  a finger on a door shows its word, and lifting takes it away (Machina)
//   H5  the switch on: the words are drawn, hovering brings nothing out, the choice is saved; off again: icons alone and the saved fact says so
//   H6  the reader's own control: with the words drawn the reader says "drawn" for every door (so the "none drawn" of H1 is a reading, not a blind spot)
import { withHarness } from '../runtime-verify.mjs';

const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const THEMES = [['plateau', 'Arbor'], ['flux', 'Flux'], ['machina', 'Machina']];

const click = (app, sel) => app.evalJs(`(() => { const b = document.querySelector(${JSON.stringify(sel)}); if (!b) return false; b.click(); return true; })()`);
const PAGE = "(() => { const e = document.querySelector('.mode-page'); if (!e) return null; const r = e.getBoundingClientRect(); return [r.left, r.top, r.width, r.height].map(Math.round); })()";
// every named thing on the rail (her place, the places, the foot): its word, whether the word is DRAWN, and whether the word is still IN the button for a screen reader
const NAMES = `(() => { const rail = document.querySelector('[data-reorg-rail]'); if (!rail) return null;
  const items = [...rail.querySelectorAll('.wz-reorg-where-item, .wz-reorg-doors > [data-category], .wz-strip-foot [data-category]')];
  return { width: Math.round(rail.getBoundingClientRect().width), items: items.map((b) => { const l = b.querySelector('.wz-strip-label'); const r = l ? l.getBoundingClientRect() : null; const cs = l ? getComputedStyle(l) : null;
    return { id: b.getAttribute('data-category') || 'where', word: l ? l.textContent.trim() : '', drawn: !!r && r.width > 4 && r.height > 4 && cs.visibility !== 'hidden',
      kept: !!l && cs.display !== 'none' && cs.visibility !== 'hidden' && (b.textContent || '').includes(l.textContent.trim()) && !!l.textContent.trim(), aria: b.getAttribute('aria-label') }; }) }; })()`;
const SWITCH = "(() => { const b = document.querySelector('[data-rail-names-switch]'); return b ? { role: b.getAttribute('role'), on: b.getAttribute('aria-checked'), word: (b.textContent || '').trim() } : null; })()";
const TIP = `(() => { const t = document.querySelector('[data-rail-tip]'); if (!t) return null; const r = t.getBoundingClientRect(); const rail = document.querySelector('[data-reorg-rail]').getBoundingClientRect();
  const old = t.style.pointerEvents; t.style.pointerEvents = 'auto'; const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); t.style.pointerEvents = old;
  return { word: (t.textContent || '').trim(), beside: r.left >= rail.right - 1, inside: r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight, whole: r.width > 10 && r.height > 10, onTop: hit === t || t.contains(hit), top: Math.round(r.top), height: Math.round(r.height) }; })()`;
const FACT = "(() => { const all = []; for (let i = 0; i < localStorage.length; i += 1) { try { const v = JSON.parse(localStorage.getItem(localStorage.key(i))); if (v && v.railNames) all.push(v.railNames); } catch { /* not a record */ } } return all[0] ?? null; })()";
const door = (id) => `[data-reorg-rail] [data-category="${id}"]`;
const point = (app, sel) => app.evalJs(`(() => { const b = document.querySelector(${JSON.stringify(sel)}); if (!b) return null; const r = b.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2), top: Math.round(r.top), bottom: Math.round(r.bottom) }; })()`);
const move = (app, x, y) => app.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y, button: 'none', pointerType: 'mouse' });
const tab = async (app) => { for (const type of ['rawKeyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type, key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9, nativeVirtualKeyCode: 9 }); };

async function open(app, theme, door0) {
  await app.evalJs(`window.wrizoTheme.set('${theme}'); history.replaceState(null, '', '/?reorg=1#/page/rh-a'); null`);
  await app.reload();
  await app.waitFor("!!document.querySelector('[data-reorg-rail]')", { label: 'the rail', timeout: 20000 }).catch(() => {});
  await sleep(1200);
  if (door0) { await click(app, door(door0)); await sleep(900); }
}

await withHarness(async (app) => {
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await app.evalJs("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); null");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk' });
  await app.evalJs(`(() => {
    const W = window;
    const d = W.wrizoCreateDrawer('Grants');
    const p = W.wrizoCreateProject('Budget'); W.wrizoSetProjectDrawer(p.id, d.id);
    W.wrizoCreateJournalPage({ id: 'rh-a', text: 'A project page.', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'project', projectId: p.id, orderIndex: 0 });
    W.wrizoFlushNow();
    return true;
  })()`);

  // phase one: the rail UNTOUCHED, in each theme (nothing has been switched yet, so nothing is saved)
  for (const [theme, name] of THEMES) {
    await open(app, theme, null);
    await move(app, 700, 400); await sleep(400);
    const rest = await app.evalJs(NAMES);
    const page0 = await app.evalJs(PAGE);
    // the switch lives in Settings: read it there, then close Settings again (Arbor's names step aside while a pop-out is open, so the names were read with it shut)
    await click(app, door('settings')); await sleep(900);
    const sw = await app.evalJs(SWITCH);
    const fact = await app.evalJs(FACT);
    await click(app, door('settings')); await sleep(700);
    await move(app, 700, 400); await sleep(300);
    // PARKED, NOT DELETED (NOMAD; Fable, Dec 25, piece A: one switch puts the names on the rail, the Edge and a Board's strip, and says "Names on Icons"), verbatim; its successor is the same line with the new word:
    //> ok(`H1 [${name}]: untouched, no rail name is drawn, every door still holds its word, the switch reads off, and nothing is saved`,
    //> // SUPERSEDED (VISUAL-B, Dec 23; Fable's walk, row 10: a Settings row's words are in Title Case). The line as it stood, verbatim:
    //> //> !!rest && rest.items.length >= 8 && rest.items.every((i) => !i.drawn) && rest.items.every((i) => i.kept) && !!sw && sw.role === 'switch' && sw.on === 'false' && sw.word === 'Rail names' && fact === null, { rest, sw, fact });
    //> !!rest && rest.items.length >= 8 && rest.items.every((i) => !i.drawn) && rest.items.every((i) => i.kept) && !!sw && sw.role === 'switch' && sw.on === 'false' && sw.word === 'Rail Names' && fact === null, { rest, sw, fact });
    ok(`H1 [${name}]: untouched, no rail name is drawn, every door still holds its word, the switch reads off, and nothing is saved`,
      // SUPERSEDED (VISUAL-B, Dec 23; Fable's walk, row 10: a Settings row's words are in Title Case). The line as it stood, verbatim:
      //> !!rest && rest.items.length >= 8 && rest.items.every((i) => !i.drawn) && rest.items.every((i) => i.kept) && !!sw && sw.role === 'switch' && sw.on === 'false' && sw.word === 'Rail names' && fact === null, { rest, sw, fact });
      !!rest && rest.items.length >= 8 && rest.items.every((i) => !i.drawn) && rest.items.every((i) => i.kept) && !!sw && sw.role === 'switch' && sw.on === 'false' && sw.word === 'Names on Icons' && fact === null, { rest, sw, fact });

    const shelf = await point(app, door('reorg-unfiled'));
    const word = rest?.items.find((i) => i.id === 'reorg-unfiled')?.word;
    await move(app, shelf.x, shelf.y); await sleep(350);
    const tip = await app.evalJs(TIP);
    const during = await app.evalJs(NAMES);
    const page1 = await app.evalJs(PAGE);
    await move(app, 700, 400); await sleep(350);
    const gone = await app.evalJs(TIP);
    ok(`H2 [${name}]: a pointer on a door brings its word out beside the rail, whole, on top and level with it; away takes it back; the rail and the page do not move`,
      !!tip && tip.word === word && tip.beside && tip.inside && tip.whole && tip.onTop && tip.top + tip.height / 2 >= shelf.top && tip.top + tip.height / 2 <= shelf.bottom && gone === null
      && during?.width === rest?.width && JSON.stringify(page0) === JSON.stringify(page1), { tip, gone, word, shelf, width: [rest?.width, during?.width], page0, page1 });

    await app.evalJs(`document.querySelector(${JSON.stringify(door('reorg-projects'))})?.focus(); null`);
    await tab(app); await sleep(350);
    const focused = await app.evalJs("document.activeElement?.getAttribute('data-category') ?? null");
    const ktip = await app.evalJs(TIP);
    await app.evalJs('document.activeElement?.blur(); null'); await sleep(350);
    const kgone = await app.evalJs(TIP);
    const kword = rest?.items.find((i) => i.id === focused)?.word;
    ok(`H3 [${name}]: keyboard focus brings the word out beside the rail; leaving takes it back`,
      !!focused && !!kword && !!ktip && ktip.word === kword && ktip.beside && ktip.onTop && kgone === null, { focused, ktip, kgone, kword });

    if (theme === 'machina') {
      // a finger: no hover on a touch screen, so the word shows while the finger is on the icon (touch points through the browser's own input path)
      const t = await point(app, door('reorg-unfiled'));
      await app.cdp('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: t.x, y: t.y, id: 1 }] }); await sleep(350);
      const ttip = await app.evalJs(TIP);
      await app.cdp('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await sleep(350);
      const tgone = await app.evalJs(TIP);
      ok(`H4 [${name}]: a finger on a door shows its word while it rests there; lifting takes it away`,
        !!ttip && ttip.word === word && ttip.beside && ttip.onTop && tgone === null, { ttip, tgone, word });
    }
  }

  // phase two: the switch on, in each theme (it starts off each time: the last theme's pass ended with it off again)
  for (const [theme, name] of THEMES) {
    await open(app, theme, 'settings');
    await click(app, '[data-rail-names-switch]'); await sleep(600);
    const sw = await app.evalJs(SWITCH);
    const fact = await app.evalJs(FACT);
    await click(app, door('settings')); await sleep(700);
    await move(app, 700, 400); await sleep(350);
    const drawn = await app.evalJs(NAMES);
    const s2 = await point(app, door('reorg-unfiled'));
    await move(app, s2.x, s2.y); await sleep(350);
    const tip = await app.evalJs(TIP);
    await move(app, 700, 400); await sleep(350);
    ok(`H5 [${name}]: the switch on draws every word, hovering brings nothing out, and the choice is saved`,
      !!drawn && drawn.items.every((i) => i.drawn) && sw?.on === 'true' && fact?.on === true && tip === null, { drawn, sw, fact, tip });
    // H6, the control: the reader that said "none drawn" at rest says "drawn" for every door here (a theme whose diamonds step aside is read with the pop-out shut, as above)
    ok(`H6 [${name}]: the reader sees a drawn word when there is one (control for H1)`, !!drawn && drawn.items.length >= 8 && drawn.items.filter((i) => i.drawn).length === drawn.items.length, { count: drawn?.items.length });

    await open(app, theme, 'settings');
    await click(app, '[data-rail-names-switch]'); await sleep(600);
    const fact2 = await app.evalJs(FACT);
    await click(app, door('settings')); await sleep(700);
    await move(app, 700, 400); await sleep(350);
    const off = await app.evalJs(NAMES);
    ok(`H5b [${name}]: off again: icons alone, and the saved fact says off`, !!off && off.items.every((i) => !i.drawn) && fact2?.on === false, { off, fact2 });
  }
});

let bad = 0;
for (const c of checks) { console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  -- ${c.detail.slice(0, 700)}`}`); if (!c.pass) bad += 1; }
console.log(bad ? `\nRAIL-HOVER-DEC13 VERIFY: FAIL - ${bad}/${checks.length} failed` : `\nRAIL-HOVER-DEC13 VERIFY: PASS (${checks.length} checks)`);
process.exit(bad || !checks.length ? 1 : 0);
