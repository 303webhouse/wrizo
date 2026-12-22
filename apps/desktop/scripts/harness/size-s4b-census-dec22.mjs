// S4b CENSUS (Fable, Dec 21 1:05 pm: "the floor, from the census of real screens"; camera, never merged). Every visible word under the size table's floor for its width (11 px at 1366 to 13 at 2560, painted
// size: a zoomed foot is judged as it is drawn) on the screens S4's census did not open: the Front menu's Text tab with Page Setup open, the font list and "Add a font", the Ink tab, the Back menu, each of
// the rail's pop-outs, and the Notes home. Arbor, Machina, Flux (Nomad is NOMAD's). Prints one row per theme, width, screen and selector, to the run's artifact too.
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const q = (s) => JSON.stringify(s);
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${JSON.stringify(got)}`}`); };
const rows = [];
const CENSUS = (floor) => `(() => { const out = {}; const note = (e, fs, text) => { const r = e.getBoundingClientRect(); if (!r.width || !r.height) return; const cs = getComputedStyle(e); if (cs.visibility === 'hidden' || cs.display === 'none' || +cs.opacity === 0) return;
  if (r.right <= 0 || r.bottom <= 0 || r.left >= innerWidth || r.top >= innerHeight) return; let z = 1; for (let a = e; a; a = a.parentElement) { const c = getComputedStyle(a); if (c.zoom && c.zoom !== '1' && c.zoom !== 'normal') z *= parseFloat(c.zoom) || 1; if (c.transform && c.transform !== 'none') { const m = new DOMMatrix(c.transform); z *= Math.hypot(m.a, m.b) || 1; } }
  const painted = Math.round(fs * z * 10) / 10; if (painted >= ${floor}) return; const cls = (typeof e.className === 'string' ? e.className : '').trim().split(/\\s+/).filter(Boolean).slice(0, 2).join('.'); const up = e.parentElement && typeof e.parentElement.className === 'string' ? e.parentElement.className.trim().split(/\\s+/)[0] : '';
  const key = (up ? '.' + up + ' > ' : '') + e.tagName.toLowerCase() + (cls ? '.' + cls : '') + ' | ' + fs + ' | ' + painted; out[key] = out[key] || { n: 0, text }; out[key].n += 1; };
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) { const t = n.nodeValue.trim(); if (!t) continue; const e = n.parentElement; if (!e || e.closest('script,style,.wz-letter-measure,.forward-only-editor')) continue; note(e, parseFloat(getComputedStyle(e).fontSize), t.slice(0, 28)); }
  for (const i of document.querySelectorAll('input:not([type=range]):not([type=checkbox]), textarea, select')) { const v = i.value || i.getAttribute('placeholder') || ''; if (v) note(i, parseFloat(getComputedStyle(i).fontSize), v.slice(0, 28)); }
  return out; })()`;
const WORDS = 'The morning light came in low across the table, and she began to write.';
const THEMES = ['plateau', 'machina', 'flux'];

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const click = async (sel, wait = 600) => { const hit = await ev(`(() => { const b = document.querySelector(${q(sel)}); if (b) b.click(); return !!b; })()`); await sleep(wait); return hit; };
    for (const theme of THEMES) {
      for (const [W, H] of [[2560, 1250], [1366, 768]]) {
        const floor = Math.round((11 + 2 * (W - 1366) / 1194) * 10) / 10;
        await app.emulateDpr(1, W, H);
        await app.goto('/');
        await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-version','5'); null");
        await app.reload();
        await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoTheme", { label: 'seams', timeout: 30000 });
        await ev(`(() => { const Wn = window; Wn.wrizoTheme.set(${q(theme)}); const d = Wn.wrizoCreateDrawer('Fiction'); const m = Wn.wrizoCreateProject('The Mill'); Wn.wrizoSetProjectDrawer(m.id, d.id);
          Wn.wrizoCreateJournalPage({ id: 'w-ch1', text: 'Chapter 1 \\n${WORDS}', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'project', projectId: m.id, orderIndex: 0 });
          Wn.wrizoCreateJournalPage({ id: 'w-ch2', text: 'Chapter 2 \\n${WORDS}', createdAt: '2026-04-02T00:00:00.000Z', source: 'page', origin: 'project', projectId: m.id, orderIndex: 1 });
          localStorage.setItem('wrizo-mode-page-w-ch1', 'drafting'); Wn.wrizoFlushNow(); return true; })()`);
        const page = async () => { await ev("history.replaceState(null, '', '/?reorg=1&plans=1&notes=1#/page/w-ch1'); null"); await app.reload(); await app.waitFor("!document.querySelector('.wz-splash') && !!document.querySelector('.forward-only-editor')", { label: 'the page', timeout: 25000 }).catch(() => {}); await sleep(1500); };
        const read = async (screen) => { const got = await ev(CENSUS(floor)); for (const [k, v] of Object.entries(got || {})) rows.push([theme, W, screen, k, v.n, v.text]); };
        const front = async () => { if (await ev("document.querySelector('.wz-sliver-grip')?.parentElement?.getAttribute('data-open') !== 'true'")) await click('.wz-sliver-grip', 1200); };
        await page();
        await front(); await click('#wz-sliver-tab-text', 700); await click('[data-text-fold="pagesetup"]', 700);
        await read('text+pagesetup');
        await click('.wz-type-face', 600); await click('.wz-type-add', 600);
        await read('text+fontlist');
        await page(); await front();
        const tabs = await ev("[...document.querySelectorAll('[id^=\"wz-sliver-tab-\"]')].map((t) => t.id)");
        for (const id of tabs) { if (id === 'wz-sliver-tab-text') continue; await click('#' + id, 700); for (const f of await ev("[...document.querySelectorAll('.wz-sliver [data-text-fold][aria-expanded=\"false\"], .wz-sliver [aria-expanded=\"false\"][data-fold]')].slice(0, 6).map((b, i) => { b.setAttribute('data-census-fold', i); return i; })")) await click(`[data-census-fold="${f}"]`, 400); await read('front:' + id.replace('wz-sliver-tab-', '')); }
        await page(); if (await ev("!!document.querySelector('.wz-tutor-grip')")) { await click('.wz-tutor-grip', 900); await read('back'); }
        await page();
        const cats = await ev("[...document.querySelectorAll('.wz-reorg-rail .wz-strip-item[data-category]')].map((b) => b.getAttribute('data-category'))");
        for (const c of cats) { await page(); await click(`.wz-reorg-rail .wz-strip-item[data-category="${c}"]`, 900); await read('rail:' + c); }
        await ev("history.replaceState(null, '', '/?reorg=1&plans=1&notes=1#/notes'); null"); await app.reload(); await sleep(2500); await read('notes-home');
        ok(`census ${theme} ${W}: read`, rows.some((r) => r[0] === theme && r[1] === W), { cats, tabs });
      }
    }
  });
} catch (e) {
  count += 1; fails += 1; console.log('HARNESS ERROR: ' + String(e && e.stack || e).slice(0, 1200));
}
const OUT = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 's4b-census');
fs.mkdirSync(OUT, { recursive: true });
fs.writeFileSync(path.join(OUT, 'census.tsv'), ['theme\twidth\tscreen\tselector | font | painted\tcount\tsample', ...rows.map((r) => r.join('\t'))].join('\n') + '\n');
console.log(`ROWS ${rows.length}`);
console.log(fails ? `SIZE-S4B-CENSUS CAMERA: FAIL - ${fails}/${count}` : `SIZE-S4B-CENSUS CAMERA: PASS (${count} checks)`);
process.exit(fails ? 1 : 0);
