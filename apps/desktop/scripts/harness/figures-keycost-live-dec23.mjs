// FIGURES TIP 1: A KEY WITH FORTY FIGURES ON A 50,000-WORD PAGE COSTS WHAT IT COSTS WITH NONE (INK, Dec 23; Fable's brief, section 4: "typing table with 40 figures on a 50,000-word Page vs none"). Machina, 1366.
//   Two pages of the same 50,000 words, one with forty figures standing in them (twenty tables, ten charts, ten pictures). 40 keys are typed at the end of each, and 40 in the plain paragraph just below the first figure, and each key is timed to its return
//   (the CDP round trip and the browser's frame included, as marks-tip1-live K13 reads it). The numbers are printed. The verdict: the median with figures is within 25% + 4 ms of the median with none, at both places.
//   FA  the page with figures draws all forty, so the check is not measuring a page that showed nothing
//   KE  a key at the end of the page
//   KF  a key just below a figure
// Run: harness.yml files=figures-keycost-live-dec23.mjs
import { withHarness } from '../runtime-verify.mjs';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
const ED = '.forward-only-editor';
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail });
const VOCAB = ['river', 'stone', 'winter', 'harbour', 'lantern', 'orchard', 'ferry', 'salt', 'ember', 'quiet', 'thread', 'meadow', 'copper', 'window', 'garden'];
const paragraphs = (n) => { const out = []; let w = 0, i = 3; while (w < n) { const len = 12 + (i % 20); const line = []; for (let k = 0; k < len && w < n; k += 1) { line.push(VOCAB[(i * 7 + k * 3) % VOCAB.length]); w += 1; } out.push(line.join(' ') + '.'); i += 1; } return out; };
const TABLE = (k) => `\`\`\`figure:table Cargo ${k}\n| Port | Tonnes | Boats |\n| --- | --- | --- |\n| Salt Quay | 12 | 4 |\n| Tin Steps | 7 | 2 |\n| Long Wharf | 31 | 9 |\n\`\`\``;
const CHART = (k) => `\`\`\`figure:chart bars Landed ${k}\nSalt Quay | 12\nTin Steps | 7\nLong Wharf | 31\n\`\`\``;
const PICTURE = (k) => `![A harbour ${k}](file:pic${String(k).padStart(6, '0')}){w=640 h=480}`;
const FIG = (k) => (k % 4 === 0 ? CHART(k) : k % 4 === 3 ? PICTURE(k) : TABLE(k));
const PLAIN = paragraphs(50000);
const every = Math.floor(PLAIN.length / 41);
const WITH = PLAIN.flatMap((p, i) => (i > 0 && i % every === 0 && Math.floor(i / every) <= 40 ? [FIG(Math.floor(i / every)), p] : [p]));
const NONE_ID = 'fk-none', FIG_ID = 'fk-figs';

try { await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const wait = async (js, ms = 8000) => { try { await app.waitFor(js, { label: js.slice(0, 60), timeout: ms }); return true; } catch { return false; } };
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4')");
  await app.reload();
  await wait("!!document.querySelector('.wz-arrival')", 15000);
  await wait("typeof window.wrizoCreateJournalPage === 'function'", 15000);
  await ev(`window.wrizoCreateJournalPage(${J({ id: NONE_ID, text: PLAIN.join('\n\n'), createdAt: '2026-12-01T00:00:00.000Z', origin: 'loose', source: 'page' })}); window.wrizoCreateJournalPage(${J({ id: FIG_ID, text: WITH.join('\n\n'), createdAt: '2026-12-01T00:00:01.000Z', origin: 'loose', source: 'page' })}); window.wrizoFlushNow(); localStorage.setItem('wrizo-mode-page-${NONE_ID}', 'drafting'); localStorage.setItem('wrizo-mode-page-${FIG_ID}', 'drafting'); true`);
  const open = async (id) => {
    await ev("window.wrizoTheme && window.wrizoTheme.set('machina'); window.wrizoFlushNow(); true");
    await ev(`history.replaceState(null, '', '/?reorg=1&arbor2=0&flux3=0#/page/${id}'); true`);
    await app.reload();
    await wait(`!!document.querySelector('${ED}') && !!document.querySelector('.wz-tutor-grip')`, 40000);
    await wait("!document.querySelector('.wz-splash')", 15000);
    await sleep(6000);
  };
  const median = (xs) => { const s = [...xs].sort((a, b) => a - b); return s[Math.floor(s.length / 2)]; };
  const timeKeys = async (place) => {
    await ev(`(() => { const ed = document.querySelector('${ED}'); ed.focus({ preventScroll: true }); const s = getSelection();
      if (${J(place)} === 'end') { s.selectAllChildren(ed); s.collapseToEnd(); return true; }
      const rows = [...ed.querySelectorAll('.wz-row')]; const at = rows.findIndex((r) => r.querySelector('.md-fig-head, .md-fig-picture')); const row = rows.slice(at + 1).find((r) => !r.querySelector('.md-fig') && r.textContent.trim().length > 20 && !r.closest('.md-fig'));
      const w = document.createTreeWalker(row, NodeFilter.SHOW_TEXT); const t = w.nextNode(); s.setBaseAndExtent(t, 5, t, 5); return true; })()`);
    await app.typeKeys('aaaaa'); await sleep(1500);
    const samples = [];
    for (let k = 0; k < 40; k += 1) { const t0 = Date.now(); await app.typeKeys('a'); samples.push(Date.now() - t0); }
    return { median: median(samples), mean: Math.round(samples.reduce((x, y) => x + y, 0) / samples.length * 10) / 10 };
  };

  await open(NONE_ID);
  const noneEnd = await timeKeys('end');
  await open(FIG_ID);
  const drawn = await ev(`(() => { const ed = document.querySelector('${ED}'); return { heads: ed.querySelectorAll('.md-fig-head').length, pics: ed.querySelectorAll('.md-fig-picture').length, rows: ed.querySelectorAll('.wz-row').length }; })()`);   // the first editor is hers; a later one is the page-break measure's copy
  ok('FA the page with figures draws all forty (every row is on the page), so the check measures a page that shows them', drawn.heads + drawn.pics === 40, J(drawn));
  const figEnd = await timeKeys('end');
  const figNear = await timeKeys('near');
  await open(NONE_ID);
  const noneNear = await timeKeys('near');
  console.log(`  [KE] per key at the end of 50,000 words: none median ${noneEnd.median} ms (mean ${noneEnd.mean}), forty figures median ${figEnd.median} ms (mean ${figEnd.mean})`);
  console.log(`  [KF] per key in the plain paragraph below the first figure: none median ${noneNear.median} ms (mean ${noneNear.mean}), forty figures median ${figNear.median} ms (mean ${figNear.mean})`);
  ok('KE a key at the end of the page costs about the same with forty figures as with none (median within 25% + 4 ms)', figEnd.median <= noneEnd.median * 1.25 + 4, J({ noneEnd, figEnd }));
  ok('KF a key just below a figure costs about the same with forty figures as with none (median within 25% + 4 ms)', figNear.median <= noneNear.median * 1.25 + 4, J({ noneNear, figNear }));
}); } catch (e) { console.log('HARNESS ERROR', (e && e.stack) || e); checks.push({ name: 'HARNESS', pass: false, detail: String((e && e.message) || e) }); }

let bad = 0;
for (const c of checks) { console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : '  -- ' + c.detail}`); if (!c.pass) bad += 1; }
console.log(bad ? `\nFIGURES-KEYCOST-LIVE-DEC23 VERIFY: FAIL - ${bad}/${checks.length} failed` : `\nFIGURES-KEYCOST-LIVE-DEC23 VERIFY: PASS (${checks.length} checks)`);
process.exit(bad ? 1 : 0);
