// THE CHART, FROM THE FIGURES TAB (Figures tip 4, FIX; figures-build-brief-dec23.md; drawings menus-3-07 to 11 and the colour set). INK's tab makes tables and pictures; this is its third button.
//   C1  Chart stands between Table and Picture; its press opens the tools and a grey "Your chart will be drawn here." on the page, and no word changes
//   C2  her first full row writes the block; the grey box goes, and the drawing stands on the page
//   C3  a half-typed row never reaches the page, and "$1,200%" is read as 1200
//   C4  two columns pasted from a spreadsheet fill the rows
//   C5  the four kinds; a pie goes grey for nine rows ("Eight slices at most. You have 9.") and for a number below zero
//   C6  a colour dot is saved with the chart and redraws it
//   C7  the column names, the caption and the Note are saved
//   C8  Undo brings the words back step by step; Remove takes the block whole
//   C9  the drawing's words are in no text of the page (innerText, textContent, the saved words hold only the block)
//   C10 pictured in four themes
//   C11 (Dec 24) a row with only a name is kept with the chart, in its place, and not drawn
// Run (repo root; the Actions harness, or a box turn):  node apps/desktop/scripts/harness/fix-chart-tab-dec23.mjs
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
process.env.WS_REORG = '1';
process.env.WS_ANON = '1';
const { withHarness } = await import('../runtime-verify.mjs');
const { oldSign } = await import('../menu-at.mjs');

const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || !detail ? '' : `  [${JSON.stringify(detail).slice(0, 500)}]`}`); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = JSON.stringify;
const SEED = 'The harbour keeps two calendars.\n\nLandings rose through the summer.\n\nThree harbour books survive.';

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const soft = async (expr, timeout = 8000) => { try { await app.waitFor(expr, { label: expr.slice(0, 60), timeout }); return true; } catch { return false; } };
  const dir = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'chart-tab');
  fs.mkdirSync(dir, { recursive: true });
  let seq = 0;
  const press = async (sel, wait = 500) => { { const by = await oldSign(app, sel); if (by !== null) return by; }   /* NOMAD, Dec 26: Nomad's one floating sign (scripts/menu-at.mjs) */
    const p = await ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()`);
    if (!p) return false;
    await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(wait);
    return true;
  };
  const open = async (theme, w, h) => {
    const id = `ct-${seq += 1}`;
    await app.emulateDpr(1, w, h);
    await app.goto('/');
    await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-intake','0'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-theme', ${J(theme)}); ${theme === 'nomad' ? "localStorage.setItem('wrizo-nomad','1');" : ''} null`);
    await app.reload();
    await soft("typeof window.wrizoCreateJournalPage === 'function'", 25000);
    await ev(`(() => { const W = window; const p = W.wrizoCreateProject('Quay'); W.wrizoPatchProject(p.id, { docSettings: { menuType: 'paper' } }); W.wrizoCreateJournalPage({ id: ${J(id)}, text: ${J(SEED)}, projectId: p.id, origin: 'project', source: 'page', orderIndex: 0, createdAt: '2026-04-01T00:00:00.000Z' }); localStorage.setItem('wrizo-mode-page-' + ${J(id)}, 'drafting'); W.wrizoFlushNow(); return null; })()`);
    await ev(`history.replaceState(null, '', '/?reorg=1${theme === 'nomad' ? '&nomad=1' : ''}#/page/${id}'); null`);
    await app.reload();
    await soft("!!document.querySelector('.forward-only-editor .wz-row') && !document.querySelector('.wz-splash')", 25000);
    await sleep(900);
    // the Figures tab, on the Front
    // Nomad opens its Front menu by Ctrl [ (nomad/keys.ts); the others by the sliver's grip
    if (theme === 'nomad') { await app.keyCombo('['); await sleep(1100); }
    else if (await ev("document.querySelector('.wz-sliver-grip')?.parentElement?.getAttribute('data-open') !== 'true'")) await press('.wz-sliver-grip', 1100);
    await press('#wz-sliver-tab-figures', 700);
    await soft("!!document.querySelector('[data-figures]')");
    // her caret after the second paragraph
    await ev(`(() => { const ed = document.querySelector('.forward-only-editor'); const rows = ed.querySelectorAll('.wz-row'); const t = rows[2].firstChild; let n = t; while (n && n.firstChild) n = n.firstChild; ed.focus({ preventScroll: true }); getSelection().collapse(n, n.data ? n.data.length : 0); return true; })()`);
    await sleep(300);
    return id;
  };
  const words = () => ev("document.querySelector('.forward-only-editor').textContent");
  const block = async () => ((await words()).match(/```figure:chart[^\n]*\n(?:[^\n]*\n)*?```/) || [null])[0];
  const type = async (sel, text) => { await press(sel, 150); await ev(`(() => { const e = document.querySelector(${J(sel)}); e.select && e.select(); return null; })()`); await app.cdp('Input.insertText', { text }); await sleep(700); };
  const marks = () => ev("(() => { const c = document.querySelector('.md-fig-chart wz-chart'); if (!c || !c.shadowRoot) return null; return { marks: c.shadowRoot.querySelectorAll('[data-mark]').length, fill: c.shadowRoot.querySelector('[data-mark]')?.getAttribute('fill'), words: (c.shadowRoot.querySelector('svg')?.textContent ?? '').slice(0, 300) }; })()");

  await open('machina', 2560, 1250);
  const before = await words();
  const order = await ev("[...document.querySelectorAll('[data-figure-make]')].map((b) => b.getAttribute('data-figure-make'))");
  await press('[data-figure-make="chart"]', 900);
  const ghost = await ev("(() => { const g = document.querySelector('.wz-row[data-chart-ghost]'); return g ? getComputedStyle(g, '::after').content : null; })()");
  const tools = await ev("({ tools: !!document.querySelector('[data-figure-tools=\"chart\"]'), kinds: document.querySelectorAll('[data-chart-kind]').length, dots: document.querySelectorAll('[data-chart-dot]').length, rows: document.querySelectorAll('[data-chart-row]').length })");
  ok('C1 Table, Chart, Picture; the press opens the tools (four kinds, the dots, the rows) and the grey box, and no word changes', J(order) === J(['table', 'chart', 'picture']) && tools.tools && tools.kinds === 4 && tools.dots >= 10 && tools.rows >= 4 && !!ghost && ghost.includes('Your chart will be drawn here.') && (await words()) === before, { order, tools, ghost });

  await type('[data-chart-row="0"] [data-chart-name]', 'Jan');
  const half = await block();
  await type('[data-chart-row="0"] [data-chart-number]', '41');
  const b1 = await block();
  const m1 = await marks();
  const ghostGone = await ev("!document.querySelector('.wz-row[data-chart-ghost]')");
  ok('C3 a half-typed row never reaches the page', half === null, half);
  ok('C2 her first full row writes the block, the grey box goes and the drawing stands', !!b1 && b1.includes('figure:chart bars') && b1.includes('Jan | 41') && ghostGone && m1 && m1.marks === 1, { b1, ghostGone, m1 });
  await type('[data-chart-row="1"] [data-chart-name]', 'Feb');
  await type('[data-chart-row="1"] [data-chart-number]', '$1,200%');
  const b2 = await block();
  await type('[data-chart-row="2"] [data-chart-name]', 'Mar');
  // PARKED 2026-12-24 (Fable: half a row is kept, so a name alone is now written on the chart's own line, under `half`; the rows that draw are unchanged). The line as it stood, verbatim:
  //> ok('C3 "$1,200%" is 1200; a name alone waits', !!b2 && b2.includes('Feb | 1200') && !(await block()).includes('Mar'), { b2, now: await block() });
  const alone = await block();
  ok('C3 [successor] "$1,200%" is 1200; a name alone is not a row that draws', !!b2 && b2.includes('Feb | 1200') && !/^Mar \|/m.test(alone) && alone.includes('half='), { b2, now: alone });

  // C4: two columns from a spreadsheet, pasted into the third row
  await press('[data-chart-row="2"] [data-chart-name]', 200);
  await ev(`(() => { const e = document.querySelector('[data-chart-row="2"] [data-chart-name]'); const dt = new DataTransfer(); dt.setData('text/plain', 'Mar\\t52\\nApr\\t77\\nMay\\t104'); e.dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true })); return true; })()`);
  await sleep(900);
  const b4 = await block();
  ok('C4 two pasted columns fill the rows, the last empty row after them', !!b4 && ['Jan | 41', 'Feb | 1200', 'Mar | 52', 'Apr | 77', 'May | 104'].every((l) => b4.includes(l)) && (await ev("document.querySelectorAll('[data-chart-row]').length")) === 6, b4);

  // C5: kinds; grey pie
  await press('[data-chart-kind="pie"]', 900);
  const b5 = await block();
  for (let i = 5; i < 9; i++) { await type(`[data-chart-row="${i}"] [data-chart-name]`, 'R' + i); await type(`[data-chart-row="${i}"] [data-chart-number]`, String(i)); }
  const grey = await ev("(() => { const p = document.querySelector('[data-chart-kind=\"pie\"]'); return { off: p.disabled || p.getAttribute('aria-disabled') === 'true', say: p.getAttribute('title') }; })()");
  await type('[data-chart-row="8"] [data-chart-number]', '-3');
  await type('[data-chart-row="7"] [data-chart-name]', '');
  const neg = await ev("(() => { const p = document.querySelector('[data-chart-kind=\"pie\"]'); return { off: p.disabled || p.getAttribute('aria-disabled') === 'true', say: p.getAttribute('title') }; })()");
  ok('C5 the pie kind is saved; nine rows grey it and say why; a number below zero does too', !!b5 && b5.includes('figure:chart pie') && grey.off && grey.say === 'Eight slices at most. You have 9.' && neg.off && /below zero/.test(neg.say || ''), { b5: b5?.slice(0, 40), grey, neg });
  await press('[data-chart-kind="bars"]', 900);

  // C6: a dot
  const f0 = (await marks())?.fill;
  await press('[data-chart-dot="#229E97"]', 900);
  const b6 = await block(), f1 = (await marks())?.fill;
  ok('C6 a colour dot is saved with the chart and redraws it', !!b6 && /colour=%23229E97|colour=#229E97/.test(b6) && f1 !== f0, { b6: b6?.split('\n')[1], f0, f1 });

  // C7: names, caption, note
  await type('[data-chart-col="name"]', 'Month');
  await type('[data-chart-col="number"]', 'Boats landed');
  await type('[data-figure-caption-in]', 'Boats Landed, by Month');
  await type('[data-figure-note-in]', 'Counted from the office ledger.');
  const b7 = await block();
  ok('C7 the column names, the caption and the Note are saved', !!b7 && b7.startsWith('```figure:chart bars Boats Landed, by Month') && b7.includes('cols=Month,Boats%20landed') && b7.includes('note=Counted%20from%20the%20office%20ledger.'), b7?.split('\n').slice(0, 2));

  // C9: nothing of the drawing's words is in the page's text
  const inner = await ev("document.querySelector('.forward-only-editor').innerText");
  const drawnWords = (await marks())?.words ?? '';
  ok('C9 the drawing\'s own words are in no text of the page', drawnWords.includes('Boats landed') && !(await words()).includes('150') && !inner.includes('Boats landed\n') && !(await words()).includes('Boats landedMonth'), { drawn: drawnWords.slice(0, 60) });
  fs.writeFileSync(path.join(dir, 'machina-2560.png'), Buffer.from((await app.cdp('Page.captureScreenshot', { format: 'png' })).data, 'base64'));

  // C11: she typed it, so it is kept (Fable, Dec 24): a name with no number waits on the chart's own line, in its place, and is not drawn
  const drawnBefore = (await marks())?.marks;
  const begun = await ev("[...document.querySelectorAll('[data-chart-row]')].filter((r) => r.querySelector('[data-chart-name]').value || r.querySelector('[data-chart-number]').value).length");
  await type(`[data-chart-row="${begun}"] [data-chart-name]`, 'Skiffs');
  await press('[data-figure-back]', 700);
  await press('.md-fig-chart', 900);
  const kept = await ev("[...document.querySelectorAll('[data-chart-row] [data-chart-name]')].map((e) => e.value)");
  ok('C11 a row with only a name is kept with the chart, in its place, and not drawn', kept[begun] === 'Skiffs' && (await marks())?.marks === drawnBefore && ((await block()) || '').includes('half=') && !/^Skiffs \|/m.test((await block()) || ''), { begun, kept, drawnBefore, now: (await marks())?.marks });

  // C8: Undo, then Remove
  const full = await words();
  await ev("document.querySelector('.forward-only-editor').focus(); null");
  await app.keyCombo('z'); await sleep(900);
  const undone = await words();
  await app.keyCombo('y'); await sleep(900);
  await press('.md-fig-chart', 900);
  await press('[data-figure-remove]', 900);
  const after = await words();
  ok('C8 Undo takes back the last act and Redo brings it; Remove takes the block whole and leaves her words', undone !== full && !after.includes('figure:chart') && after.replace(/\n+/g, '\n') === SEED.replace(/\n+/g, '\n'), { undone: undone !== full, after: after.slice(0, 200) });

  // C10: four themes
  for (const theme of ['plateau', 'flux', 'nomad', 'machina']) {
    await open(theme, 1366, 768);
    await press('[data-figure-make="chart"]', 900);
    for (const [i, [n, v]] of [['Harbour board', '180'], ['Town', '95'], ['Insurers', '60'], ['Berth fees', '25']].entries()) { await type(`[data-chart-row="${i}"] [data-chart-name]`, n); await type(`[data-chart-row="${i}"] [data-chart-number]`, v); }
    await press('[data-chart-kind="pie"]', 1200);
    const m = await marks();
    ok(`C10 ${theme}: a pie of four is drawn on the page from the tab`, !!m && m.marks === 4, m);
    fs.writeFileSync(path.join(dir, `${theme}-1366.png`), Buffer.from((await app.cdp('Page.captureScreenshot', { format: 'png' })).data, 'base64'));
  }
});

const failed = checks.filter((c) => !c.pass);
console.log(`\nFIX-CHART-TAB VERIFY: ${failed.length ? `FAIL — ${failed.length}/${checks.length} failed` : `PASS (${checks.length} checks)`}`);
if (failed.length) process.exitCode = 1;
