// THE FIELD A BUILD DOES NOT KNOW, THE BOARD EDITOR'S OWN WRITERS (the browser half of unknown-field-unit.mjs; Fable, Dec 7, 7:12 am: "Yes to the browser leg for BoardEditor's own writers (drag a Card, resize it,
// type in it, read the unknown fields back), Actions only. A layer row moved in Open is a case she will meet.").
// A Board is seeded through the app's own remote-apply seam (`wrizoApplyRemoteBoard`, the path a sync takes) with: a board-meta box carrying a kind this build has never heard of (`boardKind: 'zz-kind'`) and a field of
// its own, and three Cards each carrying an unknown `layer`, `ask` and a nested `zzField`. Every press is a trusted pointer or key event on a control shown to be reached first (no scripted click). After each act the
// STORED Board (not the screen) is read and every unknown field must be there, value for value.
//   OPEN    the Board with the unknown kind opens as a Board with its three Cards shown
//   MOVE    a Card dragged        RESIZE  a Card's corner dragged     WRITE   words typed into a Card (the popup, a double click)
//   TRASH   a Card deleted (its stored box is a tombstone: the fields stay)     UNDO    Ctrl+Z puts it back: live again, the fields still there
//   RELOAD  the page reloaded and the Board read again from storage (the persistence round trip): every field still there
//   META    the board-meta box keeps its unknown `boardKind` and its own field through all of it
//   CONTROL the reader can see a loss: the same read on a copy with one field removed reports it missing
// Needs a box turn locally (withHarness refuses without WS_BOX_TURN); it runs on Actions.
// Run: WS_BOX_TURN=<token> node scripts/harness/unknown-field-board.mjs   (from apps/desktop, dist-web built)
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${JSON.stringify(got)}`}`); };

const AT = '2026-04-01T00:00:00.000Z';
const FIELDS = { layer: 'zz-set', ask: 'Who knew?', zzField: { deep: [1, 2, { x: 'y' }] } };
const META_FIELDS = { boardKind: 'zz-kind', zzMeta: 'm' };
const card = (id, text, x, y) => ({ id, kind: 'text', text, x, y, w: 0.2, h: 0.08, z: 0, updatedAt: AT, ...FIELDS });
const missing = (box, want) => Object.keys(want).filter((k) => !box || J(box[k]) !== J(want[k]));

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const el = (id) => `document.querySelector('.board-canvas .board-box[data-box-id=${J(id)}]')`;
    // only what a real pointer can see and reach
    const spot = (find, dy) => ev(`(() => { const b = (${find}); if (!b) return null; b.scrollIntoView({ block: 'nearest' }); const r = b.getBoundingClientRect(); const x = r.left + r.width / 2, y = r.top + ${dy ?? 'r.height / 2'}; const h = document.elementFromPoint(x, y); return h && (b === h || b.contains(h)) ? { x, y } : null; })()`);
    const click = async (p, button = 'left', clickCount = 1) => {
      await app.cdp('Input.dispatchMouseEvent', { type: 'mousePressed', x: p.x, y: p.y, button, buttons: button === 'left' ? 1 : 2, clickCount, pointerType: 'mouse' });
      await app.cdp('Input.dispatchMouseEvent', { type: 'mouseReleased', x: p.x, y: p.y, button, buttons: 0, clickCount, pointerType: 'mouse' });
    };
    const press = async (find, dy) => {
      const p = await spot(find, dy);
      if (!p) return false;
      await app.mouseMove(p.x, p.y); await click(p); await sleep(900);
      return true;
    };
    const drag = async (find, dx, dy, from) => {
      const p = await spot(find, from);
      if (!p) return false;
      await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y);
      for (let i = 1; i <= 12; i += 1) { await app.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: p.x + (dx * i) / 12, y: p.y + (dy * i) / 12, button: 'left', buttons: 1, pointerType: 'mouse' }); await sleep(30); }
      await app.mouseUp(p.x + dx, p.y + dy); await sleep(600);
      return true;
    };
    const saved = () => sleep(3200);   // past the Board's own save
    // the STORED board, every box as it is in storage (tombstones included): what an older copy would be handed
    const storedAll = () => ev("(() => { const e = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === 'uf-board'); return e ? (e.boxes || []) : null; })()");
    const one = async (id) => ((await storedAll()) || []).find((b) => b.id === id) ?? null;
    const done = () => press("document.querySelector('.board-popup-done')");
    const writeOn = async (id, words) => {
      const p = await spot(el(id), 14);
      if (!p) return false;
      await app.mouseMove(p.x, p.y); await click(p, 'left', 1); await click(p, 'left', 2); await sleep(900);
      if (!(await ev("!!document.querySelector('.board-popup-done')"))) return false;
      await app.type(words); await sleep(400);
      return done();
    };
    const key = async (k, opts) => { await ev('document.activeElement && document.activeElement.blur(); null'); await app.keyCombo(k, opts); await saved(); };
    const keepsAll = async (label, ids) => {
      const out = {};
      for (const id of ids) out[id] = missing(await one(id), FIELDS);
      return { label, out, pass: ids.every((id) => out[id].length === 0) };
    };

    const board = { id: 'uf-board', text: 'Unknown field board', pageType: 'board', projectId: null, source: 'page', origin: 'loose', createdAt: AT, updatedAt: AT, boxes: [
      { id: 'uf-meta', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, updatedAt: AT, ...META_FIELDS },
      card('uf-a', 'Alpha', 0.3, 0.05), card('uf-b', 'Beta', 0.05, 0.25), card('uf-c', 'Gamma', 0.4, 0.3),
    ] };

    await app.emulateDpr(1, 1366, 768);
    await app.goto('/');
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-theme','machina'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-version','5'); localStorage.setItem('wrizo-ask-before-delete','0'); null");
    await app.reload();
    await app.waitFor("typeof window.wrizoApplyRemoteBoard === 'function'", { label: 'the seams', timeout: 20000 });
    await ev(`window.wrizoApplyRemoteBoard(${J(board)}); null`);
    await ev("window.wrizoFlushNow && window.wrizoFlushNow(); location.hash = '#/page/uf-board'");
    await app.waitFor(`!!${el('uf-a')} && !!${el('uf-b')} && !!${el('uf-c')} && !document.querySelector('.wz-splash')`, { label: 'the Board', timeout: 20000 }).catch(() => {});
    await sleep(1500);

    // ---- CONTROL: the reader sees a loss
    const seeded = await one('uf-a');
    const lossy = { ...(seeded || {}) }; delete lossy.zzField;
    ok('CONTROL the reader sees a loss: the seeded Card reads whole, and the same Card without one field reads that field as missing', !!seeded && missing(seeded, FIELDS).length === 0 && J(missing(lossy, FIELDS)) === J(['zzField']), { seeded: missing(seeded, FIELDS), lossy: missing(lossy, FIELDS) });

    // ---- OPEN
    const shown = await ev(`[${J('uf-a')}, ${J('uf-b')}, ${J('uf-c')}].every((id) => !!document.querySelector('.board-canvas .board-box[data-box-id=' + JSON.stringify(id) + ']'))`);
    ok('OPEN a Board whose board-meta carries a kind this build has never heard of opens as a Board with its three Cards shown, the fields stored whole', shown === true && (await keepsAll('open', ['uf-a', 'uf-b', 'uf-c'])).pass, { shown, now: await keepsAll('open', ['uf-a', 'uf-b', 'uf-c']) });

    // ---- MOVE
    const a0 = await one('uf-a');
    const moved = await drag(el('uf-a'), 150, 60, 14);
    await saved();
    const a1 = await one('uf-a');
    const k1 = await keepsAll('move', ['uf-a', 'uf-b', 'uf-c']);
    ok('MOVE a Card is dragged by a real pointer: it moved, and every Card keeps its unknown fields in storage', moved && (a1.x !== a0.x || a1.y !== a0.y) && k1.pass, { moved, a0: { x: a0.x, y: a0.y }, a1: { x: a1.x, y: a1.y }, k1 });

    // ---- WRITE
    const wrote = await writeOn('uf-b', ' and more words');
    await saved();
    const b1 = await one('uf-b');
    const k2 = await keepsAll('write', ['uf-a', 'uf-b', 'uf-c']);
    ok('WRITE words typed into a Card (a double click, the popup, Done): the words are stored and every Card keeps its unknown fields', wrote && /and more words/.test(b1.text || '') && k2.pass, { wrote, text: b1 && b1.text, k2 });

    // ---- RESIZE
    await press(el('uf-a'), 14);
    const r0 = await one('uf-a');
    const sized = await drag(`${el('uf-a')}?.querySelector('.board-handle')`, 90, 50);
    await saved();
    const r1 = await one('uf-a');
    const k3 = await keepsAll('resize', ['uf-a', 'uf-b', 'uf-c']);
    ok('RESIZE a Card\'s corner is dragged: its size changed, and every Card keeps its unknown fields in storage', sized && (r1.w !== r0.w || r1.h !== r0.h) && k3.pass, { sized, r0: { w: r0.w, h: r0.h }, r1: { w: r1.w, h: r1.h }, k3 });

    // ---- TRASH, then UNDO
    const gone = await press(el('uf-c'), 14);
    await ev('document.activeElement && document.activeElement.blur(); null');
    await app.key('Delete');
    await saved();
    const c1 = await one('uf-c');
    ok('TRASH a Card is deleted: its stored box is a tombstone and still carries its unknown fields', gone && !!c1 && !!c1.deletedAt && missing(c1, FIELDS).length === 0, { gone, deletedAt: c1 && c1.deletedAt, missing: missing(c1, FIELDS) });
    await key('z');
    const c2 = await one('uf-c');
    const back = await ev(`!!${el('uf-c')}`);
    ok('UNDO Ctrl+Z brings the Card back: it is live again (on the Board, no deletedAt) and the unknown fields are still there', !!c2 && !c2.deletedAt && back === true && missing(c2, FIELDS).length === 0, { deletedAt: c2 && c2.deletedAt, back, missing: missing(c2, FIELDS) });

    // ---- RELOAD
    await ev('window.wrizoFlushNow && window.wrizoFlushNow(); null');
    await app.reload();
    await app.waitFor(`!!${el('uf-a')} && !document.querySelector('.wz-splash')`, { label: 'the Board again', timeout: 20000 }).catch(() => {});
    await sleep(1500);
    const k4 = await keepsAll('reload', ['uf-a', 'uf-b', 'uf-c']);
    ok('RELOAD the page is reloaded and the Board read again from storage: every Card still carries its unknown fields', k4.pass && (await ev(`!!${el('uf-a')}`)) === true, k4);

    // ---- META
    const m = await one('uf-meta');
    ok('META the board-meta box keeps its unknown boardKind and its own field through all of it (and is never tombstoned)', !!m && m.boardKind === 'zz-kind' && m.zzMeta === 'm' && !m.deletedAt, m);
  });
} catch (e) {
  ok('HARNESS the run reached its end', false, String((e && e.stack) || e).slice(0, 900));
}

console.log(`\nUNKNOWN-FIELD-BOARD VERIFY: ${fails ? 'FAIL' : 'PASS'} (${count - fails}/${count} checks)`);
process.exit(fails ? 1 : 0);
