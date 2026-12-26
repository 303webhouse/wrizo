// A BOARD TAKES THE ROOM IN MACHINA AND ARBOR AS IN FLUX (Nick, Dec 4, 7:40 pm: "I thought we already talked about making the Board take up most of the real estate
// with the Front/Back menus opening in and over the Board"; Fable, 7:42 pm item 3; #139, live in Flux since L14). Read live on the redesign, with a real pointer, at
// 1366x768, 1920x1080 and 2560x1440:
//   W  the Board takes the screen: within 24 px of the rail on the left (on Arbor's diamonds, of the names that stand beside it, and never under them), 32 to 48 px from
//      the window's edge on the right
//   B  opening either menu moves and resizes nothing of the Board, nor any card on it
//   A  the menu lies over the Board: the Front's left edge is the Board's left edge, the Back's right edge the Board's right edge
//   T  closed, the opening tab stands outside the Board; open, the closing tab stands on the menu's inner side, and a real pointer reaches it
//   C  the zoom bar and the canvas's resize handle can still be reached by a pointer with either menu open
//   Z  closed again, the Board is as before
//   E  both menus: in Machina and Arbor both stand at once, apart, the Board unmoved; Flux keeps one at a time
//   N  what she adds from the open Front menu (Add Card, a Page already written) lands beside the menu, where she can see it and reach it, never under it
//   D  after a Preset is dealt from the open Front menu the menu is shut, so the Cards it dealt at the Board's left are all in sight (Fable, Dec 4, 11:10 pm: the lane's call)
// Run (from apps/desktop): node scripts/harness/board-takes-room-dec4.mjs
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
const FRAMES = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'board-takes-room');
fs.mkdirSync(FRAMES, { recursive: true });

let fails = 0, count = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'} ${name}${pass ? '' : ` :: ${J(got)}`}`); };

// THE HANDLES' SUCCESSORS (NOMAD, Dec 25; Nick's menu drawing, live with L120: a Board has a strip on its left and two squares on its right, and no handle; board-frame-dec25 B1 to B3): the strip's Draw opens the Front, at Ink, and Bring In the Back. Every reading and press below that names an old handle is given its square
const NOW = { '.wz-sliver-grip': '[data-board-edge=draw]', '.wz-tutor-grip': '[data-board-edge=bring]' };
const now = (s) => Object.entries(NOW).reduce((t, [a, z]) => t.replace(new RegExp(a.replace('.', '\\.') + '(?!-)', 'g'), z), s).replaceAll("q('[data-board-edge=bring]')?.getAttribute('aria-expanded') === 'true'", "!!q('.wz-edge-right [aria-pressed=true]')");
const PROBE_THEN = `(() => {
  const box = (e) => { if (!e) return null; const cs = getComputedStyle(e); if (cs.visibility === 'hidden' || cs.display === 'none' || Number(cs.opacity) === 0) return null;
    const b = e.getBoundingClientRect(); return b.width > 1 && b.height > 1 ? [b.left, b.top, b.right, b.bottom].map((n) => Math.round(n * 10) / 10) : null; };
  const reach = (e) => { if (!e) return null; const b = e.getBoundingClientRect(); if (!(b.width > 1 && b.height > 1)) return null;
    return [[0.5, 0.5], [0.15, 0.5], [0.85, 0.5]].every(([fx, fy]) => { const h = document.elementFromPoint(b.left + b.width * fx, b.top + b.height * fy); return !!h && (h === e || e.contains(h)); }); };
  const q = (s) => document.querySelector(s);
  const frontOpen = q('.wz-sliver')?.getAttribute('data-open') === 'true'; const backOpen = q('.wz-tutor-grip')?.getAttribute('aria-expanded') === 'true';
  const strip = q('.desk-frame-strip');
  return { theme: document.documentElement.getAttribute('data-theme'), room: document.documentElement.getAttribute('data-arbor2-room'), frontOpen, backOpen,
    vw: document.documentElement.clientWidth, vh: window.innerHeight, rail: strip ? strip.getBoundingClientRect().right : 0,
    names: Math.max(0, ...[...document.querySelectorAll('.desk-frame-strip [data-pergola] .wz-strip-label')].map((l) => l.getBoundingClientRect()).filter((r) => r.width > 2).map((r) => r.right)),
    board: box(q('.board-canvas-wrap')), cards: [...document.querySelectorAll('.board-canvas .board-box')].map(box),
    front: frontOpen ? box(q('.wz-sliver-panel')) : null, frontGrip: box(q('.wz-sliver-grip')), frontGripReach: reach(q('.wz-sliver-grip')),
    back: backOpen ? box(q('.wz-tutor-panel')) : null, backGrip: box(q('.wz-tutor-grip')), backGripReach: reach(q('.wz-tutor-grip')),
    zoom: box(q('[data-board-zoom], .flux3-tele-zoom')), zoomReach: reach(q('[data-board-zoom] button, button.flux3-tele-zoom, .flux3-tele-zoom button')),
    handle: box(q('.board-canvas-resize-handle')), handleReach: reach(q('.board-canvas-resize-handle')) };
})()`;
const PROBE = now(PROBE_THEN);
const cross = (a, b) => !!a && !!b && a[0] < b[2] - 0.5 && b[0] < a[2] - 0.5 && a[1] < b[3] - 0.5 && b[1] < a[3] - 0.5;

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const S = () => ev(PROBE);
  const shot = async (name) => fs.writeFileSync(path.join(FRAMES, `${name}.png`), Buffer.from(await app.screenshot(), 'base64'));
  const press = async (asked) => { const sel = now(asked);
    const p = await ev(`(() => { const b = document.querySelector(${J(sel)}); if (!b) return null; const r = b.getBoundingClientRect(); const x = r.left + r.width / 2, y = r.top + r.height / 2; const h = document.elementFromPoint(x, y); return h && (h === b || b.contains(h)) ? { x, y } : null; })()`);
    if (!p) return false;
    await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(1200);
    return true;
  };
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); null");
  await app.reload();
  await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 20000 });
  await ev("window.wrizoCreateJournalPage({ id: 'br-board', text: 'Plot board', pageType: 'board', boxes: [{ id: 'c1', kind: 'text', text: 'Alpha', x: 0.02, y: 0.05, w: 0.22, h: 0.12, z: 0 }, { id: 'c2', kind: 'text', text: 'Omega', x: 0.74, y: 0.2, w: 0.22, h: 0.12, z: 1 }], createdAt: '2026-04-01T00:00:00.000Z', origin: 'loose', source: 'page' }); window.wrizoFlushNow(); null");

  for (const [theme, name] of [['machina', 'Machina'], ['plateau', 'Arbor'], ['flux', 'Flux']]) {
    await ev("location.hash = '#/'");
    await ev(`localStorage.setItem('wrizo-theme', '${theme}'); null`);
    await app.reload();
    await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 }).catch(() => {});
    for (const [w, h] of [[1366, 768], [1920, 1080], [2560, 1440]]) {
      const at = `[${name} ${w}]`;
      await app.emulateDpr(1, w, h);
      await ev("location.hash = '#/'"); await sleep(300);
      await ev("location.hash = '#/page/br-board'");
      await app.waitFor("!!document.querySelector('.board-canvas') && !!document.querySelector('[data-board-edge=draw]')", { label: 'the Board', timeout: 12000 }).catch(() => {});
      if (theme === 'plateau') await ev("document.documentElement.setAttribute('data-room','light'); null");
      await sleep(1800);
      const rest = await S();
      ok(`${at} the Board is up, menus shut, wearing ${theme}${theme === 'plateau' ? ' by day' : ''}`, rest.theme === theme && (theme !== 'plateau' || rest.room === 'day') && !!rest.board && rest.cards.length >= 2 && !rest.frontOpen && !rest.backOpen, rest);
      if (!rest.board) continue;
      await shot(`${theme}-${w}-shut`);
      ok(`${at} W the Board takes the screen: the rail on one side, 32 to 48 px of the window on the other`, rest.board[0] - Math.max(rest.rail, rest.names) <= 24 && rest.board[0] >= Math.max(rest.rail, rest.names) && rest.vw - rest.board[2] >= 32 && rest.vw - rest.board[2] <= 48, { board: rest.board, rail: rest.rail, names: rest.names, vw: rest.vw });
      for (const side of ['front', 'back']) {
        const grip = side === 'front' ? '.wz-sliver-grip' : '.wz-tutor-grip';
        const closed = rest[`${side}Grip`];
        // PARKED, NOT DELETED (NOMAD, Dec 25; Nick's menu drawing, live with L120: a Board has a strip on its left and two squares on its right, and no handle; board-frame-dec25 B1 to B3). The line as it stood:
        //> ok(`${at} ${side} T shut: its tab stands outside the Board`, !!closed && !cross(closed, rest.board), { grip: closed, board: rest.board });
        ok(`${at} ${side} T shut [successor]: its square stands inside the Board, at its edge`, !!closed && cross(closed, rest.board) && (side === 'front' ? closed[0] - rest.board[0] : rest.board[2] - closed[2]) <= 24, { grip: closed, board: rest.board });
        const pressed = await press(grip);
        const s = await S();
        const panel = s[side];
        ok(`${at} ${side}: a real press opens it`, pressed && !!panel, { pressed, open: s[`${side}Open`] });
        if (!panel) continue;
        await shot(`${theme}-${w}-${side}`);
        ok(`${at} ${side} B: the Board and its cards have not moved`, J(s.board) === J(rest.board) && J(s.cards) === J(rest.cards), { rest: rest.board, open: s.board });
        const edge = side === 'front' ? 0 : 2;
        // PARKED, NOT DELETED (NOMAD, Dec 25; Nick's menu drawing, live with L120: a Board has a strip on its left and two squares on its right, and no handle; board-frame-dec25 B1 to B3). The line as it stood:
        //> ok(`${at} ${side} A: it lies over the Board, its outer edge on the Board's edge`, Math.abs(panel[edge] - s.board[edge]) <= 1.5 && panel[0] >= s.board[0] - 1.5 && panel[2] <= s.board[2] + 1.5, { panel, board: s.board });
        ok(`${at} ${side} A [successor]: it lies over the Board, beside its squares`, !!s[`${side}Grip`] && (side === 'front' ? panel[0] - s.frontGrip[2] : s.backGrip[0] - panel[2]) >= -1 && (side === 'front' ? panel[0] - s.frontGrip[2] : s.backGrip[0] - panel[2]) <= 14 && panel[0] >= s.board[0] - 1.5 && panel[2] <= s.board[2] + 1.5, { panel, board: s.board });
        const g = s[`${side}Grip`];
        const inner = side === 'front' ? !!g && Math.abs(g[0] - panel[2]) <= 2 : !!g && Math.abs(g[2] - panel[0]) <= 2;
        // PARKED, NOT DELETED (NOMAD, Dec 25; Nick's menu drawing, live with L120: a Board has a strip on its left and two squares on its right, and no handle; board-frame-dec25 B1 to B3). The line as it stood:
        //> ok(`${at} ${side} T open: the closing tab is on the inner side, over the Board, and a pointer reaches it`, inner && cross(g, s.board) && s[`${side}GripReach`] === true, { grip: g, panel, reach: s[`${side}GripReach`] });
        ok(`${at} ${side} T open [successor]: its square stands where it stood, beside the menu, and a pointer reaches it`, J(g) === J(closed) && !cross(g, panel) && s[`${side}GripReach`] === true, { grip: g, panel, reach: s[`${side}GripReach`] });
        ok(`${at} ${side} C: the zoom bar and the resize handle can still be reached`, (!s.zoom || s.zoomReach === true) && !!s.handle && s.handleReach === true && !cross(s.zoom, panel) && !cross(s.handle, panel), { zoom: s.zoom, zoomReach: s.zoomReach, handle: s.handle, handleReach: s.handleReach, panel });
        const shut = await press(grip);
        await sleep(400);
        const c = await S();
        ok(`${at} ${side} Z: shut again, the Board and the tab are as before`, shut && !c[`${side}Open`] && J(c.board) === J(rest.board) && J(c[`${side}Grip`]) === J(closed), { board: [rest.board, c.board], grip: [closed, c[`${side}Grip`]] });
      }
      // E, both menus (Fable, Dec 5, 3:47 am): in Machina and Arbor both stand where they do not meet, as they did before the Board took the room; Flux keeps one at a time
      const pf = await press('.wz-sliver-grip');
      const pb = await press('.wz-tutor-grip');
      await sleep(600);
      const two = await S();
      await shot(`${theme}-${w}-both`);
      if (theme === 'flux') ok(`${at} E Flux keeps one at a time: opening the Back shuts the Front`, pf && pb && two.backOpen && !two.frontOpen, { pf, pb, front: two.frontOpen, back: two.backOpen });
      else ok(`${at} E both menus stand at once, apart, over a Board that has not moved, with the zoom bar and the handle in reach`,
        pf && pb && two.frontOpen && two.backOpen && !!two.front && !!two.back && !cross(two.front, two.back) && J(two.board) === J(rest.board) && J(two.cards) === J(rest.cards)
          && two.frontGripReach === true && two.backGripReach === true && two.handleReach === true && (!two.zoom || two.zoomReach === true) && [two.front, two.back].every((m) => !cross(two.zoom, m) && !cross(two.handle, m)),
        { pf, pb, front: two.front, back: two.back, open: [two.frontOpen, two.backOpen], zoomReach: two.zoomReach, handleReach: two.handleReach, grips: [two.frontGripReach, two.backGripReach] });
      if (two.frontOpen) await press('.wz-sliver-grip');
      if (two.backOpen) await press('.wz-tutor-grip');
      await sleep(400);
    }

    // ---- N: adding from the open Front menu ----
    const add = `br-add-${theme}`;
    await app.emulateDpr(1, 1366, 768);
    await ev("location.hash = '#/'"); await sleep(300);
    await ev(`window.wrizoCreateJournalPage({ id: '${add}', text: 'Adding', pageType: 'board', boxes: [{ id: '${add}-c', kind: 'text', text: 'First', x: 0.5, y: 0.02, w: 0.2, h: 0.08, z: 0 }], createdAt: '2026-04-01T00:00:00.000Z', origin: 'loose', source: 'page' }); window.wrizoCreateJournalPage({ id: '${add}-p', text: 'A page already written ${theme}', createdAt: '2026-04-02T00:00:00.000Z', origin: 'loose', source: 'page' }); window.wrizoFlushNow(); null`);
    await ev(`location.hash = '#/page/${add}'`);
    await app.waitFor("!!document.querySelector('.board-canvas') && !!document.querySelector('[data-board-edge=draw]')", { label: 'the adding Board', timeout: 12000 }).catch(() => {});
    if (theme === 'plateau') await ev("document.documentElement.setAttribute('data-room','light'); null");
    await sleep(1800);
    // the one element the finder names, pressed by a real pointer only if the pointer would meet it
    const pressFound = async (find) => {
      const p = await ev(`(() => { const b = (${find}); if (!b) return null; b.scrollIntoView({ block: 'nearest' }); const r = b.getBoundingClientRect(); const x = r.left + r.width / 2, y = r.top + r.height / 2; const h = document.elementFromPoint(x, y); return h && (h === b || b.contains(h)) ? { x, y } : null; })()`);
      if (!p) return false;
      await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(1200);
      return true;
    };
    const item = (re) => `[...document.querySelectorAll('.wz-sliver-panel .wz-sliver-item-btn')].find((e) => e.getClientRects().length && ${re}.test(e.textContent.trim()))`;
    const newest = (known) => ev(`(() => { const known = ${J(known)}; const el = [...document.querySelectorAll('.board-canvas .board-box')].find((e) => !known.includes(e.getAttribute('data-box-id'))); if (!el) return null;
      el.scrollIntoView({ block: 'center', inline: 'nearest' }); const r = el.getBoundingClientRect(); const panel = document.querySelector('.wz-sliver-panel').getBoundingClientRect(); const x = r.left + Math.min(r.width / 2, 60), y = r.top + Math.min(r.height / 2, 20); const h = document.elementFromPoint(x, y);
      return { id: el.getAttribute('data-box-id'), left: Math.round(r.left), menuRight: Math.round(panel.right), reached: !!h && (h === el || el.contains(h) || !!h.closest('.wz-board-ink-sheet')) }; })()`);   // (the Front opens by Draw now, so her pen is in her hand and the ink's sheet lies over every Card: what is asked is that the menu does not)
    const ids = () => ev("[...document.querySelectorAll('.board-canvas .board-box')].map((e) => e.getAttribute('data-box-id'))");
    const open = await press('.wz-sliver-grip');
    let known = await ids();
    // PARKED, NOT DELETED (NOMAD, Dec 25; Nick's menu drawing, live with L120: a Board has a strip on its left and two squares on its right, and no handle; board-frame-dec25 B1 to B3). The line as it stood:
    //> const added = await pressFound(item('/^Add Card$/i'));
    const added = await pressFound("document.querySelector('[data-board-edge=card]')");
    await ev("document.querySelector('.board-popup-done')?.click(); null"); await sleep(900);   // closing the card's own pop-up is not what is being checked
    let box = await newest(known);
    ok(`[${name}] N Add Card from the open menu lands beside it, never under it`, open && added && !!box && box.left >= box.menuRight && box.reached, { open, added, box });
    known = await ids();
    // PARKED, NOT DELETED (NOMAD, Dec 25; Nick's menu drawing, live with L120: a Board has a strip on its left and two squares on its right, and no handle; board-frame-dec25 B1 to B3). The line as it stood:
    //> const picker = await pressFound(item('/Filed|Existing|^Place Pages/'));
    const picker = await pressFound("document.querySelector('[data-board-edge=page]')");
    const chose = picker && await pressFound(`[...document.querySelectorAll('.board-dest-row')].find((e) => /A page already written/.test(e.textContent))`);
    await sleep(600);
    box = await newest(known);
    ok(`[${name}] N a Page already written, placed from the open menu, lands beside it too`, chose && !!box && box.left >= box.menuRight && box.reached, { picker, chose, box });
    await shot(`${theme}-added`);

    // ---- D: a Preset dealt from the open menu ----
    const deal = `br-deal-${theme}`;
    await ev("location.hash = '#/'"); await sleep(300);
    await ev(`window.wrizoCreateJournalPage({ id: '${deal}', text: 'Dealing', pageType: 'board', boxes: [{ id: '${deal}-c', kind: 'text', text: 'First', x: 0.5, y: 0.02, w: 0.2, h: 0.08, z: 0 }], createdAt: '2026-04-01T00:00:00.000Z', origin: 'loose', source: 'page' }); window.wrizoFlushNow(); null`);
    await ev(`location.hash = '#/page/${deal}'`);
    await app.waitFor("!!document.querySelector('.board-canvas') && !!document.querySelector('[data-board-edge=draw]')", { label: 'the dealing Board', timeout: 12000 }).catch(() => {});
    if (theme === 'plateau') await ev("document.documentElement.setAttribute('data-room','light'); null");
    await sleep(1800);
    await press('.wz-sliver-grip');
    // PARKED, NOT DELETED (NOMAD, Dec 25; Nick's menu drawing, live with L120: a Board has a strip on its left and two squares on its right, and no handle; board-frame-dec25 B1 to B3). The line as it stood:
    //> const wizard = await pressFound(item('/^From a /'));
    const wizard = await pressFound("document.querySelector('[data-board-edge=preset]')");
    // SUCCESSOR (FIX, Dec 26, L122: PRESETS-B's board-every makes a Board's presets New's own window; a Preset is pressed there). As it stood, verbatim:
    //> // the redesign's picker: a door first, then a Preset's card
    //> const door = wizard && await pressFound("document.querySelector('[data-board-presets] [data-door=story]')");
    //> const picked = door && await pressFound("document.querySelector('[data-board-presets] .wz-bp-card[data-deck-id=three-act]') || document.querySelector('[data-board-presets] .wz-bp-card[data-deck-id]')");
    const picked = wizard && await pressFound("document.querySelector('[data-new-window] [data-deck-id=three-act]') || document.querySelector('[data-new-window] [data-deck-id]')");
    for (let i = 0; i < 10 && await ev("!!document.querySelector('.deck-wizard-backdrop')"); i += 1) {
      await pressFound("document.querySelector('.deck-wizard-deal:not([disabled]), .deck-wizard-continue:not([disabled])') || document.querySelector('.deck-wizard-option-btn')");
    }
    await sleep(1200);
    const dealt = await ev(`(() => { const cards = [...document.querySelectorAll('.board-canvas .board-box')].filter((e) => e.getAttribute('data-box-id') !== '${deal}-c'); const menu = document.querySelector('.wz-sliver')?.getAttribute('data-open');
      const left = cards.length ? cards.reduce((a, b) => (a.getBoundingClientRect().left <= b.getBoundingClientRect().left ? a : b)) : null; if (left) left.scrollIntoView({ block: 'center', inline: 'nearest' });
      const r = left?.getBoundingClientRect(); const h = r ? document.elementFromPoint(r.left + Math.min(r.width / 2, 40), r.top + Math.min(r.height / 2, 16)) : null;
      return { cards: cards.length, menu, wizard: !!document.querySelector('.deck-wizard-backdrop'), reached: !!h && (h === left || left.contains(h)) }; })()`);
    ok(`[${name}] D a Preset dealt from the open menu: the menu is shut and the leftmost dealt Card is in sight`, picked && !dealt.wizard && dealt.cards >= 3 && dealt.menu === 'false' && dealt.reached, { wizard, picked, dealt });
    await shot(`${theme}-dealt`);
  }
});

console.log(`\nBOARD-TAKES-ROOM-DEC4 VERIFY: ${fails ? 'FAIL' : 'PASS'} (${count - fails}/${count} checks)`);
process.exit(fails ? 1 : 0);
