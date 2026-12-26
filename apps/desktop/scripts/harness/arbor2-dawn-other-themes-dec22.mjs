// ARBOR'S DAWN AND DUSK STAY IN ARBOR (Fable, Dec 22, 10:45 am; Nick saw it at 6:52 am in Nomad, and Fable in Flux and Machina). `applyRoom` (arbor2/mount.tsx) writes the room's colours on <html> from 6:50 to 7:10,
// morning and evening, and it watches the room and a timer, never the theme: once Arbor has been open in a sitting it paints whatever theme she is in. Red first, with the clock held at 7:00:
//   T0  the precondition: in Arbor at 7:00 the fade is under way (colours are written on <html>), so the rest is not vacuous
//   T1  each theme reached by a switch from Arbor carries the same style on <html> as the same theme opened fresh (Flux, Machina, Nomad)
//   T2  she comes back to Arbor inside the fade: the colours are written again, and the room reads its dayness
// THE REAL APP. Run: node scripts/harness/arbor2-dawn-other-themes-dec22.mjs   (from apps/desktop; dist-web built)
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default' });
const { withHarness } = await import('../runtime-verify.mjs');
const run = (app, js) => app.evalJs(`(async () => { ${js} })()`).catch((e) => { console.log('  (page: ' + String(e.message).slice(0, 90) + ')'); return null; });
const checks = [];
const ok = (name, pass, got) => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  [${JSON.stringify(got).slice(0, 500)}]`}`); };
const THEMES = ['flux', 'machina', 'nomad'];   // Nomad added by name (Fable, Dec 22, 12:05 pm: Nick first saw it there)

await withHarness(async (app) => {
  // <html>'s own style: every declaration, sorted, so two pages compare by what they paint and not by the order it was written in
  const styleOf = () => run(app, "const s = document.documentElement.getAttribute('style') || ''; return s.split(';').map((x) => x.trim()).filter(Boolean).sort().join('; ');");
  const openIn = async (theme) => {
    await app.goto('/');
    await app.evalJs("localStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1')");
    await app.reload();
    await app.waitFor("!!document.querySelector('.wz-arrival') && !!window.wrizoTheme", { label: 'Desk', timeout: 30000 });
    await run(app, `window.wrizoTheme.set(${JSON.stringify(theme)}); await new Promise((r) => setTimeout(r, 300)); return null;`);
    await app.reload();
    await app.waitFor("!!document.querySelector('.wz-arrival') && !!window.wrizoTheme", { label: `Desk in ${theme}`, timeout: 30000 });
    await run(app, 'await new Promise((r) => setTimeout(r, 800)); return null;');
  };

  // each theme opened fresh: Arbor's room has never loaded, so <html> holds only what the theme itself sets
  const fresh = {};
  for (const t of THEMES) { await openIn(t); fresh[t] = await styleOf(); }

  // Arbor, with the clock held at 7:00 (the middle of the fade)
  await openIn('plateau');
  await app.waitFor("typeof window.arbor2Clock === 'function'", { label: 'the room', timeout: 30000 });
  const dayness = await run(app, "const d = window.arbor2Clock('07:00'); await new Promise((r) => setTimeout(r, 800)); return d;");
  const inArbor = await styleOf();
  const written = (inArbor || '').split(';').filter(Boolean).length;
  ok('T0: in Arbor at 7:00 the fade is under way: its colours are written on <html> (more than a few declarations, and the room is part way between night and day)', written > 3 && Number(dayness) > 0 && Number(dayness) < 1, { written, dayness });

  for (const t of THEMES) {
    await run(app, `window.wrizoTheme.set(${JSON.stringify(t)}); await new Promise((r) => setTimeout(r, 1500)); return null;`);
    const switched = await styleOf();
    // SUCCESSOR (two readings a moment apart: Nomad's own light, --nomad-land-lit, follows the clock and may differ by a hair; everything else is the same to the letter).
    //> ok(`T1: ${t} reached by a switch from Arbor at 7:00 carries the same style on <html> as ${t} opened fresh`, switched === fresh[t], { switched: (switched || '').slice(0, 220), fresh: (fresh[t] || '').slice(0, 220) });
    const same = (a, b) => { const m = (s) => new Map((s || '').split('; ').filter(Boolean).map((d) => [d.slice(0, d.indexOf(':')).trim(), d.slice(d.indexOf(':') + 1).trim()])); const x = m(a), y = m(b); return x.size === y.size && [...x].every(([k, v]) => y.has(k) && (v === y.get(k) || (k === '--nomad-land-lit' && Math.abs(parseFloat(v) - parseFloat(y.get(k))) <= 0.02))); };
    ok(`T1: ${t} reached by a switch from Arbor at 7:00 carries the same style on <html> as ${t} opened fresh`, same(switched, fresh[t]), { switched: (switched || '').slice(0, 220), fresh: (fresh[t] || '').slice(0, 220) });
    ok(`T1M (mutant) ${t}: one declaration more, as Arbor's dawn would leave, and T1's read goes red`, !same(switched + '; --wz-left-by-arbor: #000', fresh[t]), '');
    await run(app, "window.wrizoTheme.set('plateau'); await new Promise((r) => setTimeout(r, 1500)); return null;");
    const back = await styleOf();
    const d = await run(app, "return document.documentElement.getAttribute('data-arbor2-dayness');");
    ok(`T2: back in Arbor from ${t}, inside the fade, the colours are written again (as before she left)`, (back || '').split(';').filter(Boolean).length > 3 && Number(d) > 0 && Number(d) < 1, { written: (back || '').split(';').filter(Boolean).length, dayness: d });
  }
});

const failed = checks.filter((c) => !c.pass).length;
console.log(`\nARBOR2-DAWN-OTHER-THEMES-DEC22 VERIFY: ${failed ? `FAIL - ${failed}/${checks.length} failed` : `PASS - ${checks.length}/${checks.length}`}`);
process.exit(failed ? 1 : 0);
