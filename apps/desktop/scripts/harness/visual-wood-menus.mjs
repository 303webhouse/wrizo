// ARBOR'S FRONT AND BACK MENUS: THE FRAME (Nick, Dec 15, 1:40 pm; Fable, Dec 15, 1:45 pm, FIX 2). Read live in Arbor, both rooms, on the redesign as it ships (?reorg=1), 1366 x 768.
// This file held his Nov 30 rule (brass on the open tab and round the menu), which he replaced on Dec 15; the checks that pinned the brass are parked at the foot, verbatim.
//
//   T   the page wears Arbor, in the room asked for
//   M1  Front: whichever tab is open wears its own colour, not brass
//   M2  Front: the tabs that are not open keep theirs
//   M3  Front: the menu's border is the open tab's colour, 1 px and nothing more (Nick, Dec 16, 12:33 am: "as thin as possible without completely losing the outline color"), for each of the three tabs
//   G   the menu's edge tab (› or ‹): wood while the menu is shut, the open tab's colour while it is open, whichever tab that is; no orange on it or on any folder tab (Nick, Dec 16)
//   M4  Back: as M1
//   M5  Back: as M2
//   M6  Back: as M3
//   M7  with a tab colour of her own, the tabs and the border wear it
//   M8  Flux and Machina wear none of it
//   M9  Front: the tabs start about 5% of the menu's width in from its corner, and each is wider
//   M10 Front: no gap between a tab's bottom and the box's top (the tab ends where the box begins, and the box's first pixel is the border's colour)
//   M11 every menu has the Settings menu's ground: each rail menu, the Front menu and the Back menu
//   R   every press was a press she could make
//
// Run (repo root; the Actions harness, or a box turn):  node apps/desktop/scripts/harness/visual-wood-menus.mjs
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
const ORANGE = /242, 162, 58|179, 107, 11/;
const dressed = (app, menu) => app.evalJs(`(() => { const g = document.querySelector('${menu.grip}'); const look = (e) => { const s = getComputedStyle(e); return [s.backgroundColor, s.borderTopWidth === '0px' ? '' : s.borderTopColor, s.boxShadow].join(' | '); };
  return { bg: g ? getComputedStyle(g).backgroundColor : null, grip: g ? look(g) : null, tabs: [...document.querySelectorAll('${menu.row} .wz-drawer-tab')].map(look) }; })()`);
const BAR = '.chrome-top.sprint-nav';
const CLOTH = { 'wz-sliver-tab-text': 'rgb(86, 99, 46)', 'wz-sliver-tab-parts': 'rgb(127, 160, 188)', 'wz-sliver-tab-ink': 'rgb(168, 57, 47)', 'wz-tutor-tab-tutor': 'rgb(86, 99, 46)', 'wz-tutor-tab-links': 'rgb(127, 160, 188)', 'wz-tutor-tab-plan': 'rgb(168, 57, 47)' };
const MENUS = [
  { name: 'Front', n: [1, 2, 3], grip: '.wz-sliver-grip', row: '.arbor2-c2--left', slide: '.wz-drawer-slide--left', side: 'Left' },
  { name: 'Back', n: [4, 5, 6], grip: '.wz-tutor-grip', row: '.arbor2-c2--right', slide: '.wz-tutor-panel .wz-drawer-slide--right', side: 'Right' },
];
// what each tab of a menu wears: its fill is the layer laid over it when there is one
const tabs = (app, row) => app.evalJs(`(() => [...document.querySelectorAll('${row} .wz-drawer-tab')].map((t) => { const s = getComputedStyle(t), b = getComputedStyle(t, '::before'), r = t.getBoundingClientRect(); const layer = !(b.content === 'none' || b.content === 'normal') && b.position === 'absolute';
  return { id: t.id, on: t.getAttribute('data-on') === 'true', edge: s.backgroundColor, fill: layer ? b.backgroundColor : s.backgroundColor, left: r.left, bottom: r.bottom, w: r.width, pad: parseFloat(s.paddingLeft) }; }))()`);
const frame = (app, slide, side) => app.evalJs(`(() => { const e = document.querySelector('${slide}'); if (!e) return null; const s = getComputedStyle(e), r = e.getBoundingClientRect();
  return { shadow: s.boxShadow, widths: ['Top', '${side}', 'Bottom'].map((x) => s['border' + x + 'Width']), colours: ['Top', '${side}', 'Bottom'].map((x) => s['border' + x + 'Color']), left: r.left, top: r.top, w: r.width, ground: s.backgroundColor }; })()`);
const framed = (fr, colour, side) => {
  if (!fr) return false;
  // PARKED (Nick, Dec 16: 2 px became 1 px). The two lines, verbatim:
  //  const x = side === 'Left' ? '1px' : '-1px';
  //  return fr.widths.every((w) => w === '1px') && fr.colours.every((c) => c === colour) && fr.shadow === [`${colour} 0px 1px 0px 0px inset`, `${colour} ${x} 0px 0px 0px inset`, `${colour} 0px -1px 0px 0px inset`].join(', ');
  return fr.widths.every((w) => w === '1px') && fr.colours.every((c) => c === colour) && fr.shadow === 'none';
};
const ownCloth = (list) => list.filter((t) => !t.on).every((t) => t.fill === CLOTH[t.id] && t.edge === CLOTH[t.id]);
const wearsOwn = (t) => !!t && t.fill === CLOTH[t.id] && t.edge === CLOTH[t.id];
// anything inside the menu that paints into the border's inner pixel (a child's rule or fill is drawn over its parent's inset shadow, and breaks the line)
// (no longer called: it guarded the border's second pixel, which was drawn inside the box; a 1 px border is the box's own and nothing inside can paint on it)
const painters = (app, slide, side) => app.evalJs(`(() => { const s = document.querySelector('${slide}'); if (!s) return null; const r = s.getBoundingClientRect(); const none = (c) => c === 'transparent' || /rgba\\([^)]*,\\s*0\\)$/.test(c);
  return [...s.querySelectorAll('*')].filter((e) => { const cs = getComputedStyle(e), b = e.getBoundingClientRect(); if (!b.width || !b.height || cs.visibility === 'hidden') return false;
    const painted = ['Top', 'Bottom'].some((x) => parseFloat(cs['border' + x + 'Width']) > 0 && !none(cs['border' + x + 'Color'])) || !none(cs.backgroundColor);
    return painted && (${JSON.stringify(side)} === 'Left' ? b.left < r.left + 1.9 : b.right > r.right - 1.9); }).map((e) => String(e.getAttribute('class')).split(' ')[0]).slice(0, 8); })()`);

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
    await app.evalJs("localStorage.setItem('wrizo-mode-page-wd-a', 'drafting'); null");
    await visit(app, 'plateau', room);
    const worn = await app.evalJs("[document.documentElement.getAttribute('data-theme'), document.documentElement.getAttribute('data-arbor2-room')]");
    ok(`T [${room}]: the page wears Arbor in this room`, worn[0] === 'plateau' && worn[1] === room, worn);

    // PARKED (TRUST, Dec 25; the Edge, Nick, Dec 25, 5:39 am: the wooden handles and the folder tabs are gone; her own tab colour is under colour-pickers' look), the old lines verbatim:
    //>let frontGround = null, backGround = null;
    //>for (const menu of MENUS) {
    //>  const [a, b, c] = menu.n;
    //>  const shut = await dressed(app, menu);
    //>  ok(`G [${room}] ${menu.name}: shut, the edge tab is wood`, shut.bg === WOOD[room], shut);
    //>  await press(menu.grip, 1400);
    //>  await app.mouseMove(700, 420); await sleep(500);
    //>  const first = await tabs(app, menu.row);
    //>  const was = first.find((t) => t.on);
    //>  // each tab in turn, the one that opened first
    //>  const order = [was, ...first.filter((t) => !t.on)].filter(Boolean);
    //>  const seen = [];
    //>  for (const t of order) {
    //>    if (t !== was) { await press(`#${t.id}`, 1400); await app.mouseMove(700, 420); await sleep(500); }
    //>    const now = await tabs(app, menu.row);
    //>    seen.push({ id: t.id, tabs: now, frame: await frame(app, menu.slide, menu.side), worn: await dressed(app, menu) });
    //>  }
    //>  ok(`M${a} [${room}] ${menu.name}: whichever tab is open wears its own colour, not brass`, seen.length === 3 && seen.every((x) => wearsOwn(x.tabs.find((t) => t.on && t.id === x.id))), seen.map((x) => x.tabs));
    //>  ok(`M${b} [${room}] ${menu.name}: the tabs that are not open keep their colour`, seen.length === 3 && seen.every((x) => x.tabs.length === 3 && ownCloth(x.tabs)), seen.map((x) => x.tabs));
    //>  for (const x of seen) {
    //>    const tab = x.id.replace(/^.*-tab-/, '');
    //>    ok(`M${c} [${room}] ${menu.name}: with ${tab} open the border is that tab's colour, 1 px`, framed(x.frame, CLOTH[x.id], menu.side), x.frame);
    //>    ok(`G [${room}] ${menu.name}: with ${tab} open the edge tab is that tab's colour`, x.worn.bg === CLOTH[x.id], x.worn);
    //>    ok(`G [${room}] ${menu.name}: with ${tab} open there is no orange on the edge tab or on any folder tab`, !!x.worn.grip && x.worn.tabs.length === 3 && ![x.worn.grip, ...x.worn.tabs].some((s) => ORANGE.test(s)), x.worn);
    //>  }
    //>  // PARKED (Nick, Dec 16: the border's second pixel is gone, so there is nothing left to paint over). The line, verbatim:
    //>  //  ok(`M${c}-whole [${room}] ${menu.name}: nothing inside the menu is painted over the border`, seen.every((x) => Array.isArray(x.over) && x.over.length === 0), seen.map((x) => x.over));
    //>  if (menu.name === 'Front') {
    //>    const one = seen[0], fr = one?.frame, row = one?.tabs ?? [];
    //>    const from = fr && row.length ? (Math.min(...row.map((t) => t.left)) - fr.left) / fr.w : null;
    //>    ok(`M9 [${room}]: the Front tabs start about 5% in from the corner, and each is wider than its word and 18 px a side`, from !== null && from >= 0.04 && from <= 0.065 && row.every((t) => t.pad >= 22), { from, row, frame: fr });
    //>    ok(`M10 [${room}]: no gap between a tab's bottom and the box's top`, seen.every((x) => !!x.frame && x.tabs.every((t) => Math.abs(t.bottom - x.frame.top) < 0.6) && x.frame.colours[0] === CLOTH[x.id]), seen.map((x) => ({ top: x.frame?.top, colour: x.frame?.colours[0], bottoms: x.tabs.map((t) => t.bottom) })));
    //>    frontGround = fr?.ground ?? null;
    //>  } else backGround = seen[0]?.frame?.ground ?? null;
    //>  if (was) await press(`#${was.id}`, 900);
    //>  await press(menu.grip, 1400);
    //>}

    //>// her own tab colour, set as store/themeColours.ts sets it
    //>await app.evalJs("(() => { const r = document.documentElement; r.style.setProperty('--tc-tab', '#2F5D8C'); r.style.setProperty('--tc-tab-ink', '#FFFFFF'); r.setAttribute('data-tc-tabs', 'true'); return null; })()");
    //>const hers = [];
    //>for (const menu of MENUS) {
    //>  await press(menu.grip, 1400);
    //>  await app.mouseMove(700, 420); await sleep(500);
    //>  hers.push({ side: menu.side, tabs: await tabs(app, menu.row), frame: await frame(app, menu.slide, menu.side), grip: (await dressed(app, menu)).bg });
    //>  await press(menu.grip, 1400);
    //>}
    //>ok(`M7 [${room}]: with a tab colour of her own, the tabs, the border and the open edge tab wear it`, hers.every((h) => h.tabs.length === 3 && h.tabs.every((t) => t.fill === 'rgb(47, 93, 140)') && h.grip === 'rgb(47, 93, 140)' && framed(h.frame, 'rgb(47, 93, 140)', h.side)), hers);
    // SUCCESSOR: what the new look rules (Fable, 10:06): a menu's squares wear its cloth, stand flush with the Page and never over it, and each name is whole at 13. Each menu is opened by its first square.
    let frontGround = null, backGround = null;
    for (const menu of MENUS) {
      const left = menu.name === 'Front';
      await app.evalJs(`document.getElementById('${left ? 'wz-sliver-tab-text' : 'wz-tutor-tab-tutor'}')?.click(); null`); await sleep(1500);
      await app.mouseMove(700, 420); await sleep(400);
      const FAMILY = { 'wz-sliver-tab-text': '--pe-green', 'wz-tutor-tab-tutor': '--pe-green', 'wz-sliver-tab-ink': '--pe-red', 'wz-sliver-tab-names': '--pe-red', 'wz-sliver-tab-figures': '--pe-red', 'wz-tutor-tab-plan': '--pe-red', 'wz-sliver-tab-parts': '--pe-blue', 'wz-tutor-tab-links': '--pe-blue' };
      const seen = await app.evalJs(`(() => { const side = document.querySelector('.wz-pgedge--${left ? 'left' : 'right'}'), pg = document.querySelector('.mode-page')?.getBoundingClientRect(), slide = document.querySelector('${menu.slide}');
        const solid = (c) => !!c && c !== 'transparent' && !/,\\s*0\\)$/.test(c);
        const tabs = [...(side?.querySelectorAll('[role=tab]') ?? [])].map((t) => { const s = getComputedStyle(t), bf = getComputedStyle(t, '::before'), r = t.getBoundingClientRect(), n = t.querySelector('.wz-pgedge-name');
          return { id: t.id, bg: solid(s.backgroundColor) ? s.backgroundColor : bf.backgroundColor, l: r.left, r: r.right, name: n ? n.textContent.trim() : null, fs: n ? parseFloat(getComputedStyle(n).fontSize) : 0, whole: !!n && n.clientWidth > 0 && n.scrollWidth <= n.clientWidth + 1 }; });
        const fam = ${JSON.stringify(FAMILY)};
        for (const x of tabs) { const d = document.createElement('i'); d.style.background = 'var(' + fam[x.id] + ')'; side.appendChild(d); x.want = getComputedStyle(d).backgroundColor; d.remove(); }
        return { tabs, page: pg ? { l: pg.left, r: pg.right } : null, ground: slide ? getComputedStyle(slide).backgroundColor : null }; })()`);
      const three = !!seen && seen.tabs.length === 3 && !!seen.page;
      // the cloth as the Edge declares it (70-page-edge.css: --pe-green, --pe-red, --pe-blue), a few shades off the old folders' for red and blue
      ok(`C [${room}] ${menu.name}: each square wears its menu's cloth, three cloths apart`, three && seen.tabs.every((t) => !!t.want && t.bg === t.want) && new Set(seen.tabs.map((t) => t.bg)).size === 3, seen);
      ok(`F [${room}] ${menu.name}: the squares are flush with the Page and never over it`, three && seen.tabs.every((t) => (left ? Math.abs(t.r - seen.page.l) <= 1.5 : Math.abs(t.l - seen.page.r) <= 1.5)), seen);
      ok(`N [${room}] ${menu.name}: each square's name is whole at 13`, three && seen.tabs.every((t) => !!t.name && t.fs === 13 && t.whole), seen);
      if (left) frontGround = seen.ground; else backGround = seen.ground;
      await app.key('Escape'); await sleep(800);
    }


    const rail = {};
    await visit(app, 'plateau', room);
    const cats = await app.evalJs(`[...document.querySelectorAll('[data-reorg-rail] [data-category]')].filter((b) => !b.closest('.wz-cascade-panel') && b.getBoundingClientRect().width > 0).map((b) => b.getAttribute('data-category'))`);
    for (const cat of cats) {
      await visit(app, 'plateau', room);
      await press(`[data-reorg-rail] [data-category="${cat}"]`, 1300);
      rail[cat] = await app.evalJs("(() => { const e = document.querySelector('.wz-cascade-panel'); return e ? getComputedStyle(e).backgroundColor : null; })()");
    }
    const all = { ...rail, front: frontGround, back: backGround };
    ok(`M11 [${room}]: every rail menu, the Front menu and the Back menu have the Settings menu's ground`, !!rail.settings && cats.length >= 6 && Object.values(all).every((g) => g === rail.settings), all);
  }

  for (const theme of ['flux', 'machina']) {
    await visit(app, theme, 'day');
    const seen = [];
    for (const menu of MENUS) {
      // PARKED (TRUST, Dec 25; the Edge: the handle gives way to the squares under the pointer), the old line verbatim:
      //>await press(menu.grip, 1400);
      await app.evalJs(`document.getElementById('${menu.name === 'Front' ? 'wz-sliver-tab-text' : 'wz-tutor-tab-tutor'}')?.click(); null`); await sleep(1400);
      seen.push(await app.evalJs(`[...document.querySelectorAll('.wz-drawer-tab[data-on="true"]')].map((t) => [t.id, getComputedStyle(t).backgroundColor, getComputedStyle(t, '::before').backgroundColor])`));
      // PARKED (TRUST, Dec 25; as above), the old line verbatim:
      //>await press(menu.grip, 1400);
      await app.key('Escape'); await sleep(900);
    }
    ok(`M8 [${theme}]: none of Arbor's frame`, seen.flat().length >= 2 && seen.flat().every((t) => !t.slice(1).some((x) => Object.values(CLOTH).includes(x))), seen);
  }
  ok('R: every press was a press she could make', unreached.length === 0, unreached);
});

let bad = 0;
for (const c of checks) { console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  -- ${c.detail.slice(0, 600)}`}`); if (!c.pass) bad += 1; }
console.log(bad ? `\nVISUAL-WOOD-MENUS VERIFY: FAIL - ${bad}/${checks.length} failed` : `\nVISUAL-WOOD-MENUS VERIFY: PASS (${checks.length} checks)`);
process.exit(bad || !checks.length ? 1 : 0);

// PARKED (Nick, Dec 15, 1:40 pm: "Let's go back to aligning the tab color with the menu border, but make the border thinner"; Fable's order of Dec 15, 1:45 pm). The checks that pinned his Nov 30 brass, verbatim:
//   const BRASS = 'rgb(242, 162, 58)';
//   const EDGE = { day: 'rgb(179, 107, 11)', night: BRASS };
//   const LETTERS = 'rgb(43, 26, 12)';
//   const brassTab = (t, room) => !!t && t.fill === BRASS && t.edge === EDGE[room] && !/gradient/.test(t.img) && t.ink === LETTERS && (room === 'night' || t.inner.length > 4);
//   const outlined = (shadow, room) => (shadow.split(EDGE[room]).length - 1) === 3;
//   ok(`M${a} [${room}] ${menu.name}: the open tab is flat brass with dark lettering${room === 'day' ? ', edged in burnished brass' : ''}`, first.length === 3 && brassTab(was, room), first);
//   ok(`M${b} [${room}] ${menu.name}: the other tabs keep their cloth, and the tab pressed takes the brass`, ownCloth(first) && ownCloth(then) && !!now && !!was && now.id !== was.id && brassTab(now, room), { first, then });
//   ok(`M${c} [${room}] ${menu.name}: a brass outline runs round the open menu, whichever tab is open`, outlined(shadow, room) && outlined(shadowThen, room), { shadow, shadowThen });
//   ok(`M7 [${room}]: with a tab colour of her own, the others wear it and the open tab and outline stay brass`, hers.every((h) => brassTab(h.tabs.find((t) => t.on), room) && h.tabs.filter((t) => !t.on).every((t) => t.fill === 'rgb(47, 93, 140)') && outlined(h.shadow, room)), hers);
//   ok(`M8 [${theme}]: none of Arbor's brass`, seen.flat().length >= 2 && seen.flat().every((t) => !t.slice(1).some((x) => x === BRASS || x === EDGE.day)), seen);
