// DISTRACTION FREE STOPS WIRE IN'S SIGNAL BLOCKS (Fable, Nov 27, 11:02 pm, FIX Q1: A; Nick: Distraction Free turns off "the more intrusive visuals"). Flux, Wire In, 1366 x 768, on the real default (WS_FLOURISH=1: her saved fact decides).
//   C  with it off (the control): lines she finishes turn into signal blocks, and the older text is clipped away under them
//   N  with it on: after the same writing and the same pause no block is drawn, and her finished lines stand as plain text (not clipped; a point on the first line reaches her words)
//   B  off again: the blocks return as she writes
// Run: node scripts/harness/wirein-df-blocks.mjs (from apps/desktop; Actions or the box).
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_FLOURISH: '1', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'} ${name}${detail ? '  ' + String(detail).slice(0, 600) : ''}`); };
const J = (v) => JSON.stringify(v);
const LINE = ' and the corridor keeps going forward with more plain words now, on and on across the measure of the page until it wraps again and again, line after line';

try { await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const soft = async (expr, timeout = 12000) => { try { await app.waitFor(expr, { label: expr.slice(0, 60), timeout }); return true; } catch { return false; } };
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); localStorage.setItem('wrizo-theme','flux'); localStorage.setItem('wrizo-ambiance-dial','50'); true");
  await app.reload();
  await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 20000 });
  const write = async (id, df) => {
    await ev(`window.wrizoCreateJournalPage(${J({ id, text: 'The first line stands here.', createdAt: new Date().toISOString(), origin: 'loose', source: 'page' })}); localStorage.setItem('wrizo-mode-page-${id}', 'journal'); window.wrizoFlushNow(); window.wrizoPrefs.set('distractionFree', { on: ${df} }); location.hash = '#/'; true`);
    await sleep(600);
    await ev(`location.hash = '#/page/${id}'; true`);
    await soft("document.documentElement.hasAttribute('data-flux3-jacked') && !!document.querySelector('.forward-only-editor')");
    await soft("!document.querySelector('.wz-splash')");
    await sleep(2500);
    await ev("(() => { const ed = document.querySelector('.forward-only-editor'); ed.focus({ preventScroll: true }); const r = document.createRange(); r.selectNodeContents(ed); r.collapse(false); const g = getSelection(); g.removeAllRanges(); g.addRange(r); return true; })()");
    for (const ch of LINE + LINE) { await app.typeKeys(ch); await sleep(15); }
    await app.mouseMove(8, 8);
    for (let i = 0; i < 40; i += 1) { await sleep(150); if ((await ev("document.querySelectorAll('[data-flux3-compile] .flux3-compile-row').length")) > 0) break; }
    await sleep(900);
    return ev("(() => { const ed = document.querySelector('.forward-only-editor'); const cs = getComputedStyle(ed); const r = document.createRange(); r.selectNodeContents(ed); const first = [...r.getClientRects()].find((q) => q.width > 20 && q.height > 4); const at = first ? document.elementFromPoint(first.left + 10, first.top + first.height / 2) : null; return { clip: cs.clipPath, lines: Math.round(ed.offsetHeight / parseFloat(cs.lineHeight)), top: first ? Math.round(first.top) : null, hit: !!at && ed.contains(at), rows: document.querySelectorAll('[data-flux3-compile] .flux3-compile-row').length, words: document.querySelectorAll('.flux3-compile-word').length, jacked: document.documentElement.hasAttribute('data-flux3-jacked'), text: ed.textContent.length }; })()");
  };
  const off = await write('wdf1', false);
  ok('C with it off, finished lines turn into signal blocks', off.jacked && off.rows > 0 && off.words > 0 && off.clip.startsWith('inset') && off.lines >= 4 && !off.hit, J(off));
  const on = await write('wdf2', true);
  ok('N with it on, no block is drawn and her words stay on the page', on.jacked && on.rows === 0 && on.words === 0 && on.text > LINE.length, J(on));
  ok('P with it on, her finished lines stand as plain text', on.jacked && on.clip === 'none' && on.lines >= 4 && on.hit, J(on));
  const back = await write('wdf3', false);
  ok('B off again, the blocks return', back.jacked && back.rows > 0 && back.clip.startsWith('inset'), J(back));
}); } catch (e) { ok('the run completed', false, e && e.stack || String(e)); }

const bad = checks.filter((c) => !c.pass).length;
if (process.env.HARNESS_PARKED === '1') console.log('\nWIREIN-DF-BLOCKS PARKED: PASS (0 records) - a new file; it parks nothing of its own');
console.log(bad ? `\nWIREIN-DF-BLOCKS VERIFY: FAIL - ${bad}/${checks.length} failed` : `\nWIREIN-DF-BLOCKS VERIFY: PASS (${checks.length} checks)`);
process.exit(bad ? 1 : 0);
