// THE RAIL'S ORDER AND ITS BREAK (Nick, Dec 4, 7:40 pm; Fable, 7:42 and 7:51 pm): Projects, Pages, Boards, a break, Journal, Shelf, Trash, in every theme.
// The break is an element of its own class, wz-rail-break, so each theme can draw it. Machina's draws the quiet line, and every other break line on its rail
// takes the same quiet style as the line above Themes. Flux's crossbar is INK's, Arbor's half-diamond gap VISUAL-B's: neither dress is asserted here.
//   ORDER  the places read in that order, top to bottom on the screen, and every one of them can be reached by a real pointer
//   KEYS   Tab walks them in the same order
//   BREAK  one wz-rail-break, a separator, between Boards and Journal
//   QUIET  [Machina] the break and the lines under her place and under her pins are 1 px, in the colour of the line above Themes
// Run (from apps/desktop): node scripts/harness/rail-order-dec4.mjs
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
const FRAMES = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'rail-order');
fs.mkdirSync(FRAMES, { recursive: true });

let fails = 0, count = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'} ${name}${pass ? '' : ` :: ${J(got)}`}`); };

const ORDER = ['reorg-projects', 'reorg-docs', 'plan', 'journal', 'reorg-unfiled', 'trash'];
const RAIL = '[data-reorg-rail]';

// every place on the rail, wherever it stands (on the diamonds the Trash stands at the foot), top to bottom as drawn
const READ = `(() => {
  const rail = document.querySelector('${RAIL}'); if (!rail) return null;
  const ids = ${J(ORDER)};
  const places = [...rail.querySelectorAll('.wz-strip-item[data-category]')].filter((b) => ids.includes(b.dataset.category)).map((b) => {
    const r = b.getBoundingClientRect(); const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
    return { id: b.dataset.category, top: Math.round(r.top), seen: r.width > 20 && r.height > 20 && !!hit && (hit === b || b.contains(hit)) };
  });
  const breaks = [...rail.querySelectorAll('.wz-rail-break')].map((e) => ({
    role: e.getAttribute('role'), before: e.previousElementSibling && e.previousElementSibling.getAttribute('data-category'), after: e.nextElementSibling && e.nextElementSibling.getAttribute('data-category'),
  }));
  const px = (s) => parseFloat(s) || 0;
  const clear = (c) => c === 'transparent' || /rgba\\([^)]*,\\s*0\\)$/.test(c);
  const sep = rail.querySelector('.wz-strip-foot .wz-strip-sep'); const br = rail.querySelector('.wz-rail-break');
  const drawn = (e) => { if (!e) return null; const s = getComputedStyle(e), r = e.getBoundingClientRect(); return { h: Math.round(r.height * 10) / 10, bg: s.backgroundColor, shown: s.display !== 'none' && s.visibility !== 'hidden' }; };
  const under = (q) => { const e = rail.querySelector(q); if (!e) return null; const s = getComputedStyle(e); return { edge: px(s.borderBottomWidth) === 0 || clear(s.borderBottomColor), border: s.borderBottomWidth + ' ' + s.borderBottomColor, image: s.backgroundImage, size: s.backgroundSize }; };
  return { theme: document.documentElement.getAttribute('data-theme'), room: document.documentElement.getAttribute('data-arbor2-room'), places, breaks,
    sep: drawn(sep), brk: drawn(br), where: under('.wz-reorg-where'), pins: under('.wz-reorg-pins') };
})()`;

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); null");
  await app.reload();
  await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoCreateProject", { label: 'the seams', timeout: 20000 });
  await ev(`(() => { const W = window; const mill = W.wrizoCreateProject('The Mill');
    W.wrizoCreateJournalPage({ id: 'pg-1', text: 'The mill at Harrow', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', projectId: mill.id });
    W.wrizoCreateJournalPage({ id: 'pg-2', text: 'The weir', createdAt: '2026-04-02T00:00:00.000Z', source: 'page', projectId: mill.id });
    localStorage.setItem('wrizo-mode-page-pg-2', 'drafting'); return true; })()`);

  for (const [theme, name] of [['machina', 'Machina'], ['plateau', 'Arbor'], ['flux', 'Flux']]) {
    await app.waitFor('!!window.wrizoTheme', { label: 'the theme seam', timeout: 20000 });
    await ev(`window.wrizoTheme.set('${theme}'); history.replaceState(null, '', '/?reorg=1#/page/pg-2'); null`);
    await app.reload();
    await app.waitFor(`!!document.querySelector('${RAIL} [data-category="reorg-docs"]') && !!document.querySelector('.forward-only-editor')`, { label: `the rail and the page (${theme})`, timeout: 20000 }).catch(() => {});
    if (theme === 'plateau') await ev("document.documentElement.setAttribute('data-room','light'); null");
    await sleep(1200);
    await app.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 700, y: 700, button: 'none', pointerType: 'mouse' });
    await sleep(300);
    const r = await ev(READ);
    fs.writeFileSync(path.join(FRAMES, `${theme}.png`), Buffer.from(await app.screenshot(), 'base64'));

    ok(`THEME [${name}]: the page wears ${theme}${theme === 'plateau' ? ', its day room' : ''}`, !!r && r.theme === theme && (theme !== 'plateau' || r.room === 'day'), r && { theme: r.theme, room: r.room });
    const down = r ? [...r.places].sort((a, b) => a.top - b.top).map((p) => p.id) : [];
    ok(`ORDER [${name}]: the places read Projects, Pages, Boards, Journal, Shelf, Trash, top to bottom`, J(down) === J(ORDER), down);
    ok(`ORDER [${name}]: each of the six can be seen and reached by a pointer`, !!r && r.places.length === 6 && r.places.every((p) => p.seen), r && r.places);
    ok(`BREAK [${name}]: one wz-rail-break, a separator, between Boards and Journal`, !!r && r.breaks.length === 1 && r.breaks[0].role === 'separator' && r.breaks[0].before === 'plan' && r.breaks[0].after === 'journal', r && r.breaks);

    // KEYS: from the first place, Tab walks the next four (on the diamonds her pins stand between the Shelf and the Trash)
    await ev(`document.querySelector('${RAIL} [data-category="reorg-projects"]').focus(); null`);
    const walked = [await ev("document.activeElement && document.activeElement.getAttribute('data-category')")];
    for (let i = 0; i < 4; i += 1) {
      await app.cdp('Input.dispatchKeyEvent', { type: 'rawKeyDown', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9, nativeVirtualKeyCode: 9 });
      await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9, nativeVirtualKeyCode: 9 });
      await sleep(120);
      walked.push(await ev("document.activeElement && document.activeElement.getAttribute('data-category')"));
    }
    ok(`KEYS [${name}]: Tab walks Projects, Pages, Boards, Journal, Shelf, the break taking no stop`, J(walked) === J(ORDER.slice(0, 5)), walked);

    if (theme === 'machina') {
      const sep = r && r.sep, brk = r && r.brk;
      ok('QUIET [Machina]: the break is the line above Themes again: 1 px, the same colour', !!sep && !!brk && sep.shown && brk.shown && brk.h === 1 && sep.h === 1 && brk.bg === sep.bg, { sep, brk });
      for (const [what, line] of [['under her place', r && r.where], ['under her pins', r && r.pins]]) {
        ok(`QUIET [Machina]: the line ${what} is the same quiet line, no heavy edge`, !!line && !!sep && line.edge && line.image.includes(sep.bg) && /\s1px$/.test(line.size), { line, sep: sep && sep.bg });
      }
    }
  }
});

console.log(`\nRAIL-ORDER-DEC4 VERIFY: ${fails ? 'FAIL' : 'PASS'} (${count - fails}/${count} checks)`);
process.exit(fails ? 1 : 0);
