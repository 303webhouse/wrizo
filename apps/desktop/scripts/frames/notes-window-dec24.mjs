// PICTURES, NOT A CHECK: the From My Notes window in Arbor, Flux and Nomad at 1366 and 2560, with a stand-in road (nothing is sent). WR_FRAMES=<dir>.
//   node apps/desktop/scripts/frames/notes-window-dec24.mjs      (needs a box turn)
process.env.WS_PLACE = '1'; process.env.WS_REORG = '1';
const { withHarness } = await import('../runtime-verify.mjs');
const fs = await import('node:fs'); const path = await import('node:path'); const FRAMES = process.env.WR_FRAMES;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = JSON.stringify;
const ROWS = [{ name: 'The Ordinary Before the Crime', level: 1, question: 'Who would the reader trust here?' }, { name: 'The Crime', level: 2, question: 'What is taken, and who notices first?' }, { name: 'Every Clue on the Page', level: 1 }, { name: 'A Wrong Answer in the Middle', level: 2 }];
const NOTES = 'Detective stories: the reader is playing too. Every clue on the page before the end. A wrong answer in the middle.';

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const soft = async (expr, timeout = 12000) => { try { await app.waitFor(expr, { label: expr.slice(0, 60), timeout }); return true; } catch { return false; } };
  const press = async (sel, wait = 500) => {
    const at = await ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); if (!r.width || !r.height) return null; return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()`);
    if (!at) { console.log('MISSED ' + sel); return false; }
    await app.mouseMove(at.x, at.y); await app.mouseDown(at.x, at.y); await app.mouseUp(at.x, at.y); await sleep(wait);
    return true;
  };
  await app.cdp('Page.addScriptToEvaluateOnNewDocument', { source: `window.wrizoNotesRoad = { ask() { return Promise.resolve({ ok: true, rows: ${J(ROWS)} }); } };` });
  for (const theme of ['plateau', 'flux', 'nomad']) {
    await app.emulateDpr(1, 1366, 768);
    await app.goto('/');
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-first-run-done','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','99'); null");
    await app.reload();
    await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoTheme", { label: 'the seams', timeout: 20000 });
    await ev(`(() => { window.wrizoCreateJournalPage({ id: 'me-loose', text: 'A loose page', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'loose' }); window.wrizoFlushNow(); window.wrizoTheme.set(${J(theme)}); localStorage.setItem('wrizo-mode-page-me-loose', 'drafting'); history.replaceState(null, '', '/?reorg=1${theme === 'plateau' ? '' : '&arbor2=0'}${theme === 'flux' ? '' : '&flux3=0'}&plans=1${theme === 'nomad' ? '&nomad=1' : ''}#/page/me-loose'); return null; })()`);
    await app.reload();
    await soft("!!document.querySelector('.forward-only-editor')", 20000);
    await soft("!document.querySelector('.wz-splash')", 15000);
    await sleep(1200);
    if (!(await ev("document.querySelector('.wz-tutor-panel')?.getAttribute('data-open') === 'true'"))) { if (!(await press('.wz-tutor-grip', 700))) await press(".nomad-door[data-side='right']", 900); }
    await press('#wz-tutor-tab-plan');
    await soft("!!document.querySelector('[data-back-plan]')", 10000);
    if (!(await ev("!!document.querySelector('[data-plan-preset-list]')"))) await press('[data-plan-presets]');
    await press('[data-plan-my-presets]', 800);
    if (!(await press('[data-mine-notes]', 900))) continue;
    await press('[data-pn-notes]', 300);
    await app.cdp('Input.insertText', { text: NOTES });
    await sleep(300);
    await press('[data-pn-ask]', 1000);
    for (const [w, h] of [[1366, 768], [2560, 1250]]) {
      await app.emulateDpr(1, w, h); await sleep(1200);
      if (FRAMES) fs.writeFileSync(path.join(FRAMES, `notes-${theme}-${w}.png`), Buffer.from(await app.screenshot(), 'base64'));
      console.log(`SHOT ${theme} ${w} rows=${await ev("document.querySelectorAll('[data-notes-window] [data-pe-row]').length")}`);
    }
  }
});
console.log('FRAMES VERIFY: done');
