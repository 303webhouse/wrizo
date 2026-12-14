// THE OPENED RAIL MENU'S THREE DESIGNS RIDE BEHIND A SWITCH (VISUAL-B; Fable, Dec 13, 12:52 pm: "make visual/69-rail-menu-options (?railmenu=a|b|c) fit for a train: with no switch the menu is today's, pixel for pixel,
// and a check says so; ... cover Settings and Projects as well as Pages and Boards").
// The switch is the URL's ?railmenu=a|b|c, read once at load by reorg/ReorgRail.tsx, which sets data-rail-menu on the page; styles/49-rail-menu-options.css dresses the menu by it.
// How "today's" is read: the new sheet's own rules (every rule that carries the marker --rail-menu-options, so a rule that lost its switch is still taken out and its leak is seen) are taken out of the page's styles and put back, so the SAME page is read with and without them.
//   S0  the sheet's rules are found (so a later "nothing differs" cannot be a blind spot)
//   S1  no switch: the page has no data-rail-menu, and for Pages, Boards, Projects and Settings the opened menu, its head and everything inside it read the same with the rules in as with them out
//   S2  no switch, same four menus: the menu's own box, drawn alone, is the same picture with the rules in and out (pixel for pixel)
//   S3  a switch that is not a, b or c (?railmenu=z, ?railmenu=) sets nothing and the menu is today's
//   S4  CONTROL, each of a, b, c: the page wears it, and the menu reads DIFFERENT with the rules in than out (so S1 and S2 can see a change when there is one)
//   S5  CONTROL: a doctored copy of today's page, the menu given a 4px edge by hand with no switch, reads different from the rules-out page (the comparison itself can go red)
// Read live in Arbor (plateau), Flux and Machina on the redesign (?reorg=1) at 1366 x 768. Run on Actions (never on the box without a grant):  node apps/desktop/scripts/harness/rail-menu-switch-dec13.mjs
import { withHarness } from '../runtime-verify.mjs';

const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const THEMES = [['plateau', 'Arbor'], ['flux', 'Flux'], ['machina', 'Machina']];
const DOORS = [['reorg-docs', 'Pages'], ['plan', 'Boards'], ['reorg-projects', 'Projects'], ['settings', 'Settings']];
const door = (id) => `[data-reorg-rail] [data-category="${id}"]`;
const click = (app, sel) => app.evalJs(`(() => { const b = document.querySelector(${JSON.stringify(sel)}); if (!b) return false; b.click(); return true; })()`);

// the sheet's rules out of the page, and back (by their place, so the order the cascade sees is the order it had)
const RULES_OUT = `(() => { const held = []; for (const sheet of [...document.styleSheets]) { let rules; try { rules = sheet.cssRules; } catch { continue; }
  for (let i = rules.length - 1; i >= 0; i -= 1) { const r = rules[i]; if (r.selectorText && r.cssText.includes('--rail-menu-options')) { held.push({ sheet: [...document.styleSheets].indexOf(sheet), at: i, text: r.cssText }); sheet.deleteRule(i); } } }
  window.__heldRailMenu = held.reverse(); return held.length; })()`;
const RULES_BACK = `(() => { const held = window.__heldRailMenu || []; for (const h of held) document.styleSheets[h.sheet].insertRule(h.text, h.at); window.__heldRailMenu = []; return held.length; })()`;
// the opened menu, its head and every element inside it: a long string of what is drawn
const PROPS = ['display', 'position', 'width', 'height', 'padding-left', 'padding-top', 'padding-right', 'padding-bottom', 'margin-left', 'margin-top', 'border-top-width', 'border-right-width', 'border-bottom-width', 'border-left-width',
  'border-top-style', 'border-right-style', 'border-bottom-style', 'border-left-style', 'border-top-color', 'border-right-color', 'border-bottom-color', 'border-left-color', 'border-top-left-radius', 'border-bottom-right-radius',
  'box-shadow', 'background-color', 'background-image', 'color', 'opacity', 'font-size', 'font-weight', 'text-transform', 'letter-spacing'];
const READ = `(() => { const p = document.querySelector('.wz-cascade-panel[data-category]'); if (!p) return null; const all = [p, ...p.querySelectorAll('*')].slice(0, 500); const props = ${JSON.stringify(PROPS)};
  return { n: all.length, text: all.map((e) => String(e.getAttribute('class')).split(' ')[0] + '|' + props.map((q) => getComputedStyle(e).getPropertyValue(q)).join(';')).join('\\n') }; })()`;
const BOX = "(() => { const p = document.querySelector('.wz-cascade-panel[data-category]'); if (!p) return null; const r = p.getBoundingClientRect(); return { x: Math.floor(r.left), y: Math.floor(r.top), width: Math.ceil(r.width), height: Math.ceil(r.height) }; })()";
const DIFF = (a, b) => { if (!a || !b) return ['missing']; if (a.n !== b.n) return [`count ${a.n} vs ${b.n}`]; const x = a.text.split('\n'), y = b.text.split('\n'); const out = []; for (let i = 0; i < x.length; i += 1) if (x[i] !== y[i]) out.push(`${x[i].split('|')[0]}#${i}`); return out; };
const picture = async (app) => { const box = await app.evalJs(BOX); if (!box) return null; return (await app.cdp('Page.captureScreenshot', { format: 'png', clip: { ...box, scale: 1 } })).data; };

async function load(app, theme, query) {
  await app.evalJs(`window.wrizoTheme.set('${theme}'); history.replaceState(null, '', '/?reorg=1${query}#/page/sw-a'); null`);
  await app.reload();
  await app.waitFor("!!document.querySelector('[data-reorg-rail]')", { label: 'the rail', timeout: 20000 }).catch(() => {});
  await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 }).catch(() => {});
  await sleep(1000);
}
async function openMenu(app, id) {
  await click(app, door(id));
  await app.waitFor("!!document.querySelector('.wz-cascade-panel[data-category][data-visible=\"true\"]')", { label: 'the menu open', timeout: 8000 }).catch(() => {});
  await sleep(1100);
  await app.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 900, y: 640, button: 'none', pointerType: 'mouse' }); await sleep(450);
}
const closeMenu = async (app, id) => { await click(app, door(id)); await sleep(700); };

await withHarness(async (app) => {
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await app.evalJs("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); null");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk' });
  await app.evalJs(`(() => {
    const W = window;
    const d = W.wrizoCreateDrawer('Grants');
    const p = W.wrizoCreateProject('Budget'); W.wrizoSetProjectDrawer(p.id, d.id);
    const q = W.wrizoCreateProject('Field notes'); W.wrizoSetProjectDrawer(q.id, d.id);
    W.wrizoCreateJournalPage({ id: 'sw-a', text: 'A project page.', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'project', projectId: p.id, orderIndex: 0 });
    W.wrizoCreateJournalPage({ id: 'sw-b', text: 'Another.', createdAt: '2026-04-02T00:00:00.000Z', source: 'page', origin: 'project', projectId: q.id, orderIndex: 0 });
    W.wrizoFlushNow();
    return true;
  })()`);

  for (const [theme, name] of THEMES) {
    // ---- no switch: today's page, the four menus
    await load(app, theme, '');
    const attr0 = await app.evalJs("document.documentElement.getAttribute('data-rail-menu')");
    const held = await app.evalJs(RULES_OUT); await app.evalJs(RULES_BACK);
    ok(`S0 [${name}]: the sheet's rules are found (6 or more), so "nothing differs" below is a reading and not a blind spot`, held >= 6, { held });
    ok(`S1a [${name}]: with no switch the page wears no data-rail-menu`, attr0 === null, { attr0 });
    for (const [id, word] of DOORS) {
      await openMenu(app, id);
      const here = await app.evalJs(READ);
      const box = await app.evalJs(BOX);
      const picIn = await picture(app);
      await app.evalJs(RULES_OUT); await sleep(350);
      const bare = await app.evalJs(READ);
      const picOut = await picture(app);
      await app.evalJs(RULES_BACK); await sleep(250);
      const diff = DIFF(here, bare);
      ok(`S1 [${name}] [${word}]: no switch, the opened menu and all ${here?.n ?? 0} things in it read the same with the new rules in as out`, !!here && here.n >= 5 && diff.length === 0, { n: here?.n, diff: diff.slice(0, 6) });
      ok(`S2 [${name}] [${word}]: no switch, the menu's own box is the same picture with the new rules in as out`, !!picIn && !!picOut && picIn === picOut && !!box && box.width > 150 && box.height > 100, { same: picIn === picOut, box, inLen: picIn?.length, outLen: picOut?.length });
      await closeMenu(app, id);
    }

    // ---- S5 control: the comparison can go red (a hand-made leak with no switch)
    await openMenu(app, 'reorg-docs');
    const clean = await app.evalJs(READ);
    await app.evalJs("(() => { const s = document.createElement('style'); s.id = 'mut'; s.textContent = \".wz-cascade-panel[data-category]{ box-shadow: inset 4px 0 0 #f0f !important; }\"; document.head.appendChild(s); return true; })()");
    await sleep(350);
    const leaked = await app.evalJs(READ);
    await app.evalJs("document.getElementById('mut').remove(); null");
    ok(`S5 [${name}]: CONTROL, a hand-made 4px edge with no switch reads DIFFERENT from today's menu (the comparison can see a change)`, DIFF(clean, leaked).length > 0, { diff: DIFF(clean, leaked).slice(0, 3) });
    await closeMenu(app, 'reorg-docs');

    // ---- S3: a switch that is not a, b or c does nothing
    for (const q of ['&railmenu=z', '&railmenu=', '&railmenu=A ']) {
      await load(app, theme, q);
      const a = await app.evalJs("document.documentElement.getAttribute('data-rail-menu')");
      await openMenu(app, 'reorg-docs');
      const h = await app.evalJs(READ);
      await app.evalJs(RULES_OUT); await sleep(300);
      const b = await app.evalJs(READ); await app.evalJs(RULES_BACK);
      ok(`S3 [${name}] [${JSON.stringify(q)}]: not a, b or c: nothing set, and the menu is today's`, a === null && !!h && DIFF(h, b).length === 0, { a, diff: DIFF(h, b).slice(0, 4) });
    }

    // ---- S4 control: each real switch changes the menu (all four menus read for a, Pages and Settings for b, c)
    for (const v of ['a', 'b', 'c']) {
      await load(app, theme, `&railmenu=${v}`);
      const a = await app.evalJs("document.documentElement.getAttribute('data-rail-menu')");
      const rows = [];
      for (const [id, word] of (v === 'a' ? DOORS : [DOORS[0], DOORS[3]])) {
        await openMenu(app, id);
        const h = await app.evalJs(READ);
        await app.evalJs(RULES_OUT); await sleep(300);
        const b = await app.evalJs(READ); await app.evalJs(RULES_BACK); await sleep(200);
        rows.push([word, DIFF(h, b).length]);
        await closeMenu(app, id);
      }
      ok(`S4 [${name}] [${v}]: CONTROL, ?railmenu=${v} is worn by the page and changes the menu (${rows.map((r) => r[0]).join(', ')})`, a === v && rows.every((r) => r[1] > 0), { a, rows });
    }
  }
});

let bad = 0;
for (const c of checks) { console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  -- ${c.detail.slice(0, 700)}`}`); if (!c.pass) bad += 1; }
console.log(bad ? `\nRAIL-MENU-SWITCH-DEC13 VERIFY: FAIL - ${bad}/${checks.length} failed` : `\nRAIL-MENU-SWITCH-DEC13 VERIFY: PASS (${checks.length} checks)`);
process.exit(bad || !checks.length ? 1 : 0);
