// W3 (Nick's Flux review, Dec 21, 3:33 pm: "the note about keeping the signal going that fades in upon a stop in writing comes in a little too soon and should be at the bottom of the page"; Fable 3:35 pm item 1).
// THE NOTE WAITS 9 s AND STANDS AT THE WINDOW'S FOOT. Today: it shows 4.0 s after her last key (counted once the entry line has gone), centred about 1.6 lines under her writing line.
// Flux, Wire In, 1366 x 768. A key once the entry line has gone; the note's own appearance is stamped by a MutationObserver (the nearest a page can read to the frame it is added), and its box read once it has faded in.
//   N1  the note is absent 8.0 s after her last key (it was there at 4)
//   N2  it comes 8.9 to 9.9 s after her last key
//   N3  it stands centred on the window (within 2 px) and its centre is 50 to 62 px up from the window's foot
//   N4  it is clear of her words and the caret (its top is below the caret's bottom)
//   N6  its words are 11 px at 1366 and 15 px at 2560 (the one size rule, store/sizeAt.ts), judged on a second pass at 2560 x 1250, where N1 to N5 hold as well
//   N5  it reads KEEP THE SIGNAL · ANY WORD WILL DO and is opaque once its fade is done (the words and the fade are as before)
//   MUT the judges go RED on today's note (4 s, under her writing line) and pass the new one
// Run: node scripts/harness/wirein-note-foot.mjs (from apps/desktop; Actions or the box).
process.env.WS_ARBOR2 = 'default';
process.env.WS_MACHINA2 = 'default';
const { withHarness } = await import('../runtime-verify.mjs');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'} ${name}${detail ? '  ' + String(detail).slice(0, 900) : ''}`); };
const J = (v) => JSON.stringify(v);

// THE JUDGES, pure
const N1 = (mid) => mid.has === false && mid.el >= 7900;
const N2 = (d) => d != null && d >= 8900 && d <= 9900;
const N3 = (p) => !!p && Math.abs(p.cx - p.w / 2) <= 2 && p.foot >= 50 && p.foot <= 62;
const N4 = (p) => !!p && p.clear === true;
const N6 = (p, w) => !!p && p.fs === (w >= 2560 ? 15 : 11);
const N5 = (p) => !!p && /^KEEP THE SIGNAL · ANY WORD WILL DO$/.test(String(p.text).trim().toUpperCase()) && p.op >= 0.99;

for (const [VW, VH] of [[1366, 768], [2560, 1250]]) { try { await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const soft = async (expr, timeout = 20000) => { try { await app.waitFor(expr, { label: expr.slice(0, 60), timeout }); return true; } catch { return false; } };
  await app.emulateDpr(1, VW, VH);
  await app.goto('/');
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); localStorage.setItem('wrizo-theme','flux'); true");
  await app.reload();
  await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 20000 });
  await ev(`window.wrizoCreateJournalPage(${J({ id: 'w3n', text: 'The note waits for her.', createdAt: new Date().toISOString(), origin: 'loose', source: 'page' })}); window.wrizoFlushNow(); true`);
  await ev("localStorage.setItem('wrizo-mode-page-w3n', 'journal'); null");
  await ev("history.replaceState(null, '', '/#/page/w3n'); true");
  await app.reload();
  await soft("!!document.querySelector('[data-flux3-corridor]')");
  await soft("!document.querySelector('.wz-splash')");
  await ev("(() => { const P = window.__pin = { key: null, shown: null }; document.addEventListener('keydown', () => { P.key = performance.now(); }, { capture: true }); new MutationObserver(() => { if (P.key !== null && P.shown === null && document.querySelector('.flux3-nudge')) P.shown = performance.now(); }).observe(document.body, { childList: true, subtree: true }); })()");
  await sleep(4300);   // the entry line (3 s + 0.6 s fade) has gone
  await ev("document.querySelector('.forward-only-editor').focus({ preventScroll: true }); true");
  await app.typeKeys('x');
  await sleep(7900);
  const mid = await ev("({ el: Math.round(performance.now() - window.__pin.key), has: !!document.querySelector('.flux3-nudge') })");
  let d = null;
  for (let i = 0; i < 90 && d === null; i += 1) { await sleep(100); d = await ev('window.__pin.shown === null ? null : Math.round(window.__pin.shown - window.__pin.key)'); }
  await sleep(1200);
  const p = await ev(`(() => { const n = document.querySelector('.flux3-nudge'); const c = document.querySelector('.flux-block-caret'); if (!n) return null; const q = n.getBoundingClientRect(), k = c ? c.getBoundingClientRect() : null; const cs = getComputedStyle(n); return { text: n.textContent, op: +cs.opacity, fs: parseFloat(cs.fontSize), cx: Math.round(q.left + q.width / 2), w: innerWidth, foot: Math.round(innerHeight - (q.top + q.height / 2)), clear: k ? q.top > k.bottom : null }; })()`);
  console.log(`MEASURE ${VW} ${J({ mid, shownAfterKeyMs: d, p })}`);
  const tag = `${VW}: `;
  ok(`N1 ${tag}the note is absent 8 s after her last key (el ${mid.el} ms, has ${mid.has})`, N1(mid), J(mid));
  ok(`N2 ${tag}it comes 8.9 to 9.9 s after her last key (${d} ms)`, N2(d), '');
  ok(`N3 ${tag}it is centred on the window and its centre is 50 to 62 px up from the foot (cx ${p && p.cx} of ${p && p.w / 2}, foot ${p && p.foot} px)`, N3(p), J(p));
  ok(`N4 ${tag}it is clear of her words and the caret`, N4(p), J(p));
  ok(`N6 ${tag}its words are ${VW >= 2560 ? 15 : 11} px (${p && p.fs}), by the one size rule`, N6(p, VW), J(p));
  ok(`N5 ${tag}it reads KEEP THE SIGNAL · ANY WORD WILL DO and is opaque once its fade is done`, N5(p), J(p));
}); } catch (e) { console.log('HARNESS ERROR', e && e.stack || e); ok('HARNESS ' + String(e && e.message || e).slice(0, 300), false); } }

// MUT: today's note (4.0 s, about 1.6 lines under her line: a centre of 285 px up from the foot of a 768 px window) against the new
const todays = { mid: { has: true, el: 7900 }, d: 4000, p: { text: 'Keep the signal · any word will do', op: 1, cx: 683, w: 1366, foot: 285, clear: true } };
const wanted = { mid: { has: false, el: 7950 }, d: 9100, p: { text: 'KEEP THE SIGNAL · ANY WORD WILL DO', op: 1, cx: 683, w: 1366, foot: 56, clear: true } };
ok('MUT the judges go RED on today\'s note (there at 4 s, under her writing line) and pass the new one', !N1(todays.mid) && !N2(todays.d) && !N3(todays.p) && N1(wanted.mid) && N2(wanted.d) && N3(wanted.p) && N4(wanted.p) && N5(wanted.p), J({ todays: [N1(todays.mid), N2(todays.d), N3(todays.p)], wanted: [N1(wanted.mid), N2(wanted.d), N3(wanted.p), N4(wanted.p), N5(wanted.p)] }));

const bad = checks.filter((c) => !c.pass).length;
if (process.env.HARNESS_PARKED === '1') console.log('\nWIREIN-NOTE-FOOT PARKED: PASS (0 records) - a new file; it parks nothing of its own');
console.log(bad ? `\nWIREIN-NOTE-FOOT VERIFY: FAIL - ${bad}/${checks.length} failed` : `\nWIREIN-NOTE-FOOT VERIFY: PASS (${checks.length} checks)`);
process.exit(bad ? 1 : 0);
