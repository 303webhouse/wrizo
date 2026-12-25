// walk-title-dec23.mjs - IN THE WALK A CARD'S FIRST LINE IS LARGE ONLY WHEN IT IS A TITLE (Fable, Dec 23, 2:28 pm: "when her own Return ends it, or when the whole Card is one line that fits on one line at that size. Anything else is the
// reading size all through"). It was the first line as the browser broke it, so at 1366 a long first sentence stood half heading and half text. Four themes, at 2560 x 1250 and 1366 x 768:
//   T1  a title and her Return, then text: the first line wears the title's look, the rest does not
//   T2  a Card of one short line: the title's look
//   T3  a long first sentence that runs over a line, alone or with a Return after it: the reading size all through
//   T4  typed in the Walk: a short line is a title; typed on until it runs over, it is not; taken back, it is again. Her words are what she typed
//   T5  nothing is saved by looking: the four Cards' boxes are byte for byte the same after the Walk has shown each
// Verdict: `WALK-TITLE VERIFY: PASS|FAIL`. Run on Actions (harness.yml), never on the box.
import { withHarness } from '../runtime-verify.mjs';

Object.assign(process.env, { WS_REORG: '1', WS_ANON: '1' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), J = JSON.stringify, AT = '2026-12-02T00:00:00.000Z';
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail });
const LONG = 'The bell rings at low water and nobody owns up to it, and nobody has owned up to it since the winter the harbour froze and the last of the salt barges went down with every light on it still lit.';
const TEXTS = [['w1', 'The Crossing\nMara goes out before dawn and counts the posts.'], ['w2', 'The crown is a bell.'], ['w3', LONG], ['w4', `${LONG}\nAsk Mara.`]];
const BOXES = TEXTS.map(([id, text], i) => ({ id, kind: 'text', x: 0.04 + i * 0.24, y: 0.08, w: 0.2, h: 0.2, z: i + 1, text, updatedAt: AT }));

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const soft = async (e, timeout = 15000) => { try { await app.waitFor(e, { label: e.slice(0, 60), timeout }); return true; } catch { return false; } };
  // the first line's own look against the text's: what ::first-line gives, and whether every line of the Card is one size
  const READ = `(() => { const c = document.querySelector('.walk-card[aria-current="step"]'), e = c && c.querySelector('.board-popup-editor'); if (!e) return null; const f = getComputedStyle(e, '::first-line'), s = getComputedStyle(e), r = document.createRange(); r.selectNodeContents(e); const tops = []; for (const q of r.getClientRects()) if (q.width > 1 && !tops.some((t) => Math.abs(t - q.top) < 4)) tops.push(q.top);
    return { id: c.dataset.boxId, first: parseFloat(f.fontSize), text: parseFloat(s.fontSize), weight: f.fontWeight, lines: tops.length, words: e.textContent.length }; })()`;
  const S = [];
  for (const [w, h] of [[2560, 1250], [1366, 768]]) for (const theme of ['machina', 'plateau', 'flux', 'nomad']) {
    const o = { tag: `${theme} ${w}`, theme, at: {} };
    await app.emulateDpr(1, w, h); await app.goto('/');
    await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version', '4'); localStorage.setItem('wrizo-nomad', '1'); localStorage.setItem('wrizo-nomad-doors-named', '1'); localStorage.setItem('wrizo-theme', '${theme}'); history.replaceState(null, '', '/?reorg=1#/'); null`);
    await app.reload(); await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 20000 }); await soft("!document.querySelector('.wz-splash')", 20000);
    await ev(`window.wrizoCreateJournalPage(${J({ id: 'wt-board', text: 'The Crossing', pageType: 'board', origin: null, source: null, createdAt: AT, boxes: BOXES })}); window.wrizoFlushNow(); history.replaceState(null, '', '/?reorg=1#/page/wt-board'); true`); await sleep(300);
    await app.reload(); o.there = await soft("!!document.querySelector('.board-canvas [data-box-id=\"w1\"]') && !document.querySelector('.wz-splash') && typeof window.wrizoStoredBoxes === 'function'", 20000); await sleep(1200);
    // SUPERSEDED (Dec 25, piece H: a Board's views are words; the Walk, the Outline, the Table and the Web stand under More), verbatim:
    //> o.first = await ev("JSON.stringify(window.wrizoStoredBoxes('wt-board'))"); await ev("document.querySelector('.show-as-btn[data-view=\"walk\"]')?.click(); null"); await sleep(1300);
    o.first = await ev("JSON.stringify(window.wrizoStoredBoxes('wt-board'))");
    await ev("(() => { if (!document.querySelector('.show-as-btn[data-view=\"walk\"]')) document.querySelector('[data-board-more]')?.click(); return true; })()"); await sleep(300);
    await ev("document.querySelector('.show-as-btn[data-view=\"walk\"]')?.click(); null"); await sleep(1300);
    for (let i = 0; i < 4; i += 1) { const r = await ev(READ); if (r) o.at[r.id] = r; if (i < 3) { await ev("document.querySelector('.walk-nav[data-dir=\"next\"]')?.click(); null"); await sleep(900); } }
    await sleep(2400); o.same = (await ev("JSON.stringify(window.wrizoStoredBoxes('wt-board'))")) === o.first;
    if (theme === 'machina' || theme === 'nomad') {   // typed on the short one
      for (let i = 0; i < 2; i += 1) { await ev("document.querySelector('.walk-nav[data-dir=\"prev\"]')?.click(); null"); await sleep(900); }
      o.type = [await ev(READ)];
      await ev("(() => { const e = document.querySelector('.walk-card[aria-current=\"step\"] .board-popup-editor'); e.focus(); const s = getSelection(); s.selectAllChildren(e); s.collapseToEnd(); return true; })()");
      const more = ' And it has hung there under the water since before there was a town to hear it, green and whole, with its tongue tied so that nobody would.';
      await app.typeKeys(more); await sleep(700); o.type.push(await ev(READ)); for (let i = 0; i < more.length; i += 1) await app.key('Backspace'); await sleep(700); o.type.push(await ev(READ));
    }
    S.push(o);
  }
  const all = (f, list = S) => list.length > 0 && list.every((s) => { try { return !!f(s); } catch { return false; } }), say = (f) => J(S.map((s) => { try { return [s.tag, f(s)]; } catch (e) { return [s.tag, String(e).slice(0, 50)]; } }));
  const titled = (r) => r.first !== r.text && Number(r.weight) >= 600, plain = (r) => r.first === r.text, typed = S.filter((s) => s.type);
  ok('T1 a title and her Return, then text: the first line wears the title\'s look', all((s) => s.there && titled(s.at.w1)), say((s) => [s.at.w1.first, s.at.w1.text]));
  ok('T2 a Card of one short line wears it too', all((s) => titled(s.at.w2)), say((s) => [s.at.w2.first, s.at.w2.text]));
  ok('T3 a first sentence that runs over a line is the reading size all through, with a Return after it or not', all((s) => [s.at.w3, s.at.w4].every((r) => plain(r) && r.lines >= 2)), say((s) => [s.at.w3, s.at.w4].map((r) => [r.first, r.text, r.lines])));
  ok('T4 typed on until it runs over it is a title no more, and taken back it is one again', all((s) => titled(s.type[0]) && plain(s.type[1]) && s.type[1].words === s.type[0].words + 140 && titled(s.type[2]) && s.type[2].words === s.type[0].words, typed) && typed.length === 4, say((s) => s.type && s.type.map((r) => r && [r.first, r.text, r.words])));
  ok('T5 looking saves nothing', all((s) => s.first.length > 700 && s.same), say((s) => s.same));
});

for (const c of checks) console.log(`${c.pass ? 'ok  ' : 'FAIL'} ${c.name}  ${c.detail}`);
const failed = checks.filter((c) => !c.pass).length + (checks.length === 5 ? 0 : 1);
console.log(failed ? `WALK-TITLE VERIFY: FAIL (${failed} of ${checks.length})` : `WALK-TITLE VERIFY: PASS (${checks.length} checks)`);
process.exitCode = failed ? 1 : 0;
