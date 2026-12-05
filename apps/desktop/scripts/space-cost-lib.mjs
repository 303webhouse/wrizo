// PROBE BRANCH ONLY (Fable, Dec 4, 4:16 pm: "what does a Space do that a letter does not ... take one thing away at a time"). Not a check: it never fails.
// A 50,000-word page, Arbor's night room (no leaves moving), 1366x768, real CDP keys. Per setup: reload, then 20 rounds of "a", "b", Space, each key timed to
// its frame, with the browser's own task / script / layout / style time for it. The switches are src/store/seProbe.ts; "hits" shows each one bit.
import { withHarness } from './runtime-verify.mjs';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const VOCAB = ['the', 'writer', 'kept', 'going', 'past', 'midnight', 'and', 'a', 'quiet', 'river', 'ran', 'under', 'window', 'of', 'room', 'where', 'she', 'had', 'left', 'her', 'coat'];
const pageOf = (n) => { const out = []; let w = 0; let i = 7; while (w < n) { const len = 12 + (i % 20); const line = []; for (let k = 0; k < len && w < n; k++) { line.push(VOCAB[(i * 7 + k * 3) % VOCAB.length]); w++; } out.push(line.join(' ') + '.'); i++; } return out.join('\n'); };
const q = (a, p) => { const s = a.slice().sort((x, y) => x - y); return s.length ? s[Math.min(s.length - 1, Math.floor(p * s.length))] : NaN; };
const r0 = (x) => Math.round(x);
const NAMES = ['TaskDuration', 'ScriptDuration', 'LayoutDuration', 'RecalcStyleDuration'];

const INSTRUMENT = `(() => {
  const S = window.__se = { t0: 0, writes: 0, bytes: 0 };
  document.addEventListener('keydown', () => { const t0 = S.t0 = performance.now(); S.done = null; requestAnimationFrame(() => setTimeout(() => { S.done = performance.now() - t0; }, 0)); }, true);
  const set = Storage.prototype.setItem;
  Storage.prototype.setItem = function (k, v) { S.writes += 1; S.bytes += String(v).length; return set.call(this, k, v); };
  return true; })()`;
const AFTER = "new Promise((res) => { const wait = () => (window.__se.done === null ? requestAnimationFrame(wait) : requestAnimationFrame(() => setTimeout(() => res(window.__se.done), 0))); wait(); })";

export async function run(mode, setups, words = 50000) {
  const label = mode === 'journal' ? 'FreeWrite' : 'Draft';
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const splashGone = () => app.waitFor("!document.querySelector('.wz-splash')", { timeout: 15000, label: 'splash gone' }).catch(() => {});
    const metrics = async () => { const m = (await app.cdp('Performance.getMetrics')).metrics; return NAMES.map((n) => (m.find((x) => x.name === n)?.value ?? 0) * 1000); };
    await app.emulateDpr(1, 1366, 768);
    await app.goto('/');
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); localStorage.setItem('wrizo-theme','plateau');");
    await app.reload();
    await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk', timeout: 15000 });
    await splashGone();
    const id = `sec-${words}-${Date.now()}`;
    await ev(`window.wrizoCreateJournalPage(${JSON.stringify({ id, text: pageOf(words), createdAt: new Date().toISOString(), origin: 'loose', source: 'page' })})`);
    await sleep(500);
    await ev(`(() => { localStorage.setItem('wrizo-mode-page-${id}', '${mode}'); history.replaceState(null, '', '/#/page/${id}'); })()`);
    let n = 0;
    for (const [name, off] of setups) {
      n += 1;
      await app.reload();
      await app.waitFor("!!document.querySelector('.forward-only-editor')", { timeout: 60000, label: 'the page' });
      await splashGone();
      await ev("document.documentElement.setAttribute('data-room', 'dark'); true");
      await app.mouseMove(8, 8);
      await sleep(7000);
      await ev("(() => { const ed = document.querySelector('.forward-only-editor'); if (document.activeElement !== ed) ed.focus({ preventScroll: true }); const s = getSelection(); const r = document.createRange(); r.selectNodeContents(ed); r.collapse(false); s.removeAllRanges(); s.addRange(r); return true; })()");
      const stood = await ev("[document.documentElement.getAttribute('data-theme'), document.documentElement.getAttribute('data-arbor2-room'), document.querySelector('.forward-only-editor').spellcheck, document.querySelector('.mode-pagecol')?.getAttribute('data-zoom') ?? null]");
      await ev(INSTRUMENT);
      await app.cdp('Performance.enable');
      await ev(`window.__seOff = ${JSON.stringify(Object.fromEntries(off.map((k) => [k, 1])))}; window.__seHit = {}; true`);
      for (const ch of 'ab ab ab ') { await app.typeKeys(ch); await ev(AFTER); await sleep(60); }
      await sleep(600);
      await ev('window.__se.writes = 0; window.__se.bytes = 0; true');
      const rows = { letter: [], space: [] };
      for (let round = 0; round < 20; round += 1) {
        for (const [kind, ch] of [['letter', 'q'], ['letter', 'z'], ['space', ' ']]) {
          const before = await metrics();
          await app.typeKeys(ch);
          const ktf = await ev(AFTER);
          await sleep(60);
          const after = await metrics();
          rows[kind].push([ktf, ...after.map((v, i) => v - before[i])]);
        }
      }
      const tail = await ev("[window.__seHit, window.__se.writes, window.__se.bytes, (document.querySelector('.forward-only-editor').textContent || '').replace(/\\u200b/g, '').slice(-14)]");
      const say = (kind) => { const a = rows[kind]; const col = (i, p = 0.5) => r0(q(a.map((x) => x[i]), p)); return `${kind} frame ${col(0)}/${col(0, 0.95)} task ${col(1)} script ${col(2)} layout ${col(3)} style ${col(4)}`; };
      console.log(`SE ${label} ${n} ${name}: ${say('space')} | ${say('letter')} | hits ${JSON.stringify(tail[0])} | storage writes ${tail[1]} (${tail[2]} chars) | theme ${stood[0]} ${stood[1]} spellcheck ${stood[2]} zoom ${stood[3]} | ends ${JSON.stringify(tail[3])}`);
      // THE BROWSER'S OWN PROFILE of the untouched page: self time per key, the collector and layout/paint (program) included
      if (n === 1) {
        for (const [kind, ch] of [['space', ' '], ['letter', 'q']]) {
          await app.cdp('Profiler.enable'); await app.cdp('Profiler.setSamplingInterval', { interval: 250 }); await app.cdp('Profiler.start');
          for (let i = 0; i < 24; i += 1) { await app.typeKeys(ch); await ev(AFTER); await sleep(60); }
          const { profile } = await app.cdp('Profiler.stop'); await app.cdp('Profiler.disable');
          const self = new Map(); const byId = new Map(profile.nodes.map((nn) => [nn.id, nn]));
          profile.samples.forEach((sid, i) => { const cf = byId.get(sid).callFrame; const k = (cf.functionName || '(anonymous)') + (cf.url ? ' ' + (cf.lineNumber + 1) + ':' + cf.columnNumber : ''); self.set(k, (self.get(k) || 0) + (profile.timeDeltas[i] || 0)); });
          console.log(`PROFILE ${label} ${kind}: ` + [...self.entries()].filter(([k]) => !/^\(idle\)/.test(k)).sort((x, y) => y[1] - x[1]).slice(0, 10).map(([k, v]) => k + ' ' + (v / 24000).toFixed(1)).join(' | ') + ' (ms per key)');
        }
      }
    }
  });
}
