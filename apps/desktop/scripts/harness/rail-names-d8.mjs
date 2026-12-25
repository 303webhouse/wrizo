// RAIL NAMES (POLISH; PANEL D8, Nick Dec 1 2:09 pm: "names shown beside the rail's icons in every theme, with a 'Rail names' switch in Settings, on by default, saved with the account").
// Names already stand under every door. The switch takes them off: icons only, and a door's name comes out beside the rail on hover or keyboard focus. Screen readers keep every name.
// Read live in each theme on the redesign as it ships (?reorg=1), at 1366 x 768.
//
//   R1  untouched: every door, her place and the foot show their names, and Settings has a "Rail names" switch, on
//   R2  the switch off: no name is drawn on the rail, every door still holds its name, and neither the rail's width nor the page moves
//   R3  a pointer on a door brings its name out beside the rail, on top and whole; moving away takes it back
//   R4  keyboard focus brings the name out too; leaving takes it back
//   R5  saved with the account: the preference fact holds it, and the names stay off after a reload
//   R6  the switch on again: the names are back, and no name comes out on hover
//
// Run (repo root; the Actions harness, or a box turn):  node apps/desktop/scripts/harness/rail-names-d8.mjs
import { withHarness } from '../runtime-verify.mjs';

const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const THEMES = [['plateau', 'Arbor'], ['flux', 'Flux'], ['machina', 'Machina']];

const click = (app, sel) => app.evalJs(`(() => { const b = document.querySelector(${JSON.stringify(sel)}); if (!b) return false; b.click(); return true; })()`);
const PAGE = "(() => { const e = document.querySelector('.mode-page'); if (!e) return null; const r = e.getBoundingClientRect(); return [r.left, r.top, r.width, r.height].map(Math.round); })()";
// every named thing on the rail (her place, the places, the foot): its word, and whether the word is drawn
const NAMES = `(() => { const rail = document.querySelector('[data-reorg-rail]'); if (!rail) return null;
  const items = [...rail.querySelectorAll('.wz-reorg-where-item, .wz-reorg-doors > [data-category], .wz-strip-foot [data-category]')];
  return { width: Math.round(rail.getBoundingClientRect().width), items: items.map((b) => { const l = b.querySelector('.wz-strip-label'); const r = l ? l.getBoundingClientRect() : null;
    return { id: b.getAttribute('data-category') || 'where', word: l ? l.textContent.trim() : '', drawn: !!r && r.width > 4 && r.height > 4 && getComputedStyle(l).visibility !== 'hidden' }; }) }; })()`;
const SWITCH = "(() => { const b = document.querySelector('[data-rail-names-switch]'); return b ? { role: b.getAttribute('role'), on: b.getAttribute('aria-checked'), word: (b.textContent || '').trim() } : null; })()";
// the name that comes out: it must stand to the right of the rail, inside the window, and be what a pointer would meet there (nothing clips or covers it)
const TIP = `(() => { const t = document.querySelector('[data-rail-tip]'); if (!t) return null; const r = t.getBoundingClientRect(); const rail = document.querySelector('[data-reorg-rail]').getBoundingClientRect();
  const old = t.style.pointerEvents; t.style.pointerEvents = 'auto'; const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); t.style.pointerEvents = old;
  return { word: (t.textContent || '').trim(), beside: r.left >= rail.right - 1, inside: r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight, whole: r.width > 10 && r.height > 10, onTop: hit === t || t.contains(hit), top: Math.round(r.top), height: Math.round(r.height) }; })()`;
const FACT = "(() => { const all = []; for (let i = 0; i < localStorage.length; i += 1) { try { const v = JSON.parse(localStorage.getItem(localStorage.key(i))); if (v && v.railNames) all.push(v.railNames); } catch { /* not a record */ } } return all[0] ?? null; })()";
const door = (id) => `[data-reorg-rail] [data-category="${id}"]`;
const point = (app, sel) => app.evalJs(`(() => { const b = document.querySelector(${JSON.stringify(sel)}); if (!b) return null; const r = b.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2), top: Math.round(r.top), bottom: Math.round(r.bottom) }; })()`);
const move = (app, x, y) => app.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y, button: 'none', pointerType: 'mouse' });
const tab = async (app) => { for (const type of ['rawKeyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type, key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9, nativeVirtualKeyCode: 9 }); };

// how many ears the window has for a key on its way down (the capture phase), read from the browser itself
const keyEars = async (app) => { const w = await app.cdp('Runtime.evaluate', { expression: 'window' }); const l = await app.cdp('DOMDebugger.getEventListeners', { objectId: w.result.objectId }); return l.listeners.filter((x) => x.type === 'keydown' && x.useCapture).length; };
const letter = async (app) => { for (const type of ['rawKeyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type, key: 'q', code: 'KeyQ', windowsVirtualKeyCode: 81, nativeVirtualKeyCode: 81 }); };

async function open(app, theme, door0) {
  await app.evalJs(`window.wrizoTheme.set('${theme}'); history.replaceState(null, '', '/?reorg=1#/page/rn-a'); null`);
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
    W.wrizoCreateJournalPage({ id: 'rn-a', text: 'A project page.', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'project', projectId: p.id, orderIndex: 0 });
    W.wrizoFlushNow();
    return true;
  })()`);

  for (const [theme, name] of THEMES) {
    // each theme starts untouched: the last theme's R6 turned the names back on
    // Arbor's diamonds: the names step aside while a pop-out is open, so hers are read with it shut and the switch with it open
    let on = null;
    // Dec 13 (Nick, 2:58 am; Fable, 2:59 am): an untouched rail now shows icons alone (rail-hover-dec13.mjs reads that), so this file, which is about the names she has CHOSEN to have drawn, gives her the choice
    // first, by the app's own preference seam (what the switch saves), then reads what the old R1 read.
    const chooseOn = async () => { await app.evalJs("window.wrizoPrefs.set('railNames', { on: true }); null"); await sleep(700); };
    if (theme === 'plateau') { await open(app, theme, null); await chooseOn(); await move(app, 700, 400); await sleep(400); on = await app.evalJs(NAMES); await click(app, door('settings')); await sleep(900); }
    else { await open(app, theme, 'settings'); await chooseOn(); on = await app.evalJs(NAMES); }
    const sw = await app.evalJs(SWITCH);
    // PARKED (Nick approved the diamond rail, Nov 30; Fable, Dec 3, 9:25 pm; Nick's yes to the parking, Dec 3). The check, verbatim (Arbor now reads `on` with the pop-out shut):
    //  ok(`R1 [${name}]: untouched, every rail name is drawn and Settings has the Rail names switch, on`,
    //  !!on && on.items.length >= 8 && on.items.every((i) => i.word && i.drawn) && !!sw && sw.role === 'switch' && sw.on === 'true' && sw.word === 'Rail names', { on, sw });
    // PARKED (Dec 13: untouched is icons alone now). The check, verbatim:
    //  ok(`R1 [successor] [${name}]: untouched, every rail name is drawn and Settings has the Rail names switch, on`,
    //  !!on && on.items.length >= 8 && on.items.every((i) => i.word && i.drawn) && !!sw && sw.role === 'switch' && sw.on === 'true' && sw.word === 'Rail names', { on, sw });
    // PARKED, NOT DELETED (NOMAD; Fable, Dec 25, piece A: one switch puts the names on the rail, the Edge and a Board's strip, and says "Names on Icons"), verbatim; its successor is the same line with the new word:
    //> ok(`R1 [successor 2] [${name}]: with the names chosen on, every rail name is drawn and Settings has the Rail names switch, on`,
    //> // SUPERSEDED (VISUAL-B, Dec 23; Fable's walk, row 10: a Settings row's words are in Title Case). The line as it stood, verbatim:
    //> //> !!on && on.items.length >= 8 && on.items.every((i) => i.word && i.drawn) && !!sw && sw.role === 'switch' && sw.on === 'true' && sw.word === 'Rail names', { on, sw });
    //> !!on && on.items.length >= 8 && on.items.every((i) => i.word && i.drawn) && !!sw && sw.role === 'switch' && sw.on === 'true' && sw.word === 'Rail Names', { on, sw });
    ok(`R1 [successor 2] [${name}]: with the names chosen on, every rail name is drawn and Settings has the Rail names switch, on`,
      // SUPERSEDED (VISUAL-B, Dec 23; Fable's walk, row 10: a Settings row's words are in Title Case). The line as it stood, verbatim:
      //> !!on && on.items.length >= 8 && on.items.every((i) => i.word && i.drawn) && !!sw && sw.role === 'switch' && sw.on === 'true' && sw.word === 'Rail names', { on, sw });
      !!on && on.items.length >= 8 && on.items.every((i) => i.word && i.drawn) && !!sw && sw.role === 'switch' && sw.on === 'true' && sw.word === 'Names on Icons', { on, sw });

    const page0 = await app.evalJs(PAGE);
    await click(app, '[data-rail-names-switch]'); await sleep(600);
    const off = await app.evalJs(NAMES);
    const page1 = await app.evalJs(PAGE);
    const sw1 = await app.evalJs(SWITCH);
    ok(`R2 [${name}]: switched off, no rail name is drawn, each door still holds its name, and neither the rail's width nor the page moves`,
      !!off && !!on && sw1?.on === 'false' && off.items.every((i) => !i.drawn) && JSON.stringify(off.items.map((i) => i.word)) === JSON.stringify(on.items.map((i) => i.word))
      && off.width === on.width && JSON.stringify(page0) === JSON.stringify(page1), { off, sw1, railWas: on?.width, page0, page1 });

    // close Settings, then point at a door
    await click(app, door('settings')); await sleep(700);
    const shelf = await point(app, door('reorg-unfiled'));
    await move(app, shelf.x, shelf.y); await sleep(350);
    const tip = await app.evalJs(TIP);
    await move(app, 700, 400); await sleep(350);
    const gone = await app.evalJs(TIP);
    const word = off?.items.find((i) => i.id === 'reorg-unfiled')?.word;
    ok(`R3 [${name}]: a pointer on a door brings its name out beside the rail, whole and on top; moving away takes it back`,
      !!tip && tip.word === word && tip.beside && tip.inside && tip.whole && tip.onTop && tip.top + tip.height / 2 >= shelf.top && tip.top + tip.height / 2 <= shelf.bottom && gone === null, { tip, gone, word, shelf });

    // R7 (POLISH, Dec 9): no key she types is heard by the rail unless a name is out
    const quiet = await keyEars(app);
    await move(app, shelf.x, shelf.y); await sleep(350);
    const listening = await keyEars(app);
    const out7 = await app.evalJs(TIP);
    await letter(app); await sleep(350);
    const gone7 = await app.evalJs(TIP);
    const quiet2 = await keyEars(app);
    await move(app, 700, 400); await sleep(350);
    ok(`R7 [${name}]: the rail listens for keys only while a name is out, and a key takes the name back`, !!out7 && gone7 === null && listening === quiet + 1 && quiet2 === quiet, { quiet, listening, quiet2, out: !!out7, gone: gone7 === null });

    // keyboard: stand on one door and Tab to the next
    // PARKED (Nick, Dec 4: the rail reads Projects, Pages, Boards; Fable, 7:42 pm - the keyboard follows the new order). The line, verbatim:
    //  await app.evalJs(`document.querySelector(${JSON.stringify(door('reorg-docs'))})?.focus(); null`);
    await app.evalJs(`document.querySelector(${JSON.stringify(door('reorg-projects'))})?.focus(); null`);
    await tab(app); await sleep(350);
    const focused = await app.evalJs("document.activeElement?.getAttribute('data-category') ?? null");
    const ktip = await app.evalJs(TIP);
    await app.evalJs('document.activeElement?.blur(); null'); await sleep(350);
    const kgone = await app.evalJs(TIP);
    const kword = off?.items.find((i) => i.id === focused)?.word;
    ok(`R4 [${name}]: keyboard focus brings the name out beside the rail too; leaving takes it back`,
      // PARKED (Nick, Dec 4: the rail reads Projects, Pages, Boards; Fable, 7:42 pm - the keyboard follows the new order). The line, verbatim:
      //  focused === 'reorg-projects' && !!ktip && ktip.word === kword && ktip.beside && ktip.onTop && kgone === null, { focused, ktip, kgone, kword });
      focused === 'reorg-docs' && !!ktip && ktip.word === kword && ktip.beside && ktip.onTop && kgone === null, { focused, ktip, kgone, kword });

    const fact = await app.evalJs(FACT);
    await open(app, theme, null);
    const after = await app.evalJs(NAMES);
    ok(`R5 [${name}]: the choice is a saved preference fact, and the names stay off after a reload`,
      !!fact && fact.on === false && typeof fact.at === 'string' && !!after && after.items.every((i) => !i.drawn), { fact, after });

    await open(app, theme, 'settings');
    await click(app, '[data-rail-names-switch]'); await sleep(600);
    const back = await app.evalJs(NAMES);
    const fact2 = await app.evalJs(FACT);
    await click(app, door('settings')); await sleep(700);
    const s2 = await point(app, door('reorg-unfiled'));
    await move(app, s2.x, s2.y); await sleep(350);
    const tip2 = await app.evalJs(TIP);
    await move(app, 700, 400);
    await sleep(350);
    const seenBack = theme === 'plateau' ? await app.evalJs(NAMES) : back;
    // PARKED (Nick approved the diamond rail, Nov 30; Fable, Dec 3, 9:25 pm; Nick's yes to the parking, Dec 3). The check, verbatim:
    //  ok(`R6 [${name}]: switched on again, every name is drawn, and hovering brings nothing out`,
    //  !!back && back.items.every((i) => i.drawn) && fact2?.on === true && tip2 === null, { back, fact2, tip2 });
    ok(`R6 [successor] [${name}]: switched on again, every name is drawn, and hovering brings nothing out`,
      !!seenBack && seenBack.items.every((i) => i.drawn) && fact2?.on === true && tip2 === null, { back: seenBack, fact2, tip2 });
  }
});

let bad = 0;
for (const c of checks) { console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  -- ${c.detail.slice(0, 600)}`}`); if (!c.pass) bad += 1; }
console.log(bad ? `\nRAIL-NAMES-D8 VERIFY: FAIL - ${bad}/${checks.length} failed` : `\nRAIL-NAMES-D8 VERIFY: PASS (${checks.length} checks)`);
process.exit(bad || !checks.length ? 1 : 0);
