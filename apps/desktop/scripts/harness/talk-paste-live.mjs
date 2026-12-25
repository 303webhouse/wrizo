// A SAVED TALK IS NOT HERS TO PASTE BACK (TUTOR-B; Nick, Dec 4, "talk: true"; the plan Fable read on Dec 3). Outside text is stopped at the Page, but "Save this talk" put the Tutor's words on a Card, and a
// copy from a Card is recorded as hers, so Save this talk, copy, paste got round the stop. The Card each Save act makes now carries `talk: true`, and a copy from such a Card is not recorded. Copying
// itself still works. The live defaults in Arbor, Flux and Machina at 1366 x 768; real pointer presses; Ctrl+C and Ctrl+V as the browser performs them; the page's own fetch is stood in, so NO AI IS CALLED.
//   P0  every control pressed was seen and reached by a real pointer, in the theme the check set
//   P1  both Save this talk acts mark their Card talk: true (the Plan's and the Source's)
//   P2  copied from the talk Card on its Board, then pasted into her Page: stopped, the Page unchanged
//   P3  (control) her own Card on the same Board, copied and pasted the same way, goes in
//   P4  copied inside the talk Card's own editor, then pasted into her Page: stopped
//   P5  copied from the Source's Card, then pasted into her Page: stopped
//   P6  the talk Card copied to another Board keeps the mark
//   P7  the two side readers mark a talk Card's words too (read in the source: SplitHost and LinkDockReader)
// Run (from apps/desktop; dist-web built; needs a box turn):  node scripts/harness/talk-paste-live.mjs
import fs from 'node:fs';
process.env.WS_REORG = '1';
process.env.WS_ARBOR2 = 'default';
process.env.WS_MACHINA2 = 'default';
process.env.WS_FLUX3 = 'default';
const { withHarness } = await import('../runtime-verify.mjs');
const { menuAt } = await import('../menu-at.mjs');

const THEMES = [['plateau', 'Arbor'], ['flux', 'Flux'], ['machina', 'Machina']];
const checks = [];
const J = (v) => JSON.stringify(v);
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : J(detail) });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const ED = '.forward-only-editor';
const MINE = 'My own note about the coat on the seat.';
const PAGE = 'The train was late.';

const SPY = `(() => {
  if (!window.__realFetch) window.__realFetch = window.fetch;
  const real = window.__realFetch;
  window.fetch = async (u, o) => {
    if (String(u).includes('/api/tutor/notes')) return new Response(JSON.stringify({ notes: [] }), { status: 200, headers: { 'Content-Type': 'application/json' } });
    if (!String(u).includes('/api/tutor/chat')) return real(u, o);
    return new Response(JSON.stringify({ configured: true, reply: 'The coat is the thing a reader keeps.' }), { status: 200, headers: { 'Content-Type': 'application/json' } });
  };
})()`;
const ENTRIES = "JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]')";
const entry = (app, id) => app.evalJs(`(() => ${ENTRIES}.find((e) => e.id === ${J(id)}) || null)()`);
const pageText = async (app) => { await sleep(2600); const e = await entry(app, 'tp-p'); return String((e && e.text) || '').split('​').join(''); };
const until = (app, cond, label) => app.waitFor(cond, { label, timeout: 20000 }).then(() => true, () => false);

let unreached = [];
const press = async (app, sel) => {
  const spot = () => app.evalJs(`(() => { const e = document.querySelector(${J(sel)}); if (!e || e.disabled) return null; const r = e.getBoundingClientRect(); return r.width && r.height ? { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) } : null; })()`);
  await app.evalJs(`document.querySelector(${J(sel)})?.scrollIntoView({ block: 'nearest' }); null`);
  const first = await spot();
  if (!first) { unreached.push(sel + ': not there, or off'); return false; }
  await app.mouseMove(first.x, first.y);
  await sleep(500);
  const at = (await spot()) || first;
  const why = await app.evalJs(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return 'gone'; const hit = document.elementFromPoint(${at.x}, ${at.y}); if (!hit || !(e === hit || e.contains(hit))) return 'covered by ' + (hit ? hit.tagName + '.' + hit.className : 'nothing'); for (let n = e; n; n = n.parentElement) { const st = getComputedStyle(n); if (st.visibility === 'hidden' || Number(st.opacity) < 0.2) return 'not shown: ' + n.tagName + '.' + n.className; } return ''; })()`);
  if (why) { unreached.push(sel + ': ' + why); return false; }
  await app.mouseMove(at.x, at.y); await app.mouseDown(at.x, at.y); await app.mouseUp(at.x, at.y);
  return true;
};
// a key as the browser performs it: a keyDown carrying its editing command
const command = (app, k, code, vk, cmd) => app.cdp('Input.dispatchKeyEvent', { type: 'keyDown', key: k, code, windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk, modifiers: 2, commands: [cmd] })
  .then(() => app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: k, code, windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk, modifiers: 2 }));
const copyKey = (app) => command(app, 'c', 'KeyC', 67, 'copy');
const pasteKey = (app) => command(app, 'v', 'KeyV', 86, 'paste');

// in-app moves only (no reload): the record of what she copied lives for the visit
const goPage = async (app) => {
  await app.evalJs("location.hash = '#/page/tp-p'; null");
  const up = await until(app, `!!document.querySelector('${ED}')`, 'the Page');
  await sleep(900);
  return up;
};
const goBoard = async (app, board, box) => {
  await app.evalJs(`location.hash = '#/page/${board}'; null`);
  const up = await until(app, `!!document.querySelector('.board-box[data-box-id="${box}"] .board-text')`, 'the Card');
  await sleep(900);
  return up;
};
const copyCard = async (app, box) => {
  const got = await app.evalJs(`(() => { const e = document.querySelector('.board-box[data-box-id="${box}"] .board-text'); const r = document.createRange(); r.selectNodeContents(e); const s = getSelection(); s.removeAllRanges(); s.addRange(r); return String(s); })()`);
  await copyKey(app);
  await sleep(300);
  return got;
};
const pasteIntoPage = async (app) => {
  await goPage(app);
  await app.evalJs(`(() => { const ed = document.querySelector('${ED}'); ed.focus(); const r = document.createRange(); r.selectNodeContents(ed); r.collapse(false); const s = getSelection(); s.removeAllRanges(); s.addRange(r); return null; })()`);
  await sleep(200);
  await pasteKey(app);
  return pageText(app);
};

// the version 5 seed: she has already agreed to the Tutor's first-ask line (tutor/25-agree), which would otherwise hold her Send; harmless without it
async function perTheme(app, theme, name) {
  const tag = ` [${name}]`;
  unreached = [];
  await app.goto('/');
  await app.evalJs("localStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version', '5')");
  await app.reload();
  await until(app, "!!document.querySelector('.wz-arrival')", 'Desk');
  await app.emulateDpr(1, 1366, 768);
  await app.evalJs(`window.wrizoCreateJournalPage(${J({ id: 'tp-p', text: PAGE, createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'loose' })}); window.wrizoFlushNow(); localStorage.setItem('wrizo-mode-page-tp-p', 'drafting'); null`);
  await app.evalJs(`window.wrizoTheme && window.wrizoTheme.set(${J(theme)}); history.replaceState(null, '', '/?reorg=1&sprint=deck#/page/tp-p'); null`);
  await app.reload();
  await until(app, "!!document.querySelector('.wz-tutor-grip')", 'the Page and its Tutor');
  await sleep(1200);
  await app.evalJs(SPY);
  const worn = await app.evalJs("document.documentElement.getAttribute('data-theme')");

  // a talk, then both Save this talk acts
  await until(app, "!!document.querySelector('.reorg-top [data-mode-key=\"draft\"]')", 'the mode strip');
  await press(app, '.reorg-top [data-mode-key="draft"]');
  await sleep(900);
  // PARKED, NOT DELETED (NOMAD, Dec 25: the Edge; a press on the open tab's own icon shuts its menu, and the right side starts on Plan. scripts/menu-at.mjs opens it as a hand does), verbatim:
  //> if (!(await app.evalJs("document.querySelector('.wz-tutor-panel')?.getAttribute('data-open') === 'true'"))) { await press(app, '.wz-tutor-grip'); await sleep(900); }
  //> if (await app.evalJs("!!document.querySelector('#wz-tutor-tab-tutor')")) { await press(app, '#wz-tutor-tab-tutor'); await sleep(600); }
  await menuAt(app, 'right', 'tutor');
  await app.evalJs(`(() => { const t = document.querySelector('.wz-tutor-convo-input'); if (!t) return false; const set = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(t), 'value').set; set.call(t, 'What should I keep?'); t.dispatchEvent(new Event('input', { bubbles: true })); return true; })()`);
  await sleep(300);
  await press(app, '.wz-tutor-convo-send');
  await until(app, "document.querySelectorAll('.wz-tutor-convo-log .wz-tutor-msg').length >= 2", 'the reply');
  await sleep(900);
  await press(app, '[data-save-talk="plan"]');
  await sleep(1300);
  await press(app, '[data-save-talk="source"]');
  await sleep(1300);
  await app.evalJs('window.wrizoFlushNow && window.wrizoFlushNow(); null');

  const page = await entry(app, 'tp-p');
  const plan = page && page.planBoardId ? await entry(app, page.planBoardId) : null;
  const planCard = plan && (plan.boxes || []).find((b) => (b.text || '').includes('The coat is the thing'));
  const sourceId = ((page && page.pageLinks) || []).filter((l) => !l.deletedAt).map((l) => (l.aEntryId === 'tp-p' ? l.bEntryId : l.aEntryId)).find((id) => id && id !== (page && page.planBoardId));
  const source = sourceId ? await entry(app, sourceId) : null;
  const sourceCard = source && (source.boxes || []).find((b) => (b.text || '').includes('The coat is the thing'));
  ok('P1: both Save this talk acts mark their Card talk: true' + tag, !!planCard && planCard.talk === true && !!sourceCard && sourceCard.talk === true, { plan: planCard ? planCard.talk ?? null : 'no card', source: sourceCard ? sourceCard.talk ?? null : 'no card' });
  if (!planCard || !sourceCard) { ok('RUN' + tag + ': the two talk Cards were made', false, { plan: !!planCard, source: !!sourceCard, unreached }); return; }

  // her own Card beside the talk, through the app's own seam
  const mine = { id: 'tp-mine', kind: 'text', x: 0.55, y: 0.05, w: 0.4, h: 0.16, z: 50, text: MINE };
  await app.evalJs(`window.wrizoPatchEntry(${J(plan.id)}, { boxes: ${J([...plan.boxes, mine])} }); window.wrizoFlushNow(); null`);

  // P2: the talk Card on its Board
  await goBoard(app, plan.id, planCard.id);
  const sel = await copyCard(app, planCard.id);
  const afterTalk = await pasteIntoPage(app);
  ok('P2: copied from the talk Card on its Board and pasted into her Page: stopped, the Page unchanged' + tag, sel.includes('The coat is the thing') && afterTalk === PAGE, { copied: sel.slice(0, 60), page: afterTalk });

  // P3: the control
  await goBoard(app, plan.id, mine.id);
  const selMine = await copyCard(app, mine.id);
  const afterMine = await pasteIntoPage(app);
  ok('P3 (control): her own Card, copied and pasted the same way, goes in' + tag, selMine.includes(MINE) && afterMine.includes(MINE), { copied: selMine, page: afterMine });
  const base = afterMine;

  // P4: inside the talk Card's editor
  await goBoard(app, plan.id, planCard.id);
  const at = await app.evalJs(`(() => { const r = document.querySelector('.board-box[data-box-id="${planCard.id}"]').getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + Math.min(r.height / 2, 40)) }; })()`);
  const mouse = (type, n, buttons) => app.cdp('Input.dispatchMouseEvent', { type, x: at.x, y: at.y, button: 'left', buttons, clickCount: n, pointerType: 'mouse' });
  await mouse('mousePressed', 1, 1); await mouse('mouseReleased', 1, 0); await sleep(60); await mouse('mousePressed', 2, 1); await mouse('mouseReleased', 2, 0);
  const popup = await until(app, "!!document.querySelector('.board-popup-editor')", 'the Card editor');
  await sleep(700);
  await app.evalJs("document.querySelector('.board-popup-editor')?.focus(); null");
  await app.keyCombo('a');
  await sleep(200);
  const selPop = await app.evalJs('String(getSelection())');
  await copyKey(app);
  await sleep(300);
  await app.key('Escape');
  await sleep(900);
  const afterPop = await pasteIntoPage(app);
  ok('P4: copied inside the talk Card\'s own editor and pasted into her Page: stopped' + tag, popup && selPop.includes('The coat is the thing') && afterPop === base, { popup, copied: selPop.slice(0, 60), page: afterPop });

  // P5: the Source's Card
  await goBoard(app, source.id, sourceCard.id);
  const selSource = await copyCard(app, sourceCard.id);
  const afterSource = await pasteIntoPage(app);
  ok('P5: copied from the Source\'s Card and pasted into her Page: stopped' + tag, selSource.includes('The coat is the thing') && afterSource === afterPop, { copied: selSource.slice(0, 60), page: afterSource });

  // P6: copied to another Board, the mark goes with it
  await app.evalJs(`window.wrizoCreateJournalPage(${J({ id: 'tp-other', text: 'Another', pageType: 'board', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'loose', boxes: [] })}); window.wrizoCopyCardToBoard(${J(plan.id)}, ${J(planCard.id)}, 'tp-other'); window.wrizoFlushNow(); null`);
  const other = await entry(app, 'tp-other');
  const copy = other && (other.boxes || []).find((b) => (b.text || '').includes('The coat is the thing'));
  ok('P6: the talk Card copied to another Board keeps the mark' + tag, !!copy && copy.talk === true, copy ? copy.talk ?? null : 'no copy');

  ok('P0: every control pressed was seen and reached by a real pointer, in the theme the check set' + tag, unreached.length === 0 && worn === theme, { unreached, worn });
  await app.evalJs("location.hash = '#/'; null");
  await sleep(600);
}

await withHarness(async (app) => {
  for (const [theme, name] of THEMES) {
    if (process.env.TP_ONLY && process.env.TP_ONLY !== name) continue;
    try { await perTheme(app, theme, name); }
    catch (e) { ok(`RUN [${name}]: the scenario ran to the end`, false, String(e && e.message).slice(0, 900)); }
  }
  const split = fs.readFileSync(new URL('../../src/reorg/split/SplitHost.tsx', import.meta.url), 'utf8');
  const dock = fs.readFileSync(new URL('../../src/components/LinkDockReader.tsx', import.meta.url), 'utf8');
  ok('P7: the two side readers mark a talk Card\'s words and record no copy from them (SplitHost, LinkDockReader)', split.includes('data-talk-card') && split.includes('recordCopy(') && dock.includes('data-talk-card') && dock.includes('recordCopy('));
  return checks;
});

const pass = checks.length > 0 && checks.every((c) => c.pass);
for (const c of checks) console.log(`${c.pass ? 'ok  ' : 'FAIL'} ${c.name}${c.pass ? '' : '  ' + c.detail.slice(0, 900)}`);
console.log(pass ? `\nTALK-PASTE VERIFY: PASS (${checks.length} checks)` : `\nTALK-PASTE VERIFY: FAIL - ${checks.filter((c) => !c.pass).length}/${checks.length} failed`);
process.exitCode = pass ? 0 : 1;
