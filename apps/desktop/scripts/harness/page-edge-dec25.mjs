// THE EDGE (piece A of the menu build brief; Fable, Dec 25, 1:58 am; reorg/edge/PageEdge.tsx, styles/70-page-edge.css, store/pageEdge.ts). In Machina, Arbor and Flux, at 2560 and at 1366:
//   E1  at rest one marked tab a side, 30 by 60, 18 px under the Page's top, on the Page's edge; no icon is seen
//   E14 a long menu is scrolled to its end: its head stays with its ×, and nothing of hers is under the ×, on every tab of both sides
//   E1b flush (Nick, Dec 25, 5:39 am: "make sure the tabs are flush against the pages edge, not overlapping it"): at 2560, 1920, 1536, 1440 and 1366, both sides, the tab at rest, and the icons under the pointer, end where the
//       Page's ring begins (one of the Page's own pixels outside its box in Machina and Arbor; Flux has none) and never lie over it: 0, give or take a third of a pixel
//   E2b a quick hand: a press on the handle that begins before the icons stand and ends after it opens the menu (POLISH's run of flux-125-overlaps found it opening nothing)
//   E2  the pointer on it for a tenth of a second brings that side's icons, squares that touch each other and the Page, each a tab with its own word; they go after it leaves; one that only passes brings nothing
//   E3  a press on an icon opens its menu beyond the icons: it covers neither them nor the Page; they stay; one is lit; its word is the menu's head, 22 px, and the handle is the × there
//   E4  another icon changes the menu; the open one's icon, the × and Esc each shut it
//   E5  a press on the closed tab opens the last menu used on that side
//   E6  by keyboard: focus brings the icons, the arrows move among them and choose nothing (Ink is not picked up in passing), Enter opens the one they stand on
//   E7  Ctrl + [ and Ctrl + ] open and shut
//   E8  they fade while she writes and come back with the pointer
//   E9  openMenuAt opens at a named tab, and says no to one that is not there
//   E10 names on the icons: 72 by 66 with the word at 13 px (64 by 54 on a laptop), and the tab at rest wears Tools and Plan
//   E11 the Front menu's magnifier is gone; nothing of the Edge is drawn on a Board or in Nomad
//   E12 the right side starts on Plan, as its mark says, and after that on the last one used, on the next Page too (Fable, Dec 25, 2:59 am)
//   E13 the open Front menu is the upper one over its whole width: on a laptop it lies over the rail's side, and nothing of the rail is left standing round it; shut, the rail is back
//   E14 every icon's mark reads at 4.5 to 1 or better on its own ground, open or not; "Aa" is in the look's own letters
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1', WS_LAST_TAB: '1' });   // E12 asks for the memory of the last tab across a reload (runtime-verify's TAB PIN)
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), J = JSON.stringify;
const THEMES = [['machina', 'Machina'], ['plateau', 'Arbor'], ['flux', 'Flux']], SIZES = [[2560, 1250], [1366, 768]];
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${J(got).slice(0, 700)}`}`); };
const near = (a, b, by = 1.5) => typeof a === 'number' && Math.abs(a - b) <= by;
const SEE = `(() => {
  const box = (e) => { if (!e) return null; const r = e.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height }; };
  const alpha = (e) => { let o = 1; for (let x = e; x && x !== document.documentElement; x = x.parentElement) { const cs = getComputedStyle(x); if (cs.visibility === 'hidden' || cs.display === 'none') return 0; o *= Number(cs.opacity); } return Math.round(o * 100) / 100; };
  const side = (grip, row, panel) => { const g = document.querySelector(grip), tabs = [...document.querySelectorAll(row + ' [role=tab]')], p = document.querySelector(panel);
    return { grip: box(g), gripSeen: g ? alpha(g) : 0, open: g?.getAttribute('aria-expanded') === 'true', panel: p && p.getAttribute('data-open') === 'true' ? box(p) : null, seen: tabs.length ? alpha(tabs[0]) : 0,
      tabs: tabs.map((t) => ({ id: t.id, word: t.textContent.trim(), on: t.getAttribute('aria-selected') === 'true', bg: getComputedStyle(t).backgroundColor, ink: getComputedStyle(t).color, ground: (() => { for (let x = t; x; x = x.parentElement) { const g = getComputedStyle(x).backgroundColor; if (g !== 'transparent' && !g.endsWith(', 0)')) return g; } return null; })(), aa: (() => { const a = t.querySelector('.wz-pgedge-aa'); return a ? getComputedStyle(a, '::before').fontFamily : null; })(), box: box(t), svg: !!t.querySelector('svg, .wz-pgedge-aa'), named: (() => { const n = t.querySelector('.wz-pgedge-name'); return n ? { seen: alpha(n), fs: parseFloat(getComputedStyle(n).fontSize), cut: n.scrollWidth > n.clientWidth + 1 } : null; })() })),
      head: (() => { const h = p?.querySelector('.wz-pgedge-word'); return h ? { word: h.textContent.trim(), fs: parseFloat(getComputedStyle(h).fontSize) } : null; })(), rest: (g?.querySelector('.wz-pgedge-rest-word')?.textContent || '').trim() }; };
  return { page: box(document.querySelector('.mode-page')), L: side('.wz-sliver-grip', '.wz-pgedge--left', '.wz-sliver-panel'), R: side('.wz-tutor-grip', '.wz-pgedge--right', '.wz-tutor-panel'), find: !!document.querySelector('.wz-sliver-panel [data-front-find]'), edges: document.querySelectorAll('.wz-pgedge').length };
})()`;
const lum = (c) => { const v = (c || '').match(/[\d.]+/g)?.slice(0, 3).map(Number) ?? [0, 0, 0], k = /^color\(/.test(c || '') ? 1 : 255; return v.map((x) => x / k).map((x) => (x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)).reduce((a, x, i) => a + x * [0.2126, 0.7152, 0.0722][i], 0); };
const contrast = (a, b) => { const [x, y] = [lum(a), lum(b)]; return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
const TEXT = 'Low Water\n\nThe water had been in the kitchen before it was in the street. Maren Oake stood on the third stair and counted what was floating.\n\nNobody argued with Mar, the Counter about a hull.';

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js), see = () => ev(SEE);
    const at = async (p) => { await app.mouseMove(Math.round(p.x), Math.round(p.y)); };
    const mid = (b) => ({ x: b.l + b.w / 2, y: b.t + b.h / 2 });
    const pressAt = async (b, wait = 900) => { const p = mid(b); await at(p); await sleep(25); await app.mouseDown(Math.round(p.x), Math.round(p.y)); await sleep(25); await app.mouseUp(Math.round(p.x), Math.round(p.y)); await sleep(wait); };
    const railSeen = () => ev("(() => { const e = document.querySelector('.desk-frame-strip'); return !!e && getComputedStyle(e).visibility !== 'hidden' && Number(getComputedStyle(e).opacity) > 0.05; })()");
    const away = async (W, H) => { await app.mouseMove(Math.round(W / 2), Math.round(H * 0.72)); await sleep(700); };
    const key = async (k, code, mods = 0) => { for (const type of [k === 'Enter' ? 'keyDown' : 'rawKeyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type, key: k, code, modifiers: mods, windowsVirtualKeyCode: { Enter: 13, Escape: 27, ArrowDown: 40, BracketLeft: 219, BracketRight: 221 }[code] ?? 0, ...(k === 'Enter' && type === 'keyDown' ? { text: '\r' } : {}) }); await sleep(500); };
    const seed = async (theme, W, H) => {
      await app.emulateDpr(1, W, H); await app.goto('/');
      await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); null");
      await app.reload(); await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoTheme", { label: 'the seams', timeout: 30000 }).catch(() => {});
      await ev(`(() => { const W = window; W.wrizoTheme.set(${J(theme)}); const d = W.wrizoCreateDrawer('Fiction'), p = W.wrizoCreateProject('The Salt Road', 'creative'); W.wrizoSetProjectDrawer(p.id, d.id);
        ['pe-1', 'pe-2', 'pe-3'].forEach((id, i) => { W.wrizoCreateJournalPage({ id, text: i ? 'Part ' + i + '\\n\\nBy morning the sea had gone back.' : ${J(TEXT)}, createdAt: '2026-04-0' + (i + 1) + 'T00:00:00.000Z', source: 'page', origin: 'project', projectId: p.id, orderIndex: i }); localStorage.setItem('wrizo-mode-page-' + id, 'drafting'); });
        W.wrizoCreateJournalPage({ id: 'pe-b', text: 'A Board', pageType: 'board', boxes: [], createdAt: '2026-04-05T00:00:00.000Z', source: 'page', origin: 'project', projectId: p.id }); W.wrizoFlushNow(); return true; })()`);
      await open('pe-1', '.forward-only-editor');
    };
    const open = async (id, sel) => { await ev(`history.replaceState(null, '', '/?reorg=1#/page/${id}'); null`); await app.reload(); await app.waitFor(`!document.querySelector('.wz-splash') && !!document.querySelector(${J(sel)})`, { label: id, timeout: 25000 }).catch(() => {}); await sleep(1800); };

    for (const [W, H] of SIZES) for (const [theme, look] of THEMES) {
      // PARKED (Fable, Dec 30; Nick, 5:26 pm: "the two other menu tabs should expand down the side of the page but without changing the size of the opening tab"; "whatever the last tab clicked on was should stay as the opening tab"). As it stood:
      //> const tag = `[${look} ${W}]`, sq = W < 1600 ? 36 : 46, nw = W < 1600 ? 64 : 72, nh = W < 1600 ? 54 : 66, gap = theme === 'plateau' ? 4 : 0;
      const tag = `[${look} ${W}]`, sq = 30, tall = 60, nw = W < 1600 ? 64 : 72, nh = W < 1600 ? 54 : 66, gap = theme === 'plateau' ? 4 : 0;
      try {
        await seed(theme, W, H); await away(W, H);
        const r = await see();
        const rests = (s, left) => !!s.grip && near(s.grip.w, 30) && near(s.grip.h, 60) && near(s.grip.t, r.page.t + 18, 2.5) && near(left ? s.grip.r : s.grip.l, left ? r.page.l : r.page.r, 2.5) && s.gripSeen > 0.9 && s.seen === 0 && !s.open;
        ok(`${tag} E1 at rest: one marked tab a side, 30 by 60, 18 under the Page's top, on its edge; no icon seen`, rests(r.L, true) && rests(r.R, false), { page: r.page, L: r.L.grip, R: r.R.grip, seen: [r.L.gripSeen, r.L.seen, r.R.gripSeen, r.R.seen] });

        // a pointer that only passes
        await at(mid(r.L.grip)); await sleep(30); await app.mouseMove(Math.round(W / 2), Math.round(H * 0.72)); await sleep(450); const passed = await see();
        const out = {};
        for (const s of ['L', 'R']) { await at(mid(r[s].grip)); await sleep(420); out[s] = await see(); await away(W, H); }
        const gone = await see();
        // PARKED (Fable, Dec 30; Nick, 5:26 pm: "the two other menu tabs should expand down the side of the page but without changing the size of the opening tab"; "whatever the last tab clicked on was should stay as the opening tab"). As it stood:
        //> const squares = (v, s) => { const t = v[s].tabs; return t.length === 3 && t.every((x) => near(x.box.w, sq) && near(x.box.h, sq) && x.svg && x.word) && t.slice(1).every((x, i) => near(x.box.t - t[i].box.b, gap)) && near(s === 'L' ? t[0].box.r : t[0].box.l, s === 'L' ? v.page.l : v.page.r, 2.5) && near(t[0].box.t, v.page.t + 18, 2.5) && v[s].seen > 0.9; };
        const squares = (v, s) => { const t = v[s].tabs; return t.length === 3 && t.every((x) => near(x.box.w, sq) && near(x.box.h, tall) && x.svg && x.word) && t.slice(1).every((x, i) => near(x.box.t - t[i].box.b, gap)) && near(s === 'L' ? t[0].box.r : t[0].box.l, s === 'L' ? v.page.l : v.page.r, 2.5) && near(t[0].box.t, v.page.t + 18, 2.5) && v[s].seen > 0.9; };
        //> ok(`${tag} E2 the pointer brings three squares of ${sq}, touching each other and the Page; they go after it; a passing pointer brings none`, passed.L.seen === 0 && squares(out.L, 'L') && squares(out.R, 'R') && gone.L.seen === 0 && gone.R.seen === 0
        ok(`${tag} E2 [successor] the pointer brings three tabs of the resting one's size, touching each other and the Page; they go after it; a passing pointer brings none`, passed.L.seen === 0 && squares(out.L, 'L') && squares(out.R, 'R') && gone.L.seen === 0 && gone.R.seen === 0
          && J(out.L.L.tabs.map((x) => x.id)) === J(['wz-sliver-tab-text', out.L.L.tabs[1]?.id, 'wz-sliver-tab-parts']) && J(out.R.R.tabs.map((x) => x.id)) === J(['wz-tutor-tab-plan', 'wz-tutor-tab-links', 'wz-tutor-tab-tutor']), { passed: passed.L.seen, gone: [gone.L.seen, gone.R.seen], L: out.L.L.tabs.map((x) => [x.id, x.word, x.box]), R: out.R.R.tabs.map((x) => [x.id, x.word, x.box]), page: r.page });

        const quick = [];
        for (const s of ['L', 'R']) for (const before of [15, 55, 80, 150]) { await away(W, H); const p = mid(r[s].grip); await at(p); await sleep(before); await app.mouseDown(Math.round(p.x), Math.round(p.y)); await sleep(90); await app.mouseUp(Math.round(p.x), Math.round(p.y)); await sleep(800);
          const v = await see(); quick.push([s, before, v[s].open]); if (v[s].open) { await ev(`document.querySelector('${s === 'L' ? '.wz-sliver-grip' : '.wz-tutor-grip'}').click(); null`); await sleep(700); } }
        ok(`${tag} E2b a quick hand on the handle opens its menu, whenever the press begins`, quick.length === 8 && quick.every((q) => q[2]), quick);

        await ev("document.querySelector('.wz-tutor-grip').click(); null"); await sleep(1100); const plan = await see(); await ev("document.querySelector('.wz-tutor-grip').click(); null"); await sleep(900);
        const marks = [];
        for (const [s, first, other, sel] of [['L', 0, 2, '.wz-sliver-grip'], ['R', 1, 2, '.wz-tutor-grip']]) {
          const name = s === 'L' ? 'left' : 'right';
          await at(mid(r[s].grip)); await sleep(420); const o = await see();
          await pressAt(o[s].tabs[first].box, 1300); await away(W, H);
          const v = await see(), m = v[s], lit = m.tabs.filter((x) => x.bg === m.tabs[first]?.bg).length;
          //> (FIX, Dec 26, Nick's yes (middle-sizes/brief.md): there the menu and its icons lie over the Page's margin. As it stood:) const beyond = !!m.panel && (s === 'L' ? near(m.panel.r, m.tabs[0].box.l, 2) && m.panel.r <= v.page.l - sq + 2 : near(m.panel.l, m.tabs[0].box.r, 2) && m.panel.l >= v.page.r + sq - 2) && m.panel.l >= -2 && m.panel.r <= W + 2;   // the tabs stand outside the Page's ring now (E1b), so on a laptop, where the menu fills the room to the window's edge, 1.2 px of its own empty margin lie past it
          const beyond = !!m.panel && (s === 'L' ? near(m.panel.r, m.tabs[0].box.l, 2) && ((W >= 1100 && W <= 1600) || m.panel.r <= v.page.l - sq + 2) : near(m.panel.l, m.tabs[0].box.r, 2) && ((W >= 1100 && W <= 1600) || m.panel.l >= v.page.r + sq - 2)) && m.panel.l >= -2 && m.panel.r <= W + 2;   // the tabs stand outside the Page's ring now (E1b), so on a laptop, where the menu fills the room to the window's edge, 1.2 px of its own empty margin lie past it
          // SUCCESSOR (FIX, Jan 1: Arbor's menu heads are headings now, in capitals at 18 px (scripts/arbor-case.mjs, TITLES); the other looks keep 22). The old line:
          //> ok(`${tag} E3 ${name}: the menu opens beyond its icons; they stay; its word at the head, 22 px; the × there`, m.open && beyond && m.seen > 0.85 && m.tabs[first].on && (theme === 'plateau' || lit === 1) && m.head?.word === m.tabs[first].word && near(m.head.fs, 22, 0.1)
          ok(`${tag} E3 ${name}: the menu opens beyond its icons; they stay; its word at the head, 22 px (18 in Arbor's capitals); the × there`, m.open && beyond && m.seen > 0.85 && m.tabs[first].on && (theme === 'plateau' || lit === 1) && m.head?.word === m.tabs[first].word && near(m.head.fs, theme === 'plateau' ? 18 : 22, 0.1)
            && near(m.grip.w, 36) && near(m.grip.h, 36) && m.grip.r <= m.panel.r + 1 && m.grip.l >= m.panel.l && m.grip.r >= m.panel.r - 30 && m.grip.t <= m.panel.t + 30, { page: v.page, panel: m.panel, icons: m.tabs[0]?.box, x: m.grip, head: m.head, lit, seen: m.seen });
          marks.push(...m.tabs.map((x) => [x.id, x.on, Math.round(contrast(x.ink, x.ground) * 10) / 10, x.aa]));
          if (s === 'L') { const over = await ev(`(() => { const p = document.querySelector('.wz-sliver-panel'), r = p.getBoundingClientRect(); return [4, 12, 24, 40, r.width / 2].map((d) => { const e = document.elementFromPoint(r.left + d, r.top + r.height * 0.4); return !!e && p.contains(e); }); })()`);
            ok(`${tag} E13 the open Front menu is the upper one over its whole width`, over.every(Boolean) && (await railSeen()) === (W >= 1600), { over, rail: await railSeen(), panel: m.panel }); }
          await pressAt(m.tabs[other].box, 1000); const c = (await see())[s];
          await pressAt(c.tabs[other].box, 1000); const shutIcon = (await see())[s]; if (s === 'L') ok(`${tag} E13b shut, the rail is back`, await railSeen() === true);
          await ev(`document.querySelector('${sel}').click(); null`); await sleep(1100); const last = (await see())[s];
          await pressAt(last.grip, 1000); const shutX = (await see())[s];
          await ev(`document.querySelector('${sel}').click(); null`); await sleep(900); await key('Escape', 'Escape'); await sleep(500); const shutEsc = (await see())[s];
          ok(`${tag} E4 ${name}: another icon changes the menu; its own icon, the × and Esc each shut it`, c.open && c.tabs[other].on && c.head?.word === c.tabs[other].word && !shutIcon.open && !shutX.open && !shutEsc.open, { c: [c.open, c.head], shut: [shutIcon.open, shutX.open, shutEsc.open] });
          // PARKED (Fable, Dec 30: the last one used comes to the top when its menu has closed, so it is asked for by its name, not by its place). As it stood:
          //> ok(`${tag} E5 ${name}: a press on the closed tab opens the last menu used`, last.open && last.tabs[other].on, last.tabs.map((x) => [x.id, x.on]));
          ok(`${tag} E5 ${name} [successor]: a press on the closed tab opens the last menu used`, last.open && last.tabs.find((x) => x.on)?.id === c.tabs[other].id, last.tabs.map((x) => [x.id, x.on]));
          await away(W, H);
        }

        // PARKED (VISUAL-B, Dec 26; Nick's yes, 6:52 pm: Arbor in its own serif, and an open door a green outline with nothing behind it). As it stood:
        //> ok(`${tag} E14 every icon's mark reads on its own ground, open or not; "Aa" in the look's own letters`, marks.length === 6 && marks.every((x) => x[2] >= 4.5) && /Plex Sans|Alegreya Sans|Chakra/.test(marks.find((x) => x[3])?.[3] ?? ''), marks);
        // SUCCESSOR (Fable, Dec 31; Nick, 5:41 pm: "I don't like the all-caps font in Arbor for menus/headings. Let's go with a sans serif that will compliment the serif text on the page"). The old line, verbatim:
        //> ok(`${tag} E14 every icon's mark reads on its own ground, open or not; "Aa" in the look's own letters`, marks.length === 6 && marks.every((x) => x[2] >= 4.5) && /Plex Sans|Arbor Garamond|Chakra/.test(marks.find((x) => x[3])?.[3] ?? ''), marks);
        ok(`${tag} E14 every icon's mark reads on its own ground, open or not; "Aa" in the look's own letters`, marks.length === 6 && marks.every((x) => x[2] >= 4.5) && /Plex Sans|Arbor Sans|Chakra/.test(marks.find((x) => x[3])?.[3] ?? ''), marks);
        await open('pe-2', '.forward-only-editor'); await ev("document.querySelector('.wz-tutor-grip').click(); null"); await sleep(1100); const fresh = await see(); await ev("document.querySelector('.wz-tutor-grip').click(); null"); await sleep(700);
        await ev("window.wrizoOpenMenuAt?.('notes'); null"); await sleep(900); await ev("document.querySelector('.wz-tutor-grip').click(); location.hash = '#/page/pe-1'; null"); await sleep(2500); await ev("document.querySelector('.wz-tutor-grip').click(); null"); await sleep(1100); const next = await see(); await ev("document.querySelector('.wz-tutor-grip').click(); null"); await sleep(700);
        const onId = (v) => v.R.tabs.find((x) => x.on)?.id;
        // PARKED (Fable, Dec 30; Nick, 5:26 pm: "the two other menu tabs should expand down the side of the page but without changing the size of the opening tab"; "whatever the last tab clicked on was should stay as the opening tab"). As it stood:
        //> ok(`${tag} E12 the right side starts on Plan, and after that on the last one used, on the next Page too`, plan.R.open && onId(plan) === 'wz-tutor-tab-plan' && onId(fresh) === 'wz-tutor-tab-plan' && next.R.open && onId(next) === 'wz-tutor-tab-links', [onId(plan), onId(fresh), next.R.open, onId(next)]);
        ok(`${tag} E12 [successor] the right side starts on Plan, and after that on the last one used: after a reload, and on the next Page too`, plan.R.open && onId(plan) === 'wz-tutor-tab-plan' && onId(fresh) === 'wz-tutor-tab-tutor' && next.R.open && onId(next) === 'wz-tutor-tab-links', [onId(plan), onId(fresh), next.R.open, onId(next)]);
        await away(W, H);
        await ev("(() => { const t = document.querySelector('.wz-pgedge--left [role=tab][tabindex=\"0\"]'); document.body.focus(); t.focus({ focusVisible: true }); return true; })()"); await sleep(400); const kf = await see();
        await ev("document.querySelector('.wz-pgedge--left #wz-sliver-tab-text').focus({ focusVisible: true }); null"); await key('ArrowDown', 'ArrowDown'); const ka = await ev("document.activeElement?.id"), passed6 = await see(); await key('ArrowDown', 'ArrowDown'); const kb = await ev("document.activeElement?.id"); await key('Enter', 'Enter'); await sleep(900); const ke = await see();
        ok(`${tag} E6 by keyboard: focus brings the icons, the arrow moves among them, Enter opens`, kf.L.seen > 0.9 && /^wz-sliver-tab-/.test(ka) && ka !== 'wz-sliver-tab-text' && passed6.L.tabs.find((x) => x.on)?.id !== ka && !passed6.L.open && kb === 'wz-sliver-tab-parts' && ke.L.open && ke.L.tabs.find((x) => x.on)?.id === kb, { seen: kf.L.seen, ka, kb, chosen: passed6.L.tabs.find((x) => x.on)?.id, open: ke.L.open });
        await key('Escape', 'Escape'); await sleep(500);
        await ev("document.querySelector('.forward-only-editor').focus(); null");
        const keys = []; for (const [k, code] of [['[', 'BracketLeft'], ['[', 'BracketLeft'], [']', 'BracketRight'], [']', 'BracketRight']]) { await key(k, code, 2); await sleep(700); const v = await see(); keys.push([v.L.open, v.R.open]); }
        ok(`${tag} E7 Ctrl + [ and Ctrl + ] open and shut`, J(keys) === J([[true, false], [false, false], [false, true], [false, false]]), keys);

        await away(W, H); await ev("(() => { const e = document.querySelector('.forward-only-editor'); e.focus(); const s = getSelection(); s.selectAllChildren(e); s.collapseToEnd(); return true; })()");
        for (const ch of 'and the lamp turned') { await app.cdp('Input.dispatchKeyEvent', { type: 'keyDown', key: ch, text: ch }); await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: ch }); await sleep(40); }
        await sleep(2600); const writing = await see(); await app.mouseMove(Math.round(W / 2) + 40, Math.round(H * 0.6)); await sleep(3200); const back = await see();
        ok(`${tag} E8 they fade while she writes and come back with the pointer`, writing.L.gripSeen <= 0.35 && writing.R.gripSeen <= 0.35 && back.L.gripSeen > 0.9 && back.R.gripSeen > 0.9, { writing: [writing.L.gripSeen, writing.R.gripSeen], back: [back.L.gripSeen, back.R.gripSeen] });

        const said = await ev("window.wrizoOpenMenuAt ? [window.wrizoOpenMenuAt('feedback'), window.wrizoOpenMenuAt('export')] : null"); await sleep(1200); const f = await see();
        ok(`${tag} E9 openMenuAt opens at a named tab, and says no to one that is not there`, J(said) === J([true, false]) && f.R.open && f.R.tabs.find((x) => x.id === 'wz-tutor-tab-tutor')?.on, { said, open: f.R.open });
        await ev("document.querySelector('.wz-tutor-grip').click(); null"); await sleep(700);
        ok(`${tag} E11a the Front menu's magnifier is gone`, f.edges === 2 && !f.find, { edges: f.edges, find: f.find });

        await ev("window.wrizoPrefs.set('railNames', { on: true }); null"); await sleep(700); await away(W, H); const nr = await see();
        await at(mid(nr.L.grip)); await sleep(450); const nl = await see(); await away(W, H); await at(mid(nr.R.grip)); await sleep(450); const nR = await see(); await away(W, H);
        const words = (t) => t.length === 3 && t.every((x) => near(x.box.w, nw) && near(x.box.h, nh) && x.named?.seen > 0.9 && near(x.named.fs, 13, 0.1) && !x.named.cut);
        // PARKED (Fable, Dec 30; Nick, 5:26 pm: "the two other menu tabs should expand down the side of the page but without changing the size of the opening tab"; "whatever the last tab clicked on was should stay as the opening tab"). As it stood:
        //> ok(`${tag} E10 names on the icons: ${nw} by ${nh}, the word whole at 13 px; the tab at rest wears Tools and Plan`, words(nl.L.tabs) && words(nR.R.tabs) && nr.L.rest === 'Tools' && nr.R.rest.length > 0, { L: nl.L.tabs.map((x) => [x.word, x.box.w, x.box.h, x.named]), R: nR.R.tabs.map((x) => [x.word, x.box.w, x.named]), rest: [nr.L.rest, nr.R.rest] });
        ok(`${tag} E10 [successor] names on the icons: ${nw} by ${nh}, the word whole at 13 px; the tab at rest is the same size and wears its own name`, words(nl.L.tabs) && words(nR.R.tabs) && nr.L.rest === nl.L.tabs[0].word && nr.R.rest === nR.R.tabs[0].word && near(nr.L.grip.w, nw) && near(nr.L.grip.h, nh) && near(nr.R.grip.w, nw) && near(nr.R.grip.h, nh), { L: nl.L.tabs.map((x) => [x.word, x.box.w, x.box.h, x.named]), R: nR.R.tabs.map((x) => [x.word, x.box.w, x.named]), rest: [nr.L.rest, nr.R.rest] });
        await ev("window.wrizoPrefs.set('railNames', { on: false }); null"); await sleep(300);

        await open('pe-b', '.board-canvas'); const b = await see();
        ok(`${tag} E11b nothing of the Edge on a Board`, b.edges === 0, b.edges);

        // last: it opens every tab, and what was last used is read above. On a Page of prose again, both menus shut
        await open('pe-1', '.forward-only-editor'); await away(W, H); const rr = await see();
        const heads = [];
        for (const [s, zone] of [['L', 'sliver'], ['R', 'tutor']]) for (const id of rr[s].tabs.map((x) => x.id)) {
          await ev(`(() => { const g = document.querySelector('.wz-${zone}-grip'), t = document.getElementById('${id}'); if (!(g.getAttribute('aria-expanded') === 'true' && t.getAttribute('aria-selected') === 'true')) t.click(); return true; })()`); await sleep(800);
          heads.push(await ev(`(() => { const p = document.querySelector('.wz-${zone}-panel'), b = p.querySelector('.wz-drawer-body') || p, x = document.querySelector('.wz-${zone}-grip').getBoundingClientRect(), head = p.querySelector('.wz-pgedge-word'), was = head?.getBoundingClientRect().top ?? null; const tall = document.createElement('button'); tall.textContent = 'x'; tall.style.cssText = 'display:block;width:100%;height:2400px;flex:none'; b.appendChild(tall);
            const all = [p, ...p.querySelectorAll('*')].filter((e) => e.scrollHeight > e.clientHeight + 40 && /auto|scroll/.test(getComputedStyle(e).overflowY)); all.forEach((e) => { e.scrollTop = 900; }); const moved = all.some((e) => e.scrollTop > 100), under = document.elementsFromPoint(x.left + x.width / 2, x.top + x.height / 2).filter((e) => p.contains(e)), out = { id: '${id}', moved, stays: was === null || Math.abs(head.getBoundingClientRect().top - was) < 1.5, first: under[0] ? String(under[0].className || under[0].tagName).slice(0, 40) : null, hers: under[0] === tall };
            all.forEach((e) => { e.scrollTop = 0; }); tall.remove(); return out; })()`));
        }
        await ev("for (const g of ['.wz-sliver-grip', '.wz-tutor-grip']) { const e = document.querySelector(g); if (e.getAttribute('aria-expanded') === 'true') e.click(); } null"); await sleep(900);
        ok(`${tag} E14 a scrolled menu keeps its head, and nothing of hers lies under its ×`, heads.length === 6 && heads.every((h) => h.moved && h.stays && !h.hers), heads);
      } catch (e) { ok(`${tag} ran to its end`, false, String(e).slice(0, 300)); }
    }
    const FLUSH = `(() => { const p = document.querySelector('.mode-page').getBoundingClientRect(), k = parseFloat(getComputedStyle(document.querySelector('.desk-frame-stage--prose')).getPropertyValue('--wz-k')) || 1, ring = document.documentElement.getAttribute('data-theme') === 'flux' ? 0 : k;
      const seen = (e) => { if (!e) return null; const r = e.getBoundingClientRect(); return r.width > 0 && getComputedStyle(e).opacity > 0.5 ? r : null; }, off = (l, r) => [l ? Math.round((p.left - ring - l.right) * 100) / 100 : null, r ? Math.round((r.left - p.right - ring) * 100) / 100 : null];
      return { ring: Math.round(ring * 100) / 100, rest: off(seen(document.querySelector('.wz-sliver-grip')), seen(document.querySelector('.wz-tutor-grip'))), icons: off(seen(document.querySelector('.wz-pgedge--left[data-out=true] [role=tab]')), seen(document.querySelector('.wz-pgedge--right[data-out=true] [role=tab]'))), at: ['.wz-sliver-grip', '.wz-tutor-grip'].map((q) => { const r = document.querySelector(q).getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }) }; })()`;
    for (const [theme, look] of THEMES) {
      const got = [];
      try {
        await seed(theme, 2560, 1250);
        for (const [W, H] of [[2560, 1250], [1920, 1080], [1536, 864], [1440, 900], [1366, 768]]) {
          await app.emulateDpr(1, W, H); await sleep(900); await away(W, H); const r = await ev(FLUSH), icons = [];
          for (const i of [0, 1]) { await at(r.at[i]); await sleep(420); icons.push((await ev(FLUSH)).icons[i]); await away(W, H); }
          got.push([W, r.ring, ...r.rest, ...icons]);
        }
      } catch (e) { got.push(String(e).slice(0, 200)); }
      ok(`[${look}] E1b the tabs are flush with the Page's edge and never over it, at five sizes`, got.length === 5 && got.every((g) => Array.isArray(g) && g.slice(2).every((v) => typeof v === 'number' && Math.abs(v) <= 0.34)), got);
    }

    await seed('machina', 2560, 1250); await ev("localStorage.setItem('wrizo-nomad', '1'); localStorage.setItem('wrizo-nomad-doors-named', '1'); window.wrizoTheme.set('nomad'); null"); await open('pe-1', '.forward-only-editor');
    const n = await ev("({ theme: document.documentElement.getAttribute('data-theme'), edges: document.querySelectorAll('.wz-pgedge, [data-edge]').length })");
    // PARKED, NOT DELETED (Fable, Dec 25, 7:19 am: Nomad has the common doors from L121; nomad-desk-dec25.mjs reads them in full). It stood as
    //> ok('E11c nothing of the Edge in Nomad', n.theme === 'nomad' && n.edges === 0, n);
    ok('E11d [successor] the Edge stands in Nomad too', n.theme === 'nomad' && n.edges > 0, n);
  });
} catch (e) { ok('the run ended', false, String(e).slice(0, 300)); }
console.log(`PAGE-EDGE-DEC25 VERIFY: ${fails ? 'FAIL' : 'PASS'} - ${count - fails} of ${count}`);
process.exitCode = fails ? 1 : 0;
