# Parked whole: board-help-tab-dec4.mjs (NOMAD, Dec 25, 2026)

RETIRED, NOT DELETED. Every line of it asked where the "?" stood on the tab row of a Board's Back menu. By Nick's menu drawing, live with L120, that menu has no tab row and no "?": two squares on the Board's right, Bring In and Feedback, are its tabs.
What holds now is `board-frame-dec25.mjs` B3 ("no tab row, no "?" and no dot at the head") and `fix-board-notes-dec22.mjs` B1 and B2 [successor]. The file as it stood, VERBATIM:

```js
// THE "?" STANDS OUTSIDE THE SOURCES TAB ON A BOARD (FIX's Machina sweep, Dec 4, finding 2: "the '?' lies inside the right end of the 'Sources' tab's box";
// Fable 4:03 am: POLISH's, a small one).
//
// Machina, Flux and Arbor (theme id plateau) as they are live, seams only: a Board with two Cards, its Back menu opened by a real pointer, at 1366x768,
// 1920x1080 and 2560x1440.
//
// P0  each theme is worn and the Board's Back is open with its tab row at every size
// O-<theme>  no "?" in the Back menu touches any tab's box, at all three sizes
// R-<theme>  Machina and Flux: the "?" is reached by a real pointer and opens its note; a real press near the Sources tab's right end chooses Sources
// G-<theme>  the "?" stays inside the menu, on the tabs' own line
// B-Flux  the "?" is filled, so the wiring line that runs behind the tabs does not strike through it (the first pictures showed it did)
// MUT  with the room for it taken away again, O's reading goes red
// INFO  every reading
//
// Run: node apps/desktop/scripts/harness/board-help-tab-dec4.mjs   (Actions, or a box turn)
// READS BOTH ROOMS (Fable, Dec 4: the harness pins Arbor's and Machina's room to night; this file runs whole by night, then whole by day, each read back).
import { bothRooms } from './helpers/both-rooms.mjs';
await bothRooms(import.meta.url);
process.env.WS_MACHINA2 = 'default';
process.env.WS_ARBOR2 = 'default';
process.env.WS_FLUX3 = 'default';
process.env.WS_REORG = '1';
process.env.WS_PLACE = '1';
const { withHarness } = await import('../runtime-verify.mjs');

const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const SIZES = [[1366, 768], [1920, 1080], [2560, 1440]];
const THEMES = [['machina', 'Machina'], ['flux', 'Flux'], ['plateau', 'Arbor']];
const READ = `(() => {
  const box = (e) => { if (!e) return null; const r = e.getBoundingClientRect(); return r.width && r.height ? { x: Math.round(r.left * 10) / 10, y: Math.round(r.top * 10) / 10, w: Math.round(r.width * 10) / 10, h: Math.round(r.height * 10) / 10 } : null; };
  const menu = document.querySelector('.wz-tutor-panel');   // two elements wear .wz-tutor-zone (the grip's and the panel's): ask for the panel itself
  const tabs = [...document.querySelectorAll('.wz-drawer-tab[id^="wz-tutor-tab-"]')].map((t) => ({ id: t.id, text: (t.textContent || '').trim(), on: t.getAttribute('aria-selected') === 'true', box: box(t) })).filter((t) => t.box);
  const helps = menu ? [...menu.querySelectorAll('.wz-drawer-tabnotes .wz-help')].map(box).filter(Boolean) : [];
  const allHelps = menu ? [...menu.querySelectorAll('.wz-help, .wz-drawer-note-btn')].map(box).filter(Boolean) : [];
  return { theme: document.documentElement.getAttribute('data-theme'), open: document.querySelector('.wz-tutor-panel')?.getAttribute('data-open'), tabs, helps, allHelps, fill: menu && menu.querySelector('.wz-drawer-tabnotes .wz-help') ? getComputedStyle(menu.querySelector('.wz-drawer-tabnotes .wz-help')).backgroundColor : null, bar: box(menu?.querySelector('.wz-drawer-tabbar')), vw: window.innerWidth };
})()`;
const touches = (a, b) => a.x < b.x + b.w - 0.5 && b.x < a.x + a.w - 0.5 && a.y < b.y + b.h - 0.5 && b.y < a.y + a.h - 0.5;
const clear = (r) => !!r && r.tabs.length > 1 && r.allHelps.every((h) => r.tabs.every((t) => !touches(h, t.box)));
const press = async (app, x, y) => { await app.mouseMove(x, y); await app.mouseDown(x, y); await app.mouseUp(x, y); await sleep(500); };
const hit = (app, x, y) => app.evalJs(`(() => { const e = document.elementFromPoint(${x}, ${y}); return e ? (e.closest('.wz-help') ? 'help' : e.closest('.wz-drawer-tab')?.id || e.className) : null; })()`);

const read = {};
const pressed = {};
let mutant = null;
try {
  await withHarness(async (app) => {
    await app.emulateDpr(1, 1366, 768);
    await app.goto('/');
    await app.evalJs("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); null");
    await app.reload();
    await app.waitFor('!!window.wrizoCreateJournalPage && !!window.wrizoTheme', { label: 'the seams', timeout: 20000 });
    await app.evalJs(`(() => { const W = window; W.wrizoCreateJournalPage({ id: 'bh-b', text: 'Plot board', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'loose', pageType: 'board', boxes: [{ id: 'c1', kind: 'text', text: 'Alpha', x: 0.02, y: 0.05, w: 0.22, h: 0.12, z: 0 }, { id: 'c2', kind: 'text', text: 'The flood', x: 0.35, y: 0.3, w: 0.22, h: 0.12, z: 1 }] }); W.wrizoFlushNow(); return true; })()`);
    for (const [theme] of THEMES) {
      for (const [w, h] of SIZES) {
        const key = `${theme}-${w}`;
        await app.emulateDpr(1, w, h);
        await app.evalJs(`window.wrizoTheme.set('${theme}'); localStorage.setItem('wrizo-theme', '${theme}'); history.replaceState(null, '', '/?reorg=1#/page/bh-b'); null`);
        await app.reload();
        await app.waitFor("!!document.querySelector('.board-canvas') && !!document.querySelector('.wz-tutor-grip') && !document.querySelector('.wz-splash')", { label: key, timeout: 20000 }).catch(() => {});
        await app.evalJs('document.fonts && document.fonts.ready.then(() => true)');
        await sleep(1500);
        const isOpen = await app.evalJs("document.querySelector('.wz-tutor-panel')?.getAttribute('data-open') === 'true'");
        if (!isOpen) {
          const g = await app.evalJs("(() => { const e = document.querySelector('.wz-tutor-grip'); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()");
          if (g) { await press(app, g.x, g.y); await sleep(1200); await app.mouseMove(2, 2); await sleep(300); }
        }
        read[key] = await app.evalJs(READ);
        console.log(`INFO  ${key} ${JSON.stringify(read[key])}`);
        const r = read[key];
        const sources = r.tabs.find((t) => t.id.endsWith('-tab-links'));
        const help = r.helps[0];
        if (theme !== 'plateau' && sources && help) {
          const hx = help.x + help.w / 2, hy = help.y + help.h / 2, tx = sources.box.x + sources.box.w - 4, ty = sources.box.y + sources.box.h / 2;
          const out = { helpHit: await hit(app, hx, hy), tabHit: await hit(app, tx, ty) };
          await press(app, hx, hy);
          out.note = await app.evalJs("(document.querySelector('.wz-help-pop')?.textContent || '').trim().slice(0, 60)");
          await press(app, hx, hy);
          await press(app, tx, ty);
          out.chosen = await app.evalJs("document.querySelector('.wz-drawer-tab[id^=\"wz-tutor-tab-\"][aria-selected=\"true\"]')?.id || null");
          out.after = await app.evalJs(READ);
          pressed[key] = out;
          console.log(`INFO  ${key} pressed ${JSON.stringify({ helpHit: out.helpHit, tabHit: out.tabHit, note: out.note, chosen: out.chosen })}`);
          if (!mutant) {
            await app.evalJs("(() => { const s = document.createElement('style'); s.id = 'bh-mut'; s.textContent = '.wz-tutor-panel .wz-drawer-tabbar > .wz-drawer-tabs{ margin-right:0 !important; }'; document.head.appendChild(s); return true; })()");
            await sleep(200);
            mutant = await app.evalJs(READ);
            await app.evalJs("document.getElementById('bh-mut')?.remove(); null");
          }
        }
      }
    }
  });
} catch (err) { ok('the run reached its end', false, String((err && err.stack) || err).split('\n').slice(0, 3).join(' | ')); }

const all = Object.entries(read);
ok(`P0 each theme is worn and the Board's Back is open with its tabs at every size (${all.filter(([, r]) => r && r.tabs.length > 1).length}/9)`, all.length === 9 && all.every(([k, r]) => r && r.theme === k.split('-')[0] && r.open === 'true' && r.tabs.length > 1), all.map(([k, r]) => [k, r && r.theme, r && r.open, r && r.tabs.length]));
for (const [theme, name] of THEMES) {
  const rs = SIZES.map(([w]) => [w, read[`${theme}-${w}`], pressed[`${theme}-${w}`]]);
  ok(`O-${name} no "?" touches a tab's box, at 1366, 1920 and 2560`, rs.every(([, r, p]) => clear(r) && (!p || clear(p.after))), rs.map(([w, r]) => [w, r && r.allHelps, r && r.tabs.map((t) => [t.text, t.box])]));
  if (theme === 'plateau') continue;
  ok(`R-${name} a real pointer reaches the "?" and opens its note, and a press near the Sources tab's right end chooses Sources`, rs.every(([, , p]) => p && p.helpHit === 'help' && p.note.length > 10 && p.tabHit === 'wz-tutor-tab-links' && p.chosen === 'wz-tutor-tab-links'), rs.map(([w, , p]) => [w, p && [p.helpHit, p.tabHit, p.note, p.chosen]]));
  ok(`G-${name} the "?" stays inside the menu, on the tabs' own line`, rs.every(([, r]) => r && r.bar && r.helps.length === 1 && r.helps[0].x >= r.bar.x && r.helps[0].x + r.helps[0].w <= r.bar.x + r.bar.w + 0.5 && r.tabs.every((t) => Math.abs((r.helps[0].y + r.helps[0].h / 2) - (t.box.y + t.box.h / 2)) <= 3)), rs.map(([w, r]) => [w, r && r.helps, r && r.bar]));
}
ok('B-Flux the "?" is filled over the wiring line, at all three sizes', SIZES.every(([w]) => /^rgb\(/.test(read[`flux-${w}`]?.fill || '')), SIZES.map(([w]) => [w, read[`flux-${w}`]?.fill]));
ok('MUT with the room for it taken away again, the "?" reads inside a tab', !!mutant && !clear(mutant), mutant && { helps: mutant.helps, tabs: mutant.tabs.map((t) => [t.text, t.box]) });

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'} ${c.name}${c.pass ? '' : '\n     ' + String(c.detail).slice(0, 900)}`);
const EXPECTED = 10;
const pass = checks.length === EXPECTED && checks.every((c) => c.pass);
console.log(pass ? `\nBOARD-HELP-TAB-DEC4 VERIFY: PASS (${checks.length} checks)` : `\nBOARD-HELP-TAB-DEC4 VERIFY: FAIL - ${checks.filter((c) => !c.pass).length}/${checks.length} failed${checks.length === EXPECTED ? '' : ` (expected ${EXPECTED} checks)`}`);
process.exit(pass ? 0 : 1);
```
