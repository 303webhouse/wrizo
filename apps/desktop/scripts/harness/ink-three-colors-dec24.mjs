// THREE COLORS IN THE INK TAB (STUDIO's Color Roll; Fable, Dec 24, next wave three, part 3). The roll is ink-three-colors-unit-dec24.mjs's; this is the die on the screen.
//   K1  beside New Swatch, a die that names itself; nothing is offered until it is pressed
//   K2  pressed: five sets of three colors, each set a button that shows its three; nothing is saved by looking
//   K3  a press on a set puts its three among her swatches; the same set is then quiet
//   K4  the die again gives another five; the × takes them away
//   K5  what she kept is still hers after a reload
// THE REAL APP. Run: node scripts/harness/ink-three-colors-dec24.mjs   (from apps/desktop; dist-web built)
import fs from 'node:fs';
process.env.WS_REORG = '1';
process.env.WS_ARBOR2 = 'default';
process.env.WS_MACHINA2 = 'default';
process.env.WS_FLUX3 = 'default';
const { withHarness } = await import('../runtime-verify.mjs');
const { presser } = await import('./visual-ink/press.mjs');
const THEMES = ['machina', 'flux', 'plateau'];
const PAGE = fs.readFileSync(new URL('./visual-ink/page.js', import.meta.url), 'utf8');
const PAGE3 = fs.readFileSync(new URL('./visual-ink/page-1a3.js', import.meta.url), 'utf8');
const checks = [];
let theme = '';
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  [${theme}] ${name}${detail ? `  [${typeof detail === 'string' ? detail : JSON.stringify(detail)}]` : ''}`); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const run = (app, js) => app.evalJs(`(async () => { ${js} })()`);

await withHarness(async (app) => {
  for (theme of THEMES) {
    const { press: tap, unreached } = presser(app, sleep);
    await app.goto('/');
    await app.evalJs("localStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1')");
    await app.reload();
    await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk before fixture' });
    await app.emulateDpr(1, 1366, 768);
    await app.evalJs(PAGE); await app.evalJs(PAGE3);
    await run(app, `const id = await window.__vi3.buildPage(${JSON.stringify(theme)}, 'A page.'); await window.__vi.sleep(1500); return id;`);
    const worn = await app.evalJs("document.documentElement.getAttribute('data-theme')");
    ok('T the page wears the theme asked for', worn === theme, { worn });
    await run(app, 'await window.__vi3.inkOnPaper(); await window.__vi.sleep(600);');
    const openColour = async () => {
      if (await app.evalJs("document.querySelector('.wz-ink-studio')?.getAttribute('aria-expanded') !== 'true'")) await tap('.wz-ink-studio', 500);
      if (await app.evalJs("document.querySelector('[data-ink-row=\"colour\"]')?.getAttribute('aria-expanded') !== 'true'")) await tap('[data-ink-row="colour"]', 600);
    };
    const mine = () => run(app, "return [...document.querySelectorAll('[data-ink-chips=\"mine\"] [data-chip]')].map((e) => e.getAttribute('data-chip'));");
    const sets = () => run(app, "return [...document.querySelectorAll('[data-three-set]')].map((e) => ({ set: e.getAttribute('data-three-set').split(' '), shown: e.querySelectorAll('span').length, name: e.getAttribute('aria-label'), quiet: e.disabled }));");
    const shelf = () => run(app, "window.wrizoFlushNow(); await new Promise((r) => setTimeout(r, 200)); const e = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => (x.boxes || []).some((b) => b.kind === 'board-meta' && b.systemKind === 'shelf')); const m = e?.boxes.find((b) => b.kind === 'board-meta'); return ((m && m.inkSwatches) || []).filter((s) => !s.gone).map((s) => s.hex);");
    await openColour();
    const die = await run(app, "const d = document.querySelector('[data-mine-three]'), a = document.querySelector('[data-mine-add]'); if (!d || !a) return null; const x = d.getBoundingClientRect(), y = a.getBoundingClientRect(); return { name: d.getAttribute('aria-label'), tip: d.getAttribute('data-tip'), words: d.textContent.trim(), near: Math.abs(x.top - y.top) < 40 };");
    const none = await sets();
    ok('K1 beside New Swatch, a die that names itself; nothing offered until it is pressed', die?.name === 'Three Colors' && die.tip === 'Three Colors' && !die.words && die.near && none.length === 0, { die, none: none.length });
    await tap('[data-mine-three]');
    const five = await sets();
    ok('K2 five sets of three, each showing its three, and looking saves nothing', five.length === 5 && five.every((s) => s.set.length === 3 && s.shown === 3 && s.name.startsWith('Add These Three') && !s.quiet) && (await shelf()).length === 0, five);
    await tap('[data-three-set]:nth-of-type(1)');
    const got = await mine(), saved = await shelf(), after = await sets();
    ok('K3 a press on a set puts its three among her swatches, and that set is then quiet', JSON.stringify(got) === JSON.stringify(five[0].set) && JSON.stringify(saved) === JSON.stringify(five[0].set) && after[0].quiet && !after[1].quiet, { got, saved, set: five[0].set });
    await tap('[data-mine-three]');
    const more = await sets();
    await tap('[data-three-shut]');
    ok('K4 the die again gives another five, and the × takes them away', more.length === 5 && JSON.stringify(more.map((s) => s.set)) !== JSON.stringify(five.map((s) => s.set)) && (await sets()).length === 0, { more: more.length });
    await app.reload();
    await app.waitFor("!!window.wrizoFlushNow", { label: 'after reload' });
    ok('K5 what she kept is still hers after a reload', JSON.stringify(await shelf()) === JSON.stringify(five[0].set), await shelf());
    ok('R every press landed on a control she can see and reach', unreached.length === 0, unreached);
  }
});

const failed = checks.filter((c) => !c.pass).length;
console.log(`\nINK-THREE-COLORS-DEC24 VERIFY: ${failed ? `FAIL - ${failed}/${checks.length} failed` : `PASS - ${checks.length}/${checks.length}`}`);
process.exit(failed ? 1 : 0);
