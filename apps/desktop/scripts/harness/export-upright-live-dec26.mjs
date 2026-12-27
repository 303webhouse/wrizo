// EXPORT ON A TABLET HELD UPRIGHT (L127; Fable, Dec 26, 1:18 pm, MOBILE-B's fifth find, EXPORT's). Under 900 px wide the window is one column: the six Ways Out as rows, two across where they fit whole;
// then What Goes Out, Whole Document and Page Settings as folds, the first open; then the picture and Before You Export; the Export button always in sight at the foot. Lying down stays as it is.
//   U1  one column, nothing wider than the window: Ways Out, What Goes Out, the picture, Before You Export, one under the other
//   U2  the Ways Out are rows, at most two across, each whole and 44 px or more to press
//   U3  What Goes Out is open, Whole Document and Page Settings shut; a press opens Page Settings
//   U4  the Export button stands at the foot, in sight and pressable, at the top, the middle and the end of the column
//   U5  This Project's window is the same: one column, its folds, its button at the foot
//   U6  on a phone's width the Ways Out are one across, whole
//   U7  lying down (1180 x 820) the three columns stand as they did
//   U8  in Arbor, Nomad and Flux the same: nothing wider than the window, the rows whole, the button at the foot
//   U9  a screenplay's window the same: rows whole, its Screenplay fold shut, the button at the foot
//   U10 a Board's window the same: rows whole, the button at the foot
//   U11 held upright with a finger, every small choice inside the folds is 44 px or more to press; with a mouse they stand as they did (Fable, Dec 26, 4:40 pm)
import fs from 'node:fs';
import path from 'node:path';

Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const J = (v) => JSON.stringify(v);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let count = 0, fails = 0;
const ok = (name, pass, detail = '') => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass ? '' : `  [${J(detail).slice(0, 900)}]`}`); };
const FRAMES = process.env.WS_FRAMES || (process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'frames') : '');
const save = (name, buf) => { if (!FRAMES) return; fs.mkdirSync(FRAMES, { recursive: true }); fs.writeFileSync(path.join(FRAMES, name), buf); };
const TEXT = (n) => `The road had carried salt for three hundred years before anyone thought to draw it, chapter ${n}.\n\nThey left Varn at dusk and steered for Tern Light, the water the colour of slate.`;
const W = '[data-export-window]';

/** Where the window's parts stand (CSS px), and whether anything is wider than the window. */
const LOOK = `(() => { const w = document.querySelector('${W}'); if (!w) return null;
  const box = (e) => { if (!e) return null; const r = e.getBoundingClientRect(); return r.width ? { l: Math.round(r.left), t: Math.round(r.top), r: Math.round(r.right), b: Math.round(r.bottom), w: Math.round(r.width), h: Math.round(r.height) } : null; };
  const q = (s) => w.querySelector(s), wide = [w, q('.wz-export-cols'), ...w.querySelectorAll('.wz-export-cols > section')].filter((e) => e && e.scrollWidth > e.clientWidth + 1).map((e) => [e.className, e.scrollWidth, e.clientWidth]);
  const cards = [...w.querySelectorAll('[data-export-way]')].map((c) => { const p = c.querySelector('.wz-export-pick'), n = c.querySelector('.wz-export-name'), f = c.querySelector('.wz-export-for'), a = c.querySelector('[data-export-quick]');
    const cut = [p, n, f].filter((e) => e && (e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 1)).length;
    const hit = (e) => { const r = e.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2; const at = y > 0 && y < innerHeight ? document.elementFromPoint(x, y) : null; return !at ? null : e === at || e.contains(at); };
    return { ...box(c), cut, quick: box(a), overlap: a && n ? (() => { const x = a.getBoundingClientRect(), y = n.getBoundingClientRect(), z = f.getBoundingClientRect(); const over = (p1, p2) => p1.left < p2.right - 1 && p2.left < p1.right - 1 && p1.top < p2.bottom - 1 && p2.top < p1.bottom - 1; return over(x, y) || over(x, z); })() : null, hit: hit(p) }; });
  const folds = Object.fromEntries([...w.querySelectorAll('[data-export-fold]')].map((b) => [b.getAttribute('data-export-fold'), { open: b.getAttribute('aria-expanded') === 'true', ...box(b) }]));
  return { win: box(w), wide, head: box(q('.wz-export-head')), cards, folds, list: box(q('[data-export-part]') || q('[data-export-page]')), picture: box(q('[data-export-preview]')), bx: box(q('[data-export-before], .wz-export-bx')), go: box(q('[data-export-go], [data-export-tickall]')), ways: box(q('.wz-export-ways')), how: box(q('.wz-export-how')), see: box(q('.wz-export-see')), vh: innerHeight, vw: innerWidth }; })()`;

/** The Export button's rect and whether a finger at its middle lands on it, after the column is scrolled to `to` (0 the top, 1 the end). */
const foot = (to) => `(() => { const w = document.querySelector('${W}'), c = w.querySelector('.wz-export-cols'); c.scrollTop = (c.scrollHeight - c.clientHeight) * ${to};
  const g = w.querySelector('[data-export-go], [data-export-tickall]'), r = g.getBoundingClientRect(), at = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
  return { to: ${to}, t: Math.round(r.top), b: Math.round(r.bottom), h: Math.round(r.height), vh: innerHeight, hit: !!at && (g === at || g.contains(at)), scroll: [Math.round(c.scrollTop), c.scrollHeight, c.clientHeight] }; })()`;

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const until = (cond, label, timeout = 30000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
    const frame = async (name) => { if (!FRAMES) return; const shot = await app.cdp('Page.captureScreenshot', { format: 'png' }); save(`${name}.png`, Buffer.from(shot.data ?? shot.result?.data, 'base64')); };
    const press = async (sel, wait = 800) => { const p = await ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(); return r.width ? { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) } : null; })()`);
      if (!p) return false; await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(wait); return true; };
    const finger = async (on) => { await app.cdp('Emulation.setTouchEmulationEnabled', { enabled: on, maxTouchPoints: on ? 5 : 1 }); };

    await app.emulateDpr(1, 1180, 820);
    await app.goto('/');
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); null");
    await app.reload();
    await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 30000 });
    await ev(`(() => { const W = window, d = W.wrizoCreateDrawer('The Salt Road'), p = W.wrizoCreateBinder('The Salt Road', 'essay', d.id, 'academic'), q = W.wrizoCreateBinder('Mornings by the Harbour', 'essay', d.id, 'academic');
      let n = 0; const mk = (pid, id, name, text) => { n += 1; W.wrizoCreateJournalPage({ id, text, createdAt: '2026-12-26T00:00:0' + n + '.000Z', origin: 'project', source: 'page', projectId: pid, orderIndex: n, pageType: 'manuscript' }); W.wrizoPatchEntry(id, { pageSettings: { name } }); };
      mk(p.id, 'c1', 'Chapter 1', ${J(TEXT(1))}); mk(p.id, 'c2', 'Chapter 2', ${J(TEXT(2))}); mk(p.id, 'c3', 'Chapter 3', ${J(TEXT(3))}); mk(q.id, 'm1', 'Gulls', ${J(TEXT(4))});
      // (a loose screenplay, never a Journal Page: the app's one move sends unfiled Journal Pages to the Trash, and with WS_PLACE=1 it can come after this seed)
      W.wrizoCreateJournalPage({ id: 's1', text: 'INT. HARBOUR - DAY\\n\\nThe boat waits.', source: 'page', createdAt: '2026-12-26T00:00:30.000Z', origin: 'loose', pageType: 'script' });
      W.wrizoPatchEntry('s1', { script: { v: 1, scenes: [{ id: 's1h', heading: { id: 's1h', t: 'scene', text: 'INT. HARBOUR - DAY' }, body: [{ id: 's1a', t: 'action', text: 'The boat waits for the tide.' }] }] }, pageSettings: { name: 'The Crossing' } });
      const ink = (i, x) => ({ id: 's' + i, kind: 'ink', sheet: 'frame', x, y: 0.05, w: 0.3, h: 0.169, z: i, groupId: 'g' + i, seq: i, strokes: [{ points: [{ x: 0.1, y: 0.2, p: 0.5 }, { x: 0.9, y: 0.4, p: 0.5 }] }] });
      const note = (i, x, text) => ({ id: 'n' + i, kind: 'text', x, y: 0.25, w: 0.3, h: 0.08, z: 20 + i, groupId: 'g' + i, text });
      const nd = W.wrizoCreateDrawer('The Ninth Boat'), nb = W.wrizoCreateBinder('Draft One', 'book', nd.id);
      W.wrizoCreateJournalPage({ id: 'b1', pageType: 'board', text: 'Storyboard', createdAt: '2026-12-26T00:00:40.000Z', origin: 'project', source: 'page', projectId: nb.id,
        boxes: [ink(1, 0.05), note(1, 0.05, 'The boat at the quay'), ink(2, 0.45), note(2, 0.45, 'Varn comes down the steps')] });
      return W.wrizoFlushNow(); })()`);
    await ev("window.wrizoTheme.set('machina'); window.machina2Clock?.('23:00'); null");
    await app.reload();
    await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'a new document', timeout: 30000 });
    await ev("localStorage.setItem('wrizo-mode-page-c1', 'drafting'); location.hash = '#/page/c1'; null");
    await until("location.hash.includes('/page/c1') && !!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", 'the page', 60000);
    await sleep(1500);
    // shut by its own close button (the key sender here always holds Ctrl, so it sends no Escape): each opening is a new window, as a writer's is
    const shut = async () => { if (await ev(`!!document.querySelector('${W}')`)) await press(`${W} [data-export-close]`, 700); return ev(`!document.querySelector('${W}')`); };
    const open = async (w, h, touch) => {
      await app.emulateDpr(1, w, h); await finger(touch); await sleep(500);
      if (!(await shut())) return false;
      await app.keyCombo('e', { shift: true }); await sleep(900);
      return until(`!!document.querySelector('${W} [data-export-way="pdf"] .wz-export-pick')`, 'the window', 15000);
    };

    // lying down first: the three columns as they were
    await open(1180, 820, true);
    const lying = await ev(LOOK);
    await frame('upright-lying-1180');

    await open(820, 1180, true);
    await press(`${W} [data-export-way="pdf"] .wz-export-pick`, 1500);
    await ev(`(() => { const c = document.querySelector('${W} .wz-export-cols'); if (c) c.scrollTop = 0; return null; })()`); await sleep(300);
    const up = await ev(LOOK);
    await frame('upright-page-820-top');
    const column = up && [up.ways, up.folds.out, up.list, up.picture, up.go];
    ok('U1 one column, nothing wider than the window: Ways Out, What Goes Out, the picture, the button, one under the other', !!up && !up.wide.length && column.every(Boolean)
      && up.ways.l < up.vw * 0.2 && up.picture.l < up.vw * 0.5 && up.picture.r > up.vw * 0.5 && up.folds.out.t > up.ways.b - 2 && up.list.t > up.folds.out.t && up.picture.t > up.folds.out.b, up && { wide: up.wide, ways: up.ways, out: up.folds.out, list: up.list, picture: up.picture });
    const rows = up ? [...new Set(up.cards.map((c) => c.t))].map((t) => up.cards.filter((c) => c.t === t).length) : [];
    ok('U2 six Ways Out as rows, at most two across, each whole, its arrow clear of its words, 44 px or more', !!up && up.cards.length === 6 && rows.every((n) => n <= 2) && rows.length >= 3
      && up.cards.every((c) => c.h >= 44 && c.h <= 120 && !c.cut && !c.overlap && c.quick && c.quick.w >= 44 && c.quick.h >= 44), up && { rows, cards: up.cards.map((c) => [c.w, c.h, c.cut, c.overlap, c.quick?.w]) });
    const before = up && Object.fromEntries(Object.entries(up.folds).map(([k, f]) => [k, f.open]));
    await press(`${W} [data-export-fold="page"]`, 700);
    const after = await ev(LOOK);
    await frame('upright-page-820-settings');
    ok('U3 What Goes Out open, Whole Document and Page Settings shut; a press opens Page Settings', !!before && before.out === true && before.whole === false && before.page === false && after?.folds.page?.open === true, { before, after: after && after.folds.page });
    const feet = [];
    for (const to of [0, 0.5, 1]) { feet.push(await ev(foot(to))); await sleep(350); }
    await frame('upright-page-820-end');
    ok('U4 the Export button stands at the foot, in sight and pressable, at the top, the middle and the end', feet.every((f) => f && f.hit && f.b <= f.vh && f.vh - f.b <= 40 && f.h >= 44), feet);

    await press(`${W} [data-export-scope-pick="project"]`, 1800);
    await ev(`(() => { const c = document.querySelector('${W} .wz-export-cols'); if (c) c.scrollTop = 0; return null; })()`); await sleep(400);
    const pj = await ev(LOOK);
    await frame('upright-project-820-top');
    const pfeet = [];
    for (const to of [0, 1]) { pfeet.push(await ev(foot(to))); await sleep(350); }
    await frame('upright-project-820-end');
    ok('U5 This Project: one column, its list open and Whole Document shut, its button at the foot', !!pj && !pj.wide.length && pj.cards.length === 6 && pj.folds.out?.open === true && pj.folds.whole?.open === false
      && pj.picture && pj.picture.t > pj.folds.whole.b && pfeet.every((f) => f && f.hit && f.b <= f.vh && f.vh - f.b <= 40), pj && { wide: pj.wide, folds: pj.folds, picture: pj.picture, pfeet });

    await open(390, 844, true);
    const phone = await ev(LOOK);
    await frame('upright-phone-390');
    const prows = phone ? [...new Set(phone.cards.map((c) => c.t))].map((t) => phone.cards.filter((c) => c.t === t).length) : [];
    ok('U6 on a phone the Ways Out are one across, whole, nothing wider than the window', !!phone && !phone.wide.length && phone.cards.length === 6 && prows.every((n) => n === 1) && phone.cards.every((c) => !c.cut && !c.overlap), phone && { wide: phone.wide, prows, cards: phone.cards.map((c) => [c.w, c.h, c.cut, c.overlap]) });

    ok('U7 lying down the three columns stand as they did', !!lying && !!lying.ways && !!lying.how && !!lying.see && lying.how.l >= lying.ways.r - 1 && lying.see.l >= lying.how.r - 1 && lying.ways.t === lying.how.t, lying && { ways: lying.ways, how: lying.how, see: lying.see });
    const rooms = {};
    for (const [theme, name] of [['plateau', 'arbor'], ['nomad', 'nomad'], ['flux', 'flux']]) {
      await shut(); await finger(false); await app.emulateDpr(1, 1180, 820);
      await ev(`window.wrizoTheme.set(${J(theme)}); null`); await sleep(1500);
      await open(820, 1180, true);
      await press(`${W} [data-export-way="pdf"] .wz-export-pick`, 1500);
      await ev(`(() => { const c = document.querySelector('${W} .wz-export-cols'); if (c) c.scrollTop = 0; return null; })()`); await sleep(400);
      const at = await ev(LOOK);
      await frame(`upright-${name}-820-top`);
      const f = await ev(foot(0));
      rooms[name] = { theme: await ev("document.documentElement.getAttribute('data-theme')"), wide: at?.wide, cards: at?.cards.map((c) => [c.w, c.h, c.cut, c.overlap, c.hit]), foot: f,
        good: !!at && !at.wide.length && at.cards.length === 6 && at.cards.every((c) => !c.cut && !c.overlap && c.hit !== false && c.h >= 44) && !!f && f.hit && f.b <= f.vh && f.vh - f.b <= 40 };
    }
    ok('U8 in Arbor, Nomad and Flux: nothing wider than the window, the rows whole, the button at the foot', Object.values(rooms).every((r) => r.good), rooms);

    await shut(); await finger(false); await app.emulateDpr(1, 1180, 820);
    await ev("window.wrizoTheme.set('machina'); window.machina2Clock?.('23:00'); location.hash = '#/page/s1'; null");
    await until("location.hash.includes('/page/s1') && !document.querySelector('.wz-splash')", 'the screenplay', 30000);
    await sleep(2000);
    await open(820, 1180, true);
    const sc = await ev(LOOK);
    await frame('upright-screenplay-820-top');
    const sfeet = [];
    for (const to of [0, 1]) { sfeet.push(await ev(foot(to))); await sleep(350); }
    ok('U9 a screenplay: one column, its rows whole, Screenplay shut, the button at the foot', !!sc && !sc.wide.length && sc.cards.length >= 3 && sc.cards.every((c) => !c.cut && !c.overlap && c.h >= 44 && c.h <= 84) && sc.folds.out?.open === true && sc.folds.layout?.open === false
      && sfeet.every((f) => f && f.hit && f.b <= f.vh && f.vh - f.b <= 40), sc && { wide: sc.wide, folds: sc.folds, cards: sc.cards.map((c) => [c.w, c.h, c.cut, c.overlap]), sfeet });

    await shut(); await finger(false); await app.emulateDpr(1, 1180, 820);
    await ev("location.hash = '#/page/b1'; null");
    await until("location.hash.includes('/page/b1') && !!document.querySelector('.board-box') && !document.querySelector('.wz-splash')", 'the Board', 30000);
    await sleep(2000);
    const up10 = await open(820, 1180, true);
    const drawn = up10 && await until(`!!document.querySelector('${W} [data-export-sheet="pdf"] image')`, 'the drawing', 30000);
    await sleep(600);
    const bd = await ev(LOOK);
    await frame('upright-board-820-top');
    const bfeet = [];
    if (up10) for (const to of [0, 1]) { bfeet.push(await ev(foot(to))); await sleep(350); }
    ok('U10 a Board: one column, its rows whole, the button at the foot', up10 && drawn && !!bd && !bd.wide.length && bd.cards.length >= 3 && bd.cards.every((c) => !c.cut && !c.overlap && c.h >= 44)
      && bfeet.length === 2 && bfeet.every((f) => f && f.hit && f.b <= f.vh && f.vh - f.b <= 40), { up10, drawn, wide: bd?.wide, cards: bd?.cards.map((c) => [c.w, c.h, c.cut, c.overlap]), bfeet });

    // the small choices inside the folds, by a finger and then by a mouse
    await shut(); await finger(false); await app.emulateDpr(1, 1180, 820);
    await ev("location.hash = '#/page/c1'; null");
    await until("location.hash.includes('/page/c1') && !!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", 'the page again', 30000);
    await sleep(2000);
    const SIZES = `(() => { const w = document.querySelector('${W}'); if (!w) return null;
      const q = ['.wz-page-setup-chip', '.wz-cascade-switch', '.wz-export-size', '.wz-export-icon', 'input[type=range]', '.wz-export-parts label', '.wz-page-setup-apply', '.reorg-attach-row'].map((s) => '.wz-export-how ' + s).join(', ');
      return { coarse: matchMedia('(pointer: coarse)').matches, all: [...w.querySelectorAll(q)].filter((e) => e.getBoundingClientRect().height).map((e) => [e.getAttribute('data-format-pick') || e.getAttribute('data-switch') || e.className.split(' ')[0] || e.type, Math.round(e.getBoundingClientRect().height)]) }; })()`;
    const sizes = async (touch) => {
      if (!(await open(820, 1180, touch))) return null;
      await press(`${W} [data-export-way="pdf"] .wz-export-pick`, 1500);
      for (const fold of ['whole', 'page']) if ((await ev(`document.querySelector('${W} [data-export-fold="${fold}"]')?.getAttribute('aria-expanded')`)) === 'false') await press(`${W} [data-export-fold="${fold}"]`, 700);
      await sleep(500);
      const got = await ev(SIZES);
      await ev(`(() => { const e = document.querySelector('${W} [data-export-fold="whole"]'); if (e) e.scrollIntoView({ block: 'start' }); return null; })()`); await sleep(300);
      await frame(touch ? 'upright-folds-finger-820' : 'upright-folds-mouse-820');
      return got;
    };
    const byFinger = await sizes(true), byMouse = await sizes(false);
    ok('U11 with a finger every small choice inside the folds is 44 px or more; with a mouse they stand as they did', !!byFinger && !!byMouse && byFinger.coarse && !byMouse.coarse
      && byFinger.all.length >= 15 && byFinger.all.every(([, h]) => h >= 44) && byMouse.all.length === byFinger.all.length && byMouse.all.some(([, h]) => h < 40),
      { finger: byFinger && { coarse: byFinger.coarse, n: byFinger.all.length, short: byFinger.all.filter(([, h]) => h < 44) }, mouse: byMouse && { coarse: byMouse.coarse, n: byMouse.all.length, least: Math.min(...byMouse.all.map(([, h]) => h)) } });
    await finger(false);
  });
} catch (e) { ok('the run ended', false, String((e && e.stack) || e).slice(0, 600)); }
console.log(`EXPORT-UPRIGHT-LIVE-DEC26 VERIFY: ${fails || count !== 11 ? 'FAIL' : 'PASS'} - ${count - fails} of ${count}`);
process.exit(fails || count !== 11 ? 1 : 0);
