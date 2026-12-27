// NOTHING COUNTS TO ZERO (PRESETS-B; Fable, Dec 27, 2:58 am: "a new person's Card says 'Where Did I Say That? 0 Lines'. Nothing counts to zero: the number comes with the first line"). Machina, 1366 x 768.
//   Z1  a person she has named nowhere: the Card's row says Where Did I Say That? with no number
//   Z2  a person her Pages do name: the row counts the lines
// Run:  node apps/desktop/scripts/harness/zero-lines-dec27.mjs   (on the runner; a box turn on this machine)
import { withHarness } from '../runtime-verify.mjs';

Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = JSON.stringify;
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${J(got).slice(0, 600)}`}`); };
const def = (id, name, fields = []) => ({ id: `kind-${id}`, kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 0, cardKindDef: { id, name, fields } });
const card = (id, text, x, y, extra) => ({ id, kind: 'text', x, y, w: 0.2, h: 0.1, z: 1, text, ...extra });
const BOXES = [def('person', 'Person', [{ id: 'alsocalled', name: 'Also Called', type: 'text' }]), card('nobody', 'Ada Quill\nNot yet written.', 0.05, 0.05, { cardKind: 'person' }), card('jory', 'Jory Oake\nHer brother.', 0.35, 0.05, { cardKind: 'person', fields: { alsocalled: 'Jory' } })];

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const soft = async (e, t = 20000) => { try { await app.waitFor(e, { label: e.slice(0, 50), timeout: t }); return true; } catch { return false; } };
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-first-run-done','1'); localStorage.setItem('wrizo-splash-hold','50'); null");
  await app.reload();
  await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 20000 });
  await ev(`(() => { const W = window; const a = W.wrizoCreateProject('The Salt Road');
    W.wrizoCreateJournalPage({ id: 'zl-p', text: 'Nobody asked Jory where he had been. Jory Oake was late.', projectId: a.id, origin: 'project', source: 'page', createdAt: '2026-04-01T00:00:00.000Z' });
    W.wrizoCreateJournalPage({ id: 'zl-b', text: 'People', pageType: 'board', projectId: a.id, origin: 'project', source: 'page', createdAt: '2026-04-02T00:00:00.000Z', boxes: ${J(BOXES)} });
    W.wrizoFlushNow(); return null; })()`);
  await ev("history.replaceState(null, '', '/?reorg=1#/page/zl-b'); null");
  await app.reload();
  await soft("!!document.querySelector('.board-canvas [data-box-id=\"nobody\"]') && !document.querySelector('.wz-splash')");
  await sleep(900);
  const openCard = async (id) => {
    const at = await ev(`(() => { const e = document.querySelector('.board-canvas [data-box-id="${id}"]'); if (!e) return null; const r = e.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + Math.min(20, r.height / 2)) }; })()`);
    if (!at) return null;
    for (const n of [1, 2]) { await app.cdp('Input.dispatchMouseEvent', { type: 'mousePressed', x: at.x, y: at.y, button: 'left', buttons: 1, clickCount: n }); await app.cdp('Input.dispatchMouseEvent', { type: 'mouseReleased', x: at.x, y: at.y, button: 'left', clickCount: n }); await sleep(60); }
    await soft("!!document.querySelector('[data-said-oncard-row]')", 8000);
    await sleep(600);
    const said = await ev("document.querySelector('[data-said-oncard-row]')?.textContent.replace(/\\s+/g, ' ').trim() ?? null");
    for (const type of ['rawKeyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type, key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
    await sleep(700);
    return said;
  };
  const none = await openCard('nobody');
  ok('Z1 a person she has named nowhere: the row says Where Did I Say That? with no number', !!none && /Where Did I Say That\?/.test(none) && !/\d/.test(none), { none });
  const some = await openCard('jory');
  ok('Z2 a person her Pages do name: the row counts the lines', !!some && /Where Did I Say That\?\s*[1-9]\d* Lines?/.test(some), { some });
});
console.log(`ZERO-LINES-DEC27 VERIFY: ${fails || count !== 2 ? 'FAIL' : 'PASS'} - ${count - fails} of ${count}, 2 expected`);
process.exitCode = fails || count !== 2 ? 1 : 0;
