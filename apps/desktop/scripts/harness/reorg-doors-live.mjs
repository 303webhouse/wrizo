// BUILD ITEM 8, THE DOOR CARDS (PRESETS-B, Nov 28; Fable's brief presets-doors-brief-nov28.md, only what it marks APPROVED), IN THE BROWSER. Real presses and keys, in Machina, Arbor and Flux, the live defaults. Browserless: reorg-doors-unit.mjs.
//   REST   six cards (Blank, Story, Script, Paper, Work, Guide), 122 x 124, 2 columns; at 1366 x 768 (and at 1536 x 706) all six, More and New Board are in view
//   OPEN   Story opens its five under its row and says so; Script closes it; Esc closes; the page never moves
//   KEYS   Down walks the doors and into an open list; Right opens, Left closes; focus rings show
//   NOTE   a preset's "?" opens in place with "Back"
//   MAKE   Enter on a preset makes the Doc: its Parts, the first open in Draft (Flux's Text) with the caret in it
//   MORE   More closes the door; search finds by a search word; the families that hold something, in order, seven rows at most then "All n"; Recent after a use
//   TICKS  no row while no preset can use one (Fable, Nov 28, 12:11)
//   OTHER  Blank opens an unborn page, New Board an unborn board, Guide its panel
//   FLOOR  card text 4.5:1 or better
//   HAND   Arbor's heading is Nick's drawing at about 146 x 33 in cream, no rule; Flux's card names itself under its picture
//   LIGHT  Machina's light room and Flux's light page dress the cards and lists as the brief says, text still 4.5:1
//   Frames (WS_FRAMES=<dir>): at rest, Story open, More with a family open, a card hovered, at 1366, 1536 and 1920
// Run: node scripts/harness/reorg-doors-live.mjs   (from apps/desktop; dist-web built; needs a box turn on the PC)
import fs from 'node:fs';
import path from 'node:path';
// the live defaults, asked for before the driver reads them
process.env.WS_REORG = '1';
process.env.WS_ARBOR2 = 'default';
process.env.WS_MACHINA2 = 'default';
process.env.WS_FLUX3 = 'default';
const { withHarness } = await import('../runtime-verify.mjs');

const PAGES = ['./visual-ink/page.js', './visual-ink/page-1a3.js'].map((f) => fs.readFileSync(new URL(f, import.meta.url), 'utf8'));
const WORDS = 'The train was late and the coat stayed on the seat.';
const checks = [];
const J = (v) => JSON.stringify(v);
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : J(detail) });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const run = (app, js) => app.evalJs(`(async () => { ${js} })()`);
const read = (app, js) => run(app, `return ${js};`);

const PAGE_D = `(() => {
  const q = (s) => document.querySelector(s);
  const all = (s) => [...document.querySelectorAll(s)];
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const box = (el) => { if (!el) return null; const r = el.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height, b: r.bottom }; };
  const seen = (s) => { const el = q(s); const p = el && el.closest('.wz-cascade-panel'); if (!el || !p) return false; const r = el.getBoundingClientRect(), c = p.getBoundingClientRect();
    const f = p.querySelector('.wz-doors-foot'); const floor = f && !f.contains(el) ? Math.min(c.bottom, f.getBoundingClientRect().top) : c.bottom;
    if (!r.width || r.top < c.top - 1 || r.bottom > Math.min(floor, innerHeight) + 1) return false;
    const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !!hit && (el === hit || el.contains(hit)); };
  const lum = (rgb) => { const m = rgb.match(/[0-9.]+/g).map(Number); const c = m.slice(0, 3).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
  const ground = (el) => { for (let n = el; n; n = n.parentElement) { const b = getComputedStyle(n).backgroundColor; const m = b.match(/[0-9.]+/g); if (m && (m.length < 4 || Number(m[3]) > 0.9)) return b; } return 'rgb(255, 255, 255)'; };
  const ratio = (el) => { const a = lum(getComputedStyle(el).color), b = lum(ground(el)); return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05); };
  window.__d = {
    openDocs: async () => { if (!q('.desk-frame-cascade-anchor .wz-reorg-docs')) { q('[data-reorg-rail] [data-category="reorg-docs"]').click(); await sleep(700); } return !!q('[data-new-doors]'); },
    cards: () => all('[data-new-doors] [data-door]').map((c) => ({ id: c.getAttribute('data-door'), ...box(c), expanded: c.getAttribute('aria-expanded') })),
    seen,
    rest: () => ({ six: all('[data-new-doors] [data-door]').filter((c) => seen('[data-door="' + c.getAttribute('data-door') + '"]')).length, more: seen('[data-new-kind="more"]'), ticks: all('[data-tick]').filter((t) => seen('[data-tick="' + t.getAttribute('data-tick') + '"]')).length, board: seen('[data-new-kind="board"]'), row: !!q('[data-new-ticks]') }),
    list: () => { const l = q('[data-door-list]'); return l ? { door: l.getAttribute('data-door-list'), label: l.getAttribute('aria-label'), rows: all('[data-door-list] [data-door-preset]').map((r) => r.getAttribute('data-door-preset')), more: !!q('[data-door-more]'), y: l.getBoundingClientRect().top } : null; },
    page: () => { const r = q('.mode-page').getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)]; },
    focus: () => { const a = document.activeElement; if (!a || a === document.body) return null; const s = getComputedStyle(a); return { door: a.getAttribute('data-door'), preset: a.getAttribute('data-door-preset'), kind: a.getAttribute('data-new-kind'), search: a.hasAttribute('data-more-search'), back: a.hasAttribute('data-door-back'), ring: s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) >= 2 }; },
    ticks: () => all('[data-tick]').map((t) => [t.getAttribute('data-tick'), t.getAttribute('aria-checked'), t.getAttribute('aria-disabled')]),
    more: () => ({ families: all('[data-family]').map((f) => f.getAttribute('data-family')), rows: all('[data-more-item]').length, all: q('[data-family-all]')?.textContent ?? null, results: all('[data-more-result]').map((r) => r.getAttribute('data-more-result')), recent: all('[data-more-recent] [data-more-item]').map((r) => r.getAttribute('data-more-item')), door: !!q('[data-door-list]') }),
    contrast: () => all('[data-door] [data-door-word], [data-door] [data-door-hint]').map((el) => Math.round(ratio(el) * 100) / 100),
    made: () => { const id = (location.hash.match(/#\\/page\\/([^/?]+)/) || [])[1]; const e = (JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]')).find((x) => x.id === id); const all2 = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]'); const parts = e && e.projectId ? all2.filter((x) => x.projectId === e.projectId && !x.deletedAt && x.pageType !== 'board' && x.id !== '') : [];
      return { hash: location.hash, id, tab: q('.desk-mode-tab.active')?.getAttribute('data-mode-key') ?? null, caret: !!document.activeElement && !!document.activeElement.closest('.forward-only-editor, .mode-page'), parts: parts.length }; },
    at: (s) => { const el = q(s); if (!el) return null; if (el.closest('.wz-cascade-panel') && !seen(s)) el.scrollIntoView({ block: 'center' }); const r = el.getBoundingClientRect(); return r.width && r.height ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : null; },
  };
})()`;

const inject = async (app) => { for (const p of PAGES) await app.evalJs(p); await app.evalJs(PAGE_D); };
const boot = async (app, width, height) => {
  await app.goto('/');
  await app.evalJs("localStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1')");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk before fixture' });
  await app.emulateDpr(1, width, height);
  await inject(app);
};
const press = async (app, selector) => {
  const p = await read(app, `window.__d.at(${J(selector)})`);
  if (!p) throw new Error('nothing to press: ' + selector);
  const send = (type) => app.cdp('Input.dispatchMouseEvent', { type, x: p.x, y: p.y, button: 'left', buttons: type === 'mouseReleased' ? 0 : 1, clickCount: 1 });
  await send('mousePressed'); await send('mouseReleased');
  await sleep(450);
};
const move = async (app, selector) => { const p = await read(app, `window.__d.at(${J(selector)})`); if (!p) throw new Error('nothing to point at: ' + selector); await app.mouseMove(p.x, p.y); await sleep(350); };
// Enter as a keyboard sends it (with its character), so a focused button is pressed; the driver's own key() sends no character and presses nothing
const enter = async (app) => {
  const p = { key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13, nativeVirtualKeyCode: 13 };
  await app.cdp('Input.dispatchKeyEvent', { type: 'keyDown', ...p, text: '\r', unmodifiedText: '\r' });
  await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', ...p });
};
const key = async (app, name) => { if (name === 'Enter') await enter(app); else await app.key(name); await sleep(300); };
const frame = async (app, name) => {
  const dir = process.env.WS_FRAMES;
  if (!dir) return;
  fs.mkdirSync(dir, { recursive: true });
  const shot = await app.cdp('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync(path.join(dir, `${name}.png`), Buffer.from(shot.data, 'base64'));
};
const origin = async (app, theme) => {
  const id = await run(app, `return await window.__vi3.buildPage(${J(theme)}, ${J(WORDS)});`);
  await sleep(700);
  await read(app, 'await window.__d.openDocs()');
  return id;
};
// SUPERSEDED (Nov 30, nov30-review-plan.md section 8: a Journal Page always opens in Free Write): coming back to the page, press Draft again. The original, verbatim:
// const backTo = async (app, id) => { await run(app, `location.hash = '#/page/${id}'; await window.__vi.sleep(900); await window.__d.openDocs();`); await sleep(300); };
const backTo = async (app, id) => { await run(app, `location.hash = '#/page/${id}'; await window.__vi.sleep(900); await window.__vi3.stage('draft'); await window.__d.openDocs();`); await sleep(300); };

async function suite(app, theme) {
  const tag = ` [${theme}]`;
  await boot(app, 1366, 768);
  const id = await origin(app, theme);
  await frame(app, `doors-${theme}-1366-rest`);
  const cards = await read(app, 'window.__d.cards()');
  const geo = cards.length === 6 && cards.every((c) => Math.round(c.w) === 122 && Math.round(c.h) === 124)
    && Math.round(cards[1].x - cards[0].x) === 134 && Math.round(cards[2].y - cards[0].y) === 134;
  ok('REST: six door cards, 122 x 124, in two columns 12 px apart and 10 px between rows' + tag, J(cards.map((c) => c.id)) === J(['blank', 'story', 'script', 'paper', 'work', 'guide']) && geo, cards);
  const rest = await read(app, 'window.__d.rest()');
  // PARKED 2026-12-02 (POLISH, the Pages pop-out move: Page defaults and the Session are SETTINGS' now and "+ New Board" is the Boards pop-out's own door, Nick's yes Nov 30; Fable's Dec 2 12:56 pm entry). The line as it stood, verbatim; live successor below:
  // ok('REST: at 1366 x 768 all six cards, More and New Board are in view, with no ticks row' + tag, rest.six === 6 && rest.more && !rest.row && rest.board, rest);
  ok('REST [successor]: at 1366 x 768 all six cards and More are in view, with no ticks row, and no New Board (it is the Boards pop-out\'s door now)' + tag, rest.six === 6 && rest.more && !rest.row && !rest.board, rest);
  const ratios = await read(app, 'window.__d.contrast()');
  ok('FLOOR: every card word and hint reads 4.5:1 or better' + tag, ratios.length >= 12 && ratios.every((r) => r >= 4.5), ratios);

  const page0 = await read(app, 'window.__d.page()');
  await press(app, '[data-door="story"]');
  const story = await read(app, 'window.__d.list()');
  const after = await read(app, 'window.__d.cards()');
  const pageStory = await read(app, 'window.__d.page()');
  await frame(app, `doors-${theme}-1366-story`);
  ok('OPEN: Story opens its five under its row and says so; the rows beneath move down; the page does not move' + tag,
    !!story && story.door === 'story' && J(story.rows) === J(['short-story', 'novel', 'personal-essay', 'poem', 'memoir']) && /5/.test(story.label) && story.more
    && after.find((c) => c.id === 'story').expanded === 'true' && after.find((c) => c.id === 'script').expanded === 'false'
    && story.y > after[1].b - 1 && after[2].y > story.y && J(pageStory) === J(page0), { story, page0, pageStory });
  const stillTicks = await read(app, 'window.__d.rest()');
  // PARKED 2026-12-02 (POLISH, the Pages pop-out move: Page defaults and the Session are SETTINGS' now and "+ New Board" is the Boards pop-out's own door, Nick's yes Nov 30; Fable's Dec 2 12:56 pm entry). The line as it stood, verbatim; live successor below:
  // ok('OPEN: with a door open New Board stays in view' + tag, stillTicks.board, stillTicks);
  ok('OPEN [successor]: with a door open there is still no New Board in the Pages pop-out, and no ticks row' + tag, !stillTicks.board && !stillTicks.row, stillTicks);
  await press(app, '[data-door="script"]');
  const script = await read(app, 'window.__d.list()');
  await key(app, 'Escape');
  const shut = await read(app, '({ list: window.__d.list(), docs: !!document.querySelector("[data-new-doors]") })');
  ok('OPEN: Script closes Story (one at a time) and Esc closes Script, the tab staying' + tag, script?.door === 'script' && shut.list === null && shut.docs, { script: script?.door, shut });

  await run(app, 'document.querySelector(\'[data-door="blank"]\').focus();');
  await key(app, 'ArrowDown');
  const k1 = await read(app, 'window.__d.focus()');
  await key(app, 'ArrowRight');
  const k2 = await read(app, '({ list: window.__d.list()?.door ?? null, focus: window.__d.focus() })');
  await key(app, 'ArrowDown');
  const k3 = await read(app, 'window.__d.focus()');
  await key(app, 'ArrowLeft');
  const k4 = await read(app, '({ list: window.__d.list(), focus: window.__d.focus(), docs: !!document.querySelector("[data-new-doors]") })');
  ok('KEYS: Down walks to Story, Right opens it, Down goes into its list, Left closes it and gives the door the focus; each shows a ring' + tag,
    k1?.door === 'story' && k1.ring && k2.list === 'story' && k3?.preset === 'short-story' && k3.ring && k4.list === null && k4.focus?.door === 'story' && k4.docs, { k1, k2, k3, k4 });

  await press(app, '[data-door="story"]');
  // SUPERSEDED (PRESETS-B, Nov 28, part 2 B5: the empty slot on the right is gone; the marks stand left of the names.) The original, verbatim:
  // const slots = await read(app, '[...document.querySelectorAll("[data-door-list] .wz-door-row")].map((r) => ({ why: !!r.querySelector("[data-door-note]"), pick: r.querySelector("[data-door-preset]").getBoundingClientRect().width, mark: Math.round(r.querySelector("[data-door-mark]").getBoundingClientRect().left) }))');
  const slots = await read(app, '[...document.querySelectorAll("[data-door-list] .wz-door-row")].map((r) => ({ why: !!r.querySelector("[data-door-note]"), pick: r.querySelector("[data-door-preset]").getBoundingClientRect().width, name: Math.round(r.querySelector(".wz-door-pick-name").getBoundingClientRect().left) }))');   // [successor]
  const bare = slots.filter((x) => !x.why), noted = slots.filter((x) => x.why);
  // SUPERSEDED (same: the one column is now where the names start.) The original, verbatim:
  // ok('NOTE: a row with no note has no hole - its name takes the room - and the mark slots stay in one column' + tag, bare.length === 3 && noted.length === 2 && bare.every((b) => noted.every((n) => b.pick > n.pick + 20)) && new Set(slots.map((x) => x.mark)).size === 1, slots);
  ok('NOTE: a row with no note has no hole - its name takes the room - and the names stay in one column' + tag, bare.length === 3 && noted.length === 2 && bare.every((b) => noted.every((n) => b.pick > n.pick + 20)) && new Set(slots.map((x) => x.name)).size === 1, slots);   // [successor]
  await press(app, '[data-door-note="poem"]');
  const note = await read(app, '({ view: !!document.querySelector("[data-door-noteview]"), text: document.querySelector("[data-door-noteview]")?.textContent ?? "", focus: window.__d.focus() })');
  await press(app, '[data-door-back]');
  const back = await read(app, '({ view: !!document.querySelector("[data-door-noteview]"), rows: window.__d.list()?.rows.length ?? 0 })');
  ok('NOTE: Poem\'s "?" opens its note in place with Back, and Back gives the list again' + tag, note.view && /poem/i.test(note.text) && !!note.focus?.back && !back.view && back.rows === 5, { note: note.text.slice(0, 120), back });

  const ticks = await read(app, '({ row: !!document.querySelector("[data-new-ticks]"), boxes: document.querySelectorAll("[data-tick]").length })');
  ok('TICKS: no ticks row while no preset can use one' + tag, !ticks.row && ticks.boxes === 0, ticks);

  await backTo(app, id);
  if (!(await read(app, 'window.__d.list()'))) await press(app, '[data-door="story"]');   // (still open from the "?" check: a second press would close it)
  await run(app, 'document.querySelector(\'[data-door-preset="short-story"]\').focus();');
  await key(app, 'Enter');
  await sleep(2500);
  const made = await read(app, 'window.__d.made()');
  await app.typeKeys('Zebra'); await sleep(900);
  const typed = await read(app, '(document.querySelector(".forward-only-editor")?.textContent ?? "").includes("Zebra")');
  ok('MAKE: Enter on Short Story makes its Doc of three Parts, opens the first in Draft with the caret in it, and her typing lands' + tag, made.id && made.id !== id && made.parts === 3 && made.tab === 'draft' && typed, { made, typed });

  await backTo(app, id);
  await press(app, '[data-door="paper"]');
  await press(app, '[data-new-kind="more"]');
  await sleep(300);
  const m0 = await read(app, '({ ...window.__d.more(), focus: window.__d.focus() })');
  const order = theme === 'machina' ? ['academic', 'business', 'fiction', 'script', 'poetry', 'nonfiction', 'journalism'] : ['fiction', 'script', 'poetry', 'nonfiction', 'academic', 'business', 'journalism'];
  ok('MORE: More closes the open door, puts the caret in its search, and shows Recent and the families that hold something, in order' + tag,
    !m0.door && !!m0.focus?.search && J(m0.families) === J(order) && J(m0.recent) === J(['preset:short-story']), m0);
  await press(app, '[data-family="academic"]');
  const m1 = await read(app, 'window.__d.more()');
  await frame(app, `doors-${theme}-1366-more`);
  ok('MORE: one family open shows seven rows at most, then "All n"' + tag, m1.rows - m1.recent.length === 7 && /\d/.test(m1.all ?? ''), m1);
  await run(app, 'document.querySelector("[data-family-all]").focus();');
  await key(app, 'Enter');
  const mAll = await read(app, '({ ...window.__d.more(), item: document.activeElement?.getAttribute("data-more-item") ?? null, docs: !!document.querySelector("[data-new-doors]") })');
  ok('MORE: Enter on "All n" shows the whole family, the focus on the first new row, the tab staying' + tag, mAll.docs && mAll.all === null && mAll.rows > m1.rows && !!mAll.item, mAll);
  await run(app, 'document.querySelector("[data-more-search]").focus();');
  await app.typeKeys('phd'); await sleep(400);
  const m2 = await read(app, 'window.__d.more()');
  ok('MORE: searching "phd" finds Thesis or Dissertation by its search word' + tag, m2.results.includes('preset:thesis-or-dissertation'), m2.results);
  await key(app, 'Escape'); await key(app, 'Escape');
  const m3 = await read(app, '({ open: !!document.querySelector("[data-more]"), focus: window.__d.focus(), docs: !!document.querySelector("[data-new-doors]") })');
  ok('MORE: Esc clears the search, Esc again closes More and gives More the focus' + tag, !m3.open && m3.focus?.kind === 'more' && m3.docs, m3);
  await press(app, '[data-door="work"]');
  await press(app, '[data-door-more="work"]');
  const m4 = await read(app, '({ ...window.__d.more(), open: document.querySelector(\'[data-family="business"]\')?.getAttribute("aria-expanded") })');
  ok('MORE: "More Work..." opens More at Business' + tag, !m4.door && m4.open === 'true', m4);

  await backTo(app, id);
  await press(app, '[data-new-kind="blank"]'); await sleep(1200);
  const blank = await read(app, 'location.hash');
  await backTo(app, id);
  // PARKED 2026-12-02 (POLISH, the Pages pop-out move: Page defaults and the Session are SETTINGS' now and "+ New Board" is the Boards pop-out's own door, Nick's yes Nov 30; Fable's Dec 2 12:56 pm entry). The line as they stood, verbatim; live successor below:
  // await press(app, '[data-new-kind="board"]'); await sleep(1200);
  // const board = await read(app, 'location.hash');
  await read(app, 'document.querySelector(\'[data-reorg-rail] [data-category="plan"]\').click()'); await sleep(900);
  // PARKED (PRESETS-B, Dec 17: Plans is on in Machina for everyone, so in Machina the New Board door asks first and the Board is born at "Make Board"). The former lines, verbatim:
  //>await press(app, '.wz-cascade-panel .wz-cascade-action-door'); await sleep(1200);
  //>const board = await read(app, 'location.hash');
  await press(app, '.wz-cascade-panel .wz-cascade-action-door'); await sleep(1200);
  const asked = await read(app, '!!document.querySelector("[data-new-board]")');
  // PARKED (PRESETS-B, Dec 22, Plans in Flux: Flux has Plans now, as Machina and Arbor do). The former line, verbatim:
  //>if (theme === 'machina' || theme === 'plateau') { await press(app, '[data-new-board-make]'); await sleep(1500); }
  if (theme === 'machina' || theme === 'plateau' || theme === 'flux') { await press(app, '[data-new-board-make]'); await sleep(1500); }
  const board = await read(app, 'location.hash');
  // PARKED (PRESETS-B, Dec 22, Plans in Flux: Flux has Plans now, as Machina and Arbor do). The former line, verbatim:
  //>const madeBoard = theme === 'machina' || theme === 'plateau' ? await read(app, `(() => { if (window.wrizoFlushNow) window.wrizoFlushNow(); const m = /^#\\/page\\/([^/?#]+)$/.exec(location.hash); const e = m && JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === m[1]); return e ? (e.pageType ?? null) : null; })()`) : null;
  const madeBoard = theme === 'machina' || theme === 'plateau' || theme === 'flux' ? await read(app, `(() => { if (window.wrizoFlushNow) window.wrizoFlushNow(); const m = /^#\\/page\\/([^/?#]+)$/.exec(location.hash); const e = m && JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === m[1]); return e ? (e.pageType ?? null) : null; })()`) : null;
  await backTo(app, id);
  await press(app, '[data-new-kind="guide"]'); await sleep(900);
  const guide = await read(app, '!!document.querySelector("[data-guide-panel], .wz-guide-panel, [role=dialog]")');
  // PARKED 2026-12-02 (POLISH, the Pages pop-out move: Page defaults and the Session are SETTINGS' now and "+ New Board" is the Boards pop-out's own door, Nick's yes Nov 30; Fable's Dec 2 12:56 pm entry). The line as it stood, verbatim; live successor below:
  // ok('OTHER: Blank opens an unborn page, New Board an unborn board, Guide its panel' + tag, /#\/page\/new\?/.test(blank) && !/kind=board/.test(blank) && /kind=board/.test(board) && guide, { blank, board, guide });
  // PARKED (PRESETS-B, Dec 17: Plans is on in Machina for everyone, so in Machina the New Board door asks first). The former lines, verbatim:
  //>ok('OTHER [successor]: Blank opens an unborn page, the Boards pop-out\'s New Board door an unborn board, Guide its panel' + tag, /#\/page\/new\?/.test(blank) && !/kind=board/.test(blank) && /kind=board/.test(board) && guide, { blank, board, guide });
  // PARKED (PRESETS-B, Dec 17, Arbor's dress: in Arbor too the New Board door asks first and "Make Board" makes the Board). The former line, verbatim:
  //>ok('OTHER [successor 2]: Blank opens an unborn page, the Boards pop-out\'s New Board door a new board (unborn; in Machina it asks first and "Make Board" makes it), Guide its panel' + tag, /#\/page\/new\?/.test(blank) && !/kind=board/.test(blank) && (theme === 'machina' ? asked && madeBoard === 'board' : !asked && /kind=board/.test(board)) && guide, { blank, board, asked, madeBoard, guide });
  // PARKED (PRESETS-B, Dec 22, Plans in Flux: Flux has Plans now, as Machina and Arbor do). The former line, verbatim:
  //>ok('OTHER [successor 2]: Blank opens an unborn page, the Boards pop-out\'s New Board door a new board (unborn; in Machina it asks first and "Make Board" makes it), Guide its panel' + tag, /#\/page\/new\?/.test(blank) && !/kind=board/.test(blank) && (theme === 'machina' || theme === 'plateau' ? asked && madeBoard === 'board' : !asked && /kind=board/.test(board)) && guide, { blank, board, asked, madeBoard, guide });
  ok('OTHER [flux successor]: Blank opens an unborn page, the Boards pop-out\'s New Board door a new board (unborn; in Machina it asks first and "Make Board" makes it), Guide its panel' + tag, /#\/page\/new\?/.test(blank) && !/kind=board/.test(blank) && (theme === 'machina' || theme === 'plateau' || theme === 'flux' ? asked && madeBoard === 'board' : !asked && /kind=board/.test(board)) && guide, { blank, board, asked, madeBoard, guide });
}

async function still(app, theme) {
  await boot(app, 1366, 768);
  await app.cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  await origin(app, theme);
  await move(app, '[data-door="work"]'); await sleep(500);
  const s = await read(app, `(() => { const c = document.querySelector('[data-door="work"]'); const parts = [c.querySelector('.wz-door-art'), ...c.querySelectorAll('.wz-door-art *')]; return { still: !!document.querySelector('[data-new-doors][data-still]'), anims: parts.map((n) => getComputedStyle(n).animationName).filter((a) => a !== 'none'), lift: getComputedStyle(c).transform }; })()`);
  ok(`STILL: with reduced motion a hovered card neither moves nor lifts [${theme}]`, s.still && s.anims.length === 0 && s.lift === 'none', s);
  await app.cdp('Emulation.setEmulatedMedia', { features: [] });
}

// the room and the page she chose, set as the app itself sets them
async function toned(app, theme, tone) {
  await boot(app, 1366, 768);
  await app.evalJs('localStorage.setItem("wrizo-theme-prefs", JSON.stringify({ voice: "serif", page: "' + tone + '", fade: "on" }))');
  await app.reload(); await sleep(1500); await inject(app);
  await origin(app, theme);
  await read(app, '(document.documentElement.setAttribute("data-room", "' + tone + '"), await window.__vi.sleep(1500), await window.__d.openDocs())');
  await sleep(600);
}
const LOOK = "(() => { const q = (s) => document.querySelector(s); const c = q('[data-door=\"story\"]'); const s = getComputedStyle(c); const hint = getComputedStyle(c.querySelector('[data-door-hint]')); const art = getComputedStyle(c.querySelector('.wz-door-art')); return { bg: s.backgroundColor, edge: s.borderTopColor, hint: hint.color, art: art.stroke, ground: getComputedStyle(q('[data-new-doors]')).backgroundColor }; })()";
async function light(app, theme) {
  await toned(app, theme, 'light');
  const day = await read(app, LOOK);
  const ratios = await read(app, 'window.__d.contrast()');
  await press(app, '[data-door="story"]');
  const list = await read(app, "(() => { const l = document.querySelector('[data-door-list]'); return { bg: getComputedStyle(l).backgroundColor, ink: getComputedStyle(l.querySelector('.wz-door-pick-size')).color }; })()");
  // PARKED 2026-12-15 (PRESETS-B, the outline diet; Nick, Dec 15, 1:40 pm: no border round a preset box whose fill is already its edge). The lines as they stood, verbatim; live successor below:
  // const want = theme === 'machina' ? { bg: 'rgb(237, 239, 241)', edge: 'rgb(124, 132, 140)', hint: 'rgb(94, 102, 110)', art: 'rgb(63, 97, 131)', list: 'rgb(244, 245, 246)' }
  //   : theme === 'flux' ? { bg: 'rgb(247, 250, 250)', edge: 'rgb(85, 134, 140)', hint: 'rgb(36, 80, 92)', art: 'rgb(0, 110, 145)', list: 'rgb(247, 250, 250)' }
  //   : { bg: 'rgb(75, 83, 41)', edge: 'rgba(255, 248, 234, 0.8)', hint: 'rgb(246, 239, 221)', art: null, list: 'rgb(63, 70, 34)' };
  const clear = 'rgba(0, 0, 0, 0)';   // successor: at rest the card draws no line in any light version
  const want = theme === 'machina' ? { bg: 'rgb(237, 239, 241)', edge: clear, hint: 'rgb(94, 102, 110)', art: 'rgb(63, 97, 131)', list: 'rgb(244, 245, 246)' }
    : theme === 'flux' ? { bg: 'rgb(247, 250, 250)', edge: clear, hint: 'rgb(36, 80, 92)', art: 'rgb(0, 110, 145)', list: 'rgb(247, 250, 250)' }
    : { bg: 'rgb(75, 83, 41)', edge: clear, hint: 'rgb(246, 239, 221)', art: null, list: 'rgb(63, 70, 34)' };
  ok('LIGHT: the cards and the open list wear the light version (Arbor\'s alcove stays olive), every card word 4.5:1 or better [' + theme + ']',
    day.bg === want.bg && day.edge === want.edge && day.hint === want.hint && (want.art === null || day.art === want.art) && list.bg === want.list && ratios.every((r) => r >= 4.5), { day, list, ratios });
  await frame(app, 'doors-' + theme + '-light-story');
}
async function hand(app, theme) {
  await boot(app, 1366, 768);
  await origin(app, theme);
  if (theme === 'plateau') {
    const h = await read(app, "(() => { const e = document.querySelector('.wz-doors-hand'); if (!e) return null; const r = e.getBoundingClientRect(); const s = getComputedStyle(e); return { w: Math.round(r.width), h: Math.round(r.height), color: s.backgroundColor, mask: (s.maskImage || s.webkitMaskImage || ''), rule: !!document.querySelector('.wz-doors-scratch'), words: document.querySelector('.wz-doors-sr')?.textContent ?? '' }; })()");
    ok('HAND: "Which Door?" is the drawing, about 146 x 33 in #FFF3DC, no rule under it, the words kept for screen readers [plateau]',
      !!h && h.w === 146 && h.h === 33 && h.color === 'rgb(255, 243, 220)' && /arbor-hand-which-door/.test(h.mask) && !h.rule && h.words === 'Which door?', h);
  }
  if (theme === 'flux') {
    const n = await read(app, "[...document.querySelectorAll('[data-new-doors] [data-door]')].map((c) => { const w = c.querySelector('[data-door-word]').getBoundingClientRect(), a = c.querySelector('.wz-door-art').getBoundingClientRect(); return { under: w.top >= a.bottom - 1, word: c.querySelector('[data-door-word]').textContent, tag: c.querySelector('.wz-door-tag')?.getAttribute('aria-hidden') }; })");
    ok('HAND: every Flux card names itself under its picture, the header\'s caps copy hidden from screen readers [flux]', n.length === 6 && n.every((x) => x.under && x.word && x.tag === 'true'), n);
  }
}

async function wide(app, theme, width, height) {
  await boot(app, width, height);
  await origin(app, theme);
  await frame(app, `doors-${theme}-${width}-rest`);
  const rest = await read(app, 'window.__d.rest()');
  // PARKED 2026-12-02 (POLISH, the Pages pop-out move: Page defaults and the Session are SETTINGS' now and "+ New Board" is the Boards pop-out's own door, Nick's yes Nov 30; Fable's Dec 2 12:56 pm entry). The line as it stood, verbatim; live successor below:
  // ok(`REST: at ${width} x ${height} all six cards, More and New Board are in view, with no ticks row [${theme}]`, rest.six === 6 && rest.more && !rest.row && rest.board, rest);
  ok(`REST [successor]: at ${width} x ${height} all six cards and More are in view, with no ticks row and no New Board [${theme}]`, rest.six === 6 && rest.more && !rest.row && !rest.board, rest);
  await move(app, '[data-door="script"]'); await sleep(700);
  await frame(app, `doors-${theme}-${width}-hover`);
  await press(app, '[data-door="story"]');
  await frame(app, `doors-${theme}-${width}-story`);
  await press(app, '[data-new-kind="more"]');
  await press(app, '[data-family="fiction"]');
  await frame(app, `doors-${theme}-${width}-more`);
}

await withHarness(async (app) => {
  for (const theme of ['machina', 'plateau', 'flux']) {
    try { await suite(app, theme); }
    catch (e) { ok(`RUN [${theme}]: the doors ran to the end`, false, String(e && e.message).slice(0, 900)); }
    try { await hand(app, theme); }
    catch (e) { ok(`RUN [${theme}]: the heading ran to the end`, false, String(e && e.message).slice(0, 900)); }
    try { await light(app, theme); }
    catch (e) { ok(`RUN [${theme}]: the light version ran to the end`, false, String(e && e.message).slice(0, 900)); }
    try { await still(app, theme); }
    catch (e) { ok(`RUN [${theme}]: still ran to the end`, false, String(e && e.message).slice(0, 900)); }
    for (const [w, h] of [[1536, 706], [1920, 1080]]) {
      try { await wide(app, theme, w, h); }
      catch (e) { ok(`RUN [${theme}]: ${w} ran to the end`, false, String(e && e.message).slice(0, 900)); }
    }
  }
  return checks;
});

const pass = checks.length > 0 && checks.every((c) => c.pass);
for (const c of checks) console.log(`${c.pass ? 'ok  ' : 'FAIL'} ${c.name}${c.pass ? '' : '  ' + c.detail.slice(0, 900)}`);
console.log(pass ? `\nREORG-DOORS-LIVE VERIFY: PASS (${checks.length} checks)` : `\nREORG-DOORS-LIVE VERIFY: FAIL - ${checks.filter((c) => !c.pass).length}/${checks.length} failed`);
process.exit(pass ? 0 : 1);
