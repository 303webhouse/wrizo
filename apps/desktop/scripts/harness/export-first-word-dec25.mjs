// WHAT SHE SETS BEFORE HER FIRST WORD IS STILL SET AFTER IT (EXPORT, found on the student walk Fable asked for, Dec 25: MLA chosen on a new Paper, as the assignment says to do
// first, was gone at the first letter typed: the Page is made at that letter and was made over what had just been saved).
//   FW1  a style guide chosen on a new Paper is the Page's after her first words: MLA, its spacing, its size, its page numbers
//   FW2  so are margins she chose with no guide
//   FW3  a new Paper where she chose nothing is made as before
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), J = JSON.stringify;
let count = 0, fails = 0, shots = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${J(got).slice(0, 700)}`}`); };

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const at = (sel) => ev(`(() => { const e = [...document.querySelectorAll(${J(sel)})].find((x) => x.getClientRects().length); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); const x = r.left + r.width / 2, y = r.top + r.height / 2, t = document.elementFromPoint(x, y); return { x, y, clear: !!t && (t === e || e.contains(t)) }; })()`);
    // pressed where it stands still: uncovered if it will be, else where it is (an empty editor's middle answers for its paper)
    const press = async (sel, wait = 900) => {
      let p = null, was = null, still = null;
      for (let i = 0; i < 14; i += 1) {
        p = await at(sel);
        if (p && was && Math.abs(was.x - p.x) < 1 && Math.abs(was.y - p.y) < 1) { still = p; if (p.clear) break; }
        was = p;
        if (p) await app.mouseMove(p.x + (i % 2 ? 4 : -4), p.y);
        await sleep(240);
      }
      if (!still) return false;
      await app.mouseMove(still.x, still.y); await app.mouseDown(still.x, still.y); await app.mouseUp(still.x, still.y);
      await sleep(wait);
      return true;
    };
    // the Style tab, then its Style Guide fold: the tab is pressed only when it is not already the one standing open (a second press shuts the menu)
    const styleTab = async () => {
      if (!(await ev("document.querySelector('.wz-sliver')?.getAttribute('data-open') === 'true' && document.getElementById('wz-sliver-tab-text')?.getAttribute('aria-selected') === 'true'"))) await press('#wz-sliver-tab-text', 1500);
      return press('[data-text-fold="styleguide"]', 900);
    };
    const newPaper = async () => {
      await app.goto('/journal');
      await sleep(900);
      await app.goto('/page/new?menu=paper&in=text');
      await app.waitFor("!!document.querySelector('.forward-only-editor')", { label: 'a new Paper', timeout: 30000 });
      await sleep(1200);
    };
    // her first words, waited for in the store, and the Page's settings as they then stand (what was on screen is kept when they never come)
    const write = async (line) => {
      await press('.forward-only-editor', 500);
      if (!(await ev("!!document.activeElement?.closest('.forward-only-editor')"))) await ev("document.querySelector('.forward-only-editor')?.focus(); null");
      await app.typeKeys(line);
      const stored = `(() => { window.wrizoFlushNow?.(); const all = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]'); const e = all.find((x) => !x.deletedAt && (x.text || '').includes(${J(line)})); return e ? e.pageSettings || {} : null; })()`;
      let got = null;
      for (let i = 0; i < 30 && !got; i += 1) { await sleep(400); got = await ev(stored); }
      if (got) return got;
      shots += 1;
      const dir = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'frames');
      fs.mkdirSync(dir, { recursive: true });
      const shot = await app.cdp('Page.captureScreenshot', { format: 'png' });
      fs.writeFileSync(path.join(dir, `first-word-${shots}.png`), Buffer.from(shot.data ?? shot.result?.data, 'base64'));
      console.log(`NOT STORED (${shots}) ${J(await ev("({ hash: location.hash, editors: document.querySelectorAll('.forward-only-editor').length, shows: (document.querySelector('.forward-only-editor')?.textContent || '').slice(0, 80), active: String(document.activeElement?.className || document.activeElement?.tagName), rows: JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').map((x) => [x.pageType || '', (x.text || '').slice(0, 30), x.deletedAt || '']).slice(0, 6) })"))}`);
      return null;
    };

    for (const look of ['machina', 'plateau']) {
      const tag = `[${look} 1366]`;
      try {
        await app.emulateDpr(1, 1366, 768);
        await app.goto('/journal');
        await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); null");
        await app.reload();
        await app.waitFor("!!localStorage.getItem('wz.owner')", { label: 'her account', timeout: 30000 });
        await ev(`window.wrizoTheme?.set(${J(look)}); window.machina2Clock?.('23:00'); null`);

        await newPaper();
        const opened = await styleTab();
        const chosen = await press('[data-style-guide="mla"]', 1500);
        const shown = await ev("document.querySelector('[data-style-guide=\"mla\"]')?.getAttribute('aria-checked')");
        await app.key('Escape'); await sleep(600);
        const a = await write('The keepers stayed because someone was counting on the light.');
        ok(`${tag} FW1 a style guide chosen on a new Paper is the Page's after her first words`, opened && chosen && shown === 'true' && a?.styleGuide === 'mla' && a.lineSpacing === 2 && a.size === 12 && a.pageNumbers?.on === true && a.pageNumbers?.placement === 'top-right', { opened, chosen, shown, a });

        await newPaper();
        const again = await styleTab();
        const narrow = await press('[data-style-row="margins"] [role="radio"]:nth-of-type(2)', 1200);
        await app.key('Escape'); await sleep(600);
        const b = await write('The pay was small and the stair was long.');
        ok(`${tag} FW2 margins she chose with no guide are the Page's after her first words`, again && narrow && b?.margins === 'narrow' && !b.styleGuide, { again, narrow, b });

        await newPaper();
        const c = await write('One wrote in his log that the sea keeps no hours.');
        // SUCCESSOR (Nick, Jan 2, 2027, 12:02 am: "Yes" to new Pages at 14 points in Arbor, 13 in Flux, 12 in Machina, Nomad and Fugue, a line as long as Word's; it was 11 in every theme). The old line, verbatim:
        //> ok(`${tag} FW3 a new Paper where she chose nothing is made as before`, !!c && !c.styleGuide && c.margins === 'normal' && c.lineSpacing === 1.6 && c.size === 11 && c.menuType === 'paper', { c });
        ok(`${tag} FW3 a new Paper where she chose nothing is made as before`, !!c && !c.styleGuide && c.margins === 'normal' && c.lineSpacing === 1.6 && c.size === (look === 'plateau' ? 14 : 12) && c.menuType === 'paper', { c });
      } catch (e) { ok(`${tag} ran to its end`, false, String(e).slice(0, 300)); }
    }
  }, { label: 'export-first-word-dec25' });
} catch (e) { ok('the run ended', false, String(e).slice(0, 300)); }
console.log(`EXPORT-FIRST-WORD-DEC25 VERIFY: ${fails ? 'FAIL' : 'PASS'} - ${count - fails} of ${count}`);
process.exitCode = fails ? 1 : 0;
