// VERSE-SWITCH-DEC24. The verse page's switch, pressed (Nick's yes to the saved field, Dec 24, 5:12 pm; Fable, 5:18 pm), in the four looks.
//   W1  on a Poem with numbers off, Page Settings has Line Numbers, off; her page shows none
//   W2  a press: the switch is on, the fifth and tenth lines are numbered, and the Page keeps the yes
//   W3  a second press leaves nothing behind: no number, no key on the Page, her words as they were
//   W4  a Page that is not a Poem has no such switch
// Pictures of the row, at 2560, go to the run's own folder. Run: node scripts/harness/verse-switch-dec24.mjs   (from apps/desktop, built)
process.env.WS_REORG = '1'; process.env.WS_MACHINA2 = 'default'; process.env.WS_FLUX3 = 'default'; process.env.WS_ARBOR2 = 'default';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
const checks = [];
const ok = (name, pass, detail) => { checks.push(!!pass); console.log(`${pass ? 'PASS' : 'FAIL'} ${name}  ${J(detail)}`); };
const OUT = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'verse-switch-dec24');

const LINES = ['# The Tide Table', '', 'The harbor keeps a list of hours', 'and reads it to the boats at night,', 'the low water, the high water,', 'the minute when the stones show through.', '', 'My mother kept it on a nail', 'beside the door, above the coats,', 'and ran her finger down the page', 'and said the sea would not be late.', '', 'I keep it still. I do not sail.', 'I like to know when it will turn.'];
const POEM = LINES.join('\n');
const MARKED = [`5:${LINES[7]}`, `10:${LINES[13]}`];
const BODY = '[data-text-fold-body="pagesetup"]';
const SWITCH = `${BODY} [data-switch="lineNumbers"]`;

try {
  fs.mkdirSync(OUT, { recursive: true });
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const click = async (sel, wait = 500) => { const hit = await ev(`(() => { const b = document.querySelector(${J(sel)}); if (!b) return false; b.click(); return true; })()`); await sleep(wait); return hit; };
    for (const theme of ['plateau', 'machina', 'flux', 'nomad']) {
      await app.emulateDpr(1, 1366, 768);
      await app.goto('/');
      await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); null");
      await app.reload();
      await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoTheme", { label: 'the seams', timeout: 30000 });
      await ev(`(() => { const W = window; if (${J(theme)} !== 'nomad') W.wrizoTheme.set(${J(theme)});
        [['vs-poem', 'poem'], ['vs-story', 'story']].forEach(([id, type]) => { W.wrizoCreateJournalPage({ id, text: ${J(POEM)}, createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'loose' }); W.wrizoPatchEntry(id, { pageSettings: { menuType: type } }); localStorage.setItem('wrizo-mode-page-' + id, 'drafting'); });
        W.wrizoFlushNow(); return true; })()`);
      if (theme === 'nomad') await ev("localStorage.setItem('wrizo-theme', 'nomad'); localStorage.setItem('wrizo-nomad', '1'); null");
      const open = async (id) => {
        await ev(`history.replaceState(null, '', '/?reorg=1${theme === 'nomad' ? '&nomad=1' : ''}#/page/${id}'); null`);
        await app.reload();
        await app.waitFor("!document.querySelector('.wz-splash') && !!document.querySelector('.forward-only-editor > .wz-row')", { label: `${theme} ${id}`, timeout: 25000 }).catch(() => {});
        await sleep(900);
        if (await ev("document.querySelector('.wz-sliver-grip')?.parentElement?.getAttribute('data-open') !== 'true'")) await click('.wz-sliver-grip', 1200);
        await click('#wz-sliver-tab-text', 400);
        if (!(await ev(`!!document.querySelector(${J(BODY)})`))) await click('[data-text-fold="pagesetup"]', 700);
      };
      const look = (id) => ev(`(() => { const ed = document.querySelector('.forward-only-editor'); const s = document.querySelector(${J(SWITCH)}); window.wrizoFlushNow && window.wrizoFlushNow();
        const row = (JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === ${J(id)}) || {});
        return { fold: !!document.querySelector(${J(BODY)}), theme: document.documentElement.getAttribute('data-theme'), has: !!s, on: s ? s.getAttribute('aria-checked') : null, label: s ? s.textContent.trim() : null,
          marked: ed ? [...ed.querySelectorAll('.wz-row')].filter((r) => r.dataset.verse).map((r) => r.dataset.verse + ':' + r.textContent) : null, keys: Object.keys(row.pageSettings || {}), kept: row.pageSettings ? row.pageSettings.lineNumbers : undefined, words: row.text === ${J(POEM)} }; })()`);

      await open('vs-poem');
      const a = await look('vs-poem');
      ok(`W1 [${theme}] Page Settings on a Poem has Line Numbers, off; her page shows none`, a.theme === theme && a.has && a.on === 'false' && a.label === 'Line Numbers' && a.marked.length === 0 && !a.keys.includes('lineNumbers'), a);

      await click(SWITCH, 900);
      const b = await look('vs-poem');
      ok(`W2 [${theme}] a press numbers the fifth and tenth lines and the Page keeps the yes`, b.on === 'true' && J(b.marked) === J(MARKED) && b.kept === true && b.words, b);
      await app.emulateDpr(1, 2560, 1250); await sleep(1200);
      await ev(`document.querySelector(${J(SWITCH)})?.scrollIntoView({ block: 'center' }); null`); await sleep(600);
      if (await ev("document.querySelector('.wz-sliver-grip')?.parentElement?.getAttribute('data-open') !== 'true'")) await click('.wz-sliver-grip', 1200);
      fs.writeFileSync(path.join(OUT, `row-${theme}.png`), Buffer.from(await app.screenshot(), 'base64'));
      await app.emulateDpr(1, 1366, 768); await sleep(900);
      if (!(await ev(`!!document.querySelector(${J(SWITCH)})`))) await open('vs-poem');

      await click(SWITCH, 900);
      const c = await look('vs-poem');
      ok(`W3 [${theme}] a second press leaves nothing behind`, c.on === 'false' && c.marked.length === 0 && !c.keys.includes('lineNumbers') && c.words, c);

      await open('vs-story');
      const d = await look('vs-story');
      ok(`W4 [${theme}] a Page that is not a Poem has no such switch`, d.fold && !d.has && d.marked.length === 0, d);
    }
  });
} catch (e) { console.log('HARNESS ERROR', (e && e.stack) || e); checks.push(false); }
const failed = checks.filter((c) => !c).length;
console.log(failed || !checks.length ? `\nVERSE-SWITCH-DEC24 VERIFY: FAIL - ${failed}/${checks.length}` : `\nVERSE-SWITCH-DEC24 VERIFY: PASS (${checks.length} checks)`);
process.exit(failed || checks.length !== 16 ? 1 : 0);
