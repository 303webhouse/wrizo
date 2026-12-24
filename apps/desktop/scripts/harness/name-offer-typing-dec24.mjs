// LINKING A NAME AS SHE TYPES COSTS HER TYPING NOTHING: THE FOUR READINGS (MOBILE-B; Fable, Dec 24, links-web-index-brief-dec24.md B5). Draft, 1366 x 768, a Page of 20,000 words and 60 Cards on a Board of its
// Project. In each of the four themes: 160 real keys (words that end in names, then go on), timed from keydown to the second frame after it, with the offer on and with it off, on/off taken in turn, twice
// each. One check for each theme: the offer's median is within 2 ms and a quarter of the other. Both are printed.
// Run:  node apps/desktop/scripts/harness/name-offer-typing-dec24.mjs   (on the runner; a box turn on this machine)
import { withHarness } from '../runtime-verify.mjs';

Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = JSON.stringify;
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? `  [${(typeof detail === 'string' ? detail : J(detail)).slice(0, 900)}]` : ''}`); };
const THEMES = ['machina', 'plateau', 'flux', 'nomad'];
const NAMES = Array.from({ length: 60 }, (_, i) => `${['Maren', 'Jory', 'Tern', 'Odren', 'Ilse', 'Hessa'][i % 6]} Oake${i}`);
const def = { id: 'kind-person', kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 0, cardKindDef: { id: 'person', name: 'Person', fields: [] } };
const BOXES = [def, ...NAMES.map((n, i) => ({ id: `c${i}`, kind: 'text', x: (i % 10) / 10, y: Math.floor(i / 10) / 8, w: 0.08, h: 0.08, z: 1, text: n, cardKind: 'person' }))];
const PAGE = Array.from({ length: 200 }, (_, i) => `${i % 7 === 0 ? `${NAMES[i % 60]} came down. ` : ''}${'the tide came in under the quay and went out again '.repeat(10)}.`).join('\n\n');
const TYPED = `and then ${NAMES[3]} saw the Oake3 tree by Jory Oake1 and the rest went on past the quay while the tide came in under it `.repeat(2).slice(0, 160);
const median = (a) => { const s = [...a].sort((x, y) => x - y); return s.length ? s[Math.floor(s.length / 2)] : NaN; };

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const fresh = async () => { await ev('window.__was = 1; null'); await app.reload(); await app.waitFor("!window.__was && document.readyState === 'complete' && typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoTheme", { label: 'a fresh app', timeout: 60000 }); };
  let n = 0;
  const run = async (theme, on) => {
    const tag = `${Date.now().toString(36)}-${++n}`, ids = { page: `nt-${tag}-p`, board: `nt-${tag}-b` };
    await app.emulateDpr(1, 1366, 768);
    await ev("location.hash = '#/'; null"); await sleep(300);
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-first-run-done','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); null");
    await fresh();
    await ev(`(() => { const W = window; const d = W.wrizoCreateDrawer('The Salt Road'); const a = W.wrizoCreateProject('Chapter'); W.wrizoSetProjectDrawer(a.id, d.id);
      W.wrizoCreateJournalPage({ id: ${J(ids.page)}, text: ${J(PAGE)} + '\\n\\n', projectId: a.id, origin: 'project', source: 'page', createdAt: '2026-04-01T00:00:00.000Z' });
      W.wrizoCreateJournalPage({ id: ${J(ids.board)}, text: 'People', pageType: 'board', projectId: a.id, origin: 'project', source: 'page', createdAt: '2026-04-02T00:00:00.000Z', boxes: ${J(BOXES)} });
      localStorage.setItem('wrizo-mode-page-' + ${J(ids.page)}, 'drafting'); ${on ? '' : "localStorage.setItem('wrizo-name-offer', 'off');"}
      W.wrizoFlushNow(); return null; })()`);
    await ev(`window.wrizoTheme.set(${J(theme)}); history.replaceState(null, '', '/?reorg=1&plans=1#/page/${ids.page}'); null`);
    await fresh();
    await app.waitFor("!!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", { label: 'the page', timeout: 60000 });
    await sleep(2500);
    await ev("(() => { const ed = document.querySelector('.forward-only-editor'); ed.focus(); const s = getSelection(); s.selectAllChildren(ed); s.collapseToEnd(); window.__keys = []; document.addEventListener('keydown', () => { const t = performance.now(); requestAnimationFrame(() => requestAnimationFrame(() => window.__keys.push(performance.now() - t))); }, true); return null; })()");
    for (const c of TYPED) {
      await app.cdp('Input.dispatchKeyEvent', { type: 'keyDown', key: c, text: c, unmodifiedText: c });
      await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: c });
      await sleep(c === ' ' && Math.random() < 0.15 ? 450 : 25);   // now and then she rests long enough for the offer
    }
    await sleep(500);
    return ev('window.__keys');
  };
  for (const theme of THEMES) {
    try {
      const got = { on: [], off: [] };
      for (const on of [true, false, false, true]) got[on ? 'on' : 'off'].push(...(await run(theme, on)));
      const a = median(got.on), b = median(got.off);
      ok(`${theme}: a key with the offer on is no slower`, got.on.length >= 300 && got.off.length >= 300 && a <= b * 1.25 + 2, `on ${a.toFixed(1)} ms (${got.on.length} keys), off ${b.toFixed(1)} ms (${got.off.length} keys)`);
    } catch (e) { ok(`${theme}: a key with the offer on is no slower`, false, String(e && e.message || e)); }
  }
  const failed = checks.filter((c) => !c.pass).length + (checks.length === THEMES.length ? 0 : 1);
  console.log(`\nNAME-OFFER-TYPING-DEC24 VERIFY: ${failed ? `FAIL - ${failed}/${checks.length} failed` : `PASS (${checks.length} checks)`}`);
  if (failed) process.exitCode = 1;
});
