// nomad-latency.mjs - THE TYPING-LATENCY RUN IN NOMAD (owed since S1: Fable's build brief "run typing-latency-scroll on a 20,000-word page in Nomad before naming S1 and S3"; her Dec 2 order, 12:56 pm
// turns list item 1: "Run it on nomad/s2 with ?nomad=1, night and day rooms, beside Machina on the same build as the control. Report p50 and p95 for typing, Space and Enter at 50k words, each beside the
// control. Nomad stays behind its gate whatever the numbers say; a slow-down is reported, not a blocker (Nick's rule).").
// A TIMING FILE: it runs on the box, on a granted turn (scripts/box-take.mjs), never on a hosted runner.
// A MEASUREMENT, NOT A CHECK, so it stands in scripts/ and NOT in scripts/harness/ (run-suite runs every .mjs there: it sat in harness/ and ran in L32's pair, about 400 s a leg).
// THE METHOD is flux3-latency.mjs's and rhizome-latency's, verbatim in what it reads: keydown -> the second animation frame after that key's `beforeinput` (this editor never fires `input` on a key).
//   ARMS, interleaved in rounds (the order rotates each round; round 0 is a discarded warm-up), each on the SAME 50,000-word page in Draft, caret at the end, at 1920 x 1080, with the reorg ON in every arm:
//     C  the control: Machina, on this build.
//     N  Nomad's night room (?nomad=1, data-room dark): the horizon, the ember pool, the calm, the doors drawn.
//     D  Nomad's day room (data-room light).
//   KEYS per round: 44 letters, 24 Spaces and 24 Enters, one every ~90 ms. Each kind is read apart.
//   PREMISES (each arm stood where it claims): the theme, the Nomad mark on <html>, the room in force, the doors drawn (Nomad arms), Draft, the 50k page as rows, and at least 90% of the keys metered.
//   THE VERDICT LINE says whether the RUN is sound (premises hold); the NUMBERS are information, printed beside the control, and never a blocker.
// Run: WS_BOX_TURN=<token> node scripts/nomad-latency.mjs   (from apps/desktop; dist-web built from the branch; NOMAD_ROUNDS=<n>, default 6)
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { withHarness } from './runtime-verify.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const DESKTOP = path.resolve(here, '..');
const REPO = path.resolve(DESKTOP, '..', '..');
const ROUNDS = Math.max(3, Number(process.env.NOMAD_ROUNDS || 6));
// S3b: the driver pins every flourish OFF unless a file asks (runtime-verify.mjs): Nomad's sky is its flourish, so this run asks, and its premises require the sky drawn. (Machina's is on either way.)
process.env.WS_FLOURISH = '1';
const VIEW = [1920, 1080];
const WORDS = 50000;
const PAGE = 'nl-page';
const KINDS = [['letter', 44, 'x'], ['space', 24, ' '], ['enter', 24, '\n']];
const GAP = 90;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass, detail }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? '  [' + detail + ']' : ''}`); };
const VOCAB = ['the', 'writer', 'kept', 'going', 'past', 'midnight', 'and', 'a', 'quiet', 'river', 'ran', 'under', 'window', 'of', 'room', 'where', 'she', 'had', 'left', 'her', 'coat'];
const pageText = (n) => { const out = []; let w = 0; let i = 7; while (w < n) { const len = 40 + (i % 90); const line = []; for (let k = 0; k < len && w < n; k++) { line.push(VOCAB[(i * 7 + k * 3) % VOCAB.length]); w++; } out.push(line.join(' ')); i += 13; if (out.length % 5 === 0) out.push(''); } return out.join('\n'); };
const stat = (xs) => { const s = (xs || []).slice().sort((a, b) => a - b); const q = (p) => (s.length ? s[Math.min(s.length - 1, Math.floor(p * s.length))] : null); return { n: s.length, p50: q(0.5), p95: q(0.95), max: s.length ? s[s.length - 1] : null }; };
const r1 = (x) => (x === null || x === undefined ? 'n/a' : (Math.round(x * 10) / 10).toFixed(1));

function buildIdentity() {
  const out = { head: null, dirtySrc: null, bundle: null };
  try {
    const html = fs.readFileSync(path.join(DESKTOP, 'dist-web', 'index.html'), 'utf8');
    out.bundle = (html.match(/assets\/(index-[\w-]+\.js)/) || [])[1] || null;
    const git = (...a) => execFileSync('git', a, { cwd: REPO, stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim();
    out.head = git('rev-parse', 'HEAD');
    out.dirtySrc = git('status', '--porcelain', '--', 'apps/desktop/src').split('\n').filter(Boolean).length;
  } catch { /* reported as null */ }
  return out;
}
const BUILD = buildIdentity();
console.log(`BUILD: tree=${BUILD.head} bundle=${BUILD.bundle} dirtySrcFiles=${BUILD.dirtySrc} rounds=${ROUNDS}`);

const ARMS = {
  C: { label: 'Machina (control)', theme: 'machina', search: '/?reorg=1', room: null },
  N: { label: 'Nomad, night room', theme: 'nomad', search: '/?reorg=1&nomad=1', room: 'dark' },
  D: { label: 'Nomad, day room', theme: 'nomad', search: '/?reorg=1&nomad=1', room: 'light' },
};
// NOMAD_SPLIT=1 adds three information arms, each Nomad's night room with ONE part taken away, so a cost can be placed:
//   H  the horizon layer off (the Customize switch, data-tc-no-horizon)   E  the ember pool off (data-tc-no-ember)   S  the letter halo off (text-shadow none, injected)
if (process.env.NOMAD_SPLIT === '1') {
  ARMS.H = { label: 'Nomad night, no horizon', theme: 'nomad', search: '/?reorg=1&nomad=1', room: 'dark', attrs: ['data-tc-no-horizon'] };
  ARMS.E = { label: 'Nomad night, no ember', theme: 'nomad', search: '/?reorg=1&nomad=1', room: 'dark', attrs: ['data-tc-no-ember'] };
  ARMS.S = { label: 'Nomad night, no halo', theme: 'nomad', search: '/?reorg=1&nomad=1', room: 'dark', css: '.mode-page .forward-only-editor, .mode-page .forward-only-editor * { text-shadow: none !important; }' };
}
const NAMES = Object.keys(ARMS);
const results = Object.fromEntries(NAMES.map((n) => [n, []]));   // per arm: rounds of { letter: [ms], space: [ms], enter: [ms] }
const stood = Object.fromEntries(NAMES.map((n) => [n, []]));

try {
  await withHarness(async (app) => {
    const splashGone = () => app.waitFor("!document.querySelector('.wz-splash')", { timeout: 20000, label: 'splash gone' }).catch(() => {});
    const hashTo = async (h) => { await app.evalJs(`location.hash = ${JSON.stringify(h)}`); await sleep(300); };
    await app.emulateDpr(1, VIEW[0], VIEW[1]);
    await app.goto('/');
    await app.evalJs("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4')");
    await app.reload();
    await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk' });
    await splashGone();
    // the 50,000-word page, through the app's own seam (it flushes before it returns), in Draft
    await app.evalJs(`window.wrizoCreateJournalPage(${JSON.stringify({ id: PAGE, text: pageText(WORDS), createdAt: '2026-04-01T00:00:00.000Z', origin: null, source: null })})`);
    await app.evalJs(`localStorage.setItem('wrizo-mode-page-${PAGE}', 'drafting')`);
    await sleep(800);

    const runArm = async (name, round) => {
      const arm = ARMS[name];
      await hashTo('#/');
      await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk before the arm' });
      await app.evalJs(`localStorage.setItem('wrizo-theme', ${JSON.stringify(arm.theme)}); localStorage.setItem('wrizo-theme-prefs', JSON.stringify({ voice: 'serif', page: 'dark', fade: 'on' })); ${arm.theme === 'nomad' ? "localStorage.setItem('wrizo-nomad', '1');" : ''}`);
      await app.evalJs(`history.replaceState(null, '', ${JSON.stringify(arm.search)} + '#/page/' + ${JSON.stringify(PAGE)})`);
      await app.reload();
      await app.waitFor("!!document.querySelector('.forward-only-editor .wz-row, .forward-only-editor')", { timeout: 40000, label: 'the 50k page after reload' }).catch(() => {});
      await splashGone();
      if (arm.room) {
        await app.evalJs(`document.documentElement.setAttribute('data-room', ${JSON.stringify(arm.room)})`);
        await app.waitFor(`document.documentElement.getAttribute('data-nomad-room') === ${JSON.stringify(arm.room)}`, { timeout: 8000, label: 'the room' }).catch(() => {});
      } else await app.evalJs("document.documentElement.removeAttribute('data-room')");
      // DRAFT, the ordinary page, by the tab itself (flux3-latency's way): the stored per-page mode did not hold, and the first run measured Free Write
      await app.evalJs("document.querySelector('[data-mode-key=\"draft\"]')?.click()");
      await app.waitFor("document.querySelector('[data-mode-key=\"draft\"]')?.getAttribute('aria-selected') === 'true' && !!document.querySelector('.forward-only-editor')", { timeout: 8000, label: 'Draft' }).catch(() => {});
      for (const a of arm.attrs ?? []) await app.evalJs(`document.documentElement.setAttribute(${JSON.stringify(a)}, '')`);
      if (arm.css) await app.evalJs(`(() => { const s = document.createElement('style'); s.id = 'nl-probe'; s.textContent = ${JSON.stringify(arm.css)}; document.head.appendChild(s); })()`);
      await sleep(2600);   // the mode switch's own re-persist lands about a second after it; the doors measure; the rows settle
      await app.evalJs("document.querySelector('.forward-only-editor').focus(); (() => { const ed = document.querySelector('.forward-only-editor'); const r = document.createRange(); r.selectNodeContents(ed); r.collapse(false); const s = getSelection(); s.removeAllRanges(); s.addRange(r); })()");
      await sleep(600);
      const where = await app.evalJs(`(() => { const root = document.documentElement, ed = document.querySelector('.forward-only-editor'), tab = document.querySelector('[data-mode-key][aria-selected="true"]');
        return { theme: root.getAttribute('data-theme'), nomad: root.getAttribute('data-nomad'), room: root.getAttribute('data-nomad-room'), doors: document.querySelectorAll('.nomad-door').length, mode: tab ? tab.getAttribute('data-mode-key') : null,
          rows: document.querySelectorAll('.forward-only-editor .wz-row').length, chars: ed ? ed.textContent.length : 0, layer: !!document.getElementById('nomad-room'), sky: !!document.querySelector('.nomad-sky'), readMs: window.wrizoNomadReadMs ?? null }; })()`);
      if (round > 0) stood[name].push(where);
      // the meter: keydown -> the second animation frame after the key's beforeinput, tagged by the kind being typed
      await app.evalJs(`(() => { window.__lat = []; window.__kind = 'letter'; let t0 = 0; if (window.__latOff) window.__latOff();
        const mark = (t, k) => requestAnimationFrame(() => requestAnimationFrame(() => { window.__lat.push({ ms: performance.now() - t, kind: k }); }));
        const kd = (e) => { t0 = performance.now(); if (e.key === 'Enter') mark(t0, 'enter'); }; const bi = () => { if (window.__kind !== 'enter') mark(t0, window.__kind); };
        document.addEventListener('keydown', kd, true); document.addEventListener('beforeinput', bi, true);
        window.__latOff = () => { document.removeEventListener('keydown', kd, true); document.removeEventListener('beforeinput', bi, true); }; return true; })()`);
      for (const [kind, count, ch] of KINDS) {
        await app.evalJs(`window.__kind = ${JSON.stringify(kind)}`);
        for (let i = 0; i < count; i += 1) { await app.typeKeys(ch === 'x' ? VOCAB[i % VOCAB.length][0] : ch); await sleep(GAP); }
        await sleep(300);
      }
      const lat = await app.evalJs('window.__lat.slice()');
      const per = { letter: [], space: [], enter: [] };
      for (const x of lat) per[x.kind]?.push(x.ms);
      return per;
    };

    const order = NAMES;
    for (let round = 0; round <= ROUNDS; round += 1) {
      const rot = order.map((_, i) => order[(i + round) % order.length]);   // the order rotates each round
      for (const name of rot) {
        const per = await runArm(name, round);
        if (round > 0) results[name].push(per);   // round 0 is the warm-up
        console.log(`round ${round} ${name}: letters ${per.letter.length}, spaces ${per.space.length}, enters ${per.enter.length}`);
      }
    }
  });
} catch (e) { ok('the run reached its end', false, String(e && e.message || e).slice(0, 300)); }

// ---- the report: p50 and p95 per kind, each Nomad arm beside the control ----
const pooled = (arm, kind) => stat(results[arm].flatMap((r) => r[kind]));
const SHOWN = NAMES;
console.log('\nNOMAD LATENCY (ms, keydown to the second frame after beforeinput; pooled over ' + ROUNDS + ' rounds, warm-up dropped; INFORMATION, never a blocker)');
console.log('kind    arm                    n     p50     p95     max     dp50 vs control   dp95 vs control');
for (const [kind] of KINDS) {
  const c = pooled('C', kind);
  for (const name of SHOWN) {
    const s = pooled(name, kind);
    const d50 = name === 'C' || s.p50 === null || c.p50 === null ? '' : (s.p50 - c.p50 >= 0 ? '+' : '') + r1(s.p50 - c.p50);
    const d95 = name === 'C' || s.p95 === null || c.p95 === null ? '' : (s.p95 - c.p95 >= 0 ? '+' : '') + r1(s.p95 - c.p95);
    console.log(`${kind.padEnd(7)} ${ARMS[name].label.padEnd(22)} ${String(s.n).padEnd(5)} ${r1(s.p50).padStart(6)}  ${r1(s.p95).padStart(6)}  ${r1(s.max).padStart(6)}   ${d50.padStart(14)}   ${d95.padStart(14)}`);
  }
}

// ---- premises: each arm stood where it claims ----
const sound = (name, f) => stood[name].length > 0 && stood[name].every(f);
ok('P1 the control stood on Machina, with no Nomad on the page', sound('C', (w) => w.theme === 'machina' && !w.nomad && !w.layer));
ok('P2 the night arm stood on Nomad, room dark, its layer, doors and sky drawn', sound('N', (w) => w.theme === 'nomad' && w.nomad === 'true' && w.room === 'dark' && w.layer && w.doors > 0 && w.sky));
ok('P3 the day arm stood on Nomad, room light, its layer, doors and sky drawn', sound('D', (w) => w.theme === 'nomad' && w.nomad === 'true' && w.room === 'light' && w.layer && w.doors > 0 && w.sky));
// ONE READING AT HER PAUSE (the sky counts the saved Page once, never as she types): how long it took on the 50,000 words, in each Nomad arm
for (const n of ['N', 'D']) { const ms = stood[n].map((w) => w.readMs).filter((x) => typeof x === 'number'); console.log(`INFO ${ARMS[n].label}: one reading of the 50k Page at her pause, ms: ${ms.map((x) => x.toFixed(1)).join(', ') || 'none recorded'}`); }
ok('P4 every arm stood on the 50k page in Draft, as rows', ['C', 'N', 'D'].every((n) => sound(n, (w) => w.mode === 'draft' && w.rows > 0 && w.chars > 200000)), JSON.stringify(['C', 'N', 'D'].map((n) => stood[n][0])));
const need = (kind, count) => Math.floor(count * ROUNDS * 0.9);
ok('P5 at least 90% of the keys were metered, in every arm and kind', ['C', 'N', 'D'].every((n) => KINDS.every(([k, count]) => pooled(n, k).n >= need(k, count))), JSON.stringify(['C', 'N', 'D'].map((n) => KINDS.map(([k]) => pooled(n, k).n))));
console.log(`\nBUILD ${BUILD.head} (dirty src files: ${BUILD.dirtySrc})`);
const bad = checks.filter((c) => !c.pass);
console.log(bad.length ? `NOMAD-LATENCY VERIFY: FAIL (${bad.length} of ${checks.length}: the run is not sound; the numbers above are not a measure)` : `NOMAD-LATENCY VERIFY: PASS (${checks.length} premises; the numbers above are information)`);
process.exit(bad.length ? 1 : 0);
