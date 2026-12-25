// THE THEMES PANEL (Nick's Nov 30 review §7; themes-panel-v1.png and nov30-frames §3): below the themes and the page / room rows, DISTRACTION FREE with a box that
// lists what it turns off in this theme, then CUSTOMIZE, a fold closed until she opens it. THE REAL APP in each theme's own look, signed out, 1366x768, a Draft
// page, Arbor in its day room. Every row is pressed and what it names is looked for on the screen. Saved: users.prefs.themeCustom.<theme>, only what she changed.
// Run: node scripts/harness/themes-panel.mjs   (from apps/desktop, dist-web built)
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_FLOURISH: '1', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? `  [${typeof detail === 'string' ? detail : JSON.stringify(detail)}]` : ''}`); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
const THEMES = [
  { id: 'plateau', name: 'Arbor', query: '?arbor2room=day', rows: ['pergolaShadow', 'leaves', 'rhizome'], first: 'Rhizome' },
  { id: 'flux', name: 'Flux', query: '', rows: ['glitch', 'flicker', 'tears', 'ground', 'hologram', 'grid'], first: 'Glitch' },
  { id: 'machina', name: 'Machina', query: '', rows: ['shade', 'runStrip'], first: 'Run strip' },
];
const PANEL = '.wz-theme-picker';

// PARKED 2026-12-03 (FIX D10's one-sitting row is named by its own word, no longer 'other'). The probe's line as it stood, verbatim:
// const kids = P ? [...P.children].map((e) => e.matches('.wz-theme-cards') ? 'themes' : e.matches('.wz-theme-picker-field') ? 'page' : e.matches('.wz-tc-df') ? 'df' : e.matches('.wz-tc') ? 'customize' : 'other') : [];
const PROBE = `(() => {
  const q = (s) => document.querySelector(s);
  const R = (e) => { if (!e) return false; const cs = getComputedStyle(e); if (cs.visibility === 'hidden' || cs.display === 'none') return false; const b = e.getBoundingClientRect(); return b.width > 1 && b.height > 1; };
  const P = q('${PANEL}:not(.wz-chooser)');
  const kids = P ? [...P.children].map((e) => e.matches('.wz-theme-cards') ? 'themes' : e.matches('.wz-flux-sitting') ? 'sitting' : e.matches('.wz-theme-picker-field') ? 'page' : e.matches('.wz-tc-df') ? 'df' : e.matches('.wz-tc') ? 'customize' : 'other') : [];
  const box = q('.wz-tc-df-box');
  const leaf = q('.arbor2-pergola .wz-leaf');
  const frame = q('.desk-frame-stage .flux-frame, .flux-frame');
  const saved = JSON.parse(localStorage.getItem('wrizo-reorg-prefs') || '{}');
  const custom = saved.themeCustom ? Object.fromEntries(Object.entries(saved.themeCustom).filter(([k]) => k !== 'at' && k !== 'fieldAt')) : null;
  return { open: !!P, kids, fold: q('[data-tc-fold]')?.getAttribute('aria-expanded') ?? null, foldWord: q('[data-tc-fold]')?.textContent ?? null,
    boxShown: R(box), boxHead: box?.querySelector('strong')?.textContent ?? null, boxLines: box ? [...box.querySelectorAll('li')].map((l) => l.textContent) : [],
    rows: [...document.querySelectorAll('[data-tc-row]')].map((r) => r.getAttribute('data-tc-row')),
    boxText: box?.textContent ?? '', rowText: [...document.querySelectorAll('[data-tc-row]')].map((r) => r.textContent),
    on: Object.fromEntries([...document.querySelectorAll('[data-tc-row] [role="switch"]')].map((b) => [b.closest('[data-tc-row]').getAttribute('data-tc-row'), b.getAttribute('aria-checked') === 'true'])),
    greyed: [...document.querySelectorAll('[data-tc-row] [role="switch"]:disabled')].map((b) => b.closest('[data-tc-row]').getAttribute('data-tc-row')),
    dfOn: q('[data-tc-df] [role="switch"]')?.getAttribute('aria-checked') ?? null, dfStatus: q('.wz-tc-quiet')?.textContent ?? null,
    marked: document.documentElement.hasAttribute('data-distraction-free'), cast: document.documentElement.getAttribute('data-cast'),
    shade: [...document.querySelectorAll('.arbor2-pergola')].filter(R).length, leaf: leaf ? getComputedStyle(leaf).animationName : null,
    ground: !!q('[data-flux3-room-ground]'), corridor: !!q('.flux3-cor-rails'), grid: frame ? getComputedStyle(frame).backgroundImage !== 'none' : null,
    flourishOff: saved.flourishOff ?? null, tears: saved.screenTears?.on ?? null, custom };
})()`;

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const S = () => ev(PROBE);
  const at = (sel) => ev(`(() => { const b = document.querySelector(${J(sel)}); if (!b) return null; b.scrollIntoView({ block: 'nearest' }); const r = b.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()`);
  const press = async (sel) => { const p = await at(sel); if (!p) return false; await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(500); return true; };
  const hover = async (sel) => { const p = await at(sel); if (!p) return false; await app.mouseMove(p.x, p.y); await sleep(300); return true; };
  const DOOR = '[data-category="theme"]';
  const openPanel = async () => { if (!(await S()).open) await press(DOOR); await sleep(400); return (await S()).open; };
  const closePanel = async () => { if ((await S()).open) await press(DOOR); await app.mouseMove(700, 20); await sleep(1500); };
  const toggle = (id) => press(`[data-tc-row="${id}"] [role="switch"]`);

  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4')");
  await app.reload();
  await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams' });
  // shelved: a prose page outside the Journal (nov30-review-plan.md section 8: a Journal Page always opens in Free Write, where the rail is not hers to press)
  for (const t of THEMES) await ev(`window.wrizoCreateJournalPage(${J({ id: `tp-${t.id}`, text: 'The lamp burned low over the harbour.', createdAt: '2026-04-01T00:00:00.000Z', origin: null, source: 'page', shelved: true })}); localStorage.setItem('wrizo-mode-page-tp-${t.id}', 'drafting'); window.wrizoFlushNow()`);

  const visit = async (t) => {
    await ev(`localStorage.setItem('wrizo-theme', '${t.id}')`);
    await ev(`history.replaceState(null, '', '/${t.query}#/page/tp-${t.id}')`);
    await app.reload();
    await app.waitFor("!!document.querySelector('.desk-frame-stage .forward-only-editor')", { label: 'the page', timeout: 15000 });
    await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 });
    await app.mouseMove(700, 20);
    await sleep(2500);
  };

  for (const t of THEMES) {
    await ev("(() => { const p = JSON.parse(localStorage.getItem('wrizo-reorg-prefs') || '{}'); delete p.themeCustom; delete p.distractionFree; delete p.flourishOff; delete p.screenTears; localStorage.setItem('wrizo-reorg-prefs', JSON.stringify(p)); localStorage.removeItem('wrizo-themes-customize-open'); })()");
    await visit(t);
    const start = await S();
    ok(`${t.name} (premise): the theme menu opens`, await openPanel(), start.open);
    const p = await S();
    // PARKED 2026-12-03 (FIX D10, Fable Dec 2 12:56 pm: Flux for one sitting adds its row under the themes; Fable's Dec 3 8:55 am words). The line as it stood here, verbatim; successor below:
    // ok(`${t.name} T1: from the top - the themes, the page and room rows, Distraction Free, Customize ${t.name}, closed`, J(p.kids) === J(['themes', 'page', 'df', 'customize']) && p.fold === 'false' && p.foldWord === `Customize ${t.name}` && p.rows.length === 0, { kids: p.kids, fold: p.fold, word: p.foldWord });
    // PARKED, NOT DELETED (FIX, Dec 5; Nick: no one-sitting Flux trial: its row is gone from Themes). The lines as they stood, verbatim, then the successor and its mutant.
    //>    const sitting = t.id !== 'flux';   // on a fresh device the one-sitting row shows in every theme but Flux itself
    //>    const order = ['themes', ...(sitting ? ['sitting'] : []), 'page', 'df', 'customize'];
    //>    const inOrder = (kids) => J(kids) === J(order);
    //>    ok(`${t.name} T1 [one-sitting successor]: from the top - the themes, ${sitting ? "Flux's one-sitting row, " : ''}the page and room rows, Distraction Free, Customize ${t.name}, closed`, inOrder(p.kids) && p.fold === 'false' && p.foldWord === `Customize ${t.name}` && p.rows.length === 0, { kids: p.kids, fold: p.fold, word: p.foldWord });
    //>    if (sitting) {
    //>      // MUTANT: the one-sitting row put last instead; that order must be refused. The row is then put back where it was.
    //>      const moved = await ev(`(() => { const P = document.querySelector('${PANEL}:not(.wz-chooser)'); const row = P?.querySelector(':scope > .wz-flux-sitting'); if (!row) return false; window.__tpNext = row.nextSibling; P.appendChild(row); return true; })()`);
    //>      const bad = await S();
    //>      await ev(`(() => { const P = document.querySelector('${PANEL}:not(.wz-chooser)'); const row = P?.querySelector(':scope > .wz-flux-sitting'); if (row) P.insertBefore(row, window.__tpNext || null); return true; })()`);
    //>      ok(`${t.name} T1 mutant: the one-sitting row anywhere else is refused`, moved === true && !inOrder(bad.kids) && inOrder((await S()).kids), bad.kids);
    //>    }
    const order = ['themes', 'page', 'df', 'customize'];
    const inOrder = (kids) => J(kids) === J(order);
    ok(`${t.name} T1 [no-trial successor]: from the top - the themes, the page and room rows, Distraction Free, Customize ${t.name}, closed; no one-sitting row`, inOrder(p.kids) && p.fold === 'false' && p.foldWord === `Customize ${t.name}` && p.rows.length === 0, { kids: p.kids, fold: p.fold, word: p.foldWord, rows: p.rows });
    // MUTANT: the page and room rows put last instead; that order must be refused. They are then put back where they were.
    const moved = await ev(`(() => { const P = document.querySelector('${PANEL}:not(.wz-chooser)'); const row = P?.querySelector(':scope > .wz-theme-picker-field'); if (!row) return false; window.__tpNext = row.nextSibling; P.appendChild(row); return true; })()`);
    const bad = await S();
    await ev(`(() => { const P = document.querySelector('${PANEL}:not(.wz-chooser)'); const row = P?.querySelector(':scope > .wz-theme-picker-field'); if (row) P.insertBefore(row, window.__tpNext || null); return true; })()`);
    ok(`${t.name} T1 [no-trial successor] mutant: the page and room rows anywhere else are refused`, moved === true && !inOrder(bad.kids) && inOrder((await S()).kids), bad.kids);
    ok(`${t.name} T2: nothing saved by looking`, p.custom === null, p.custom);

    // PARKED 2026-12-25 (MOBILE-B, piece O: the build brief; the "i" is gone). As it stood, verbatim; the live successor below:
    //> const named = await ev("[document.querySelector('#wz-tc-df')?.textContent ?? null, document.querySelector('.wz-tc-info')?.getAttribute('aria-label') ?? null, document.documentElement.getAttribute('data-theme')]");
    //> ok(`${t.name} T2b: the switch reads Minimal, and its "i" is spoken as "What Minimal turns off", on the theme this row says`, named[0] === 'Minimal' && named[1] === 'What Minimal turns off' && named[2] === t.id, named);
    const named = await ev("[document.querySelector('#wz-tc-df')?.textContent ?? null, document.querySelectorAll('.wz-tc-info').length, document.documentElement.getAttribute('data-theme')]");
    ok(`${t.name} T2b: the switch reads Minimal and there is no "i", on the theme this row says`, named[0] === 'Minimal' && named[1] === 0 && named[2] === t.id, named);
    const hidden = !p.boxShown;
    await hover('.wz-tc-df-label .wz-tc-name');
    const over = await S();
    await app.mouseMove(700, 20); await sleep(300);
    const gone = !(await S()).boxShown;
    // PARKED 2026-12-03 (FIX; Nick, 4:59 pm: "Distraction Free" is renamed "Minimal", everywhere). The old line, verbatim, then the successor.
    //>ok(`${t.name} T3: resting on Distraction Free opens its box, which lists what it turns off here; leaving closes it`, hidden && over.boxShown && over.boxHead === 'Distraction Free turns off' && over.boxLines.length >= 5 && over.boxLines.some((l) => l.includes(t.first)) && gone, { hidden, shown: over.boxShown, head: over.boxHead, lines: over.boxLines, gone });
    ok(`${t.name} T3 [minimal successor]: resting on Minimal opens its box, which lists what it turns off here; leaving closes it`, hidden && over.boxShown && over.boxHead === 'Minimal turns off' && over.boxLines.length >= 5 && over.boxLines.some((l) => l.includes(t.first)) && gone, { hidden, shown: over.boxShown, head: over.boxHead, lines: over.boxLines, gone });
    // PARKED 2026-12-25 (MOBILE-B, piece O: the build brief; the box answers the keyboard on the switch itself). As it stood, verbatim; the live successor below:
    //> await ev("document.querySelector('.wz-tc-info')?.focus()"); await sleep(200);
    //> const focused = (await S()).boxShown;
    //> await ev("document.querySelector('.wz-tc-info')?.blur()"); await sleep(200);
    //> ok(`${t.name} T4: the "i" shows the box on keyboard focus, and it closes when focus leaves`, focused && !(await S()).boxShown, focused);
    await ev("document.querySelector('[data-tc-fold]')?.focus()"); await app.key('Tab', { shift: true }); await sleep(300);
    const focused = (await S()).boxShown;
    await app.key('Tab'); await sleep(300);
    ok(`${t.name} T4: the keyboard on the Minimal switch shows the box, and it closes when focus leaves`, focused && !(await S()).boxShown, focused);

    await press('[data-tc-fold]');
    const open = await S();
    // PARKED (Nick approved the diamond rail, Nov 30; Fable, Dec 3, 9:25 pm; Nick's yes to the parking, Dec 3). The line, verbatim:
    //  ok(`${t.name} T5: Customize opens with this theme's rows`, open.fold === 'true' && J(open.rows) === J(t.rows), open.rows);
    const rows = t.id === 'plateau' ? ['pergola', ...t.rows] : t.rows;
    ok(`${t.name} T5 [pergola successor]: Customize opens with this theme's rows (Arbor's led by Pergola)`, open.fold === 'true' && J(open.rows) === J(rows), open.rows);
    // Nick's one set of words (Nov 30) reaches the panel: a page is a Page in every theme, so neither the box nor a row says Flux's old "doc"
    const said = [over.boxText, ...open.rowText].join(' | ');
    ok(`${t.name} W1: the box and the rows say the one set's word for a page: "your page", and no "doc"`, /your page, your words/.test(over.boxText) && !/docs?/i.test(said), said);

    await press('[data-tc-df] [role="switch"]');
    const quiet = await S();
    const greyWant = t.rows.filter((r) => r !== 'grid' && r !== 'shade');
    // PARKED 2026-12-03 (FIX; Nick, 4:59 pm: "Distraction Free" is renamed "Minimal", everywhere). The old line, verbatim, then the successor.
    //>ok(`${t.name} T6: the switch turns Distraction Free on, and the rows it overrides grey out with the line that says why`, quiet.marked && quiet.dfOn === 'true' && /Distraction [Ff]ree is on\./.test(quiet.dfStatus || '') && J(quiet.greyed) === J(greyWant), { marked: quiet.marked, greyed: quiet.greyed, status: quiet.dfStatus });
    ok(`${t.name} T6 [minimal successor]: the switch turns Minimal on, and the rows it overrides grey out with the line that says why`, quiet.marked && quiet.dfOn === 'true' && /^Minimal is on\.$/.test(quiet.dfStatus || '') && J(quiet.greyed) === J(greyWant), { marked: quiet.marked, greyed: quiet.greyed, status: quiet.dfStatus });
    await press('[data-tc-df] [role="switch"]');
    const loud = await S();
    ok(`${t.name} T7: off again, every row is hers as she left it`, !loud.marked && loud.greyed.length === 0 && J(loud.on) === J(open.on), { before: open.on, after: loud.on });

    if (t.id === 'plateau') {
      ok('Arbor (premise): the day room draws its shade, and the leaves move', open.shade === 1 && !!open.leaf && open.leaf !== 'none', { shade: open.shade, leaf: open.leaf });
      await toggle('leaves');
      const still = await S();
      ok('Arbor A1: Leaves in the wind off - the shade stays and its leaves stand still; saved as plateau.leaves false', still.shade === 1 && still.leaf === 'none' && J(still.custom) === J({ plateau: { leaves: false } }), { leaf: still.leaf, custom: still.custom });
      await toggle('leaves');
      await toggle('pergolaShadow');
      const bare = await S();
      ok('Arbor A2: Pergola shadow off - no shade is drawn; only what is off is kept', bare.shade === 0 && J(bare.custom) === J({ plateau: { pergolaShadow: false } }), { shade: bare.shade, custom: bare.custom });
      await toggle('pergolaShadow');
      const back = await S();
      ok('Arbor A3: on again - the shade is back and nothing is kept for Arbor', back.shade === 1 && J(back.custom) === J({ plateau: {} }), { shade: back.shade, custom: back.custom });
      await toggle('rhizome');
      ok('Arbor A4: The Rhizome off is saved where it always was (flourishOff)', (await S()).flourishOff?.plateau === true, (await S()).flourishOff);
    }
    if (t.id === 'flux') {
      ok('Flux (premise): the moving ground and the grid are drawn', open.ground && open.grid === true, { ground: open.ground, grid: open.grid, corridor: open.corridor });
      await toggle('ground');
      const g = await S();
      ok('Flux F1: Moving ground off - no ground layer; saved as flux.ground false', !g.ground && J(g.custom) === J({ flux: { ground: false } }), { ground: g.ground, custom: g.custom });
      await toggle('grid');
      const gr = await S();
      ok('Flux F2: Grid off - the grid round the page is not painted', gr.grid === false && gr.custom?.flux?.grid === false, { grid: gr.grid, custom: gr.custom });
      await toggle('hologram');
      const h = await S();
      ok('Flux F3: Hologram and corridor off - no corridor is drawn', !h.corridor && h.custom?.flux?.hologram === false, { corridor: h.corridor, custom: h.custom });
      await toggle('tears'); await toggle('glitch');
      const s = await S();
      ok('Flux F4: Screen tears and Glitch are saved where they already were', s.tears === true && s.flourishOff?.flux === true, { tears: s.tears, flourishOff: s.flourishOff });
      await closePanel();
      await visit(t);
      const again = await S();
      ok('Flux F5: after a reload the choices still hold', !again.ground && again.grid === false, { ground: again.ground, grid: again.grid });
      await openPanel();
      ok('Flux F6: and the fold she opened is open', (await S()).fold === 'true', (await S()).fold);
    }
    if (t.id === 'machina') {
      await press('[data-tc-row="shade"] [data-pick="neutral"]');
      const warm = (await S()).cast;
      await press('[data-tc-row="shade"] [data-pick="cool"]');
      ok('Machina M1: Shade picks Warm and Cool', warm === 'neutral' && (await S()).cast === 'cool', warm);
      await toggle('runStrip');
      ok('Machina M2: Run strip off is saved where it always was (flourishOff)', (await S()).flourishOff?.machina === true, (await S()).flourishOff);
    }
    await closePanel();
  }
});

const failed = checks.filter((c) => !c.pass).length;
console.log(`\nTHEMES-PANEL VERIFY: ${failed ? `FAIL - ${failed}/${checks.length} failed` : `PASS - ${checks.length}/${checks.length}`}`);
process.exit(failed ? 1 : 0);
