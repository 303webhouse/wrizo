// IMPORT, ON A BOARD (Nick, Dec 31: "The "Bring In" menu should just say "Import," and this menu seems like it has a lot of wasted real estate. There could, e.g., be a Connect Board, Connect Page, and Connect World option"), and two more of the same
// message: no dice at the foot of a Board, and an open menu that does not wear its tab's color.
//   I1  the tab says Import, and its panel is the list itself: four kinds at its head (Page, Board, Note, World), this Project's Pages first, no second window
//   I2  a press on a Page puts one Card for it on the Board and joins the two, a tick stands in its row, and the line at the foot says so; Undo takes both away again
//   I3  a press on a row with a tick takes it off the Board
//   I4  a Board: one Card that stands for it, its tick, and off again
//   I5  a Note leaves Notes and stands on the Board, letter for letter; Undo puts it back where it was
//   I6  with no World yet, World is one door, "Start a World", and it opens this Project's World
//   I7  a Board nobody has put a thing on yet is made by the press itself
//   I8  no dice on a Board, in any look; the World keeps its own
//   I9  an open menu's ground is the look's own, in every look by day and by night: never the color of the tab that opened it
// Run: node apps/desktop/scripts/harness/import-board-dec31.mjs   (after build:web; on a runner, or a box turn on this machine)
import { hand, sleep } from '../nomad-hand.mjs';

const LOOKS = [['machina', 'light'], ['machina', 'dark'], ['plateau', 'light'], ['plateau', 'dark'], ['flux', 'dark'], ['nomad', 'light'], ['nomad', 'dark'], ['volant', 'light'], ['volant', 'dark']];
await hand('IMPORT-BOARD', 9, async (k) => {
  const entry = (id) => k.ev(`(window.wrizoFlushNow?.(), JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((e) => e.id === '${id}') ?? null)`);
  const boxes = async (id) => ((await entry(id))?.boxes ?? []).filter((b) => !b.deletedAt);
  const links = async (id) => ((await entry('zb'))?.pageLinks ?? []).filter((l) => !l.deletedAt && !l.removedAt && !l.deleted && l.bEntryId === id).length;
  const panel = () => k.ev(`(() => { const p = document.querySelector('.wz-imp'); if (!p) return null; return { kinds: [...p.querySelectorAll('[data-import-kind]')].map((b) => b.textContent.trim()), on: p.dataset.importHere, heads: [...p.querySelectorAll('.wz-imp-head')].map((h) => h.textContent), rows: [...p.querySelectorAll('[data-import-row]')].map((r) => ({ id: r.dataset.importRow, name: r.querySelector('.wz-imp-name').textContent, on: r.getAttribute('aria-pressed') === 'true' })), done: p.querySelector('[data-import-done] span')?.textContent ?? null, windows: document.querySelectorAll('[role="dialog"][aria-modal="true"]').length }; })()`);
  const open = async () => { if (!(await k.at('.wz-imp'))) await k.press('[data-board-edge="bring"]', 900); await k.app.waitFor("!!document.querySelector('.wz-imp')", { label: 'Import', timeout: 8000 }).catch(() => {}); };
  const kind = (name) => k.press(`[data-import-kind="${name}"]`, 500), row = (id) => k.press(`[data-import-row="${id}"]`, 700), undo = () => k.press('[data-import-done] button', 700);
  await k.window(2046, 1003, 1); await k.fresh();
  await k.ev(`(() => { const W = window, d = W.wrizoCreateDrawer('The Salt Road'), set = JSON.parse(localStorage.getItem('writer-studio-journal-entries')).find((e) => e.id === 'zb').projectId; W.wrizoSetProjectDrawer(set, d.id);
    const at = { projectId: set, origin: 'project', source: 'page' };
    const own = W.wrizoCreateProject('The Harbor Ledger', 'creative'); W.wrizoSetProjectDrawer(own.id, d.id); W.wrizoCreateJournalPage({ id: 'ip1', text: 'The Harbor Ledger\\n\\nTwo numbers a night.', ...at, projectId: own.id }); W.wrizoCreateJournalPage({ id: 'ib2', text: 'Places', pageType: 'board', boxes: [], ...at });
    W.wrizoCreateJournalPage({ id: 'ix', text: 'A Page of its own', source: 'page' }); return null; })()`);
  const note = 'The bell rings twice when the fog is in.\n\nAsk Jory who taught him that.';
  await k.ev(`window.wrizoNotes.add(${JSON.stringify(note)}); null`);
  await k.go('zb', { theme: 'machina', tone: 'dark' }); await open();

  const p0 = await panel(), tab = await k.ev("document.querySelector('[data-board-edge=\"bring\"]')?.getAttribute('aria-label') ?? null");
  k.ok('I1 the tab says Import; its panel is the list: four kinds, this Project\'s Pages first, no second window', p0 && tab === 'Import' && p0.kinds.join() === 'Page,Board,Note,World' && p0.on === 'page' && p0.heads[0] === 'In The Salt Road' && p0.rows.some((r) => r.id === 'ip1' && !r.on) && p0.rows.findIndex((r) => r.id === 'ix') > p0.rows.findIndex((r) => r.id === 'ip1') && p0.windows === 0, { tab, p0 });

  const b0 = (await boxes('zb')).length, l0 = await links('ip1');
  await row('ip1'); const p1 = await panel(), b1 = await boxes('zb'), l1 = await links('ip1'); await k.shot('a-page-put-on');
  await undo(); const p2 = await panel(), b2 = (await boxes('zb')).length, l2 = await links('ip1');
  const made = b1.find((b) => JSON.stringify(b).includes('ip1'));
  k.ok('I2 one press puts one Card for the Page on the Board and joins them, with a tick and a line; Undo takes both away', b1.length === b0 + 1 && !!made && l1 > l0 && p1.rows.find((r) => r.id === 'ip1')?.on && /The Harbor Ledger/.test(p1.done ?? '') && b2 === b0 && l2 === l0 && !p2.rows.find((r) => r.id === 'ip1')?.on, { b: [b0, b1.length, b2], l: [l0, l1, l2], on: p1.rows.find((r) => r.id === 'ip1'), done: p1.done });
  await row('ip1'); const b3 = (await boxes('zb')).length; await row('ip1'); const b4 = (await boxes('zb')).length, p4 = await panel();
  k.ok('I3 a press on a row with a tick takes it off the Board', b3 === b0 + 1 && b4 === b0 && !p4.rows.find((r) => r.id === 'ip1')?.on, { b3, b4 });

  await kind('board'); const q0 = await panel(); await row('ib2'); const q1 = await panel(), b5 = await boxes('zb'); await row('ib2'); const b6 = (await boxes('zb')).length;
  k.ok('I4 a Board: one Card that stands for it, its tick, and off again; this Board is not in its own list', q0.on === 'board' && !q0.rows.some((r) => r.id === 'zb') && b5.length === b0 + 1 && b5.some((b) => JSON.stringify(b).includes('ib2')) && q1.rows.find((r) => r.id === 'ib2')?.on && b6 === b0, { rows: q0.rows, b5: b5.length, b6 });

  await kind('note'); const n0 = await panel(); const mine = n0.rows.find((r) => r.name.startsWith('The bell rings')); await row(mine?.id ?? 'none'); const b7 = await boxes('zb'), n1 = await panel(); await k.shot('a-note-put-on');
  const stands = b7.find((b) => b.kind === 'text' && b.text === note);
  await undo(); const b8 = await boxes('zb'), n2 = await panel();
  k.ok('I5 a Note leaves Notes and stands on the Board, letter for letter; Undo puts it back', !!mine && !!stands && !n1.rows.some((r) => r.name.startsWith('The bell rings')) && !b8.some((b) => b.text === note) && n2.rows.some((r) => r.name.startsWith('The bell rings')), { mine, stands: !!stands, left: n1.rows.length, back: n2.rows.length, still: b8.some((b) => b.text === note) });

  // SUCCESSOR (FIX, Jan 1: L137 puts the World's die by its lists, and a narrow room, under 1000 px, has none; this window is 800 wide). The World is opened at 1366.
  await k.app.emulateDpr(1, 1366, 768); await new Promise((r) => setTimeout(r, 900));
  await kind('world'); const w0 = await k.ev("[...document.querySelectorAll('.wz-imp-list button')].map((b) => b.textContent.trim())"); await k.press('[data-import-world]', 2200); const at = await k.ev('location.hash'), dieThere = await k.ev("!!document.querySelector('[data-dice-mark]')");
  // SUCCESSOR (Fable, Jan 1, 2027: no "a" in the app's menus; Nick, 12:05 am). The old line, verbatim:
  //> k.ok('I6 with no World yet, World is one door, and it opens this Project\'s World', w0.length === 1 && w0[0] === 'Start a World' && /#\/world\//.test(at), { w0, at });
  k.ok('I6 with no World yet, World is one door, and it opens this Project\'s World', w0.length === 1 && w0[0] === 'Start World' && /#\/world\//.test(at), { w0, at });

  // I7: a Board she has only opened
  await k.ev("location.hash = '#/page/new?kind=board'; null"); await sleep(2200); const before = await k.ev("JSON.parse(localStorage.getItem('writer-studio-journal-entries')).filter((e) => e.pageType === 'board' && !e.deletedAt).map((e) => e.id)");
  await open(); await row('ip1'); await sleep(900); const now = await k.ev("(window.wrizoFlushNow?.(), JSON.parse(localStorage.getItem('writer-studio-journal-entries')).filter((e) => e.pageType === 'board' && !e.deletedAt).map((e) => [e.id, (e.boxes ?? []).filter((b) => JSON.stringify(b).includes('ip1')).length]))"), born = now.filter(([id]) => !before.includes(id));
  k.ok('I7 a Board nobody has put a thing on yet is made by the press itself', born.length === 1 && born[0][1] === 1, { before: before.length, now });

  // I8, I9: five looks, by day and by night
  const die = [], ground = [];
  for (const [theme, tone] of LOOKS) {
    await k.go('zb', { theme, tone }); if (theme !== 'nomad') await k.ev(`(() => { const r = document.documentElement; r.setAttribute('data-room', '${tone}'); if (r.hasAttribute('data-arbor2-room')) r.setAttribute('data-arbor2-room', '${tone === 'light' ? 'day' : 'night'}'); return null; })()`); await sleep(400);
    if (await k.ev("!!document.querySelector('[data-dice-mark]')")) die.push(`${theme} ${tone}`);
    if (theme === 'nomad' || !(await k.at('[data-board-edge="bring"]'))) { await k.ev("window.wrizoOpenMenuAt?.('notes'); null"); await sleep(900); } else await open();
    ground.push(await k.ev(`(() => { const host = document.querySelector('.wz-imp')?.closest('.wz-tutor-drawer, .wz-tutor-panel, [data-back-menu], .wz-tutor') ?? document.querySelector('.wz-imp')?.parentElement; const tab = document.querySelector('[data-board-edge="bring"]'); const bg = (e) => { for (let x = e; x; x = x.parentElement) { const c = getComputedStyle(x).backgroundColor; if (c && !/, 0\\)$|transparent/.test(c)) return c; } return null; };
      return { at: '${theme} ${tone}', menu: host ? bg(document.querySelector('.wz-imp')) : null, tab: tab ? getComputedStyle(tab).backgroundColor : null, imp: !!document.querySelector('.wz-imp') }; })()`));
  }
  k.ok('I8 no dice on a Board, in any look; the World keeps its own', die.length === 0 && dieThere, { die, dieThere });
  k.ok('I9 an open menu\'s ground is the look\'s own, never the color of its tab', ground.length === LOOKS.length && ground.every((g) => g.imp && g.menu && (g.tab === null || g.tab !== g.menu)), ground);
});
