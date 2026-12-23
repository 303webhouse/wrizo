// nomad-notes-frames.mjs - THE NOTES HOME BESIDE PICTURE 08a (N3b). notes = 1366 x 768, notes-2560 = Nick's window; the same for list. As 08a: note 1 and note 5 chosen, the pointer over Remove Tag. NEVER MERGE.
//   gh workflow run frames.yml --ref ci/actions-harness -f ref=<sha> -f themes=machina -f widths=1366 -f tones=dark,light -f screens_file=apps/desktop/scripts/frames/nomad-notes-frames.mjs -f screens=warm,notes-2560,notes,...
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const soft = async (app, expr, timeout = 15000) => { try { await app.waitFor(expr, { label: expr.slice(0, 50), timeout }); return true; } catch { return false; } };
const J = JSON.stringify, DAY = 864e5;
const NOTES = [
  ["Odren's coat: salt dried white on the shoulders. Use it when he meets them at the bell tower. #ch3 #odren", 0.05, 1], ["What if the Warden was a diver from Corrow, once? The one who didn't come up. #idea #warden", 0.1, 1], ['Low tide at Seal Rock. The colour of the stone road. #corrow', 0.2, 0], ["\u201cThe sea doesn't give things back. It lends them.\u201d #line #hessa", 0.3, 0],
  ['Bell tower scene needs: the guild coat, the night tide, Old Fen ringing. #ch3', 1, 1], ["Ilse can't swim. Nobody in Corrow knows, not even Odren. #ilse #idea", 1.1, 0], ['Names for Guild captains: Hask, Brey, Tamar, Quill. #names', 3, 1], ['Book Two opens in drought: the sea never came back. #book2 #idea', 4, 0],
];
const MORE = Array.from({ length: 24 }, (_, i) => [`A line for later, number ${i + 1}: the lamp on the pier goes out when nobody is looking. #later`, 6 + i, i % 2]);
const wear = async (app, ctx, size, notes) => {
  process.env.WS_FLOURISH = '1'; process.env.WS_ANON = '1'; const room = ctx.tone === 'light' ? 'light' : 'dark';
  await app.emulateDpr(1, size[0], size[1]);
  await app.evalJs("localStorage.clear(); sessionStorage.clear(); for (const [k, v] of [['wrizo-nomad', '1'], ['wrizo-theme', 'nomad'], ['wrizo-first-run-complete', '1'], ['wrizo-splash-hold', '50'], ['wrizo-tutor-disclosure-seen', '1'], ['wrizo-tutor-disclosure-seen-version', '4'], ['wrizo-nomad-doors-named', '1'], ['wrizo-notes-journal-told', '1']]) localStorage.setItem(k, v); null");
  await app.reload(); await soft(app, "typeof window.wrizoCreateJournalPage === 'function'", 20000); await soft(app, "!document.querySelector('.wz-splash')", 20000);
  await app.evalJs(`(() => { const W = window, p = W.wrizoCreateProject('Salt Crown'), at = (d) => new Date(Date.now() - d * ${DAY}).toISOString(); W.wrizoCreateJournalPage({ id: 'nf-ch1', text: 'Chapter 1', projectId: p.id, source: 'page', origin: 'project', pageType: 'chapter' });
    W.wrizoCreateJournalPage({ id: 'nf-notes', text: 'Notes', source: 'page', origin: 'system', pageType: 'board', boxes: [{ id: 'nf-meta', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, systemKind: 'notes', journalMoved: '2026-01-01T00:00:00.000Z' },
      ...${J(notes)}.map(([text, d, from], i) => ({ id: 'nf-' + i, kind: 'text', x: 0.05, y: i * 0.1, w: 0.3, h: 0.08, z: 1, text, madeAt: at(d), updatedAt: at(d), ...(from ? { fromPage: 'nf-ch1' } : {}) }))] }); W.wrizoFlushNow(); return true; })()`);
  await sleep(300); await app.evalJs("history.replaceState(null, '', '/#/page/nf-notes'); null"); await app.reload(); await soft(app, "!!window.wrizoTheme", 20000); await soft(app, "!document.querySelector('.wz-splash')", 20000);
  await app.evalJs(`document.documentElement.setAttribute('data-room', '${room}'); null`); await soft(app, `document.documentElement.getAttribute('data-nomad-room') === '${room}'`, 6000);
  await soft(app, "!!document.querySelector('[data-notes-home]')", 15000); await app.evalJs("(() => { const b = document.querySelector('[data-notes-reach=\"all\"]'); if (b && b.getAttribute('aria-pressed') !== 'true') b.click(); return true; })()"); await soft(app, "document.querySelectorAll('[data-note-card]').length >= 8", 15000); await soft(app, "document.fonts.status === 'loaded'", 5000); await sleep(1600);
};
const mid = (app, sel, n = 0) => app.evalJs(`(() => { const e = document.querySelectorAll(${J(sel)})[${n}]; if (!e) return null; const r = e.getBoundingClientRect(); return { x: Math.round(r.left + Math.min(r.width / 2, 90)), y: Math.round(r.top + Math.min(r.height / 2, 12)) }; })()`);
const press = async (app, p) => { if (!p) return; await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(350); };
const shot = (size, { notes = NOTES, list = false, pick = true, scroll = 0 } = {}) => async (app, ctx) => {
  await wear(app, ctx, size, notes);
  if (list) { await app.evalJs("document.querySelector('[data-notes-view=\"list\"]')?.click(); null"); await sleep(500); }
  if (scroll) { await app.evalJs(`document.querySelector('.wz-noteshome').scrollTop = ${scroll}; null`); await sleep(500); }
  if (pick) { await press(app, await mid(app, '[data-note-card]', 0)); await press(app, await mid(app, '[data-note-card]', 4)); const a = await mid(app, '[data-view-act="remove"]'); if (a) await app.mouseMove(a.x, a.y + 4); } else await app.mouseMove(size[0] / 2, 4);
  await sleep(900);
  console.log('notes', ctx.tone, await app.evalJs("JSON.stringify([document.documentElement.getAttribute('data-theme'), document.documentElement.getAttribute('data-nomad-room'), innerWidth, innerHeight, document.querySelectorAll('[data-note-card]').length, document.querySelectorAll('[data-note-card][aria-pressed=\"true\"]').length])"));
};
const N = [2560, 1250], O = [1366, 768];
export default { warm: shot(O, { pick: false }), notes: shot(O), 'notes-2560': shot(N), list: shot(O, { list: true }), 'list-2560': shot(N, { list: true }), many: shot(O, { notes: [...NOTES, ...MORE], pick: false, scroll: 260 }), 'many-2560': shot(N, { notes: [...NOTES, ...MORE], pick: false, scroll: 200 }) };
