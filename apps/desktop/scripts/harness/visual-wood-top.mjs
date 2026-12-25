// ARBOR'S WOOD, first slice: the top bar's cut ends, the "/" beside the current mode, the cut handles (Nick approved Nov 30; claude/wrizors/nov30-frames.md §2, draft 6;
// Fable, Dec 3, 5:23 pm: "VISUAL-B: Arbor's wood ... is your next job"). Read live in Arbor, both rooms, on the redesign as it ships (?reorg=1), 1366 x 768.
//
//   T   the page wears Arbor, in the room asked for
//   W1  the top bar's two bottom corners are cut away (nothing of the bar is there), and the rest of the bar stands
//   W2  the current mode has no box and hangs nothing below the bar; no other mode wears a mark
//   W3  a flat brass "/" (2.5 x 17, at 45 degrees) sits about 14 px left of the current mode's word
//   W4  by day the current word is the bright one; by night it is brass #FFC067, with no glow (it wore a soft glow until Nick's note of Dec 15)
//   W5  shut handles are wood (olive by day, brown by night) and their arrows read
//   W6  each handle is cut at its outer bottom corner, and only there
//   W7  pressed open, a handle is flat brass #F2A23A with dark lettering
//   W8  Flux and Machina wear none of it
//   W9  whatever hangs below the bar shows whole: a probe hung under both its ends, and past them, is hidden nowhere by the cut; and the back box's
//       card, open at the right end, is met just inside each of its four corners (Fable, Dec 3, 7:12 pm: "one line owed, with a check line")
//   R   every press was a press she could make
//
// Run (repo root; the Actions harness, or a box turn):  node apps/desktop/scripts/harness/visual-wood-top.mjs
process.env.WS_ARBOR2 = process.env.WS_ARBOR2 || 'default';
process.env.WS_PLACE = '1';
const { withHarness } = await import('../runtime-verify.mjs');
const { presser } = await import('./visual-ink/press.mjs');

const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const rgb = (c) => { const m = /rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:[,\s/]+([\d.]+))?/.exec(c || ''); return m ? [+m[1], +m[2], +m[3], m[4] === undefined ? 1 : +m[4]] : null; };
const lum = (c) => { const [r, g, b] = rgb(c).slice(0, 3).map((x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const contrast = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
const BRASS = 'rgb(242, 162, 58)';
const WOOD = { day: 'rgb(70, 81, 42)', night: 'rgb(134, 100, 63)' };
const GRIPS = [['Front', '.wz-sliver-grip', 'left'], ['Back', '.wz-tutor-grip', 'right']];

// is the topmost thing at this point part of `sel`?
const AT = (sel) => `((x, y) => { const h = document.elementFromPoint(x, y); const e = document.querySelector(${JSON.stringify(sel)}); return !!h && !!e && (h === e || e.contains(h)); })`;
const BAR = '.chrome-top.sprint-nav';
const corners = (app) => app.evalJs(`(() => { const b = document.querySelector('${BAR}'); if (!b) return null; const r = b.getBoundingClientRect(); const at = ${AT(BAR)};
  return { h: Math.round(r.height), cut: [at(r.left + 3, r.bottom - 3), at(r.right - 3, r.bottom - 3)], kept: [at(r.left + 3, r.top + 3), at(r.right - 3, r.top + 3), at(r.left + 22, r.bottom - 3), at(r.right - 22, r.bottom - 3)] }; })()`);
const modes = (app) => app.evalJs(`(() => {
  const tabs = [...document.querySelectorAll('.reorg-top .desk-mode-tab')];
  return tabs.map((t) => {
    const s = getComputedStyle(t), b = getComputedStyle(t, '::before'), r = t.getBoundingClientRect();
    const walker = document.createTreeWalker(t, NodeFilter.SHOW_TEXT); let node = walker.nextNode(); while (node && !node.textContent.trim()) node = walker.nextNode();
    let word = null; if (node) { const g = document.createRange(); g.selectNodeContents(node); word = g.getBoundingClientRect(); }
    const m = /matrix\\(([^)]+)\\)/.exec(b.transform || ''); const k = m ? m[1].split(',').map(Number) : null;
    const left = parseFloat(b.left);
    return { key: t.getAttribute('data-mode-key'), on: t.getAttribute('aria-selected') === 'true', bg: s.backgroundColor, edges: ['Top', 'Left', 'Right', 'Bottom'].map((x) => parseFloat(s['border' + x + 'Width']) > 0 ? s['border' + x + 'Color'] : 'none'),
      color: s.webkitTextFillColor || s.color, glow: s.textShadow,
      mark: b.content === 'none' || b.content === 'normal' ? null : { w: parseFloat(b.width), h: parseFloat(b.height), bg: b.backgroundColor, img: b.backgroundImage, deg: k ? Math.round(Math.atan2(k[1], k[0]) * 180 / Math.PI) : 0,
        // how far the middle of the mark stands left of where the word begins
        gap: word && !Number.isNaN(left) ? Math.round((word.left - (r.left + t.clientLeft + left + parseFloat(b.width) / 2)) * 10) / 10 : null,
        within: parseFloat(b.height) <= r.height + 2 } };
  });
})()`);
const grip = (app, sel, side) => app.evalJs(`(() => { const g = document.querySelector('${sel}'); if (!g) return null; const r = g.getBoundingClientRect(), s = getComputedStyle(g); const at = ${AT(sel)};
  const out = ${JSON.stringify(side)} === 'left' ? r.left + 2 : r.right - 2, inn = ${JSON.stringify(side)} === 'left' ? r.right - 2 : r.left + 2;
  const glyph = g.querySelector('[class$="-glyph"]') || g;
  return { w: Math.round(r.width), h: Math.round(r.height), bg: s.backgroundColor, img: s.backgroundImage, ink: getComputedStyle(glyph).color,
    outerFoot: at(out, r.bottom - 2), innerFoot: at(inn, r.bottom - 2), outerHead: at(out, r.top + 2), middle: at(r.left + r.width / 2, r.top + r.height / 2) }; })()`);
const clear = (c) => (rgb(c)?.[3] ?? 1) === 0;

async function visit(app, theme, room) {
  await app.evalJs(`localStorage.setItem('wrizo-theme', ${JSON.stringify(theme)}); history.replaceState(null, '', '/?reorg=1&arbor2room=${room}#/page/wd-a'); null`);
  await app.reload();
  await app.waitFor(`!!document.querySelector('${BAR}')`, { label: `the bar (${theme} ${room})`, timeout: 20000 }).catch(() => {});
  await sleep(1500);
  await app.mouseMove(700, 420); await sleep(400);
}

await withHarness(async (app) => {
  const { press, unreached } = presser(app, sleep);
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await app.evalJs("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-splash-hold','50'); null");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk' });
  await app.evalJs(`(() => { const W = window; const d = W.wrizoCreateDrawer('Fiction'); const p = W.wrizoCreateProject('The Mill'); W.wrizoSetProjectDrawer(p.id, d.id);
    W.wrizoCreateJournalPage({ id: 'wd-a', text: 'The rain had not stopped for three days.', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'project', projectId: p.id, orderIndex: 0 });
    W.wrizoFlushNow(); return true; })()`);

  for (const room of ['day', 'night']) {
    await visit(app, 'plateau', room);
    // Draft is the mode read: Free Write draws no top bar
    await app.evalJs("localStorage.setItem('wrizo-mode-page-wd-a', 'drafting'); null");
    await visit(app, 'plateau', room);
    const worn = await app.evalJs("[document.documentElement.getAttribute('data-theme'), document.documentElement.getAttribute('data-arbor2-room')]");
    ok(`T [${room}]: the page wears Arbor in this room`, worn[0] === 'plateau' && worn[1] === room, worn);

    const c = await corners(app);
    ok(`W1 [${room}]: the bar's bottom corners are cut away and the rest of it stands`, !!c && c.cut.every((x) => x === false) && c.kept.every(Boolean), c);

    const m = await modes(app);
    const on = m.find((x) => x.on);
    const poolOk = on && (room === 'day' ? clear(on.bg) : (rgb(on.bg)?.[3] ?? 1) <= 0.12);
    ok(`W2 [${room}]: the current mode has no box and hangs nothing below the bar; no other mode wears a mark`, !!on && poolOk && on.edges.every((e) => e === 'none' || clear(e)) && (!on.mark || on.mark.within) && m.filter((x) => !x.on).every((x) => !x.mark) && m.length >= 3, m);
    ok(`W3 [${room}]: a flat brass "/" sits about 14 px left of the current mode's word`, !!on?.mark && Math.abs(on.mark.w - 2.5) < 0.6 && Math.abs(on.mark.h - 17) < 1 && on.mark.bg === BRASS && on.mark.img === 'none' && on.mark.deg === 45 && on.mark.gap >= 10 && on.mark.gap <= 18, on?.mark ?? null);
    const quiet = m.filter((x) => !x.on);
    // PARKED Dec 15 (Nick, 1:40 pm: "let's get rid of the orange glow behind the highlighted writing mode. Keep the brass caret"). Was, verbatim:
    //   ok(`W4 [${room}]: ${room === 'day' ? 'the current word is the bright one' : 'the current word is brass #FFC067 with the soft glow'}`,
    //     !!on && quiet.length >= 2 && (room === 'day' ? quiet.every((q) => lum(on.color) > lum(q.color) || (rgb(q.color)?.[3] ?? 1) < 1) && lum(on.color) > 0.75 : on.color === 'rgb(255, 192, 103)' && /rgba\(255, 176, 74, 0\.28\)/.test(on.glow)),
    ok(`W4 [${room}]: ${room === 'day' ? 'the current word is the bright one' : 'the current word is brass #FFC067 with no glow [successor, Dec 15]'}`,
      !!on && quiet.length >= 2 && (room === 'day' ? quiet.every((q) => lum(on.color) > lum(q.color) || (rgb(q.color)?.[3] ?? 1) < 1) && lum(on.color) > 0.75 : on.color === 'rgb(255, 192, 103)' && on.glow === 'none' && clear(on.bg)),
      { on: on && [on.color, on.glow], quiet: quiet.map((q) => q.color) });

    // PARKED (TRUST, Dec 25; the Edge, Nick, Dec 25, 5:39 am: the wooden handles are the Edge's tabs now; flush and never over the Page is page-edge-dec25 E1b, their cloth and names visual-wood-menus C, F, N), the old lines verbatim:
    //>const shut = [];
    //>for (const [name, sel, side] of GRIPS) shut.push([name, await grip(app, sel, side)]);
    //>ok(`W5 [${room}]: shut handles are wood and their arrows read`, shut.every(([, g]) => !!g && g.bg === WOOD[room] && g.img === 'none' && contrast(g.ink, g.bg) >= 4.5), shut);
    //>ok(`W6 [${room}]: each handle is cut at its outer bottom corner, and only there`, shut.every(([, g]) => !!g && g.outerFoot === false && g.innerFoot && g.outerHead && g.middle), shut);

    //>const open = [];
    //>for (const [name, sel, side] of GRIPS) {
    //>  await press(sel, 1400);
    //>  await app.mouseMove(700, 420); await sleep(500);
    //>  open.push([name, await grip(app, sel, side)]);
    //>  await press(sel, 1400);
    //>}
    //>// PARKED (Nick, Dec 16, 12:33 am: "I don't want any of the tabs to have an orange tab or outline"). The line, verbatim:
    //>//  ok(`W7 [${room}]: pressed open, a handle is flat brass with dark lettering, still cut`, open.every(([, g]) => !!g && g.bg === BRASS && g.img === 'none' && contrast(g.ink, g.bg) >= 4.5 && g.outerFoot === false && g.middle), open);
    //>const CLOTHS = ['rgb(86, 99, 46)', 'rgb(168, 57, 47)', 'rgb(127, 160, 188)'];
    //>ok(`W7-B [${room}]: pressed open, a handle is its open tab's colour and not brass, its arrow readable, still cut`, open.every(([, g]) => !!g && CLOTHS.includes(g.bg) && g.img === 'none' && contrast(g.ink, g.bg) >= 4.5 && g.outerFoot === false && g.middle), open);
  }

  // W9: what hangs below the bar. The probe is the check's own: any card or menu the bar grows near an end stands where it stands. Each point is read as the bar
  // is, and again with its cut taken off: the cut may hide nothing that would show without it (other chrome lying over a point is not the cut's doing).
  for (const room of ['day', 'night']) {
    await visit(app, 'plateau', room);
    const hung = await app.evalJs(`(() => { const b = document.querySelector('${BAR}'); if (!b) return null; const p = document.createElement('div'); p.id = 'probe';
      p.style.cssText = 'position:absolute; top:100%; left:-20px; right:-20px; height:90px; z-index:999; background:rgba(0,0,0,.01); opacity:1'; b.appendChild(p);
      const r = b.getBoundingClientRect(), w = p.getBoundingClientRect();
      const at = [w.left + 2, r.left + 3, r.left + 12, r.right - 12, r.right - 3, w.right - 2].flatMap((x) => [r.bottom + 2, r.bottom + 24, r.bottom + 60].map((y) => [Math.round(x), Math.round(y)])).filter(([x]) => x >= 0 && x < innerWidth);
      const cut = at.map(([x, y]) => document.elementFromPoint(x, y) === p);
      b.style.setProperty('clip-path', 'none', 'important');
      const free = at.map(([x, y]) => document.elementFromPoint(x, y) === p);
      b.style.removeProperty('clip-path'); p.remove();
      return { shown: free.filter(Boolean).length, hidden: at.filter((q, i) => free[i] && !cut[i]) }; })()`);
    ok(`W9 [${room}]: the cut hides nothing hung below the bar's ends`, !!hung && hung.shown >= 8 && hung.hidden.length === 0, hung);
  }
  // the real card at the right end: four places, then a fifth opened from the Pages pop-out, so its box stands
  await app.evalJs(`(() => { const W = window; const p = W.wrizoCreateProject('Colours');
    ['v', 'y', 'a', 'b', 'c', 'd'].forEach((k, i) => W.wrizoCreateJournalPage({ id: 'bb-' + k, text: 'A page named ' + k + ' with a long enough first line to name it', createdAt: '2026-04-0' + (i + 2) + 'T00:00:00.000Z', source: 'page', origin: 'project', projectId: p.id, orderIndex: i }));
    W.wrizoFlushNow(); localStorage.setItem('wrizo-mode-page-bb-d', 'drafting'); return true; })()`);
  await visit(app, 'plateau', 'day');
  for (const k of ['v', 'y', 'a', 'b', 'c']) { await app.evalJs(`location.hash = '#/page/bb-${k}'; null`); await sleep(900); }
  await press('[data-reorg-rail] [data-category="reorg-docs"]', 900);
  // mark the fifth page's row, then press it with a real pointer
  await app.evalJs("(() => { const b = [...document.querySelectorAll('.wz-cascade-panel .wz-reorg-list-open')].find((x) => (x.textContent || '').includes('named d')); b?.setAttribute('data-vb-pick', ''); return !!b; })()");
  await press('[data-vb-pick]', 1400);
  await sleep(600);
  const boxAt = await app.evalJs("(() => { const b = document.querySelector('.wz-back-box'); if (!b) return null; const r = b.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, right: r.right, barRight: b.closest('.chrome-top')?.getBoundingClientRect().right }; })()");
  if (boxAt) { await app.mouseMove(boxAt.x - 1, boxAt.y); await app.mouseMove(boxAt.x, boxAt.y); await sleep(600); }
  const card = await app.evalJs(`(() => { const t = document.querySelector('[data-back-tip]'); if (!t) return null; const r = t.getBoundingClientRect(), bar = t.closest('.chrome-top').getBoundingClientRect();
    return { rect: [r.left, r.top, r.right, r.bottom].map(Math.round), bar: [bar.left, bar.bottom, bar.right].map(Math.round),
      corners: [[r.left + 2, r.top + 2], [r.right - 2, r.top + 2], [r.left + 2, r.bottom - 2], [r.right - 2, r.bottom - 2]].map(([x, y]) => { const h = document.elementFromPoint(x, y); return !!h && (h === t || t.contains(h)); }) }; })()`);
  ok('W9 [the back box card]: met just inside each of its four corners', !!card && card.corners.every(Boolean), { boxAt, card });

  for (const theme of ['flux', 'machina']) {
    await visit(app, theme, 'day');
    const c = await corners(app);
    const m = await modes(app);
    const front = await grip(app, '.wz-sliver-grip', 'left');
    ok(`W8 [${theme}]: none of Arbor's wood: square bar, no "/", its own handles`, !!c && c.cut.every(Boolean) && m.every((x) => !x.mark || x.mark.bg !== BRASS) && !!front && front.bg !== WOOD.day && front.outerFoot === true, { c, front, marks: m.map((x) => x.mark) });
  }
  ok('R: every press was a press she could make', unreached.length === 0, unreached);
});

let bad = 0;
for (const c of checks) { console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  -- ${c.detail.slice(0, 600)}`}`); if (!c.pass) bad += 1; }
console.log(bad ? `\nVISUAL-WOOD-TOP VERIFY: FAIL - ${bad}/${checks.length} failed` : `\nVISUAL-WOOD-TOP VERIFY: PASS (${checks.length} checks)`);
process.exit(bad || !checks.length ? 1 : 0);
