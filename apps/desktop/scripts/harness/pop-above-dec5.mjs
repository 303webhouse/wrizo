// THE POP-UP THAT STANDS ABOVE ITS CONTROL HAS ONE RULE (Fable, Dec 4, 10:41 pm: a second user of `data-above` moves the rule beside the rail tip's own; 11:10 pm: yes, after L50). Two things use it: the
// Ink tab's names at the foot of the window (components/ink/InkTip.tsx) and Feedback's Send and Add (components/TutorIcons.tsx, read by tutor-icons-dec4). RED FIRST.
//   A1  one rule in the app's styles names `.wz-rail-tip[data-above]`
//   A2  an Ink name with room under its control stands below it, centred, and is not marked "above"
//   A3  the same control with no room under it: the name stands wholly above it, centred, marked "above"
//   R   every press landed on what she can see and reach
// A2 and A3 are read in Machina, Flux and Arbor (by day), each read back. THE REAL APP, trusted pointer. "No room under it" is said to the app alone (window.innerHeight, which only InkTip's
// choice reads), so the layout she sees is the same in both readings.
// Run (from apps/desktop): node scripts/harness/pop-above-dec5.mjs   (dist-web built)
import fs from 'node:fs';
process.env.WS_REORG = '1';
process.env.WS_ARBOR2 = 'default';
process.env.WS_MACHINA2 = 'default';
process.env.WS_FLUX3 = 'default';
const { withHarness } = await import('../runtime-verify.mjs');
const { presser } = await import('./visual-ink/press.mjs');

const PAGE = fs.readFileSync(new URL('./visual-ink/page.js', import.meta.url), 'utf8');
const PAGE3 = fs.readFileSync(new URL('./visual-ink/page-1a3.js', import.meta.url), 'utf8');
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? `  [${typeof detail === 'string' ? detail : JSON.stringify(detail)}]` : ''}`); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const q = (s) => JSON.stringify(s);

await withHarness(async (app) => {
  const run = (js) => app.evalJs(`(async () => { ${js} })()`);
  await app.goto('/');
  await app.evalJs("localStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1')");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk before fixture' });
  await app.emulateDpr(1, 1366, 768);
  const { press, unreached } = presser(app, sleep);

  const panel = '.wz-sliver-panel';
  const shapes = `${panel} [data-ink-row-body="shapes"] .wz-ink-form`;
  // a Page of her words, then its Board with the Shapes row open (the way visual-ink-icons gets there)
  const openShapes = async (theme) => {
    await app.evalJs(PAGE); await app.evalJs(PAGE3);
    await run(`await window.__vi3.buildPage(${q(theme)}, 'The coat stayed on the seat.'); await window.__vi.sleep(1500); await window.__vi3.inkOnPaper(); await window.__vi.sleep(900); await window.__vi.setStudio(true); await window.__vi.sleep(300);`);
    await run('await window.__vi3.throughTheDoor(); await window.__vi.sleep(900);');
    // MOBILE-B, Dec 25: a Board has no handle now; its Ink stands behind the Draw square (menus joined)
    if (await run(`return !!document.querySelector('[data-board-edge="draw"]') && document.querySelector('.wz-sliver')?.getAttribute('data-open') !== 'true';`)) await press('[data-board-edge="draw"]');
    if (!(await run(`return !!document.querySelector('.wz-sliver-panel .wz-ink-face');`))) await press('#wz-sliver-tab-ink');
    await run('await window.__vi.setStudio(true); await window.__vi.sleep(400);');
    const studio = `${panel} .wz-ink-studio`;
    if (await run(`return document.querySelector(${q(studio)})?.getAttribute('aria-expanded') !== 'true';`)) await press(studio);
    const open = await run(`return document.querySelector(${q(panel)} + ' [data-ink-row][aria-expanded="true"]')?.getAttribute('data-ink-row') ?? null;`);
    if (open && open !== 'shapes') await press(`${panel} [data-ink-row="${open}"]`);
    if (open !== 'shapes') await press(`${panel} [data-ink-row="shapes"]`);
  };

  const move = (x, y) => app.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y, button: 'none', buttons: 0, pointerType: 'mouse' });
  // rest the pointer on the Box shape and read the name against it
  const read = async () => {
    await move(1300, 740); await sleep(300);
    const at = await run(`const e = document.querySelector(${q(`${shapes}[data-form="box"]`)}); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); const x = r.left + r.width / 2, y = r.top + r.height / 2, hit = document.elementFromPoint(x, y); return { x, y, mine: !!hit && (hit === e || e.contains(hit)) };`);
    if (!at || !at.mine) { unreached.push({ selector: 'the Box shape', why: at ? 'covered' : 'not there' }); return null; }
    await move(at.x - 2, at.y); await move(at.x, at.y); await sleep(500);
    return run(`const p = document.querySelector('[data-ink-pop]'), e = document.querySelector(${q(`${shapes}[data-form="box"]`)}); if (!p || !e) return null; const a = p.getBoundingClientRect(), b = e.getBoundingClientRect();
      return { text: p.textContent.trim(), above: p.hasAttribute('data-above'), top: Math.round(a.top), bottom: Math.round(a.bottom), itsTop: Math.round(b.top), itsBottom: Math.round(b.bottom), off: Math.round((a.left + a.width / 2 - (b.left + b.width / 2)) * 10) / 10, seen: a.width > 0 && a.top >= 0 && a.bottom <= document.documentElement.clientHeight + 1 };`);
  };

  const seenIn = [];
  for (const theme of ['machina', 'flux', 'plateau']) {
    if (seenIn.length) {
      await app.goto('/');
      await sleep(600);
      // Arbor's room is chosen, never left to the hour: the room pin (arbor2/flag.ts) is read as the app loads with Arbor on
      if (theme === 'plateau') { await app.evalJs("window.wrizoTheme.set('plateau'); history.replaceState(null, '', '/?arbor2room=day#/'); null"); await sleep(600); await app.reload(); await sleep(1500); }
    }
    await openShapes(theme);
    const below = await read();
    await run("window.__realInnerHeight = Object.getOwnPropertyDescriptor(window, 'innerHeight'); Object.defineProperty(window, 'innerHeight', { configurable: true, get: () => 0 }); return true;");
    const above = await read();
    await run("Object.defineProperty(window, 'innerHeight', window.__realInnerHeight); return window.innerHeight;");
    seenIn.push({ theme, worn: await run("return document.documentElement.getAttribute('data-theme');"), room: await run("return document.documentElement.getAttribute('data-arbor2-room');"), below, above });
  }

  const rules = await run(`const found = []; const walk = (list) => { for (const r of list) { if (r.selectorText && /\\.wz-rail-tip[^,{ ]*\\[data-above/.test(r.selectorText)) found.push(r.selectorText); if (r.cssRules) walk(r.cssRules); } };
    for (const s of document.styleSheets) { try { walk(s.cssRules); } catch {} } return found;`);
  ok('A1 one rule in the app\'s styles names .wz-rail-tip[data-above]', rules.length === 1, rules);

  const read3 = seenIn.every((t) => t.worn === t.theme && (t.theme !== 'plateau' || t.room === 'day'));
  const brief = (k) => seenIn.map((t) => ({ theme: t.theme, worn: t.worn, room: t.room, ...t[k] }));
  ok('A2 with room under it, the name stands below its control, centred, and is not marked above', read3 && seenIn.every((t) => t.below && t.below.text === 'Box' && !t.below.above && t.below.top >= t.below.itsBottom && Math.abs(t.below.off) <= 1.5 && t.below.seen), brief('below'));
  ok('A3 with no room under it, the name stands wholly above its control, centred, marked above', read3 && seenIn.every((t) => t.above && t.above.text === 'Box' && t.above.above && t.above.bottom <= t.above.itsTop && t.above.itsTop - t.above.bottom <= 9 && Math.abs(t.above.off) <= 1.5 && t.above.seen), brief('above'));
  ok('R every press landed on what she can see and reach', unreached.length === 0, unreached);
});

const failed = checks.filter((c) => !c.pass).length;
console.log(`\nPOP-ABOVE VERIFY: ${checks.length === 4 && !failed ? `PASS - ${checks.length}/${checks.length}` : `FAIL - ${failed}/${checks.length} failed`}`);
process.exit(checks.length === 4 && !failed ? 0 : 1);
