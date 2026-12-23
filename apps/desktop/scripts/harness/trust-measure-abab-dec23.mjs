// TRUST: DO THE RAISED NOTE NUMBERS COST L106 A FRAME? Three builds of one tree on ONE machine, measured in turn, several rounds (hosted machines differ too much to compare job with job).
//   cut  = the tree as it is     off = TRUST's numbering pieces switched off     mend = a page with no note does none of that work
// A MEASUREMENT, not a check. Run: on Actions. Not for a train.
Object.assign(process.env, { WS_REORG: '0' });
const { withHarness } = await import('../runtime-verify.mjs');
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const DESK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const swap = (file, a, b) => { const f = path.join(DESK, 'src', file); const s = fs.readFileSync(f, 'utf8'); const crlf = s.includes('\r\n'); const t = s.split('\r\n').join('\n'); if (t.split(a).length !== 2) throw new Error(`${file} anchor: ${a}`); const out = t.replace(a, () => b); fs.writeFileSync(f, crlf ? out.split('\n').join('\r\n') : out); return () => fs.writeFileSync(f, s); };
const VARIANTS = {
  off: [
    ['components/ForwardOnlyEditor.tsx', '    const node = hostRef.current;\n    if (!node) return;\n    numberNotes(node, noteBaseRef.current);\n', '    return;\n    const node = hostRef.current;\n    if (!node) return;\n    numberNotes(node, noteBaseRef.current);\n'],
    ['store/pageMeasure.ts', '  private number(): void { numberNotes(this.host, { fn: 0, en: 0 }); }', "  private number(): void { if (window.location.hash === '#never') numberNotes(this.host, { fn: 0, en: 0 }); }"],
    ['pages/PageEditor.tsx', '    read();\n    return subscribe(read);\n  }, [id]);\n', "    if (window.location.hash !== '#never') return;\n    read();\n    return subscribe(read);\n  }, [id]);\n"],
  ],
  mend: [
    ['components/ForwardOnlyEditor.tsx', '    const seen = new MutationObserver((changes) => { if (changes.some(', "    const marks = node.getElementsByClassName('md-fn');\n    const seen = new MutationObserver((changes) => { if (marks.length && changes.some("],
    ['store/pageMeasure.ts', '  private number(): void { numberNotes(this.host, { fn: 0, en: 0 }); }', "  private number(): void { if (this.lines.some((l) => l.includes('[^'))) numberNotes(this.host, { fn: 0, en: 0 }); }"],
    ['pages/PageEditor.tsx', '    const read = () => {\n      const here = getJournalEntry(id);\n', "    const read = () => {\n      const here = getJournalEntry(id);\n      if (!here?.text?.includes('[^')) return;\n"],
  ],
};
const dists = { cut: path.join(DESK, 'dist-web') };
for (const [name, edits] of Object.entries(VARIANTS)) {
  const undo = edits.map((e) => swap(...e));
  try { execSync(`npx --no-install vite build --outDir ../../dist-abab-${name} --emptyOutDir`, { cwd: DESK, stdio: 'pipe' }); } finally { undo.reverse().forEach((u) => u()); }
  dists[name] = path.resolve(DESK, '..', '..', `dist-abab-${name}`);
}
const VOCAB = ['the', 'writer', 'kept', 'going', 'past', 'midnight', 'and', 'a', 'quiet', 'river', 'ran', 'under', 'window', 'of', 'room', 'where', 'she', 'had', 'left', 'her', 'coat'];
const pageOf = (n) => { const out = []; let w = 0, i = 7; while (w < n) { const len = 40 + (i % 90), line = []; for (let k = 0; k < len && w < n; k += 1) { line.push(VOCAB[(i * 7 + k * 3) % VOCAB.length]); w += 1; } out.push(line.join(' ') + '.'); i += 13; } return out.join('\n'); };
const AFTER = 'new Promise((res) => requestAnimationFrame(() => setTimeout(() => res(performance.now() - window.__t0), 0)))';
const all = {};
let ran = 0;
async function measure(name) {
  await withHarness(async (app) => {
    const js = (e) => app.evalJs(e);
    await app.emulateDpr(1, 1366, 768);
    await app.goto('/');
    await js("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); null");
    await app.reload();
    await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seam', timeout: 30000 });
    for (const [mode, words] of [['journal', 50000], ['drafting', 50000], ['drafting', 20000]]) {
      const id = `ab-${mode}-${words}`;
      await js(`window.wrizoCreateJournalPage(${JSON.stringify({ id, text: pageOf(words), createdAt: '2026-04-01T00:00:00.000Z', origin: null, source: null })}); localStorage.setItem('wrizo-mode-page-${id}', '${mode}'); window.wrizoFlushNow && window.wrizoFlushNow(); null`);
      await js(`location.hash = '#/page/${id}'; null`);
      await app.waitFor(`!!document.querySelector('.forward-only-editor') && document.querySelector('.forward-only-editor').textContent.length > ${words * 3}`, { label: 'the page', timeout: 90000 });
      await sleep(3000);
      await js("(() => { window.__t0 = 0; if (!window.__ab) { window.__ab = true; document.addEventListener('keydown', () => { window.__t0 = performance.now(); }, true); } const ed = document.querySelector('.forward-only-editor'); ed.focus(); const r = document.createRange(); r.selectNodeContents(ed); r.collapse(false); getSelection().removeAllRanges(); getSelection().addRange(r); return null; })()");
      await sleep(500);
      const got = { letter: [], space: [], enter: [] };
      const one = async (kind, ch, keep) => { await app.typeKeys(ch); const dt = await js(AFTER); if (keep) got[kind].push(dt); };
      for (let i = 0; i < 8; i += 1) await one('letter', 'a', false);
      for (let i = 0; i < 30; i += 1) await one('letter', 'xyzabcdefg'[i % 10], true);
      for (let i = 0; i < 20; i += 1) { await one('space', ' ', true); await one('letter', 'm', false); }
      for (let i = 0; i < 14; i += 1) { await one('enter', '\n', true); await one('letter', 'o', false); }
      for (const [kind, list] of Object.entries(got)) (all[`${mode} ${words} ${kind} ${name}`] ||= []).push(...list);
      await js("location.hash = '#/'; null"); await sleep(600);
    }
    ran += 1;
  }, { dist: dists[name] });
}
try {
  const names = ['cut', 'off', 'mend'];
  for (let round = 1; round <= 4; round += 1) for (const name of (round % 2 ? names : [...names].reverse())) { await measure(name); console.log(`ABAB round ${round} ${name} done`); }
} catch (e) { console.log('ABAB stopped: ' + (e && e.stack ? e.stack.split('\n').slice(0, 3).join(' | ') : String(e))); }
for (const [k, list] of Object.entries(all)) { const s = list.slice().sort((x, y) => x - y); console.log(`ABAB ${k} n=${s.length} median=${s[Math.floor(s.length / 2)].toFixed(1)} mean=${(s.reduce((x, y) => x + y, 0) / s.length).toFixed(1)}`); }
console.log(`\nTRUST-MEASURE-ABAB VERIFY: ${ran === 12 ? 'PASS (12 passes)' : `FAIL - ${ran}/12 passes`}`);
process.exit(ran === 12 ? 0 : 1);
