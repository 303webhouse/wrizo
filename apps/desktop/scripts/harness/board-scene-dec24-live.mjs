// BOARD THIS SCENE, LIVE (PRESETS-B; Fable, Dec 24, next-wave brief 3). Machina. A screenplay Page seeded through the app's seam; real presses.
//   S1  in the Scenes tab each scene's row has its "Board This Scene" icon, named for a screen reader
//   S2  its window: the heading; action and shot lines ticked, speeches not, each speech one line with its speaker before it; a parenthetical in brackets; a transition not ticked; nothing written yet
//   S3  one press makes one Storyboard Board joined to the script: for each tick a heading card with the way back, an empty frame, her line letter for letter, the three one group
//   S4  a second scene goes onto the same Board, under what stands there, and nothing of the first changes
//   S5  Undo takes back exactly what the last press brought; on a new Board it takes the Board away
//   S6  Open Storyboard opens it in the view that shows the frames, and one press brings her back to the script
//   S7  the script is unchanged through all of it
// Run (needs a box turn, or Actions):  node apps/desktop/scripts/harness/board-scene-dec24-live.mjs
process.env.WS_PLACE = '1'; process.env.WS_REORG = '1'; process.env.WS_MACHINA2 = 'default';
const { withHarness } = await import('../runtime-verify.mjs');
const fs = await import('node:fs'); const path = await import('node:path'); const FRAMES = process.env.WR_FRAMES;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = JSON.stringify;
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? `  [${(typeof detail === 'string' ? detail : J(detail)).slice(0, 900)}]` : ''}`); };
const WANT = 7;

const el = (id, t, text) => ({ id, t, text });
const scene = (id, head, body) => ({ id, heading: el(id, 'scene', head), body });
const SCRIPT = { v: 1, scenes: [
  scene('s1', 'INT. LIGHTHOUSE - NIGHT', [el('a1', 'action', 'The lamp turns. Maren counts the hulls.'), el('c1', 'character', 'maren'), el('p1', 'paren', 'quietly'), el('d1', 'dialogue', 'Seven. There were eight.'), el('a2', 'action', 'She takes the tide book.'), el('t1', 'transition', 'cut to:'), el('h1', 'shot', 'close on the key')]),
  scene('s2', 'EXT. HARBOUR - DAWN', [el('a3', 'action', 'Gulls on the empty slip.'), el('c2', 'character', 'ILSE'), el('d2', 'dialogue', 'You counted wrong.')]),
] };

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const shot = async (name) => { if (FRAMES) fs.writeFileSync(path.join(FRAMES, `${name}.png`), Buffer.from(await app.screenshot(), 'base64')); };
  const soft = async (expr, timeout = 12000) => { try { await app.waitFor(expr, { label: expr.slice(0, 60), timeout }); return true; } catch { return false; } };
  const press = async (sel, wait = 500) => {
    const at = await ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e || e.disabled) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); if (!r.width || !r.height) return null; const x = Math.round(r.left + r.width / 2), y = Math.round(r.top + r.height / 2); const hit = document.elementFromPoint(x, y); return hit && (hit === e || e.contains(hit)) ? { x, y } : null; })()`);
    if (!at) return false;
    await app.mouseMove(at.x, at.y); await app.mouseDown(at.x, at.y); await app.mouseUp(at.x, at.y); await sleep(wait);
    return true;
  };
  const entries = () => ev("(() => { window.wrizoFlushNow(); return JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]'); })()");
  // her Boards: the app's own (Journal, Shelf, Trash, Notes) carry a systemKind and are left out
  const boards = async () => (await entries()).filter((e) => e.pageType === 'board' && !e.deletedAt && !(e.boxes ?? []).some((x) => x.kind === 'board-meta' && x.systemKind));
  const scriptOf = async () => J((await entries()).find((e) => e.id === 'sc-1')?.script ?? null);
  const live = (b) => (b?.boxes ?? []).filter((x) => !x.deletedAt && !x.purgedAt);
  const frames = (b) => {
    const by = new Map();
    for (const x of live(b)) if (x.groupId) by.set(x.groupId, [...(by.get(x.groupId) ?? []), x]);
    return [...by.values()].map((g) => g.sort((a, c) => a.y - c.y)).sort((a, c) => a[0].y - c[0].y || a[0].x - c[0].x);
  };
  const scenesTab = async () => {
    if (!(await ev("document.querySelector('.wz-sliver')?.getAttribute('data-open') === 'true'"))) await press('.wz-sliver-grip', 700);
    await press('#wz-sliver-tab-parts', 600);
    // SUCCESSOR (VISUAL-B, Dec 26): the jump to a scene shuts the menu a moment later; if it has, she opens it again
    await sleep(900);
    if (!(await ev("document.querySelector('.wz-sliver')?.getAttribute('data-open') === 'true'"))) { await press('.wz-sliver-grip', 900); await press('#wz-sliver-tab-parts', 600); }
    return soft("!!document.querySelector('.wz-sliver [data-scene]')", 8000);
  };
  const openScript = async () => {
    await ev("history.replaceState(null, '', '/?reorg=1&arbor2=0&flux3=0&plans=1#/page/sc-1'); null");
    await app.reload();
    await soft("!!document.querySelector('.script-sheet .script-el')", 20000);
    await soft("!document.querySelector('.wz-splash')", 15000);
    await sleep(900);
    return scenesTab();
  };
  const win = () => ev(`(() => { const d = document.querySelector('[data-board-scene]'); if (!d) return null; return { heading: d.querySelector('[data-bs-heading]')?.textContent, lines: [...d.querySelectorAll('[data-bs-line]')].map((i) => [i.getAttribute('data-bs-line'), i.closest('label').textContent, i.checked]), make: d.querySelector('[data-bs-make]')?.textContent ?? null, done: d.querySelector('[data-bs-done]')?.textContent ?? null }; })()`);

  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-first-run-done','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); null");
  await app.reload();
  await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoTheme", { label: 'the seams', timeout: 20000 });
  await ev(`window.wrizoCreateJournalPage(${J({ id: 'sc-1', pageType: 'script', text: 'The Eighth Hull', script: SCRIPT, createdAt: '2026-04-01T00:00:00.000Z', origin: 'loose', source: 'page' })}); window.wrizoTheme.set('machina'); window.wrizoFlushNow(); null`);
  const there = await openScript();
  const before = await scriptOf();

  const icons = await ev("[...document.querySelectorAll('.wz-sliver [data-scene-board]')].map((b) => [b.getAttribute('data-scene-board'), b.getAttribute('aria-label'), b.getAttribute('title'), !!b.querySelector('svg')])");
  ok('S1: each scene’s row has its Board This Scene icon, named for a screen reader', there && J(icons) === J([['s1', 'Board This Scene: INT. LIGHTHOUSE - NIGHT', 'Board This Scene', true], ['s2', 'Board This Scene: EXT. HARBOUR - DAWN', 'Board This Scene', true]]), icons);

  // SUCCESSOR (VISUAL-B, Dec 26), verbatim:
  //> await press('.wz-sliver [data-scene="s1"]', 500);
  await press('.wz-sliver [data-scene="s1"]', 500);
  for (let i = 0; i < 6; i += 1) { await app.mouseMove(16 + i * 6, 360 + i * 4); await sleep(90); } await sleep(600);   // the menu shuts on the jump to the scene, and rests faded
  await scenesTab();
  await press('.wz-sliver [data-scene-board="s1"]', 700);
  const w1 = await win();
  await shot('board-scene-window-1366');
  const want = [['a1', 'The lamp turns. Maren counts the hulls.', true], ['c1', 'MAREN: (quietly) Seven. There were eight.', false], ['a2', 'She takes the tide book.', true], ['t1', 'CUT TO:', false], ['h1', 'CLOSE ON THE KEY', true]];
  ok('S2: the window lists the scene’s lines: action and shot ticked, the speech one line with its speaker and not ticked, the transition not; nothing is written yet',
    // DETAIL (VISUAL-B, Dec 26): what stands at the mark when no window comes, verbatim:
    //> !!w1 && w1.heading === 'INT. LIGHTHOUSE - NIGHT' && J(w1.lines) === J(want) && w1.make === 'Make 3 Frames' && (await boards()).length === 0, w1);
    !!w1 && w1.heading === 'INT. LIGHTHOUSE - NIGHT' && J(w1.lines) === J(want) && w1.make === 'Make 3 Frames' && (await boards()).length === 0, w1 ?? await ev("(() => { const e = document.querySelector('.wz-sliver [data-scene-board=\\'s1\\']'); if (!e) return { mark: null }; const r = e.getBoundingClientRect(), h = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return { mark: [r.left, r.top, r.width, r.height].map(Math.round), met: h ? (h.getAttribute('class') || h.tagName) : null, open: document.querySelector('.wz-sliver')?.getAttribute('data-open') }; })()"));

  await press('[data-bs-line="c1"]', 300);   // a speech she does want
  await press('[data-bs-make]', 900);
  const done1 = await win();
  const made = await boards();
  const b1 = made[0];
  const f1 = frames(b1);
  const meta = live(b1).find((x) => x.kind === 'board-meta');
  const joinedToScript = (b1?.pageLinks ?? []).some((l) => !l.deletedAt && l.bEntryId === 'sc-1');
  ok('S3: one Storyboard Board joined to the script: for each tick a heading card with the way back, an empty frame, her line letter for letter, one group each',
    made.length === 1 && b1.text === 'Storyboard' && meta?.boardKind === 'storyboard' && joinedToScript && done1.done === '4 frames are on the Storyboard.' && f1.length === 4
    && f1.every((g) => g.length === 3 && g[0].text === 'INT. LIGHTHOUSE - NIGHT' && g[0].sourceEntryId === 'sc-1' && g[1].sheet === 'frame' && !(g[1].strokes ?? []).length && g[1].kind === 'ink' && !g[2].sourceEntryId && g[0].y < g[1].y && g[1].y < g[2].y)
    && J(f1.map((g) => g[2].text)) === J([want[0][1], want[1][1], want[2][1], want[4][1]]), { boards: made.length, lines: f1.map((g) => g.map((x) => x.text ?? x.sheet)), done: done1.done });

  await press('[data-bs-close]', 500);
  const first = J(live((await boards())[0]));
  await scenesTab();
  await press('.wz-sliver [data-scene-board="s2"]', 700);
  await press('[data-bs-make]', 900);
  const two = await boards();
  const f2 = frames(two[0]);
  const kept = live(two[0]).filter((x) => first.includes(`"id":${J(x.id)}`));
  const under = f2.length === 5 && f2[4][0].y > Math.max(...f2.slice(0, 4).map((g) => g[2].y + g[2].h));
  ok('S4: a second scene goes onto the same Board, under what stands there, and nothing of the first changes', two.length === 1 && f2.length === 5 && f2[4][2].text === 'Gulls on the empty slip.' && f2[4][0].text === 'EXT. HARBOUR - DAWN' && under && J(kept) === first, { boards: two.length, frames: f2.length, under });

  await press('[data-bs-undo]', 900);
  const undone = await boards();
  const said = (await win())?.done;
  const second = J(live(undone[0])) === first;
  await press('[data-bs-close]', 400);
  // and on a new Board: take the whole Board away
  await openScript();
  await ev("window.wrizoCreateJournalPage({ id: 'sc-2', pageType: 'script', text: 'Another', script: " + J({ v: 1, scenes: [scene('z1', 'INT. ROOM - DAY', [el('za', 'action', 'A door.')])] }) + ", createdAt: '2026-04-02T00:00:00.000Z', origin: 'loose', source: 'page' }); window.wrizoFlushNow(); history.replaceState(null, '', '/?reorg=1&arbor2=0&flux3=0&plans=1#/page/sc-2'); null");
  await app.reload();
  await soft("!!document.querySelector('.script-sheet .script-el')", 20000);
  await sleep(900);
  await scenesTab();
  await press('.wz-sliver [data-scene-board="z1"]', 700);
  await press('[data-bs-make]', 900);
  const three = (await boards()).length;
  await press('[data-bs-undo]', 900);
  const back = (await boards()).length;
  await press('[data-bs-close]', 400);
  ok('S5: Undo takes back exactly what the last press brought; on a new Board it takes the Board away', second && said === 'Taken back.' && three === 2 && back === 1, { second, said, three, back });

  await openScript();
  await scenesTab();
  await press('.wz-sliver [data-scene-board="s2"]', 700);
  await press('[data-bs-make]', 900);
  await press('[data-bs-open]', 1500);
  const at = await ev("({ hash: location.hash, sheets: document.querySelectorAll('.board-canvas [data-box-id]').length, back: document.querySelector('[data-back-box]')?.textContent?.trim() ?? null })");
  await shot('board-scene-storyboard-1366');
  await press('[data-back-box]', 1200);
  const home = await ev('location.hash');
  ok('S6: Open Storyboard shows its frames, and one press of the back arrow brings her back to the script', at.hash.startsWith('#/page/') && at.hash !== '#/page/sc-1' && at.sheets >= 3 && /^Back to|‹/.test(at.back ?? '') && home === '#/page/sc-1', { at, home });

  ok('S7: the script is unchanged through all of it', (await scriptOf()) === before, {});
}, process.env.WR_DIST ? { dist: path.resolve(process.env.WR_DIST) } : undefined);

const passed = checks.filter((c) => c.pass).length;
const clean = passed === checks.length && checks.length === WANT;
console.log(clean ? `\nBOARD-SCENE VERIFY: PASS (${checks.length} checks)` : `\nBOARD-SCENE VERIFY: FAIL - ${checks.length - passed}/${checks.length} failed (${checks.length} of ${WANT} ran)`);
process.exit(clean ? 0 : 1);
