// THE RAIL AND THE TOP BAR (VISUAL-B; Nick, Dec 15, 1:40 pm: "Let's go with A ... make the colored left-hand rail line olive green for every opened menu item. Reserve the blue/red colored tabs and related accents for the
// Front and Back menus ... use accent lines on the rail's grid buttons to make it look as if they are a pushed-in button when clicked on or open ... Let's get rid of the three-dot menu in the corner and make that a fourth square
// in the bottom grouping on the Rail ... Put trash as a lone icon a space above the other three. Then move the Writing Modes, Boards link, and search icon as far to the right as they can go without altering the pergola beam top rail.
// Next, let's get rid of the orange glow behind the highlighted writing mode. Keep the brass caret."; Fable, 1:45 pm).
// Read live in Arbor (plateau), Flux and Machina on the redesign (?reorg=1) at 1366 x 768. Run on Actions (never on the box without a grant):  node apps/desktop/scripts/harness/rail-and-top-dec15.mjs
//
//   A1  every rail menu draws design A: no box, a 4 px edge on the rail's side, a hairline on the page's side and under the head
//   A2  the edge's colour: Arbor's olive (--dia-lit) for EVERY rail menu; Machina and Flux, the theme's one accent (--accent-rest)
//   A3  Arbor: no rail menu carries a door's blue or madder (the cloth its rows fill with is the olive)
//   A4  the trial switch is gone: ?railmenu=b sets nothing and the menu is A
//   P1  Arbor: a diamond whose menu is open is pushed in (two inset lines, one darker, one lighter); a shut one is not
//   P2  Arbor: a diamond held down under the pointer is pushed in before its menu opens; let go elsewhere and it is flat again
//   F1  the bottom of the rail: Trash alone, a space, then Themes, Settings and the three dots, in that order, whole and on screen
//   F2  there is one three-dot button, it stands in the rail and not in the top bar
//   F3  it opens what the top bar's opened: the same menu, with Full Screen in it, on screen, on top, beside the rail; a second press shuts it
//   F4  at rest the three dots wear the box their neighbour Settings wears: the same lines on the same sides, none of their own
//   T1  Search stands at the top bar's right end (the room the dots used to take is given up)
//   T2  the top bar itself keeps its box: the same rect with the move's rule on and off
//   G1  nothing glows behind the current writing mode: no shadow, no pool, no text shadow
//   G2  Arbor: the brass caret is still there
import { withHarness } from '../runtime-verify.mjs';

const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const THEMES = [['plateau', 'Arbor'], ['flux', 'Flux'], ['machina', 'Machina']];
const DOORS = ['reorg-projects', 'reorg-docs', 'plan', 'journal', 'reorg-unfiled', 'trash', 'theme', 'settings'];
const door = (id) => `[data-reorg-rail] [data-category="${id}"]`;
const click = (app, sel) => app.evalJs(`(() => { const b = document.querySelector(${JSON.stringify(sel)}); if (!b) return false; b.click(); return true; })()`);
const move = (app, x, y, buttons = 0) => app.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y, button: 'none', buttons, pointerType: 'mouse' });

const PANEL = `(() => { const p = document.querySelector('.wz-cascade-panel[data-category][data-visible="true"]') || document.querySelector('.wz-cascade-panel[data-category]'); if (!p) return null;
  const cs = getComputedStyle(p), h = p.querySelector('.wz-cascade-panel-head');
  const resolve = (v) => { const e = document.createElement('i'); e.style.color = v; p.appendChild(e); const c = getComputedStyle(e).color; e.remove(); return c; };
  return { category: p.getAttribute('data-category'), sides: [cs.borderTopWidth, cs.borderRightWidth, cs.borderBottomWidth, cs.borderLeftWidth].join(' '), shadow: cs.boxShadow,
    head: h ? getComputedStyle(h).borderBottomWidth : null, olive: resolve('var(--dia-lit)'), accent: resolve('var(--accent-rest)'), cloth: resolve('var(--arbor-cloth, var(--dia-lit))'), attr: document.documentElement.getAttribute('data-rail-menu') }; })()`;
const RAIL = `(() => { const rail = document.querySelector('[data-reorg-rail]'); if (!rail) return null;
  const box = (e) => { if (!e) return null; const r = e.getBoundingClientRect(); return { left: Math.round(r.left), top: Math.round(r.top), right: Math.round(r.right), bottom: Math.round(r.bottom), w: Math.round(r.width), h: Math.round(r.height) }; };
  const trash = rail.querySelector('[data-category="trash"]'), theme = rail.querySelector('[data-category="theme"]'), settings = rail.querySelector('[data-category="settings"]');
  const all = [...document.querySelectorAll('.gh-corner-glyph')], dots = all[0] || null, bar = document.querySelector('.chrome-top.sprint-nav');
  return { trash: box(trash), theme: box(theme), settings: box(settings), dots: box(dots), count: all.length, dotsInRail: !!dots && rail.contains(dots), dotsInBar: !!dots && !!bar && (() => { const d = dots.getBoundingClientRect(), b = bar.getBoundingClientRect(); return d.left >= b.left && d.right <= b.right && d.top >= b.top - 4 && d.bottom <= b.bottom + 4; })(),
    trashInFoot: !!trash && !!trash.closest('.wz-strip-foot'), dotsText: dots ? (dots.textContent || '').trim() : null, inner: innerHeight, over: rail.scrollHeight - rail.clientHeight }; })()`;
const MENU = `(() => { const m = document.querySelector('.gh-corner-menu'); if (!m) return null; const r = m.getBoundingClientRect(), rail = document.querySelector('[data-reorg-rail]').getBoundingClientRect();
  const hit = document.elementFromPoint(r.left + r.width / 2, r.top + 14);
  return { words: (m.textContent || '').trim(), beside: r.left >= rail.right - 2, inside: r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight, onTop: !!hit && m.contains(hit), box: [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)] }; })()`;
// SUCCESSOR (FIX; Nick, Dec 30, 7:14: the top row is the modes'; Search left it for the rail, right under the way home; the row is read on the names and the modes' own group, which stands where Search stood at the right end). The old line, verbatim:
//> const BAR = `(() => { const bar = document.querySelector('.chrome-top.sprint-nav'), s = document.querySelector('.reorg-top .reorg-top-search'); if (!bar || !s) return null; const b = bar.getBoundingClientRect(), r = s.getBoundingClientRect();
const BAR = `(() => { const bar = document.querySelector('.chrome-top.sprint-nav'), s = document.querySelector('.reorg-top .reorg-top-right'); if (!bar || !s) return null; const b = bar.getBoundingClientRect(), r = s.getBoundingClientRect();
  return { bar: [b.left, b.top, b.width, b.height].map(Math.round), gap: Math.round(b.right - r.right), search: [r.left, r.right].map(Math.round) }; })()`;
const TAB = `(() => { const t = document.querySelector('.reorg-top .desk-mode-tab[aria-selected="true"], .reorg-top .desk-mode-tab.active'); if (!t) return null; const cs = getComputedStyle(t), b = getComputedStyle(t, '::before');
  return { word: (t.textContent || '').trim(), shadow: cs.boxShadow, text: cs.textShadow, fill: cs.backgroundColor, image: cs.backgroundImage, caret: [b.backgroundColor, b.width, b.height, b.content].join(' | ') }; })()`;
const FACE = (id) => `(() => { const b = document.querySelector('[data-reorg-rail] [data-category="${id}"]'); if (!b) return null; return { shadow: getComputedStyle(b).boxShadow, pressed: b.getAttribute('aria-pressed') }; })()`;
const insets = (shadow) => (String(shadow || '').match(/inset/g) || []).length;

async function load(app, theme, query = '') {
  await app.evalJs(`window.wrizoTheme.set('${theme}'); history.replaceState(null, '', '/?reorg=1${query}#/page/rt-a'); null`);
  await app.reload();
  await app.waitFor("!!document.querySelector('[data-reorg-rail]')", { label: 'the rail', timeout: 20000 }).catch(() => {});
  await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 }).catch(() => {});
  await sleep(1400);
  await move(app, 900, 500); await sleep(300);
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
    W.wrizoCreateJournalPage({ id: 'rt-a', text: 'A project page.', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'project', projectId: p.id, orderIndex: 0 });
    W.wrizoFlushNow();
    return true;
  })()`);

  for (const [theme, name] of THEMES) {
    await load(app, theme);
    const worn = await app.evalJs("document.documentElement.getAttribute('data-theme')");
    ok(`T0 [${name}]: the page wears ${name}`, worn === theme, { worn });

    // ---- the bottom of the rail, at rest
    const r = await app.evalJs(RAIL);
    const t = r?.trash, th = r?.theme, se = r?.settings, d = r?.dots;
    const space = t && th ? th.top - t.bottom : null;
    ok(`F1 [${name}]: Trash alone at the foot, a space, then Themes, Settings and the three dots, whole and on screen`,
      !!r && r.trashInFoot && !!t && !!th && !!se && !!d && r.dotsInRail && t.top < th.top && th.top < se.top && se.top < d.top && space !== null && space >= (theme === 'plateau' ? 0 : 10) && se.top - t.top > se.top - th.top + 14 && d.bottom <= r.inner && r.over <= 1, { ...r, space });
    ok(`F2 [${name}]: one three-dot button, in the rail and not in the top bar`, !!r && r.count === 1 && r.dotsInRail && !r.dotsInBar && /⋯/.test(r.dotsText || ''), r);
    const boxes = await app.evalJs("(() => { const one = (b) => { if (!b) return null; const s = getComputedStyle(b); return ['Top', 'Right', 'Bottom', 'Left'].map((d) => { const w = parseFloat(s['border' + d + 'Width']) || 0, c = s['border' + d + 'Color']; return s['border' + d + 'Style'] === 'none' || !w || /, 0\\)$/.test(c) || c === 'transparent' ? 'none' : 'line'; }).join(' '); }; const rail = document.querySelector('[data-reorg-rail]'); if (!rail) return null; return { dots: one(rail.querySelector('.wz-rail-more')), settings: one(rail.querySelector('button[data-category=\"settings\"]')) }; })()");
    ok(`F4 [${name}]: at rest the three dots wear the same box as Settings`, !!boxes && !!boxes.dots && boxes.dots === boxes.settings, boxes);
    await click(app, '.gh-corner-glyph'); await sleep(500);
    const menu = await app.evalJs(MENU);
    await click(app, '.gh-corner-glyph'); await sleep(350);
    const shut = await app.evalJs(MENU);
    ok(`F3 [${name}]: it opens the same menu (Full Screen in it), on screen, on top, beside the rail; a second press shuts it`, !!r?.dotsInRail && !!menu && /full screen/i.test(menu.words) && menu.beside && menu.inside && menu.onTop && shut === null, { menu, shut });

    // ---- the top bar
    const bar = await app.evalJs(BAR);
    // SUCCESSOR (FIX; Nick, Dec 30, 7:14: the top row is the modes'; Search left it for the rail, right under the way home). The old line, verbatim:
    //> ok(`T1 [${name}]: Search stands at the top bar's right end`, !!bar && bar.gap >= 6 && bar.gap <= 34, bar);
    // (T1 asked for Search at the bar's right end: Search is not in the bar now, so nothing succeeds it; T2, the bar's own box, is still asked)
    await app.evalJs("window.__hadMore = document.documentElement.hasAttribute('data-rail-more'); document.documentElement.removeAttribute('data-rail-more'); null");
    await sleep(300);
    const barOff = await app.evalJs(BAR);
    await app.evalJs("if (window.__hadMore) document.documentElement.setAttribute('data-rail-more', ''); null");
    await sleep(300);
    const marked = await app.evalJs('window.__hadMore');
    ok(`T2 [${name}]: the top bar keeps its box: the same rect with the move's rule on and off`, marked === true && !!bar && !!barOff && bar.bar.join() === barOff.bar.join() && bar.search[1] > barOff.search[1], { on: bar, off: barOff, marked });

    // ---- no glow behind the current mode
    const tab = await app.evalJs(TAB);
    const warm = /rgba?\(255, 1[67]\d, \d+/.test(tab?.fill || '') || /gradient/.test(tab?.image || '');
    ok(`G1 [${name}]: nothing glows behind the current writing mode`, !!tab && tab.word.length > 0 && !/255, 176, 74/.test(tab.shadow) && tab.text === 'none' && !warm, tab);
    if (theme === 'plateau') ok(`G2 [${name}]: the brass caret is still there`, !!tab && /rgb\(242, 162, 58\) \| 2\.5px \| 17px/.test(tab.caret), tab);

    // ---- every rail menu draws A
    for (const id of DOORS) {
      const pressed = await click(app, door(id));
      await app.waitFor(`!!document.querySelector('.wz-cascade-panel[data-category][data-visible="true"]')`, { label: `${id} open`, timeout: 8000 }).catch(() => {});
      await sleep(900);
      await move(app, 900, 640); await sleep(300);
      const p = await app.evalJs(PANEL);
      //> ok(`A1 [${name}] [${id}]: no box; a 4 px edge on the rail's side, a hairline on the page's side and under the head`,
      //> pressed && !!p && p.sides === '0px 1px 0px 0px' && /4px 0px 0px 0px inset/.test(p.shadow) && insets(p.shadow) === 1 && (p.head === null || p.head === '1px'), { pressed, p });
      // SUPERSEDED (FIX, Dec 25; the new menus' heads are words alone - POLISH's heads patch and Fable's 4:05 'no line, no stub'): the head has no line under it in any menu
      ok(`A1-2 [${name}] [${id}]: no box; a 4 px edge on the rail's side, a hairline on the page's side, and no line under the head`,
        pressed && !!p && p.sides === '0px 1px 0px 0px' && /4px 0px 0px 0px inset/.test(p.shadow) && insets(p.shadow) === 1 && (p.head === null || p.head === '0px'), { pressed, p });
      const want = theme === 'plateau' ? p?.olive : p?.accent;
      ok(`A2 [${name}] [${id}]: the edge is ${theme === 'plateau' ? "Arbor's olive (--dia-lit)" : "the theme's one accent"}`, !!p && !!want && String(p.shadow).startsWith(want), { want, p });
      if (theme === 'plateau') {
        ok(`A3 [${name}] [${id}]: no door colour: what its rows fill with is the olive`, !!p && p.cloth === p.olive, p);
        // PARKED (VISUAL-B, Dec 26; Nick's yes, 6:52 pm: Arbor in its own serif, and an open door a green outline with nothing behind it). As it stood:
        //> const face = await app.evalJs(FACE(id));
        //> ok(`P1 [${name}] [${id}]: open, its diamond is pushed in (two inset lines)`, !!face && face.pressed === 'true' && insets(face.shadow) === 2, face);
        const face = await app.evalJs(`(() => { const b = document.querySelector('[data-reorg-rail] [data-category="${id}"]'); if (!b) return null; const s = getComputedStyle(b), n = parseInt(s.getPropertyValue('--dia-open').trim().slice(1), 16), green = 'rgb(' + (n >> 16) + ', ' + ((n >> 8) & 255) + ', ' + (n & 255) + ')'; return { pressed: b.getAttribute('aria-pressed'), shadow: s.boxShadow, edge: s.borderTopColor, wide: s.borderTopWidth, fill: s.backgroundColor, green }; })()`);
        ok(`P1 [${name}] [${id}]: open, its diamond is a green outline of 2 px with nothing behind it, and not pushed in`, !!face && face.pressed === 'true' && face.wide === '2px' && face.edge === face.green && face.fill === 'rgba(0, 0, 0, 0)' && insets(face.shadow) === 0, face);
      }
      await click(app, door(id)); await sleep(650);
    }

    if (theme === 'plateau') {
      const flat = await app.evalJs(FACE('reorg-docs'));
      ok(`P1b [${name}]: CONTROL, shut, the same diamond is flat`, !!flat && flat.pressed !== 'true' && insets(flat.shadow) === 0, flat);
      const at = await app.evalJs(`(() => { const b = document.querySelector('${door('reorg-docs')}'); if (!b) return null; const q = b.getBoundingClientRect(); return { x: Math.round(q.left + q.width / 2), y: Math.round(q.top + q.height / 2) }; })()`);
      let held = null, after = null;
      if (at) {
        await move(app, at.x, at.y); await sleep(250);
        await app.cdp('Input.dispatchMouseEvent', { type: 'mousePressed', x: at.x, y: at.y, button: 'left', buttons: 1, clickCount: 1, pointerType: 'mouse' });
        await sleep(350);
        held = await app.evalJs(FACE('reorg-docs'));
        await move(app, 900, 640, 1); await sleep(200);
        await app.cdp('Input.dispatchMouseEvent', { type: 'mouseReleased', x: 900, y: 640, button: 'left', buttons: 0, clickCount: 1, pointerType: 'mouse' });
        await sleep(450);
        after = await app.evalJs(FACE('reorg-docs'));
      }
      ok(`P2 [${name}]: held down it is pushed in before its menu opens; let go elsewhere it is flat again`, !!held && held.pressed !== 'true' && insets(held.shadow) === 2 && !!after && after.pressed !== 'true' && insets(after.shadow) === 0, { at, held, after });
    }

    // ---- the trial switch is gone
    await load(app, theme, '&railmenu=b');
    await click(app, door('reorg-docs')); await sleep(1100);
    await move(app, 900, 640); await sleep(300);
    const b = await app.evalJs(PANEL);
    ok(`A4 [${name}]: the trial switch is gone: ?railmenu=b sets nothing and the menu is A`, !!b && b.attr === null && b.sides === '0px 1px 0px 0px' && /4px 0px 0px 0px inset/.test(b.shadow), b);
  }
});

let bad = 0;
for (const c of checks) { console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  -- ${c.detail.slice(0, 700)}`}`); if (!c.pass) bad += 1; }
console.log(bad ? `\nRAIL-AND-TOP-DEC15 VERIFY: FAIL - ${bad}/${checks.length} failed` : `\nRAIL-AND-TOP-DEC15 VERIFY: PASS (${checks.length} checks)`);
process.exit(bad || !checks.length ? 1 : 0);
