// A PRESET OPENS WHERE SHE WRITES (PRESETS-B; Fable, Dec 25, 5:31 pm, from a walk of Not Sure?: "she lands on Front Matter, an empty Section with Chapter 1 under it"). From New, from Not Sure? and from the guided
// start a preset opens on the first Section she writes in: past a Title Page, Front Matter, Abstract, Table of Contents, Acknowledgments, and a play's Characters and Setting. The Plan stays with the first
// Section. CHECK FIRST. Real presses; an empty account for each.
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const path = await import('node:path');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), J = JSON.stringify;
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${JSON.stringify(got).slice(0, 400)}`}`); };
// preset, the Section she should land in
const LANDS = [['novel', 'Chapter 1'], ['poetry-collection', 'Poem 1'], ['academic-research', 'Introduction'], ['stage-play', 'Act One'], ['short-story', null]];

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    await app.emulateDpr(1, 1366, 768);
    const until = async (js, ms = 12000) => { try { await app.waitFor(js, { label: js.slice(0, 60), timeout: ms }); return true; } catch { return false; } };
    const click = async (sel) => { const p = await ev(`(() => { const e = [...document.querySelectorAll(${J(sel)})].find((x) => x.getClientRects().length); if (!e) return null; e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()`); if (!p) return false; await app.mouseMove(p.x, p.y); await sleep(60); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(450); return true; };
    const fresh = async (theme) => {
      await app.goto('/');
      await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-theme', ${J(theme)}); true`);
      await app.reload();
      await until("typeof window.wrizoCreateJournalPage === 'function'", 25000);
      const id = await ev(`(() => { const p = window.wrizoCreateJournalPage({ text: 'Salt on his coat.', origin: 'loose' }); window.wrizoFlushNow(); return p.id; })()`);
      await ev(`location.hash = '#/page/${id}'; true`);
      await until("!!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", 25000);
      await sleep(700);
      await ev(`document.querySelector('[data-reorg-rail] [data-category="reorg-docs"]')?.click(); true`);
      await until("!!document.querySelector('[data-onelist] [data-new=\"window\"]')");
      await ev(`document.querySelector('[data-onelist] [data-new="window"]').click(); true`);
      return until("!!document.querySelector('[data-new-window]')");
    };
    // where she is: the crumb's words, what holds the caret, and whether the Plan hangs on the page she is on
    const where = () => ev(`(() => { window.wrizoFlushNow(); const id = /#\\/page\\/([^?/]+)/.exec(location.hash)?.[1]; const all = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]'); const me = all.find((e) => e.id === id);
      const set = me && all.filter((e) => e.projectId && e.projectId === me.projectId && !e.deletedAt);
      const a = document.activeElement; return { crumb: (document.querySelector('.reorg-top') || {}).textContent || '', caret: !!a?.closest('.forward-only-editor, .script-el, [contenteditable="true"]'), at: String(a?.className || a?.tagName || '').slice(0, 30), planHere: !!me?.planBoardId, planElsewhere: !!set?.some((e) => e.id !== id && e.planBoardId), sections: set?.length ?? 0 }; })()`);

    for (const [theme, name] of [['machina', 'machina'], ['plateau', 'arbor']]) {
      for (const [preset, lands] of LANDS) {
        const open = await fresh(theme);
        await ev("document.querySelector('[data-new-every]').click(); true");
        await until(`!!document.querySelector('[data-new-preset="${preset}"]')`);
        const pressed = await click(`[data-new-preset="${preset}"]`);
        await sleep(2600);
        const w = await where();
        if (lands) ok(`[${name}] ${preset} opens on ${lands}, her caret in it`, open && pressed && w.crumb.includes(lands) && w.caret, w);
        // SUCCESSOR (FIX, Jan 1: L136 says the count short in the top row, "Sec 2/3"; the whole words stay on its title). The old line:
        //> else ok(`[${name}] ${preset}, with nothing before her words, opens on its first Section`, open && pressed && /Section 1 of/.test(w.crumb) && w.caret, w);
        else ok(`[${name}] ${preset}, with nothing before her words, opens on its first Section`, open && pressed && /Sec 1\/\d/.test(w.crumb) && w.caret, w);
      }
      // Not Sure?: a Story, a Book, a person who changes
      for (const guided of [false, true]) {
        const open = await fresh(theme);
        await ev("document.querySelector('[data-new-tile=\"unsure\"]').click(); true");
        await until("!!document.querySelector('[data-guide-option=\"story\"]')");
        for (const a of ['story', 'book', 'person']) { await until(`!!document.querySelector('[data-guide-option="${a}"]')`); await ev(`document.querySelector('[data-guide-option="${a}"]').click(); true`); await sleep(500); }
        const go = guided ? '.guide-backdrop [data-guide-start][data-guide-kind]' : '.guide-backdrop .guide-start-write, .guide-backdrop [data-guide-write]';
        const starts = await ev("[...document.querySelectorAll('.guide-backdrop button')].map((b) => b.textContent.trim())");
        const label = guided ? 'Start Guided' : 'Start Writing';
        const pressed = await ev(`(() => { const b = [...document.querySelectorAll('.guide-backdrop button')].find((x) => x.textContent.trim() === ${J(label)}); if (!b) return false; b.click(); return true; })()`);
        await sleep(2600);
        if (guided) {
          const walking = await until("!!document.querySelector('[data-walk-card]')");
          await ev("document.querySelector('[data-walk-leave]')?.click(); true"); await sleep(1200);
          const w = await where();
          ok(`[${name}] the guided start walks, and leaving shows Chapter 1`, open && pressed && walking && w.crumb.includes('Chapter 1'), { ...w, walking, starts, go });
        } else {
          const w = await where();
          ok(`[${name}] Not Sure?, Start Writing: Chapter 1, her caret in it`, open && pressed && w.crumb.includes('Chapter 1') && w.caret, { ...w, starts });
          ok(`[${name}] and its Plan stays with the first Section`, w.planElsewhere && !w.planHere && w.sections > 1, w);
        }
      }
    }
  }, process.env.WR_DIST ? { dist: path.resolve(process.env.WR_DIST) } : undefined);
} catch (e) { fails += 1; console.log('FAIL  the run: ' + (e?.stack || e)); }
console.log(`VERIFY: ${fails || !count ? 'FAIL' : 'PASS'} (${count - fails}/${count})`);
process.exitCode = fails || !count ? 1 : 0;
