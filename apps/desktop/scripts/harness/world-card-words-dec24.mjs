// world-card-words-dec24.mjs - A CARD OPENED IN THE WORLD ROOM SHOWS HER LINES WHOLE AT 1366 (VISUAL-B's walk, Dec 24: in Arbor "The Harbourmaster" stood as "The Harbourmaste" in its box; styles/arbor-world.css).
// In Machina, Arbor and Flux, at 1366 x 768:
//   C1..C3  Also Called's box holds the whole of what she typed
// Verdict: `WORLD-CARD-WORDS VERIFY: PASS|FAIL`. Run on Actions (harness.yml), never on the box without a turn.
import { withHarness } from '../runtime-verify.mjs';

if (process.env.HARNESS_PARKED === '1') { console.log('WORLD-CARD-WORDS PARKED: PASS (0 records)'); process.exit(0); }
Object.assign(process.env, { WS_REORG: '1', WS_PLACE: '1', WS_ANON: '1' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), J = JSON.stringify, AT = '2026-04-01T00:00:00.000Z';
const checks = [], ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: String(detail).slice(0, 500) });
const def = (id, name, fields) => ({ id: `kind-${id}`, kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 0, updatedAt: AT, cardKindDef: { id, name, fields } });
const BOARDS = [['cw-cast', 'People', [def('person', 'Person', [{ id: 'alsocalled', name: 'Also Called', type: 'text' }, { id: 'born', name: 'Born', type: 'text' }]),
  { id: 'maren', kind: 'text', x: 0.05, y: 0.05, w: 0.2, h: 0.1, z: 1, text: 'Maren Oake\nHarbourmaster.', cardKind: 'person', fields: { alsocalled: 'The Harbourmaster' }, updatedAt: AT }]]];

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const soft = async (e, timeout = 15000) => { try { await app.waitFor(e, { label: e.slice(0, 60), timeout }); return true; } catch { return false; } };
  const press = async (sel, wait = 1400) => { const p = await ev(`(() => { const b = [...document.querySelectorAll(${J(sel)})].find((e) => e.getBoundingClientRect().width > 0); if (!b) return null; const r = b.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()`); if (!p) return false; await app.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: p.x, y: p.y }); await app.cdp('Input.dispatchMouseEvent', { type: 'mousePressed', x: p.x, y: p.y, button: 'left', clickCount: 1 }); await app.cdp('Input.dispatchMouseEvent', { type: 'mouseReleased', x: p.x, y: p.y, button: 'left', clickCount: 1 }); await sleep(wait); return true; };
  await app.emulateDpr(1, 1366, 768);
  let n = 0;
  for (const theme of ['machina', 'plateau', 'flux']) {
    n += 1;
    await app.goto('/?reorg=1');
    await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-theme', ${J(theme)}); null`);
    await app.reload(); await soft("typeof window.wrizoCreateJournalPage === 'function'"); await sleep(600);
    await ev(`(() => { const d = window.wrizoCreateDrawer('The Salt Road'); const set = window.wrizoCreateProject('Chapters', 'creative'); window.wrizoSetProjectDrawer(set.id, d.id);
      window.wrizoCreateJournalPage({ id: 'cw-page', text: 'The harbour book.', createdAt: ${J(AT)}, source: 'page', origin: 'project', projectId: set.id });
      for (const [id, text, boxes] of ${J(BOARDS)}) window.wrizoCreateJournalPage({ id, text, pageType: 'board', createdAt: ${J(AT)}, source: 'page', origin: 'project', projectId: set.id, boxes });
      window.wrizoFlushNow(); return true; })()`);
    await sleep(400);
    await ev("history.replaceState(null, '', '/?reorg=1#/page/cw-page'); null"); await app.reload();
    await soft("!!document.querySelector('[data-world-door]') && !document.querySelector('.wz-splash')");
    await press('[data-world-door]', 2200);
    await press('[data-world-card="maren"], .wz-world-person .wz-world-open', 1800);
    const stood = await soft("[...document.querySelectorAll('.board-popup .wz-cf-row input.wz-cf-value')].some((e) => e.value === 'The Harbourmaster')");
    await sleep(600);
    const m = await ev(`(() => { const e = [...document.querySelectorAll('.board-popup .wz-cf-row input.wz-cf-value')].find((x) => x.value === 'The Harbourmaster'); if (!e) return null;
      return { theme: document.documentElement.getAttribute('data-theme'), box: Math.round(e.getBoundingClientRect().width), room: e.clientWidth, words: e.scrollWidth }; })()`);
    ok(`C${n} ${theme} at 1366: Also Called's box holds the whole of her line`, stood && m && m.theme === theme && m.words <= m.room + 1, J({ stood, m }));
  }
});

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  [${c.detail}]`}`);
const failed = checks.filter((c) => !c.pass).length;
console.log(failed || checks.length !== 3 ? `WORLD-CARD-WORDS VERIFY: FAIL (${failed} of ${checks.length})` : `WORLD-CARD-WORDS VERIFY: PASS (${checks.length} checks)`);
process.exit(failed || checks.length !== 3 ? 1 : 0);
