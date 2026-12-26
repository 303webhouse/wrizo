// A PRESET'S STEPS STAND OPEN, AND A ROW'S BUTTONS NEVER LIE OVER ITS WORDS (PRESETS-B; Fable, Dec 25, 5:31 pm, from the walk: From a Preset showed three folded Acts where she had chosen nine steps, and
// "→ Section" lay over the end of the row she had just typed). CHECK FIRST. A real pointer; an empty account; Machina and Arbor at 1366.
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const { menuAt } = await import('../menu-at.mjs');
const path = await import('node:path');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), J = JSON.stringify;
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${JSON.stringify(got).slice(0, 400)}`}`); };
const LONG = 'She walks home instead, along the whole length of the harbour wall';

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    await app.emulateDpr(1, 1366, 768);
    const until = async (js, ms = 12000) => { try { await app.waitFor(js, { label: js.slice(0, 60), timeout: ms }); return true; } catch { return false; } };
    const click = async (sel) => { const p = await ev(`(() => { const e = [...document.querySelectorAll(${J(sel)})].find((x) => x.getClientRects().length); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()`); if (!p) return false; await app.mouseMove(p.x, p.y); await sleep(60); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(600); return true; };
    for (const [theme, name] of [['machina', 'machina'], ['plateau', 'arbor']]) {
      await app.goto('/');
      await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-theme', ${J(theme)}); true`);
      await app.reload();
      await until("typeof window.wrizoCreateJournalPage === 'function'", 25000);
      const id = await ev(`(() => { const p = window.wrizoCreateJournalPage({ text: 'The ferry left without her.', origin: 'loose' }); window.wrizoFlushNow(); return p.id; })()`);
      await ev(`location.hash = '#/page/${id}'; true`);
      await until("!!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", 25000);
      await sleep(900);
      const opened = await menuAt(app, 'right', 'plan');
      await click('[data-plan-empty-preset], [data-plan-presets]');
      await ev(`(() => { document.querySelectorAll('[data-po]').forEach((e) => e.removeAttribute('data-po')); [...document.querySelectorAll('[data-plan-preset]')].find((x) => x.textContent.trim().startsWith('Three-Act'))?.setAttribute('data-po', ''); })()`);
      await click('[data-po]');
      await sleep(1200);
      const rows = await ev(`({ n: document.querySelectorAll('[data-back-plan] [data-plan-row]').length, closed: document.querySelectorAll('[data-back-plan] [data-plan-fold="closed"]').length })`);
      ok(`[${name}] O1 the preset's steps stand open: twelve rows, no Act shut`, opened && rows.n === 12 && rows.closed === 0, { opened, ...rows });
      // a long row of her own, then the pointer on it and on a short one
      await click('[data-plan-add]');
      await app.cdp('Input.insertText', { text: LONG }); await sleep(300); await app.key('Enter'); await sleep(900);
      const over = [];
      for (const which of ['long', 'short']) {
        const p = await ev(`(() => { const all = [...document.querySelectorAll('[data-back-plan] [data-plan-row]')]; const li = ${J(which)} === 'long' ? all.find((r) => (r.querySelector('[data-plan-name]')?.value ?? r.querySelector('[data-plan-name]')?.textContent) === ${J(LONG)}) : all.find((r) => !r.hasAttribute('data-act')); if (!li) return null; document.querySelectorAll('[data-po]').forEach((e) => e.removeAttribute('data-po')); li.setAttribute('data-po', ''); li.scrollIntoView({ block: 'center' }); const r = li.querySelector('[data-plan-name]').getBoundingClientRect(); return { x: r.left + Math.min(40, r.width / 2), y: r.top + r.height / 2 }; })()`);
        if (!p) { over.push({ which, why: 'no row' }); continue; }
        await app.mouseMove(p.x, p.y); await sleep(500);
        const got = await ev(`(() => { const li = document.querySelector('[data-po]'); const box = (e) => { const r = e.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.right), Math.round(r.bottom)]; }; const nameEl = li.querySelector('.wz-story-name') || li.querySelector('[data-plan-name]'); const doors = li.querySelector('.wz-plan-doors'); const shown = doors ? [...doors.querySelectorAll('button')].filter((b) => b.getClientRects().length && Number(getComputedStyle(b.closest('.wz-back-plan-acts') || b).opacity) > 0.5) : []; return { name: box(nameEl), buttons: shown.map(box), hit: li.matches(':hover') }; })()`);
        const hits = got.buttons.filter((b) => b[0] < got.name[2] && got.name[0] < b[2] && b[1] < got.name[3] && got.name[1] < b[3]);
        over.push({ which, shown: got.buttons.length, hits: hits.length, ...got });
      }
      ok(`[${name}] O2 with the pointer on a row its buttons show, and none lies over its words`, over.length === 2 && over.every((o) => o.shown > 0 && o.hits === 0), over.map((o) => ({ which: o.which, shown: o.shown, hits: o.hits, name: o.name, buttons: o.buttons })));
    }
  }, process.env.WR_DIST ? { dist: path.resolve(process.env.WR_DIST) } : undefined);
} catch (e) { fails += 1; console.log('FAIL  the run: ' + (e?.stack || e)); }
console.log(`VERIFY: ${fails || !count ? 'FAIL' : 'PASS'} (${count - fails}/${count})`);
process.exitCode = fails || !count ? 1 : 0;
