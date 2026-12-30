// THE SIGN STAYS WHERE SHE PUTS IT, AND THERE IS ROOM AT THE TOP (NOMAD, Dec 30; Nick, 6:49 am: "anchoring the icon to exactly where it is when the User clicks it, keeping the tabs circling it in the same spots, and only adjusting whether the tab
// menu box opens above, below, or to the side"; Fable, 6:52 am, a to f). On his own window (2048 x 1152 at 1.25) and on a laptop. The geometry alone is nomad-sign-place-unit-dec30.mjs; the hand and the keys nomad-one-sign-dec26.mjs
//   A1  the sizes: 40 and 34 (50 and 42 on his screen)
//   A2  opened, and with each sign pressed in turn, the sign has not moved by a pixel, nor any sign round it
//   A3  pulled over her words, into a corner and to the edge it stands where it was let go; the same places round it; the menu came along and is never on it; her Page has not moved or changed its width through any of it
//   A4  one box: a sign of the other side changes what is in it, on the same side of the ring; its × is at its head and shuts it
//   A5  after a reload it is where she put it
//   A6  the top row's middle at 37, the Page's corners at 70, her first line about 67 under them (46, 88 and 84 on his screen); the count at the foot where it was; nothing to scroll in the window
//   A8  from where the sign starts, each menu's top is under the top row's marks, and what does not fit in it scrolls (Fable, 8:49 am)
//   A7  the night's land goes 8 percent of the window past its foot, and the day's not at all
const { hand, sleep, J } = await import('../nomad-hand.mjs');
const SIGN = '[data-nomad-one-sign]', LOOK = `(() => { const b = (e) => { const r = e?.getBoundingClientRect(); return r && r.width > 2 && r.right > 0 ? [r.left, r.top, r.right, r.bottom].map(Math.round) : null; }, s = b(document.querySelector('[data-nomad-one-sign]')), mid = (q) => [(q[0] + q[2]) / 2, (q[1] + q[3]) / 2], c = s && mid(s);
  return { sign: s, spots: [...document.querySelectorAll('[data-sign-of]')].map((e) => { const q = b(e), m = mid(q); return [e.dataset.signOf, Math.round(m[0] - c[0]), Math.round(m[1] - c[1]), q[2] - q[0]]; }), front: b(document.querySelector('.wz-sliver[data-open="true"] .wz-drawer-slide')), back: b(document.querySelector('.wz-tutor-panel[data-open="true"] .wz-drawer-slide')), side: document.documentElement.getAttribute('data-nomad-box'), page: b(document.querySelector('.mode-page')), x: b(document.querySelector(':is(.wz-sliver-grip, .wz-tutor-grip)[aria-expanded="true"]')), lit: [...document.querySelectorAll('[data-sign-of][data-on]')].map((e) => e.dataset.signOf).join(' ') }; })()`;
const TOP = `(() => { const m = (q) => { const r = document.querySelector(q)?.getBoundingClientRect(); return r && [Math.round(r.top), Math.round(r.bottom)]; }, row = document.querySelector('.mode-page .wz-row')?.getBoundingClientRect(), bar = m('.desk-mode-tab'); return { bar: bar && Math.round((bar[0] + bar[1]) / 2), page: m('.mode-page')?.[0], first: row && Math.round((row.top + row.bottom) / 2 - m('.mode-page')[0]), count: m('.desk-frame-instrument'), over: document.documentElement.scrollHeight - innerHeight, low: getComputedStyle(document.documentElement).getPropertyValue('--nomad-land-low').trim() }; })()`;
await hand('NOMAD-SIGN-STAYS-DEC30', 16, async (k) => { const { ev, ok } = k;
  for (const [W, H, d, tone] of [[2048, 1152, 1.25, 'dark'], [1366, 768, 1, 'light']]) {
    const tag = `[${W} x ${H}]`; await k.window(W, H, d); await k.fresh(); await k.go('zp', { tone });
    await ev("document.querySelector('.mode-page .mode-scroll').scrollTop = 0; null"); await sleep(250); const top = await ev(TOP);
    // SUCCESSOR (Fable, Dec 30, L132): the names stand at one height wherever she goes, 29 over a Page as over a Board, and the Page has the 16 px. As it stood, verbatim:
    //>ok(`${tag} A6 room at the top: the row at 37, the corners at 70, her first line about 67 under them; the count stays at the foot`, Math.abs(top.bar - 37) <= 1 && Math.abs(top.page - 70) <= 1 && Math.abs(top.first - 67) <= 12 && H - top.count[1] >= 8 && H - top.count[1] <= 40 && top.over <= 0, top);
    ok(`${tag} A6 room at the top: the row at 29 as over a Board, the corners at 54, her first line about 67 under the row's place; the count stays at the foot`, Math.abs(top.bar - 29) <= 1 && Math.abs(top.page - 54) <= 1 && Math.abs(top.first - 67) <= 12 && H - top.count[1] >= 8 && H - top.count[1] <= 40 && top.over <= 0, top);
    ok(`${tag} A7 the ${tone === 'dark' ? "night's land 8 percent lower" : "day's land as it was"}`, tone === 'dark' ? top.low === `${Math.round(H * 0.08)}px` : top.low === '' || top.low === '0px', top.low);
    const rest = await ev(LOOK); await k.press(SIGN); const open = await ev(LOOK), size = [40, 34];
    ok(`${tag} A1 the sizes: ${size.join(' and ')}`, rest.sign[2] - rest.sign[0] === size[0] && open.spots.length >= 6 && open.spots.every((s) => s[3] === size[1]), { rest: rest.sign, spots: open.spots });
    const moved = []; for (const [id] of open.spots) { if ((await ev(LOOK)).lit !== id) await k.press(`[data-sign-of="${id}"]`, 650); const o = await ev(LOOK); if (J(o.sign) !== J(rest.sign) || J(o.spots) !== J(open.spots) || o.lit !== id || o.side !== open.side || !!o.front === !!o.back) moved.push([id, o]); if (id === 'plan') await k.shot(`stays-${W}-plan`); }
    ok(`${tag} A2 A4 with each sign pressed in turn, sign and signs where they were, one menu in the one box, on one side`, moved.length === 0 && open.lit === 'text', { moved: moved.slice(0, 2), lit: open.lit });
    const high = []; for (const [id] of open.spots) { if ((await ev(LOOK)).lit !== id) await k.press(`[data-sign-of="${id}"]`, 650); const o = await ev(LOOK), p = o.front ?? o.back, row = await ev("Math.max(...[...document.querySelectorAll('.desk-mode-tab[data-mode-key]')].map((e) => e.getBoundingClientRect().bottom))"); if (!p || p[1] < row || p[3] > H) high.push([id, p, row]); if (id === 'text') await k.shot(`stays-${W}-text`); }
    ok(`${tag} A8 from where it starts every menu's top is under the top row`, high.length === 0, high);
    const near = (a, b) => a.length === b.length && a.every((p, i) => p[0] === b[i][0] && Math.abs(p[1] - b[i][1]) <= 1 && Math.abs(p[2] - b[i][2]) <= 1);   // (a place between two pixels rounds either way)
    const wrong = [], page = J(rest.page), meets = (a, b) => a && b && a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1];
    for (const [n, to] of [['her words', [Math.round(W * 0.48), Math.round(H * 0.5)]], ['low left', [Math.round(W * 0.17), H - 120]], ['the corner', [W - 4, 4]], ['the start', [Math.round(W * 0.86), Math.round(H * 0.72)]]]) {
      await k.pull(SIGN, to); const o = await ev(LOOK), m = [(o.sign[0] + o.sign[2]) / 2, (o.sign[1] + o.sign[3]) / 2], half = size[0] / 2 + 4, want = [Math.min(Math.max(to[0], half), W - half), Math.min(Math.max(to[1], half), H - half)], pane = o.front ?? o.back;
      if (Math.hypot(m[0] - want[0], m[1] - want[1]) > 2 || !near(o.spots, open.spots) || !pane || meets(pane, o.sign) || pane[0] < 0 || pane[2] > W || pane[1] < 0 || pane[3] > H || J(o.page) !== page) wrong.push([n, { m, want, pane, side: o.side, page: o.page }]); await k.shot(`stays-${W}-${n.replace(/ /g, '-')}`);
    }
    ok(`${tag} A3 pulled anywhere it stands where it was let go, its signs and its menu with it, and her Page has not moved`, wrong.length === 0, wrong);
    const o = await ev(LOOK), pane = o.front ?? o.back, head = !!o.x && o.x[0] >= pane[0] && o.x[2] <= pane[2] && o.x[1] >= pane[1] && o.x[3] <= pane[1] + 80; await k.press([(o.x[0] + o.x[2]) / 2, (o.x[1] + o.x[3]) / 2]); const shut = await ev(LOOK);
    ok(`${tag} A4 its × stands at its head and shuts it`, head && !shut.front && !shut.back && shut.spots.length === 0, { x: o.x, pane, shut: [shut.front, shut.back, shut.spots.length] });
    await k.go('zp', { tone }); const back = await ev(LOOK); ok(`${tag} A5 after a reload it is where she put it`, J(back.sign) === J(shut.sign), [shut.sign, back.sign]);
  }
});
