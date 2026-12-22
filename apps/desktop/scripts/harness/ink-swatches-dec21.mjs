// THE INK TAB'S COLOUR ROW, I2a (Nick's Flux review, Dec 21; Fable 3:35, 3:39, 3:42 and 3:48 pm). Red first.
//   A  a loose Page (no Project): Palette (8) and Greys (8) stand under the four inks; Mine has the "+" and nothing else; Keep makes a swatch and it is kept on the SHELF (its board-meta box)
//   B  a Page in a Project: Mine starts empty (the Shelf's colour is not shown), and what she keeps is kept in the PROJECT (docSettings.swatches), the Shelf's untouched
//   C  "Bring in...": lists the other homes with swatches (the Shelf and the other Project, not this one), then all or some; the copies are this Project's own (new ids), the other home's list untouched
//   D  24 a home: at 24 the "+" says so in words and is off, and nothing is dropped
//   E  Remove this swatch: the chip goes, the list keeps a stamp (gone) so a later merge cannot bring it back
//   G  (Fable, Dec 21, 5:49 pm) under Mine two WORDED buttons side by side, "New Swatch" and "Import Swatches...", and no "+" chip; at 24 "New Swatch" is off and the "24 of 24" words stand with it (beside it, or the line under where the menu is narrow)
//   F  nothing built-in is saved: choosing a palette or grey colour writes no swatch anywhere; and what she kept is still there after a reload
// THE REAL APP, a real mouse. Run: node scripts/harness/ink-swatches-dec21.mjs   (from apps/desktop; dist-web built)
import fs from 'node:fs';
process.env.WS_REORG = '1';
process.env.WS_ARBOR2 = 'default';
process.env.WS_MACHINA2 = 'default';
process.env.WS_FLUX3 = 'default';
const { withHarness } = await import('../runtime-verify.mjs');
const THEMES = ['machina', 'flux', 'plateau'];
const PAGE = fs.readFileSync(new URL('./visual-ink/page.js', import.meta.url), 'utf8');
const PAGE3 = fs.readFileSync(new URL('./visual-ink/page-1a3.js', import.meta.url), 'utf8');
const checks = [];
let theme = '';
const ok = (called, pass, detail = '') => mark(`[${theme}] ${called}`, pass, detail);
const mark = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? `  [${typeof detail === 'string' ? detail : JSON.stringify(detail)}]` : ''}`); };
// a missing control is a RED check, not a crash: a page exception reads as null and the verdict line still prints
const run = (app, js) => app.evalJs(`(async () => { ${js} })()`).catch((e) => { console.log('  (page: ' + String(e.message).slice(0, 90) + ')'); return null; });
const WORDS = 'The coat stayed on the seat.';

await withHarness(async (app) => {
  for (theme of THEMES) {
    await app.goto('/');
    await app.evalJs("localStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1')");
    await app.reload();
    await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk before fixture' });
    await app.emulateDpr(1, 1366, 768);
    await app.evalJs(PAGE);
    await app.evalJs(PAGE3);
    const worn = await run(app, `window.wrizoTheme && window.wrizoTheme.set(${JSON.stringify(theme)}); await window.__vi.sleep(300); return document.documentElement.getAttribute('data-theme');`);
    ok('T the page wears the theme asked for', worn === theme, { worn });

    // two Projects, one with 24 swatches (D), made through the app's seams, then the Desk
    const made = (await run(app, `
      const p1 = window.wrizoCreateProject('Tidebreak'), p2 = window.wrizoCreateProject('Saltmarsh'), p3 = window.wrizoCreateProject('Full House');
      const many = Array.from({ length: 24 }, (_, i) => ({ id: 'f' + i, hex: '#' + (0x200000 + i * 4099).toString(16).toUpperCase().padStart(6, '0'), at: '2026-12-21T09:00:' + String(i).padStart(2, '0') + '.000Z' }));
      window.wrizoPatchProject(p3.id, { docSettings: { swatches: many } });
      return { p1: p1.id, p2: p2.id, p3: p3.id };`)) ?? {};
    const stored = () => run(app, `
      window.wrizoFlushNow && window.wrizoFlushNow(); await window.__vi.sleep(150);
      const projects = JSON.parse(localStorage.getItem('writer-studio-projects') || '[]');
      const entries = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]');
      const shelf = entries.find((e) => e.pageType === 'board' && (e.boxes || []).some((b) => b.kind === 'board-meta' && b.systemKind === 'shelf'));
      const meta = shelf && shelf.boxes.find((b) => b.kind === 'board-meta');
      const of = (id) => { const p = projects.find((x) => x.id === id); return (p && p.docSettings && p.docSettings.swatches) || []; };
      return { shelf: (meta && meta.inkSwatches) || [], p1: of(${JSON.stringify(made.p1)}), p2: of(${JSON.stringify(made.p2)}), p3: of(${JSON.stringify(made.p3)}) };`);
    const liveHexes = (list) => list.filter((s) => !s.gone).map((s) => s.hex).sort();
    const open = async (home) => {
      await run(app, `await window.__vi3.buildPage(${JSON.stringify(theme)}, ${JSON.stringify(WORDS)}, ${JSON.stringify(home)}); await window.__vi.sleep(900); await window.__vi3.inkOnPaper(); await window.__vi.sleep(500);
        const door = document.querySelector('.wz-ink-studio'); if (door && door.getAttribute('aria-expanded') !== 'true') { door.click(); await window.__vi.sleep(300); }
        const row = document.querySelector('[data-ink-row="colour"]'); if (row && row.getAttribute('aria-expanded') !== 'true') { row.click(); await window.__vi.sleep(400); }`);
    };
    const view = () => run(app, `const q = (s) => [...document.querySelectorAll(s)]; return {
      palette: q('[data-ink-chips="palette"] [data-chip]').length, greys: q('[data-ink-chips="greys"] [data-chip]').length,
      mine: q('[data-ink-chips="mine"] [data-chip]').map((e) => e.getAttribute('data-chip')), add: (() => { const b = document.querySelector('[data-mine-add]'); return b ? { off: b.disabled } : null; })(),
      full: (document.querySelector('[data-mine-full]') || {}).textContent || null, customOpen: !!document.querySelector('[data-colour-custom]'), keep: !!document.querySelector('[data-colour-keep]') };`);
    const press = (sel) => run(app, `const e = document.querySelector(${JSON.stringify(sel)}); if (!e) return false; e.click(); await window.__vi.sleep(450); return true;`);
    const keepColour = async (hex) => {
      await press('[data-mine-add]');
      await run(app, `const f = document.querySelector('.wz-ink-custom .reorg-colour-hex'); if (!f) return; f.focus(); Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(f, ${JSON.stringify(hex)}); f.dispatchEvent(new Event('input', { bubbles: true })); await window.__vi.sleep(250);`);
      await press('[data-colour-keep]');
    };

    // ---- A: a loose Page -> the Shelf
    await open(null);
    const a1 = (await view()) ?? { mine: [] };
    ok('A1: a loose Page: Palette has 8 colours and Greys 8, Mine has no swatch and a New Swatch door that is on, and the old "Custom..." door is not there', a1.palette === 8 && a1.greys === 8 && a1.mine.length === 0 && !!a1.add && !a1.add.off, a1);
    await keepColour('#12AB34');
    const a2 = (await view()) ?? { mine: [] };
    ok('A2: Keep makes a swatch in Mine and it is the colour in her hand', a2.mine.join() === '#12AB34' && (await run(app, "return document.querySelector('[data-ink-chips=\"mine\"] [data-chip=\"#12AB34\"]')?.getAttribute('aria-checked');")) === 'true', a2);
    const a3 = await stored() ?? { shelf: [], p1: [], p2: [], p3: [] };
    ok('A3: a Page with no Project keeps it on the SHELF (its board-meta box), and no Project holds a swatch', liveHexes(a3.shelf).join() === '#12AB34' && a3.p1.length === 0 && a3.p2.length === 0, a3);
    await press('[data-ink-chips="palette"] [data-chip]');
    await press('[data-ink-chips="greys"] [data-chip]');
    const a4 = (await stored()) ?? { shelf: [], p1: [], p2: [], p3: [] };
    ok('F1: choosing a palette or a grey colour saves nothing: the Shelf still holds the one swatch, and no Project holds any', liveHexes(a4.shelf).join() === '#12AB34' && a4.p1.length === 0 && a4.p2.length === 0, a4);

    const doors = () => run(app, `const q = (s) => document.querySelector(s); const r = (e) => { if (!e) return null; const b = e.getBoundingClientRect(); return { t: Math.round(b.top), l: Math.round(b.left), w: Math.round(b.width) }; };
      const a = q('[data-mine-add]'), b = q('[data-mine-bring]'), n = q('[data-mine-full]');
      return { add: a && a.textContent.trim(), bring: b && b.textContent.trim(), plus: !!q('.wz-ink-chip-add') || [...document.querySelectorAll('[data-ink-chips=mine] button')].some((x) => x.textContent.trim() === '+'), ra: r(a), rb: r(b), rn: r(n), off: !!(a && a.disabled), note: n && n.textContent.trim() };`);
    const g1 = (await doors()) ?? {};
    ok('G1: under Mine two worded buttons side by side, "New Swatch" and "Import Swatches...", the same row (tops within 4 px), and no "+" chip', g1.add === 'New Swatch' && g1.bring === 'Import Swatches…' && g1.plus === false && !!g1.ra && !!g1.rb && Math.abs(g1.ra.t - g1.rb.t) <= 4 && g1.rb.l > g1.ra.l, g1);

    // ---- B: a Page in a Project -> the Project
    await open({ projectId: made.p1, source: 'page', origin: 'project' });
    const b1 = (await view()) ?? { mine: [] };
    ok('B1: a Page in a Project: Mine starts empty (the Shelf\'s colour is not shown here)', b1.mine.length === 0 && b1.palette === 8, b1);
    await keepColour('#AA1111');
    await keepColour('#2222BB');
    const b2 = (await stored()) ?? { shelf: [], p1: [], p2: [], p3: [] };
    ok('B2: what she keeps is kept in the PROJECT (docSettings.swatches), the Shelf\'s list as it was', liveHexes(b2.p1).join() === '#2222BB,#AA1111' && liveHexes(b2.shelf).join() === '#12AB34' && b2.p2.length === 0, b2);

    // ---- C: bring in
    await open({ projectId: made.p2, source: 'page', origin: 'project' });
    await press('[data-mine-bring]');
    const c1 = (await run(app, "return [...document.querySelectorAll('[data-bring-home]')].map((b) => b.textContent.replace(/\\s+/g, ' ').trim());")) ?? [];
    ok('C1: "Bring in..." lists every OTHER home that has swatches (the Shelf and the two other Projects, with their counts), and not this Project', c1.length === 3 && c1.some((t) => /Tidebreak\s*2/.test(t)) && c1.some((t) => /Full House\s*24/.test(t)) && c1.some((t) => /Shelf\s*1/.test(t)) && !c1.some((t) => /Saltmarsh/.test(t)), c1);
    // H2 (Fable, Dec 22): opening New Swatch closes Import, and opening Import closes New Swatch
    await press('[data-mine-add]');
    const h2a = (await run(app, "return { bring: !!document.querySelector('[data-mine-bring-panel]'), hex: !!document.querySelector('[data-colour-custom-row]') };")) ?? {};
    await press('[data-mine-bring]');
    const h2b = (await run(app, "return { bring: !!document.querySelector('[data-mine-bring-panel]'), hex: !!document.querySelector('[data-colour-custom-row]') };")) ?? {};
    ok('H2: opening New Swatch closes Import, and opening Import closes New Swatch (one at a time)', h2a.bring === false && h2a.hex === true && h2b.bring === true && h2b.hex === false, { h2a, h2b });
    await run(app, "[...document.querySelectorAll('[data-bring-home]')].find((b) => /Tidebreak/.test(b.textContent)).click(); await window.__vi.sleep(450);");
    await press('[data-bring-chip="#AA1111"]');
    // H1 (Fable, Dec 22): one set of words: the door says Import Swatches..., so inside it is Import All and Import
    const h1 = (await run(app, "const q = (s) => (document.querySelector(s) || {}).textContent || ''; return { door: q('[data-mine-bring]'), all: q('[data-bring-all]'), these: q('[data-bring-these]') };")) ?? {};
    ok('H1: one set of words: the door says "Import Swatches...", and inside it the buttons say "Import All" and "Import"', h1.door === 'Import Swatches…' && h1.all === 'Import All' && h1.these === 'Import', h1);
    await press('[data-bring-these]');
    const c2 = (await stored()) ?? { shelf: [], p1: [], p2: [], p3: [] };
    const c2view = (await view()) ?? { mine: [] };
    ok('C2: "Bring in" with one chosen brings that one: this Project has it, with an id of its own, and the other Project\'s list is as it was', c2.p2.length === 1 && c2.p2[0].hex === '#AA1111' && !c2.p1.some((s) => s.id === c2.p2[0].id) && liveHexes(c2.p1).join() === '#2222BB,#AA1111' && c2view.mine.join() === '#AA1111', { p1: c2.p1.length, p2: c2.p2, mine: c2view.mine });
    await press('[data-mine-bring]');
    await run(app, "[...document.querySelectorAll('[data-bring-home]')].find((b) => /Shelf/.test(b.textContent)).click(); await window.__vi.sleep(450);");
    await press('[data-bring-all]');
    const c3 = (await stored()) ?? { shelf: [], p1: [], p2: [], p3: [] };
    ok('C3: "Bring in all" from the Shelf brings its colour in as this Project\'s own; the Shelf and the other Project are as they were', liveHexes(c3.p2).join() === '#12AB34,#AA1111' && liveHexes(c3.shelf).join() === '#12AB34' && liveHexes(c3.p1).join() === '#2222BB,#AA1111', c3);

    // ---- D: 24 a home
    await open({ projectId: made.p3, source: 'page', origin: 'project' });
    const d1 = (await view()) ?? { mine: [] };
    ok('D1: with 24 swatches "New Swatch" is off and says so in words, and all 24 are shown', d1.mine.length === 24 && !!d1.add && d1.add.off === true && d1.full === '24 of 24. Remove one to add another.', d1);
    const g2 = (await doors()) ?? {};
    // the words are 190-260 px wide and the menu at 1366 has no room for them on the buttons' row (no width is stepped up for it): there they wrap to the line directly under, left-aligned with the first button; where the menu has room they stand beside it. Either way: in the doors' own group, one line away at most.
    ok('G2: at 24 the "24 of 24" words stand in the buttons\' own group (beside the off button, or on the line directly under it where the menu has no room), and Import Swatches... is still on', g2.off === true && !!g2.rn && !!g2.ra && g2.rn.t - g2.ra.t >= -6 && g2.rn.t - g2.ra.t <= 34 && g2.rn.l >= g2.ra.l && g2.bring === 'Import Swatches…', g2);

    // ---- E: remove
    await press('[data-ink-chips="mine"] [data-chip]');
    const h1r = (await run(app, "return (document.querySelector('[data-mine-remove]') || {}).textContent || '';")) ?? '';
    ok('H1b: the remove button says "Remove Swatch"', h1r === 'Remove Swatch', h1r);
    await press('[data-mine-remove]');
    const e1 = (await stored()) ?? { shelf: [], p1: [], p2: [], p3: [] };
    const e1view = (await view()) ?? { mine: [] };
    ok('E1: Remove this swatch: the chip goes, the list keeps a stamp for it (gone), 23 stand, New Swatch is on again', e1view.mine.length === 23 && e1.p3.length === 24 && e1.p3.filter((s) => s.gone).length === 1 && !!e1view.add && !e1view.add.off && e1view.full === null, { mine: e1view.mine.length, stored: e1.p3.length, gone: e1.p3.filter((s) => s.gone).length, add: e1view.add });

    // ---- F: it is there after a reload
    await app.reload();
    await app.goto('/');   // the app resumes the page she was on: leave it, so a flush handler is not what hydrates the check
    await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk after reload' });
    await app.evalJs(PAGE);
    await app.evalJs(PAGE3);
    await open({ projectId: made.p1, source: 'page', origin: 'project' });
    const f2 = (await view()) ?? { mine: [] };
    ok('F2: after a reload the Project\'s own swatches are there (Mine in the Project she is in), nothing else', f2.mine.slice().sort().join() === '#2222BB,#AA1111', f2);
  }
});

const failed = checks.filter((c) => !c.pass).length;
console.log(`\nINK-SWATCHES-DEC21 VERIFY: ${failed ? `FAIL - ${failed}/${checks.length} failed` : `PASS - ${checks.length}/${checks.length}`}`);
process.exit(failed ? 1 : 0);
