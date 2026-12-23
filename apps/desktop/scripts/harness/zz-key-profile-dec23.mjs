// PROBE ONLY (never named): what a key costs on a long Page, function by function, on an UNMINIFIED build (vite.config minify:false on the probe branch).
// Free Write typing at the end; Draft typing in the middle; 20,000 and 50,000 words. For each: key-to-frame median, and the profile's top self and total (inclusive) times, ms a key.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { withHarness } from '../runtime-verify.mjs';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const VOCAB = ['the', 'writer', 'kept', 'going', 'past', 'midnight', 'and', 'a', 'quiet', 'river', 'ran', 'under', 'window', 'of', 'room', 'where', 'she', 'had', 'left', 'her', 'coat'];
const pageOf = (n) => { const out = []; let w = 0; let i = 7; while (w < n) { const len = 12 + (i % 20); const line = []; for (let k = 0; k < len && w < n; k++) { line.push(VOCAB[(i * 7 + k * 3) % VOCAB.length]); w++; } out.push(line.join(' ') + '.'); i++; } return out.join('\n'); };
const SIZES = [20000, 50000];
const AFTER = "new Promise((res) => requestAnimationFrame(() => setTimeout(() => res(performance.now() - window.__kp), 0)))";
const out = [];
try { await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const splashGone = () => app.waitFor("!document.querySelector('.wz-splash')", { timeout: 15000, label: 'splash gone' }).catch(() => {});
  await app.emulateDpr(1, 2560, 1250);
  await app.goto('/');
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); null");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk', timeout: 15000 });
  await splashGone();
  for (const n of SIZES) for (const stage of ['journal', 'drafting']) {
    const id = `kp-${stage}-${n}`;
    await ev(`window.wrizoCreateJournalPage(${JSON.stringify({ id, text: pageOf(n), createdAt: new Date().toISOString(), origin: 'loose', source: 'page' })})`);
    await sleep(500);
    await ev(`(() => { localStorage.setItem('wrizo-mode-page-${id}', '${stage}'); history.replaceState(null, '', '/#/page/${id}'); })()`);
    await app.reload();
    await app.waitFor("!!document.querySelector('.forward-only-editor')", { timeout: 40000, label: 'the page' });
    await splashGone(); await app.mouseMove(8, 8); await sleep(9000);
    // Free Write: the caret at the end; Draft: at the end of the line half way down
    await ev(`(() => { const ed = document.querySelector('.forward-only-editor'); ed.focus({ preventScroll: true }); if ('${stage}' === 'journal') return true;
      const w = document.createTreeWalker(ed, NodeFilter.SHOW_TEXT); const nodes = []; let t; while ((t = w.nextNode())) if (t.nodeValue.trim().length > 20) nodes.push(t);
      const m = nodes[Math.floor(nodes.length / 2)]; const s = getSelection(); s.collapse(m, m.nodeValue.length); m.parentElement.scrollIntoView({ block: 'center' }); return true; })()`);
    await sleep(800);
    await ev("(() => { if (!window.__kpOn) { window.__kpOn = 1; document.addEventListener('keydown', () => { window.__kp = performance.now(); }, true); } return true; })()");
    const kinds = { letter: [], space: [], enter: [] };
    for (let r = 0; r < 12; r += 1) for (const [kind, ch] of [['letter', 'a'], ['letter', 'b'], ['space', ' '], ['letter', 'c'], ['enter', '\n']]) { await app.typeKeys(ch); kinds[kind].push(await ev(AFTER)); await sleep(60); }
    await app.cdp('Profiler.enable'); await app.cdp('Profiler.setSamplingInterval', { interval: 200 }); await app.cdp('Profiler.start');
    const KEYS = 60;
    for (let i = 0; i < KEYS; i += 1) { await app.typeKeys('abc d'[i % 5]); await ev(AFTER); }
    const { profile } = await app.cdp('Profiler.stop'); await app.cdp('Profiler.disable');
    const byId = new Map(profile.nodes.map((nn) => [nn.id, nn])); const parent = new Map(); profile.nodes.forEach((nn) => (nn.children || []).forEach((c) => parent.set(c, nn.id)));
    const name = (nn) => (nn.callFrame.functionName || '(anonymous)') + (nn.callFrame.url ? ' ' + String(nn.callFrame.url).split('/').pop().slice(0, 14) + ':' + (nn.callFrame.lineNumber + 1) : '');
    const self = new Map(), total = new Map();
    profile.samples.forEach((sid, i) => { const dt = profile.timeDeltas[i] || 0; let cur = byId.get(sid); self.set(name(cur), (self.get(name(cur)) || 0) + dt); const seen = new Set(); while (cur) { const k = name(cur); if (!seen.has(k)) { seen.add(k); total.set(k, (total.get(k) || 0) + dt); } cur = byId.get(parent.get(cur.id)); } });
    const top = (m, k) => [...m.entries()].sort((a, b) => b[1] - a[1]).slice(0, k).map(([f, v]) => [f, Math.round(v / KEYS / 10) / 100]);
    const med = (a) => { const s = a.slice().sort((x, y) => x - y); return Math.round(s[Math.floor(s.length / 2)] * 10) / 10; };
    out.push({ words: n, stage, keyToFrame: { letter: med(kinds.letter), space: med(kinds.space), enter: med(kinds.enter) }, self: top(self, 40), total: top(total, 60) });
    console.log(`KEY ${n} ${stage} letter ${med(kinds.letter)} space ${med(kinds.space)} enter ${med(kinds.enter)}`);
  }
}); } catch (e) { console.log('ERROR', e && e.stack || e); }
const dir = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'key-profile');
fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(path.join(dir, 'profile.json'), JSON.stringify(out, null, 1));
console.log(out.length === 4 ? 'KEY-PROFILE VERIFY: PASS (a measurement)' : 'KEY-PROFILE VERIFY: FAIL');
process.exit(out.length === 4 ? 0 : 1);
