// VISUAL 5.3, THE REST OF SELECT (Fable, Dec 24, next wave two, part 7): Turn, Flip, Send Back, Bring Forward and Line Up, icons in Select's own row. The geometry is visual-5-arrange-unit.mjs's; this is her hand on the screen.
//   V1  the row: the two ways of catching, then the five, as icons that name themselves; quiet with nothing taken; all inside the tab at 1366 and at 2560
//   V2  a tap on a line that another crosses: Turn, Flip and Bring Forward are ready, Send Back and Line Up are not
//   V3  Turn: the line stands upright about the same middle; one Undo puts it back
//   V4  Bring Forward and Send Back change which lies over which, and nothing else
//   V8  Group (Nick's yes of Dec 24): two far things made one are caught by a tap on either, move as one, and are taken apart again; the word is all that is kept
//   V5  Line Up opens six edges; the top one brings the things to one line, the crossed pair moving as one; one Undo puts it back
//   V6  Flip mirrors a slanted line where it stands
//   V7  nothing new is kept on a stroke
//   R   every press landed on a control she can see and reach
// THE REAL APP, trusted pointer events. Run: node scripts/harness/visual-5-arrange.mjs   (from apps/desktop; dist-web built). Frames go to WS_FRAMES, or beside a hosted run's logs.
import fs from 'node:fs';
import path from 'node:path';
process.env.WS_REORG = '1';
process.env.WS_ARBOR2 = 'default';
process.env.WS_MACHINA2 = 'default';
process.env.WS_FLUX3 = 'default';
const { withHarness } = await import('../runtime-verify.mjs');
const { presser } = await import('./visual-ink/press.mjs');
const THEMES = ['machina', 'flux', 'plateau'];
const FRAMES = process.env.WS_FRAMES || (process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'frames-visual-5') : '');

const PAGE = fs.readFileSync(new URL('./visual-ink/page.js', import.meta.url), 'utf8');
const PAGE3 = fs.readFileSync(new URL('./visual-ink/page-1a3.js', import.meta.url), 'utf8');
const checks = [];
let theme = '';
const mark = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? `  [${typeof detail === 'string' ? detail : JSON.stringify(detail)}]` : ''}`); };
const ok = (called, pass, detail = '') => mark(`[${theme}] ${called}`, pass, detail);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const run = (app, js) => app.evalJs(`(async () => { ${js} })()`);

await withHarness(async (app) => {
  const frame = async (name) => { if (!FRAMES) return; const shot = await app.cdp('Page.captureScreenshot', { format: 'png' }); const data = shot.data ?? shot.result?.data; fs.mkdirSync(FRAMES, { recursive: true }); fs.writeFileSync(path.join(FRAMES, `${name}.png`), Buffer.from(data, 'base64')); };
  for (theme of THEMES) {
    const { press: tap, unreached } = presser(app, sleep);
    await app.goto('/');
    await app.evalJs("localStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1')");
    await app.reload();
    await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk before fixture' });
    await app.emulateDpr(1, 1366, 768);
    await app.evalJs(PAGE);
    await app.evalJs(PAGE3);
    const id = await run(app, "const id = await window.__vi3.buildPage('" + theme + "', 'The coat stayed on the seat.'); await window.__vi.sleep(1500); return id;");
    await run(app, 'await window.__vi3.inkOnPaper(); await window.__vi.sleep(900);');
    const worn = await app.evalJs("document.documentElement.getAttribute('data-theme')");
    ok('T the page wears the theme asked for', worn === theme, { worn });

    const strokes = () => run(app, `const e = window.__vi3.entry(${JSON.stringify(id)}); return (e && e.strokes) || [];`);
    const box = () => run(app, "const b = document.querySelector('.wz-ink-sheet').getBoundingClientRect(); return { x: b.left, y: b.top, w: b.width, h: b.height };");
    const mouse = (type, x, y) => app.cdp('Input.dispatchMouseEvent', { type, x, y, button: 'left', buttons: type === 'mouseReleased' ? 0 : 1, clickCount: 1, pointerType: 'mouse' });
    const drag = async (pts) => {
      await mouse('mousePressed', pts[0][0], pts[0][1]);
      for (const p of pts.slice(1)) await mouse('mouseMoved', p[0], p[1]);
      await mouse('mouseReleased', pts.at(-1)[0], pts.at(-1)[1]);
      await sleep(700);
    };
    const click = (selector) => tap(selector, 700);
    const row = () => run(app, `const tab = document.querySelector('.wz-ink-tab'); const t = tab?.getBoundingClientRect();
      const of = (e) => { const r = e.getBoundingClientRect(); return { act: e.getAttribute('data-act'), name: e.getAttribute('aria-label'), tip: e.getAttribute('data-tip'), words: e.textContent.trim(), icon: !!e.querySelector('svg'), quiet: e.disabled, inside: !!t && r.width > 0 && r.left >= t.left - 1 && r.right <= t.right + 1, r: { x: r.left, y: r.top, w: r.width, h: r.height } }; };
      return { catches: document.querySelectorAll('.wz-ink-shape').length, acts: [...document.querySelectorAll('.wz-ink-shapes .wz-ink-act')].map(of), edges: [...document.querySelectorAll('.wz-ink-lineup .wz-ink-act')].map(of) };`);
    const ready = async () => Object.fromEntries((await row()).acts.map((a) => [a.act, !a.quiet]));
    const apart = (list) => list.every((a, i) => list.slice(i + 1).every((b) => a.r.x + a.r.w <= b.r.x + 1 || b.r.x + b.r.w <= a.r.x + 1 || a.r.y + a.r.h <= b.r.y + 1 || b.r.y + b.r.h <= a.r.y + 1));
    // a stroke's ink box on the screen
    const on = (s, b) => { const xs = s.points.map((p) => b.x + p.x * b.w), ys = s.points.map((p) => b.y + p.y * b.w); return { x0: Math.min(...xs), y0: Math.min(...ys), x1: Math.max(...xs), y1: Math.max(...ys) }; };
    const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
    const near = (a, b, e = 1.5) => Math.abs(a - b) <= e;

    let b = await box();
    const X = b.x + b.w * 0.2, Y = b.y + b.h * 0.3;
    await drag([[X, Y], [X + 60, Y], [X + 120, Y]]);                                  // 0: level
    await drag([[X + 30, Y - 40], [X + 30, Y], [X + 30, Y + 40]]);                    // 1: crosses it, drawn after
    await drag([[X + 260, Y + 150], [X + 310, Y + 180], [X + 360, Y + 210]]);         // 2: slanted, well away
    const base = await strokes();

    await click('.wz-ink-select');
    await click('.wz-ink-shape[data-shape="box"]');
    let r = await row();
    const named = r.acts.every((a) => a.name && a.tip === a.name && !a.words && a.icon);
    // PARKED (Dec 24, Group): the row was ['turn', 'flip', 'back', 'forward', 'line'], five
    ok('V1 the row: two ways of catching, then Turn, Flip, Send Back, Bring Forward, Line Up, Group; icons that name themselves; quiet with nothing taken', base.length === 3 && r.catches === 2 && same(r.acts.map((a) => a.act), ['turn', 'flip', 'back', 'forward', 'line', 'group']) && named && r.acts.every((a) => a.quiet) && r.edges.length === 0, { n: base.length, acts: r.acts.map((a) => `${a.act}:${a.name}:${a.quiet ? 'quiet' : 'ready'}`) });
    ok('V1 all inside the tab, none over another, at 1366', r.acts.every((a) => a.inside) && apart(r.acts), r.acts.map((a) => a.r));

    // the tap takes the level line, left of the crossing
    b = await box();
    const at = () => on(base[0], b);
    await drag([[at().x0 + 90, at().y0]]);
    let now = await ready();
    ok('V2 a crossed line, taken alone: Turn, Flip and Bring Forward are ready; Send Back and Line Up are not', now.turn && now.flip && now.forward && !now.back && !now.line, now);

    await click('.wz-ink-act[data-act="turn"]');
    let s = await strokes();
    b = await box();
    const was = on(base[0], b), is = s.length === 3 ? on(s[0], b) : was;
    const upright = near(is.x1 - is.x0, 0) && near(is.y1 - is.y0, was.x1 - was.x0) && near((is.x0 + is.x1) / 2, (was.x0 + was.x1) / 2) && near((is.y0 + is.y1) / 2, (was.y0 + was.y1) / 2);
    const others = same(s.slice(1), base.slice(1));
    await frame(`${theme}-turned`);
    // SUPERSEDED (Dec 25, one pair on a Page: with the INK tab open its own Undo and Redo are the pair, and the one beside the Sheet is not drawn), verbatim:
    //> await click('.ink-undo');
    await click('.wz-ink-turn[data-turn=undo]');
    s = await strokes();
    ok('V3 Turn stands the line upright about the same middle, and nothing else moves; one Undo puts it back', upright && others && same(s, base), { was, is, others, back: same(s, base) });

    b = await box();
    await drag([[at().x0 + 90, at().y0]]);
    await click('.wz-ink-act[data-act="forward"]');
    s = await strokes();
    const raised = s.length === 3 && same([s[0], s[1], s[2]], [base[1], base[0], base[2]]);
    now = await ready();
    const then = now.back && !now.forward;
    await click('.wz-ink-act[data-act="back"]');
    s = await strokes();
    ok('V4 Bring Forward puts it over the line that crossed it, Send Back under again, and nothing else changes', raised && then && same(s, base), { raised, now, back: same(s, base) });

    b = await box();
    await drag([[b.x + 10, b.y + b.h * 0.3 - 80], [X + 420, Y + 260]]);
    now = await ready();
    await click('.wz-ink-act[data-act="line"]');
    r = await row();
    const six = same(r.edges.map((e) => e.act), ['left', 'center', 'right', 'top', 'middle', 'bottom']) && r.edges.every((e) => e.name && e.tip === e.name && !e.words && e.icon && e.inside) && apart(r.edges);
    await frame(`${theme}-lineup`);
    await click('.wz-ink-act[data-act="top"]');
    s = await strokes();
    b = await box();
    const tops = s.length === 3 ? [0, 1, 2].map((i) => on(s[i], b).y0) : [0, 1, 2];
    const pair = s.length === 3 && near(on(s[0], b).y0 - on(s[1], b).y0, on(base[0], b).y0 - on(base[1], b).y0) && near(on(s[0], b).x0, on(base[0], b).x0);
    const aligned = near(Math.min(tops[0], tops[1]), tops[2]) && same(s.slice(0, 2), base.slice(0, 2));
    // SUPERSEDED (Dec 25, one pair on a Page: with the INK tab open its own Undo and Redo are the pair, and the one beside the Sheet is not drawn), verbatim:
    //> await click('.ink-undo');
    await click('.wz-ink-turn[data-turn=undo]');
    s = await strokes();
    ok('V5 Line Up opens its six edges; the top one brings the far line up to the crossed pair, which stands as one; one Undo puts it back', now.line && six && aligned && pair && same(s, base), { line: now.line, six, tops, pair, back: same(s, base) });

    b = await box();
    const slant = on(base[2], b);
    await drag([[(slant.x0 + slant.x1) / 2, (slant.y0 + slant.y1) / 2]]);
    await click('.wz-ink-act[data-act="flip"]');
    s = await strokes();
    b = await box();
    const p = s[2]?.points ?? [], q = base[2].points;
    const flipped = p.length === q.length && near(p[0].x * b.w, q.at(-1).x * b.w) && near(p[0].y * b.w, q[0].y * b.w) && near(p.at(-1).x * b.w, q[0].x * b.w) && same(s.slice(0, 2), base.slice(0, 2));
    await frame(`${theme}-flipped`);
    ok('V6 Flip mirrors the slanted line where it stands', flipped, { from: [q[0], q.at(-1)], to: [p[0], p.at(-1)] });
    const keys = [...new Set(s.flatMap((k) => Object.keys(k)))].sort();
    const had = [...new Set(base.flatMap((k) => Object.keys(k)))].sort();
    ok('V7 nothing new is kept on a stroke', same(keys, had), { keys, had });

    // V8: take the pair and the slanted line, make them one; a tap on the slanted line takes all three; drag them; take them apart
    b = await box();
    await drag([[b.x + 10, b.y + b.h * 0.3 - 80], [X + 420, Y + 260]]);
    const loose = await strokes();
    await click('.wz-ink-act[data-act="group"]');
    s = await strokes();
    const oneId = s.length === 3 && !!s[0].group && s.every((k) => k.group === s[0].group) && same(s.map(({ group, ...k }) => k), loose);
    await drag([[b.x + b.w - 20, b.y + b.h - 20]]);                                   // a tap on bare paper lets go
    const on2 = on(s[2], await box());
    await drag([[(on2.x0 + on2.x1) / 2, (on2.y0 + on2.y1) / 2]]);                     // one tap on one of them
    now = await ready();
    const grouped = s;
    await drag([[(on2.x0 + on2.x1) / 2, (on2.y0 + on2.y1) / 2], [(on2.x0 + on2.x1) / 2 + 30, (on2.y0 + on2.y1) / 2 + 24]]);
    s = await strokes();
    const moved = s.length === 3 && s.every((k, i) => k.group === grouped[i].group && Math.abs(k.points[0].x - grouped[i].points[0].x) > 0.01);
    await frame(`${theme}-grouped`);
    await click('.wz-ink-act[data-act="ungroup"]');
    s = await strokes();
    ok('V8 Group makes them one (a tap on one takes all, they move as one) and Take Apart frees them; the short id is all that is kept, and it goes', oneId && now.ungroup === true && now.group === undefined && moved && s.length === 3 && s.every((k) => !('group' in k)), { oneId, now, moved, keys: [...new Set(s.flatMap((k) => Object.keys(k)))] });

    await app.emulateDpr(1, 2560, 1250);
    await sleep(900);
    r = await row();
    await frame(`${theme}-2560`);
    ok('V1 all inside the tab, none over another, at 2560', r.acts.length === 6 && r.acts.every((a) => a.inside) && apart(r.acts), r.acts.map((a) => a.r));
    ok('R every press landed on a control she can see and reach', unreached.length === 0, unreached);
  }
});

const failed = checks.filter((c) => !c.pass).length;
console.log(`\nVISUAL-5-ARRANGE VERIFY: ${failed ? `FAIL - ${failed}/${checks.length} failed` : `PASS - ${checks.length}/${checks.length}`}`);
process.exit(failed ? 1 : 0);
