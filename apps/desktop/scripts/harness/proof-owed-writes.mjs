// PROOF ONLY, never merged (Fable, Dec 5, 3:47 am, two lines owed): a PASS means her work is kept.
//   A  a change made elsewhere to a Card the open Board already holds
//   B  a Card pulled while this device has unsent changes to that Board
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
let fails = 0, count = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'} ${name}${pass ? '' : ` :: ${J(got)}`}`); };

for (const part of ['A', 'B']) {
  try { await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const press = async (find) => {
      const p = await ev(`(() => { const b = (${find}); if (!b) return null; b.scrollIntoView({ block: 'nearest' }); const r = b.getBoundingClientRect(); const x = r.left + r.width / 2, y = r.top + r.height / 2; const h = document.elementFromPoint(x, y); return h && (h === b || b.contains(h)) ? { x, y } : null; })()`);
      if (!p) return false;
      await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(1200);
      return true;
    };
    const first = (sel, re) => `[...document.querySelectorAll('${sel}')].find((e) => e.getClientRects().length && ${re}.test(e.textContent.trim()))`;
    const stored = () => ev("(() => { const e = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === 'ow-b'); return (e?.boxes || []).filter((b) => !b.deletedAt).map((b) => ({ id: b.id, kind: b.kind, text: (b.text || '').slice(0, 30) })); })()");
    const onBoard = (id) => ev(`!!document.querySelector('.board-canvas .board-box[data-box-id=${J(id || 'none')}]')`);
    const addCard = async () => {
      const open = (await ev("document.querySelector('.wz-sliver')?.getAttribute('data-open') === 'true'")) || await press("document.querySelector('.wz-sliver-grip')");
      const added = open && await press(first('.wz-sliver-panel .wz-sliver-item-btn', '/^Add Card$/i'));
      await press("document.querySelector('.board-popup-done')");
      await sleep(3200);   // past the Board's own 2 s save
      return !!added;
    };
    const arrive = async () => {
      await app.waitFor("!!document.querySelector('.board-canvas') && !!document.querySelector('.wz-sliver-grip') && !document.querySelector('.wz-splash')", { label: 'the Board', timeout: 20000 }).catch(() => {});
      await sleep(1500);
    };
    const board = { id: 'ow-b', text: 'Open board', pageType: 'board', boxes: [{ id: 'ow-have', kind: 'text', text: 'Alpha', x: 0.5, y: 0.02, w: 0.2, h: 0.08, z: 0 }], createdAt: '2026-04-01T00:00:00.000Z', updatedAt: '2026-04-01T00:00:00.000Z', origin: 'loose', source: 'page', projectId: null };

    await app.emulateDpr(1, 1366, 768);
    await app.goto('/');
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-theme','machina'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-version','5'); null");
    await app.reload();
    await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && typeof window.wrizoApplyRemoteBoard === 'function'", { label: 'the seams', timeout: 20000 });
    await ev(`window.wrizoApplyRemoteBoard(${J(board)}); null`);
    await ev("location.hash = '#/page/ow-b'");
    await arrive();
    const shown = (id) => ev(`document.querySelector('.board-canvas .board-box[data-box-id=${J(id)}]')?.textContent.trim() ?? null`);
    const pull = (change) => ev(`(() => { const e = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === 'ow-b');
      const at = new Date(Date.now() + 60000).toISOString(); const boxes = ${change};
      window.wrizoApplyRemoteBoard(Object.assign({}, e, { updatedAt: at, boxes })); return true; })()`);
    if (part === 'A') {
      await pull("e.boxes.map((b) => b.id === 'ow-have' ? Object.assign({}, b, { text: 'Changed on the phone', updatedAt: at }) : b)");
      await sleep(1500);
      const s1 = await stored(), v1 = await shown('ow-have');
      ok('A1 the open Board shows the words changed elsewhere', /Changed on the phone/.test(v1 || ''), { shows: v1, stored: s1 });
      const added = await addCard();
      const s2 = await stored();
      ok('A2 after she adds a Card, the words changed elsewhere are still stored', added && s2.find((b) => b.id === 'ow-have')?.text === 'Changed on the phone', { added, s2 });
    } else {
      const added = await addCard();   // her unsent change (nothing is ever pushed here)
      await pull("e.boxes.concat([{ id: 'ow-phone', kind: 'text', text: 'From the phone', x: 0.05, y: 0.4, w: 0.2, h: 0.08, z: 9 }])");
      await sleep(1500);
      const s1 = await stored();
      ok('B1 a Card pulled while she has unsent changes is taken (stored and shown)', added && s1.some((b) => b.id === 'ow-phone') && !!(await shown('ow-phone')), { added, s1 });
      ok('B2 her own unsent Card is still there', s1.filter((b) => b.id !== 'ow-have' && b.id !== 'ow-phone').length === 1, s1);
    }
  }); } catch (e) { ok(`HARNESS [${part}] the pass ran to its end`, false, String((e && e.stack) || e).slice(0, 600)); }
}
console.log(`
PROOF-OWED-WRITES VERIFY: ${fails ? 'FAIL' : 'PASS'} (${count - fails}/${count} checks)`);
process.exit(fails ? 1 : 0);
