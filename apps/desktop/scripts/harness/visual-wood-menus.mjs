// ARBOR'S WOOD, second slice: brass on her own choices in the Front and Back menus (Nick, Nov 30; claude/wrizors/nov30-frames.md §2, "Bringing brass back to 'hers'";
// Fable, Dec 3, 5:23 pm). Read live in Arbor, both rooms, on the redesign as it ships (?reorg=1), 1366 x 768.
//
//   T   the page wears Arbor, in the room asked for
//   M1  Front: the open tab is flat brass #F2A23A with dark lettering #2B1A0C; by day it is edged in the burnished brass #B36B0B
//   M2  Front: the other tabs keep their own cloth; another tab pressed takes the brass and the first takes its cloth back
//   M3  Front: a brass outline runs round the open menu (#F2A23A by night, #B36B0B by day)
//   M4  Back: as M1
//   M5  Back: as M2
//   M6  Back: as M3
//   M7  with a tab colour of her own, the others wear it and the open tab and the outline are still brass
//   M8  Flux and Machina wear none of it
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
const BAR = '.chrome-top.sprint-nav';
const EDGE = { day: 'rgb(179, 107, 11)', night: BRASS };
const LETTERS = 'rgb(43, 26, 12)';
const CLOTH = { 'wz-sliver-tab-text': 'rgb(86, 99, 46)', 'wz-sliver-tab-parts': 'rgb(127, 160, 188)', 'wz-sliver-tab-ink': 'rgb(168, 57, 47)', 'wz-tutor-tab-tutor': 'rgb(86, 99, 46)', 'wz-tutor-tab-links': 'rgb(127, 160, 188)', 'wz-tutor-tab-plan': 'rgb(168, 57, 47)' };
const MENUS = [
  { name: 'Front', n: [1, 2, 3], grip: '.wz-sliver-grip', row: '.arbor2-c2--left', slide: '.wz-drawer-slide--left' },
  { name: 'Back', n: [4, 5, 6], grip: '.wz-tutor-grip', row: '.arbor2-c2--right', slide: '.wz-tutor-panel .wz-drawer-slide--right' },
];
// what each tab of a menu wears: its fill is the layer laid over it when there is one, and its edge is what shows round that layer
const tabs = (app, row) => app.evalJs(`(() => [...document.querySelectorAll('${row} .wz-drawer-tab')].map((t) => { const s = getComputedStyle(t), b = getComputedStyle(t, '::before'); const layer = !(b.content === 'none' || b.content === 'normal') && b.position === 'absolute';
  return { id: t.id, on: t.getAttribute('data-on') === 'true', edge: s.backgroundColor, fill: layer ? b.backgroundColor : s.backgroundColor, img: s.backgroundImage + (layer ? b.backgroundImage : ''), inner: layer ? b.clipPath : '', ink: s.webkitTextFillColor || s.color }; }))()`);
const frame = (app, slide) => app.evalJs(`getComputedStyle(document.querySelector('${slide}') || document.body).boxShadow`);
const brassTab = (t, room) => !!t && t.fill === BRASS && t.edge === EDGE[room] && !/gradient/.test(t.img) && t.ink === LETTERS && (room === 'night' || t.inner.length > 4);
const ownCloth = (list) => list.filter((t) => !t.on).every((t) => t.fill === CLOTH[t.id] && t.edge === CLOTH[t.id]);
// anything inside the menu that paints into the outline's own 3 px (a child's rule or fill is drawn over its parent's inset shadow, and breaks the line)
const painters = (app, slide, side) => app.evalJs(`(() => { const s = document.querySelector('${slide}'); if (!s) return null; const r = s.getBoundingClientRect(); const none = (c) => c === 'transparent' || /rgba\\([^)]*,\\s*0\\)$/.test(c);
  return [...s.querySelectorAll('*')].filter((e) => { const cs = getComputedStyle(e), b = e.getBoundingClientRect(); if (!b.width || !b.height || cs.visibility === 'hidden') return false;
    const painted = ['Top', 'Bottom'].some((x) => parseFloat(cs['border' + x + 'Width']) > 0 && !none(cs['border' + x + 'Color'])) || !none(cs.backgroundColor);
    return painted && (${JSON.stringify(side)} === 'left' ? b.left < r.left + 3.5 : b.right > r.right - 3.5); }).map((e) => String(e.getAttribute('class')).split(' ')[0]).slice(0, 8); })()`);
const outlined = (shadow, room) => (shadow.split(EDGE[room]).length - 1) === 3;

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

    for (const menu of MENUS) {
      const [a, b, c] = menu.n;
      await press(menu.grip, 1400);
      await app.mouseMove(700, 420); await sleep(500);
      const first = await tabs(app, menu.row);
      const was = first.find((t) => t.on);
      ok(`M${a} [${room}] ${menu.name}: the open tab is flat brass with dark lettering${room === 'day' ? ', edged in burnished brass' : ''}`, first.length === 3 && brassTab(was, room), first);
      const shadow = await frame(app, menu.slide);
      // DRIVER FIX (the first green: the Back menu opens on a tab of its own choosing, and the one named here was already open): press one that is not open
      const other = first.find((t) => !t.on);
      if (other) await press(`#${other.id}`, 1400);
      await app.mouseMove(700, 420); await sleep(500);
      const then = await tabs(app, menu.row);
      const now = then.find((t) => t.on);
      ok(`M${b} [${room}] ${menu.name}: the other tabs keep their cloth, and the tab pressed takes the brass`, ownCloth(first) && ownCloth(then) && !!now && !!was && now.id !== was.id && brassTab(now, room), { first, then });
      const shadowThen = await frame(app, menu.slide);
      ok(`M${c} [${room}] ${menu.name}: a brass outline runs round the open menu, whichever tab is open`, outlined(shadow, room) && outlined(shadowThen, room), { shadow, shadowThen });
      const over = await painters(app, menu.slide, menu.name === 'Front' ? 'left' : 'right');
      ok(`M${c}-whole [${room}] ${menu.name}: nothing inside the menu is painted over the outline, so it is unbroken`, Array.isArray(over) && over.length === 0, { over });
      if (was) await press(`#${was.id}`, 900);
      await press(menu.grip, 1400);
    }

    // her own tab colour, set as store/themeColours.ts sets it
    await app.evalJs("(() => { const r = document.documentElement; r.style.setProperty('--tc-tab', '#2F5D8C'); r.style.setProperty('--tc-tab-ink', '#FFFFFF'); r.setAttribute('data-tc-tabs', 'true'); return null; })()");
    const hers = [];
    for (const menu of MENUS) {
      await press(menu.grip, 1400);
      await app.mouseMove(700, 420); await sleep(500);
      hers.push({ tabs: await tabs(app, menu.row), shadow: await frame(app, menu.slide) });
      await press(menu.grip, 1400);
    }
    ok(`M7 [${room}]: with a tab colour of her own, the others wear it and the open tab and outline stay brass`, hers.every((h) => brassTab(h.tabs.find((t) => t.on), room) && h.tabs.filter((t) => !t.on).every((t) => t.fill === 'rgb(47, 93, 140)') && outlined(h.shadow, room)), hers);
  }

  for (const theme of ['flux', 'machina']) {
    await visit(app, theme, 'day');
    const seen = [];
    for (const menu of MENUS) {
      await press(menu.grip, 1400);
      seen.push(await app.evalJs(`[...document.querySelectorAll('.wz-drawer-tab[data-on="true"]')].map((t) => [t.id, getComputedStyle(t).backgroundColor, getComputedStyle(t, '::before').backgroundColor])`));
      await press(menu.grip, 1400);
    }
    ok(`M8 [${theme}]: none of Arbor's brass`, seen.flat().length >= 2 && seen.flat().every((t) => !t.slice(1).some((x) => x === BRASS || x === EDGE.day)), seen);
  }
  ok('R: every press was a press she could make', unreached.length === 0, unreached);
});

let bad = 0;
for (const c of checks) { console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  -- ${c.detail.slice(0, 600)}`}`); if (!c.pass) bad += 1; }
console.log(bad ? `\nVISUAL-WOOD-MENUS VERIFY: FAIL - ${bad}/${checks.length} failed` : `\nVISUAL-WOOD-MENUS VERIFY: PASS (${checks.length} checks)`);
process.exit(bad || !checks.length ? 1 : 0);
