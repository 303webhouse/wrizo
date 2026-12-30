// ARBOR'S WOOD, the diamond rail (Nick approved, Nov 30; claude/wrizors/nov30-frames.md §2, rounds 4 and 5; D8, Dec 1: "VISUAL-B dresses Arbor's diamonds to
// carry their names beside them"; Fable, Dec 3: "name each slice as its proofs land"). Read live in Arbor on the redesign as it ships (?reorg=1).
//
//   T    the page wears Arbor, in the room asked for
//   D1   every rail item is a diamond: it answers a pointer at its middle and near its four points, and not at the corners of its box
//   D2   neighbours alternate left and right and share edges, the pins carrying the same zigzag on from the places
//   D3   down the rail: her Project (the larger diamond), the five places, her pins, then Trash, Themes, Settings at the foot
//   D4   the rail's solid panel is gone
//   D5   the places are wood and their icons read; the one whose pop-out is open is lit, and still reads
//   D6   a pin wears its own colour, with a firm edge against the room by day; its letters read
//   D7   with Rail names on, each name stands beside its diamond, whole, on top, and clear of the page
//   D8   with Rail names off, no name stands, and one comes out beside the rail under the pointer
//   D9   a pin's name comes out beside the rail under the pointer
//   D10  a pin's "..." is reached from its diamond and opens the pin's menu
//   D11  at 1366 x 768 every item is whole on the screen; at 1280 and 1120 wide no name lies over the page (below 1100 there is no desk frame, so no rail)
//   D14  a pop-out, the Front menu, a Board and Free Write never have a name over them; with a pop-out out, a door's name comes out under the pointer
//   D15  a pin's "..." stands on its own diamond and on no other
//   D16  nothing paints a block of its own behind the rail's foot
//   D12  Customize has "Pergola", first and on; off gives the plain rail back, kept after a reload; the page never moves
//   D13  Flux and Machina wear none of it
//   D17  the break (Nick, Dec 4): half a diamond of room, and no line, between Boards and Journal; everywhere else the neighbours share edges (D2)
//   MUT a place drawn square turns D1's test red; a place out of its row turns D2's test red
//   R    every press was a press she could make
//
// Run (repo root; the Actions harness, or a box turn):  node apps/desktop/scripts/harness/visual-wood-rail.mjs
process.env.WS_ARBOR2 = process.env.WS_ARBOR2 || 'default';
process.env.WS_PLACE = '1';
const { withHarness } = await import('../runtime-verify.mjs');
// SUPERSEDED (FIX, Dec 25: the menu review's piece E, one list - Nick's yes; the brief: "The ⋯ on every row"): a row's icons (pin, File, Trash) are lines of its ⋯ and right-click in the list. Each old
// line is kept verbatim (//>) with its successor.
import { rowMenu, pick } from './one-list/doors.mjs';
const { presser } = await import('./visual-ink/press.mjs');

const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const rgb = (c) => { const m = /rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:[,\s/]+([\d.]+))?/.exec(c || ''); return m ? [+m[1], +m[2], +m[3], m[4] === undefined ? 1 : +m[4]] : null; };
const lum = (c) => { const [r, g, b] = rgb(c).slice(0, 3).map((x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const contrast = (a, b) => { if (!rgb(a) || !rgb(b)) return 0; const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
const clear = (c) => (rgb(c)?.[3] ?? 1) === 0;
const near = (a, b, by = 1.6) => Math.abs(a - b) <= by;

const RAIL = '[data-reorg-rail]';
const door = (id) => `${RAIL} [data-category="${id}"]`;
const pinSel = (id) => `${RAIL} [data-reorg-pin="${id}"]`;
// PARKED (Nick, Dec 4: the rail reads Projects, Pages, Boards, a break, Journal, Shelf, Trash in every theme; Fable, 7:42 pm). The line, verbatim:
//  const PLACES = ['reorg-docs', 'reorg-projects', 'plan', 'journal', 'reorg-unfiled'];
const PLACES = ['reorg-projects', 'reorg-docs', 'plan', 'journal', 'reorg-unfiled'];
const FOOT = ['trash', 'theme', 'settings'];

// Every item on the rail, in document order: where it stands, what a pointer meets in and around it, what it wears and what is written beside it.
const READ = `(() => {
  const rail = document.querySelector('${RAIL}'); if (!rail) return null;
  const items = [...rail.querySelectorAll('.wz-reorg-where-item, .wz-reorg-doors > [data-category], .wz-reorg-pin, .wz-strip-foot [data-category]')];
  const page = document.querySelector('.mode-page')?.getBoundingClientRect();
  return { page: page ? [page.left, page.top, page.width, page.height].map(Math.round) : null, items: items.map((b) => {
    const r = b.getBoundingClientRect();
    const at = (fx, fy) => { const h = document.elementFromPoint(r.left + r.width * fx, r.top + r.height * fy); return !!h && (h === b || b.contains(h)); };
    const label = b.querySelector('.wz-strip-label'); const l = label?.getBoundingClientRect();
    const drawn = !!l && l.width > 4 && l.height > 4 && getComputedStyle(label).visibility !== 'hidden';
    const hitL = drawn ? document.elementFromPoint(l.left + l.width / 2, l.top + l.height / 2) : null;
    const box = b.querySelector('.wz-reorg-box'); const glyph = b.querySelector('.wz-strip-glyph');
    const s = getComputedStyle(b), bs = box ? getComputedStyle(box) : null;
    return { kind: b.classList.contains('wz-reorg-pin') ? 'pin' : b.classList.contains('wz-reorg-where-item') ? 'where' : b.closest('.wz-strip-foot') ? 'foot' : 'place',
      id: b.getAttribute('data-category') || b.getAttribute('data-reorg-pin') || 'where',
      x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height, left: r.left, right: r.right, bottom: r.bottom,
      middle: at(0.5, 0.5), points: [at(0.5, 0.12), at(0.5, 0.88), at(0.12, 0.5), at(0.88, 0.5)], corners: [at(0.14, 0.14), at(0.86, 0.14), at(0.14, 0.86), at(0.86, 0.86)],
      fill: s.backgroundColor, edge: s.borderTopColor, edgeW: parseFloat(s.borderTopWidth), ink: glyph ? getComputedStyle(glyph).color : null,
      boxFill: bs?.backgroundColor ?? null, boxInk: bs ? (bs.webkitTextFillColor || bs.color) : null, letters: box ? box.textContent.trim() : '',
      name: drawn ? { word: label.textContent.trim(), left: l.left, right: l.right, top: l.top, bottom: l.bottom, color: getComputedStyle(label).webkitTextFillColor || getComputedStyle(label).color, onTop: !!hitL && (hitL === b || b.contains(hitL)) } : null };
  }) };
})()`;
// the room behind the rail: the first painted ground above it
const ROOM = `(() => { for (let n = document.querySelector('${RAIL}'); n; n = n.parentElement) { const c = getComputedStyle(n).backgroundColor; if (c && !/rgba?\\([^)]*,\\s*0\\)$/.test(c) && c !== 'transparent') return c; } return getComputedStyle(document.body).backgroundColor; })()`;
const PANEL = `(() => { const a = document.querySelector('.desk-frame-strip'), r = document.querySelector('${RAIL}'); if (!a || !r) return null;
  return [a, r].map((e) => { const s = getComputedStyle(e); return { bg: s.backgroundColor, img: s.backgroundImage, edges: ['Top', 'Right', 'Bottom', 'Left'].map((x) => parseFloat(s['border' + x + 'Width']) > 0 ? s['border' + x + 'Color'] : 'none') }; }); })()`;
const TIP = `(() => { const t = document.querySelector('[data-rail-tip]'); if (!t) return null; const r = t.getBoundingClientRect(); const rail = document.querySelector('${RAIL}').getBoundingClientRect();
  return { word: (t.textContent || '').trim(), beside: r.left >= rail.right - 1, top: r.top, height: r.height }; })()`;

// the names that are drawn, and those of them that lie over something she is using
const STANDING = `(() => { const rail = document.querySelector('${RAIL}'); if (!rail) return null;
  const seen = (e) => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 4 && r.height > 4 && s.visibility !== 'hidden' && s.display !== 'none'; };
  const names = [...rail.querySelectorAll('.wz-strip-label')].filter(seen).map((e) => [e.textContent.trim(), e.getBoundingClientRect()]);
  const taken = [['pop-out', '.wz-cascade-panel:not([data-visible="false"])'], ['second', '.wz-cascade-survey'], ['front', '.wz-sliver[data-open="true"] .wz-sliver-panel'], ['board', '.board-canvas-wrap'], ['page', '.mode-page']]
    .flatMap(([k, q]) => [...document.querySelectorAll(q)].filter(seen).map((e) => [k, e.getBoundingClientRect()]));
  const hits = (a, b) => a.left < b.right - 1 && a.right > b.left + 1 && a.top < b.bottom - 1 && a.bottom > b.top + 1;
  return { names: names.length, taken: taken.map(([k, r]) => [k, Math.round(r.left), Math.round(r.top), Math.round(r.right), Math.round(r.bottom)]), under: names.filter(([, r]) => taken.some(([, t]) => hits(r, t))).map(([w]) => w), zoomed: !!document.querySelector('[data-zoom="true"]') }; })()`;

const diamond = (i) => !!i && near(i.w, i.h, 1.2) && i.middle && i.points.every(Boolean) && i.corners.every((c) => !c);
// one run of neighbours: each stands half a diamond to the other side of the last, and half a diamond down
// PARKED - SUPERSEDED (Nick, Dec 4: Projects, Pages, Boards, a break, Journal, Shelf, Trash; Fable, 7:51 pm: on the diamonds a half-diamond gap, no line). The original, verbatim:
// const zig = (run) => run.every((it, k) => k === 0 || (near(it.y - run[k - 1].y, 22) && near(Math.abs(it.x - run[k - 1].x), 22) && (k === 1 || Math.sign(it.x - run[k - 1].x) !== Math.sign(run[k - 1].x - run[k - 2].x))));
// Journal stands half a diamond further down than the rest, and still to the other side of Boards
const zig = (run) => run.every((it, k) => k === 0 || (near(it.y - run[k - 1].y, it.id === 'journal' ? 44 : 22) && near(Math.abs(it.x - run[k - 1].x), 22) && (k === 1 || Math.sign(it.x - run[k - 1].x) !== Math.sign(run[k - 1].x - run[k - 2].x))));
// the break itself: what it draws, if anything
const BREAK = `(() => { const e = document.querySelector('${RAIL} .wz-rail-break'); if (!e) return null; const s = getComputedStyle(e), r = e.getBoundingClientRect();
  return { shown: s.display !== 'none', h: r.height, bg: s.backgroundColor, img: s.backgroundImage, shadow: s.boxShadow, edges: ['Top', 'Right', 'Bottom', 'Left'].map((x) => parseFloat(s['border' + x + 'Width'])) }; })()`;
const gap = (places, br) => { const a = places.find((i) => i.id === 'plan'), b = places.find((i) => i.id === 'journal');
  return !!a && !!b && !!br && br.shown && near(b.y - a.y, 44) && near(Math.abs(b.x - a.x), 22) && clear(br.bg) && br.img === 'none' && br.shadow === 'none' && br.edges.every((e) => !e); };

async function visit(app, theme, room, size = [1536, 864]) {
  await app.emulateDpr(1, size[0], size[1]);
  await app.evalJs(`localStorage.setItem('wrizo-theme', ${JSON.stringify(theme)}); localStorage.setItem('wrizo-mode-page-wr-a', 'drafting'); history.replaceState(null, '', '/?reorg=1&arbor2room=${room}#/page/wr-a'); null`);
  await app.reload();
  await app.waitFor(`!!document.querySelector('${RAIL}') && !!document.querySelector('.mode-page')`, { label: `the rail and the page (${theme} ${room})`, timeout: 20000 }).catch(() => {});
  await sleep(1500);
  await app.mouseMove(800, 420); await sleep(500);
}

await withHarness(async (app) => {
  const { press, unreached } = presser(app, sleep);
  const move = async (sel) => { const at = await app.evalJs(`(() => { const e = document.querySelector(${JSON.stringify(sel)}); if (!e) return null; const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; })()`); if (at) { await app.mouseMove(at[0] - 1, at[1]); await app.mouseMove(at[0], at[1]); } await sleep(450); return !!at; };
  await app.emulateDpr(1, 1536, 864);
  await app.goto('/');
  await app.evalJs("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-splash-hold','50'); null");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk' });
  await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams' });
  const ids = await app.evalJs(`(() => { const W = window; const make = (n) => W.wrizoCreateDrawer(n).id; const out = { grants: make('Grants'), essays: make('Essays'), talks: make('Talks') };
    const d = W.wrizoCreateDrawer('Novels'); const p = W.wrizoCreateProject('The Glass Orchard'); W.wrizoSetProjectDrawer(p.id, d.id);
    W.wrizoCreateJournalPage({ id: 'wr-first', text: 'My first hundred words', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'loose' });
    W.wrizoCreateJournalPage({ id: 'wr-a', text: 'The wind came in off the water before dawn.', createdAt: '2026-04-02T00:00:00.000Z', source: 'page', origin: 'project', projectId: p.id, orderIndex: 0 });
    W.wrizoFlushNow(); return out; })()`);

  // her pins, pinned the way she pins them: from the Projects pop-out
  await visit(app, 'plateau', 'day');
  await press(door('reorg-projects'), 900);
  //> for (const id of [ids.grants, ids.essays, ids.talks]) await press(`[data-reorg-pin-toggle="${id}"]`, 500);
  for (const id of [ids.grants, ids.essays, ids.talks]) { await rowMenu(app, id); await pick(app, '/^Pin$/'); }
  await press(door('reorg-projects'), 900);
  // Dec 13 (Nick, 2:58 am; Fable, 2:59 am): an untouched rail shows icons alone, its words on hover. D7 reads the names BESIDE the diamonds and D8 turns them off by her switch, so she is given the names ON first,
  // by the app's own preference seam (what the Rail names switch saves); rail-hover-dec13.mjs reads the untouched rail.
  await app.evalJs("window.wrizoPrefs.set('railNames', { on: true }); null"); await sleep(700);

  for (const room of ['day', 'night']) {
    await visit(app, 'plateau', room);
    const worn = await app.evalJs("[document.documentElement.getAttribute('data-theme'), document.documentElement.getAttribute('data-arbor2-room')]");
    ok(`T [${room}]: the page wears Arbor in this room`, worn[0] === 'plateau' && worn[1] === room, worn);

    const r = await app.evalJs(READ);
    const items = r?.items ?? [];
    const of = (k) => items.filter((i) => i.kind === k);
    const [where] = of('where'), places = of('place'), pins = of('pin'), foot = of('foot');
    const brief = (list) => list.map((i) => ({ id: i.id, x: Math.round(i.x), y: Math.round(i.y), w: Math.round(i.w), h: Math.round(i.h) }));
    ok(`D1 [${room}]: every item is a diamond to a pointer`, items.length >= 12 && items.every(diamond), items.filter((i) => !diamond(i)).map((i) => ({ id: i.id, w: i.w, h: i.h, middle: i.middle, points: i.points, corners: i.corners })));
    // PARKED Dec 15 (Nick, 1:40 pm: "Put trash as a lone icon a space above the other three"; the three dots joined the foot). Was, verbatim:
    //   ok(`D2 [${room}]: neighbours alternate and share edges (but across the break); the pins carry the zigzag on`, places.length === 5 && pins.length >= 4 && foot.length === 3 && zig([...places, ...pins]) && zig(foot), brief([...places, ...pins, ...foot]));
    ok(`D2 [${room}]: neighbours alternate and share edges (but across the break, and the space under the Trash); the pins carry the zigzag on [successor, Dec 15]`, places.length === 5 && pins.length >= 4 && foot.length === 3 && zig([...places, ...pins]) && zig(foot.slice(1)) && foot[1].y - foot[0].y > 30, brief([...places, ...pins, ...foot]));
    const br = await app.evalJs(BREAK);
    ok(`D17 [${room}]: half a diamond of room, and no line, between Boards and Journal`, gap(places, br), { br, run: brief(places) });
    ok(`D3 [${room}]: her Project (larger), the five places, her pins, then Trash, Themes, Settings at the foot`,
      !!where && items[0] === where && JSON.stringify(places.map((i) => i.id)) === JSON.stringify(PLACES) && JSON.stringify(foot.map((i) => i.id)) === JSON.stringify(FOOT)
      && where.w > places[0]?.w + 4 && where.bottom < places[0]?.y && places.every((i) => i.y < pins[0]?.y) && pins.every((i) => i.y < foot[0]?.y) && foot[0].y - pins[pins.length - 1].y > 40, brief(items));

    const panel = await app.evalJs(PANEL);
    ok(`D4 [${room}]: the rail has no solid panel`, !!panel && panel.every((p) => clear(p.bg) && p.img === 'none' && p.edges.every((e) => e === 'none' || clear(e))), panel);

    const rest = places.filter((i) => i.ink && !clear(i.fill));
    const wood = rest.length === 5 && new Set(rest.map((i) => i.fill)).size === 1;
    await press(door('reorg-docs'), 900);
    await app.mouseMove(800, 420); await sleep(500);
    const lit = (await app.evalJs(READ))?.items.find((i) => i.id === 'reorg-docs');
    await press(door('reorg-docs'), 900);
    ok(`D5 [${room}]: the places are wood and their icons read; the open one is lit, and still reads`,
      wood && rest.every((i) => contrast(i.ink, i.fill) >= (room === 'day' ? 6 : 11)) && !!lit && contrast(lit.ink, lit.fill) >= 3 && (lit.fill !== rest[0].fill || lit.edge !== rest[0].edge),
      { rest: rest.map((i) => [i.fill, i.ink, contrast(i.ink, i.fill).toFixed(1)]), lit: lit && [lit.fill, lit.ink, lit.edge] });

    const ground = await app.evalJs(ROOM);
    ok(`D6 [${room}]: each pin wears its own colour${room === 'day' ? ', with a firm edge against the room' : ''}, and its letters read`,
      pins.length >= 4 && pins.every((p) => p.boxFill && !clear(p.boxFill) && p.boxFill !== rest[0]?.fill && p.edgeW >= 1 && (room !== 'day' || contrast(p.edge, ground) >= 4.5) && (!p.letters || contrast(p.boxInk, p.boxFill) >= 5)),
      { ground, pins: pins.map((p) => [p.letters, p.boxFill, p.boxInk, p.edge, p.edgeW]) });

    const named = [where, ...places, ...foot].filter(Boolean);
    const beside = (i) => !!i.name && i.name.left >= i.right - 1 && i.name.top < i.y && i.name.bottom > i.y && i.name.right <= (r.page?.[0] ?? 0) && i.name.onTop;
    ok(`D7 [${room}]: each name stands beside its diamond, whole, on top and clear of the page`, named.length === 9 && named.every(beside) && named.every((i) => contrast(i.name.color, ground) >= 4.5),
      { page: r?.page, names: named.map((i) => [i.id, i.name && i.name.word, i.name && Math.round(i.name.left), i.name && Math.round(i.name.right), Math.round(i.right), i.name?.onTop, i.name?.color]), ground });

    const grants = pins.find((p) => p.id === ids.grants);
    await move(pinSel(ids.grants));
    const tip = await app.evalJs(TIP);
    ok(`D9 [${room}]: a pin's name comes out beside the rail under the pointer`, !!tip && tip.word === 'Grants' && tip.beside && !!grants && tip.top < grants.y && tip.top + tip.height > grants.y, { tip, grants: grants && brief([grants]) });

    // SUPERSEDED (NOMAD, Dec 30; Nick, 6:49 am: nothing is edited in the rail, in every look), verbatim:
    //> const more = `${RAIL} [data-pin-more="${ids.grants}"]`;
    //> await press(more, 700);
    //> const menu = await app.evalJs("document.querySelector('[data-pin-menu]')?.getAttribute('data-pin-menu') ?? null");
    //> ok(`D10 [${room}]: a pin's "..." is reached from its diamond and opens its menu`, menu === ids.grants, { menu });
    { const p = await app.evalJs(`(() => { const r = document.querySelector('${pinSel(ids.grants)}').getBoundingClientRect(); return [Math.round(r.left + r.width / 2), Math.round(r.top + r.height / 2)]; })()`); await app.mouseMove(...p); await sleep(120); for (const type of ['mousePressed', 'mouseReleased']) await app.cdp('Input.dispatchMouseEvent', { type, x: p[0], y: p[1], button: 'right', clickCount: 1, pointerType: 'mouse' }); await sleep(1100); }
    const menu = await app.evalJs("document.querySelector('[data-pin-menu]')?.getAttribute('data-pin-menu') ?? null");
    ok(`D10 [${room}]: a right-click on a pin's diamond opens Projects on its row, with its menu open, and the rail itself has no "..."`, menu === ids.grants && (await app.evalJs(`document.querySelectorAll('${RAIL} [data-pin-more]').length`)) === 0, { menu });
    await app.key('Escape'); await sleep(300);
    await app.key('Escape'); await sleep(400);
    await app.mouseMove(800, 420); await sleep(400);

    if (room === 'day') {
      // the mutants: the same readings of a rail drawn wrong
      await app.evalJs("(() => { const s = document.createElement('style'); s.id = 'mut'; s.textContent = '[data-reorg-rail] [data-category=\"journal\"]{ transform:none !important; clip-path:none !important; }'; document.head.appendChild(s); return true; })()");
      await sleep(300);
      const sq = (await app.evalJs(READ))?.items.find((i) => i.id === 'journal');
      ok('MUT-D1: a place drawn square turns D1 red', !!sq && !diamond(sq), sq && { w: sq.w, h: sq.h, corners: sq.corners });
      await app.evalJs("document.getElementById('mut').textContent = '[data-reorg-rail] [data-category=\"plan\"]{ margin-left:2px !important; margin-top:6px !important; }'; null");
      await sleep(300);
      const moved = (await app.evalJs(READ))?.items.filter((i) => i.kind === 'place' || i.kind === 'pin') ?? [];
      await app.evalJs("document.getElementById('mut').textContent = '[data-reorg-rail] .wz-rail-break{ display:none !important; }'; null");
      await sleep(300);
      const shut = (await app.evalJs(READ))?.items.filter((i) => i.kind === 'place') ?? [];
      const shutBreak = await app.evalJs(BREAK);
      ok('MUT-D17: the break taken out turns D17 red', shut.length === 5 && !gap(shut, shutBreak), { shutBreak, run: brief(shut) });
      ok('MUT-D2: a place out of its row turns D2 red', moved.length >= 9 && !zig(moved), brief(moved));
      await app.evalJs("document.getElementById('mut').remove(); null");
    }
  }

  // D8: Rail names off, by her own switch
  await visit(app, 'plateau', 'day');
  await press(door('settings'), 900);
  await press('[data-rail-names-switch]', 700);
  await press(door('settings'), 900);
  await app.mouseMove(800, 420); await sleep(500);
  const off = await app.evalJs(READ);
  await move(door('reorg-unfiled'));
  const tip = await app.evalJs(TIP);
  const shelf = off?.items.find((i) => i.id === 'reorg-unfiled');
  ok('D8: with Rail names off no name stands, and one comes out beside the rail under the pointer', !!off && off.items.every((i) => !i.name) && !!tip && /shelf/i.test(tip.word) && tip.beside && !!shelf && tip.top < shelf.y && tip.top + tip.height > shelf.y,
    { stood: off?.items.filter((i) => i.name).map((i) => i.id), tip });
  await press(door('settings'), 900);
  await press('[data-rail-names-switch]', 700);
  await press(door('settings'), 900);

  // D11: the smaller screens
  await visit(app, 'plateau', 'day', [1366, 768]);
  const small = await app.evalJs(READ);
  // nothing scrolls, and nothing of the rail stands past its own foot (a name turned twice counts as height to the browser, but cannot be scrolled to)
  const spill = await app.evalJs(`(() => { const r = document.querySelector('${RAIL}'), b = r.getBoundingClientRect();
    const labels = [...r.querySelectorAll('.wz-strip-label')]; labels.forEach((e) => { e.style.display = 'none'; }); const bare = r.scrollHeight - r.clientHeight; labels.forEach((e) => { e.style.display = ''; });
    // can anything be moved up or down: the rail, what holds it, or the window
    const chain = [document.scrollingElement]; for (let n = r; n && n !== document.documentElement; n = n.parentElement) chain.push(n);
    const moved = chain.filter((n) => { const was = n.scrollTop; n.scrollTop = was + 60; const did = n.scrollTop !== was; n.scrollTop = was; return did; }).map((n) => String(n.className || n.tagName).split(' ')[0]);
    return { moved, over: r.scrollHeight - r.clientHeight, overWithoutNames: bare, rail: [Math.round(b.top), Math.round(b.bottom)], parts: [...r.children].map((c) => { const q = c.getBoundingClientRect(); return [String(c.className).split(' ').pop(), Math.round(q.top), Math.round(q.bottom)]; }),
      past: [...r.querySelectorAll('*')].filter((e) => e.getBoundingClientRect().bottom > b.bottom + 1).slice(0, 6).map((e) => [String(e.getAttribute('class')).split(' ')[0], Math.round(e.getBoundingClientRect().bottom)]) }; })()`);
  const whole = !!small && small.items.length >= 12 && small.items.every((i) => i.left >= 0 && i.bottom <= 768 && i.middle) && !!spill && spill.moved.length === 0 && spill.past.length === 0 && spill.overWithoutNames <= 1;
  const tight = [];
  for (const w of [1280, 1120]) {
    await visit(app, 'plateau', 'day', [w, 700]);
    const n = await app.evalJs(READ);
    tight.push({ w, page: n?.page ?? null, items: n?.items.length ?? 0, over: n?.items.filter((i) => i.name && i.name.right > (n.page?.[0] ?? 0)).map((i) => [i.id, Math.round(i.name.right)]) ?? null });
  }
  ok('D11: at 1366 x 768 every item is whole on the screen; at 1280 and 1120 wide no name lies over the page', whole && tight.every((t) => !!t.page && t.items >= 12 && t.over.length === 0),
    { spill, cut: small?.items.filter((i) => !(i.bottom <= 768 && i.middle)).map((i) => [i.id, Math.round(i.bottom), i.middle]), tight });

  // D14: a name never lies over what she is using
  const states = [
    ['a pop-out', 'drafting', 'wr-a', async () => { await press(door('reorg-docs'), 1100); }],
    // SUPERSEDED (MOBILE-B, Dec 25, for NOMAD's row: the Edge's squares open the Front menu; its handle is not shown while it is shut). The line as it stood, verbatim:
    //> ['the Front menu', 'drafting', 'wr-a', async () => { if (!(await app.evalJs("!!document.querySelector('.wz-sliver[data-open=\"true\"] .wz-sliver-panel')"))) await press(".wz-sliver-grip[data-front='true']", 1100); }],
    ['the Front menu', 'drafting', 'wr-a', async () => { if (!(await app.evalJs("!!document.querySelector('.wz-sliver[data-open=\"true\"] .wz-sliver-panel')"))) await press('#wz-sliver-tab-text', 1100); }],
    ['a Board', 'drafting', 'wr-b', async () => {}],
    ['Free Write', 'journal', 'wr-a', async () => {}],
  ];
  await app.evalJs("(() => { const p = window.wrizoCreateProject('Maps'); window.wrizoCreateJournalPage({ id: 'wr-b', text: '', pageType: 'board', boxes: [], createdAt: '2026-04-03T00:00:00.000Z', source: 'page', origin: 'project', projectId: p.id, orderIndex: 0 }); window.wrizoFlushNow(); return true; })()");
  for (const [what, mode, id, act] of states) {
    for (const size of [[1366, 768], [1536, 864]]) {
      await app.emulateDpr(1, size[0], size[1]);
      await app.evalJs(`localStorage.setItem('wrizo-theme', 'plateau'); localStorage.setItem('wrizo-mode-page-${id}', '${mode}'); history.replaceState(null, '', '/?reorg=1&arbor2room=day#/page/${id}'); null`);
      await app.reload();
      await app.waitFor(`!!document.querySelector('${RAIL}')`, { label: `the rail (${what})`, timeout: 20000 }).catch(() => {});
      await sleep(1500);
      await app.mouseMove(800, 420); await sleep(500);
      await act();
      await app.mouseMove(801, 421); await app.mouseMove(800, 420); await sleep(700);
      const got = await app.evalJs(STANDING);
      let tip = null;
      if (what === 'a pop-out') { await move(door('reorg-unfiled')); tip = await app.evalJs(TIP); }
      const here = { 'a pop-out': 'pop-out', 'the Front menu': 'front', 'a Board': 'board', 'Free Write': 'page' }[what];
      ok(`D14 [${what} ${size[0]}]: no name stands over it${what === 'a pop-out' ? ', and a door still says its name under the pointer' : ''}`,
        !!got && got.taken.some((t) => t[0] === here) && got.under.length === 0 && (what !== 'a pop-out' || (!!tip && /shelf/i.test(tip.word))), { got, tip });
      await app.key('Escape'); await sleep(400);
    }
  }

  // D15: a pin's "..." is its own
  await visit(app, 'plateau', 'day');
  const all = (await app.evalJs(READ))?.items ?? [];
  const own = [];
  for (const pin of all.filter((i) => i.kind === 'pin')) {
    await move(pinSel(pin.id));
    const m = await app.evalJs(`(() => { const e = document.querySelector('${RAIL} [data-pin-more="${pin.id}"]'); if (!e) return null; const r = e.getBoundingClientRect(); const h = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
      return { box: [r.left, r.top, r.right, r.bottom], hit: !!h && (h === e || e.contains(h)) }; })()`);
    const spots = m ? [[m.box[0], m.box[1]], [m.box[2], m.box[1]], [m.box[0], m.box[3]], [m.box[2], m.box[3]], [(m.box[0] + m.box[2]) / 2, (m.box[1] + m.box[3]) / 2]] : [];
    const on = all.filter((o) => o.id !== pin.id && spots.some(([x, y]) => Math.abs(x - o.x) + Math.abs(y - o.y) < o.w / 2 - 1)).map((o) => o.id);
    own.push({ pin: pin.id, hit: m?.hit ?? false, inside: !!m && m.box[0] >= 0 && m.box[2] <= 84, on, box: m?.box.map(Math.round) });
    await app.mouseMove(800, 420); await sleep(300);
  }
  // SUPERSEDED (NOMAD, Dec 30; the rail's "..." is gone, in every look), verbatim:
  //> ok('D15: each pin\'s "..." is met by the pointer, stands on the screen and covers no other diamond', own.length >= 4 && own.every((o) => o.hit && o.inside && o.on.length === 0), own);
  ok('D15 [successor]: no pin in the rail has a "..." of its own', own.length >= 4 && own.every((o) => !o.hit && !o.box), own);

  // D16: the foot wears no block of its own
  const blocks = await app.evalJs(`(() => { const H = innerHeight; const found = new Map();
    for (const [x, y] of [[4, H - 30], [4, H - 90], [78, H - 30], [78, H - 90]]) for (const e of document.elementsFromPoint(x, y)) {
      const s = getComputedStyle(e), r = e.getBoundingClientRect(); if (r.width > 100) continue;
      const paint = [s.backgroundColor, s.backgroundImage === 'none' ? '' : s.backgroundImage.slice(0, 40), s.boxShadow === 'none' ? '' : s.boxShadow.slice(0, 40), s.backdropFilter && s.backdropFilter !== 'none' ? s.backdropFilter : ''];
      for (const q of ['::before', '::after']) { const p = getComputedStyle(e, q); if (p.content !== 'none') paint.push(q + ' ' + p.backgroundColor + ' ' + p.backgroundImage.slice(0, 30)); }
      if (e.closest('button[data-category]')) continue;
      if (paint.some((v) => v && !/rgba\\([^)]*,\\s*0\\)/.test(v))) found.set(String(e.getAttribute('class') || e.tagName).slice(0, 60), { box: [r.left, r.top, r.width, r.height].map(Math.round), paint });
    }
    return [...found]; })()`);
  // the Pergola shadow is drawn a second time on every panel (arbor2/pergola.ts), the old rail's included; the diamonds have no panel, so a second drawing
  // there only shows as a darker block over the room's own (it takes no pointer, so it is read by name, not met by a point)
  const SHADE = "[...document.querySelectorAll('.desk-frame-strip .arbor2-pagesh')].map((e) => getComputedStyle(e).display)";
  const shade = await app.evalJs(SHADE);
  ok('D16: nothing paints a block of its own behind the diamonds: no second drawing of the Pergola shadow there', Array.isArray(blocks) && blocks.length === 0 && Array.isArray(shade) && shade.every((d) => d === 'none'), { blocks, shade });

  // D12: her own switch
  await visit(app, 'plateau', 'day');
  const on = await app.evalJs(READ);
  await press(door('theme'), 900);
  if (await app.evalJs("document.querySelector('[data-tc-fold]')?.getAttribute('aria-expanded') !== 'true'")) await press('[data-tc-fold]', 600);
  const sw = await app.evalJs("(() => { const rows = [...document.querySelectorAll('[data-tc-row]')].map((e) => e.getAttribute('data-tc-row')); const b = document.querySelector('[data-tc-row=\"pergola\"] [role=\"switch\"]'); return { rows, on: b?.getAttribute('aria-checked') ?? null, word: document.querySelector('[data-tc-row=\"pergola\"]')?.textContent ?? null }; })()");
  await press('[data-tc-row="pergola"] [role="switch"]', 900);
  await press(door('theme'), 900);
  const PLAIN = "(() => { const r = document.querySelector('[data-reorg-rail]'); const d = r?.querySelector('.wz-reorg-doors > [data-category=reorg-docs]'); return r && d ? { pergola: r.hasAttribute('data-pergola'), cloth: d.getAttribute('data-cloth'), trashAmongPlaces: !!r.querySelector('.wz-reorg-doors > [data-category=trash]'), panel: getComputedStyle(document.querySelector('.desk-frame-strip')).backgroundColor } : null; })()";
  const plain = await app.evalJs(PLAIN);
  const plainShade = await app.evalJs("[...document.querySelectorAll('.desk-frame-strip .arbor2-pagesh')].map((e) => getComputedStyle(e).display)");
  ok('D16 [control]: with Pergola off the plain rail, a solid panel, keeps its drawing of the shadow', Array.isArray(plainShade) && plainShade.length >= 1 && plainShade.every((d) => d === 'block'), plainShade);
  await app.mouseMove(800, 420); await sleep(500);
  const plainPage = (await app.evalJs(READ))?.page;
  await visit(app, 'plateau', 'day');
  const kept = await app.evalJs(PLAIN);
  await press(door('theme'), 900);
  if (await app.evalJs("document.querySelector('[data-tc-fold]')?.getAttribute('aria-expanded') !== 'true'")) await press('[data-tc-fold]', 600);
  await press('[data-tc-row="pergola"] [role="switch"]', 900);
  await press(door('theme'), 900);
  await app.mouseMove(800, 420); await sleep(500);
  const back = await app.evalJs(READ);
  // Dec 15: in D12 one term was turned round on purpose, was `plain.trashAmongPlaces`: the Trash stands alone at the rail's foot in every theme now, the plain rail included (Nick, 1:40 pm)
  ok('D12: Customize has "Pergola", first and on; off gives the plain rail back, kept after a reload; the page never moves',
    sw?.rows[0] === 'pergola' && sw.on === 'true' && /^Pergola/.test(sw.word || '') && !!plain && !plain.pergola && plain.cloth === 'blue' && !plain.trashAmongPlaces && !clear(plain.panel)
    && !!kept && !kept.pergola && !!back && back.items.length >= 12 && back.items.every(diamond) && JSON.stringify(on?.page) === JSON.stringify(plainPage) && JSON.stringify(on?.page) === JSON.stringify(back.page),
    { sw, plain, kept, pages: [on?.page, plainPage, back?.page] });

  for (const theme of ['flux', 'machina']) {
    await visit(app, theme, 'day');
    const other = await app.evalJs(READ);
    const marked = await app.evalJs(`document.querySelector('${RAIL}')?.hasAttribute('data-pergola') ?? null`);
    ok(`D13 [${theme}]: none of Arbor's diamonds`, marked === false && !!other && other.items.length >= 8 && other.items.every((i) => !diamond(i)), { marked, n: other?.items.length });
  }
  ok('R: every press was a press she could make', unreached.length === 0, unreached);
});

let bad = 0;
for (const c of checks) { console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  -- ${c.detail.slice(0, 900)}`}`); if (!c.pass) bad += 1; }
console.log(bad ? `\nVISUAL-WOOD-RAIL VERIFY: FAIL - ${bad}/${checks.length} failed` : `\nVISUAL-WOOD-RAIL VERIFY: PASS (${checks.length} checks)`);
process.exit(bad || !checks.length ? 1 : 0);
