// VISUAL 2.9: A BOARD'S COLOUR, FROM ITS OWN ROW (Fable, Dec 3, 5:15 pm, "2.9: A"). Read live in each theme on the redesign as it ships (?reorg=1), at 1366 x 768.
// The Board's row menu gets "Colour: …" and "No Colour", writing the same pageSettings.color that Sources writes; a Board's row shows the slot's tag, as Sources draws it.
// Every press is a real pointer on a control it first shows can be seen and reached (visual-ink/press.mjs); each theme is read back from the page.
//
//   T   the page wears the theme asked for
//   B1  no row of a Board with no colour wears a tag
//   B2  the Board's row menu holds the six "Colour: …" lines, in the theme's own words, and no "No Colour"
//   B3  pressing one stores the slot in pageSettings.color, and nothing else about the Board changes
//   B4  its row wears that slot's tag at once, named by its word, inside the row and drawn (letter or code, with a fill or an edge)
//   B5  the tag is still there after a reload
//   B6  "No Colour" is offered then; pressing it removes the key and the tag
//   B7  a Page's row menu is as it was: open, pin, trash
//   B8  the Shelf: a loose Board's row does the same, beside "Add to a project"
//   B9  not a word of any stored Page or Board changed
//   R   every press was a press she could make
//
// Run (repo root; the Actions harness, or a box turn):  node apps/desktop/scripts/harness/visual-2-board-colour.mjs
import { withHarness } from '../runtime-verify.mjs';
import { presser } from './visual-ink/press.mjs';

const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
// each theme's id, its name, its word for the colour line, its six slot words, and its "No colour"
const THEMES = [
  // SUCCESSOR (POLISH, Dec 24; Fable, 1:29 pm: American spelling in every word she reads). As it stood, verbatim:
  //> ['plateau', 'Arbor', ['Olive', 'Sea', 'Cold blue', 'Madder', 'Honey', 'Iron'], /^No colour$/i],
  ['plateau', 'Arbor', ['Olive', 'Sea', 'Cold blue', 'Madder', 'Honey', 'Iron'], /^No color$/i],
  // SUCCESSOR (POLISH, Dec 24; Fable, 1:29 pm: American spelling in every word she reads). As it stood, verbatim:
  //> ['flux', 'Flux', ['Cyan', 'Lime', 'Pink', 'Ice', 'Teal', 'Deep cyan'], /^No colour$/i],
  ['flux', 'Flux', ['Cyan', 'Lime', 'Pink', 'Ice', 'Teal', 'Deep cyan'], /^No color$/i],
  // SUCCESSOR (POLISH, Dec 24; Fable, 1:29 pm: American spelling in every word she reads). As it stood, verbatim:
  //> ['machina', 'Machina', ['Outline', 'Pale', 'Blue', 'Yellow', 'Mid', 'Solid'], /^No colour$/i],
  ['machina', 'Machina', ['Outline', 'Pale', 'Blue', 'Yellow', 'Mid', 'Solid'], /^No color$/i],
];
const SLOTS = ['a', 'b', 'c', 'd', 'e', 'f'];

const ENTRIES = "JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]')";
const WORDS = `${ENTRIES}.map((e) => [e.id, e.text, (e.boxes || []).map((b) => b.text || '')]).sort()`;
const stored = (app, id) => app.evalJs(`(() => { window.wrizoFlushNow(); const e = ${ENTRIES}.find((x) => x.id === ${JSON.stringify(id)}); if (!e) return null; const s = e.pageSettings || {}; return { has: 'color' in s, color: s.color ?? null, rest: JSON.stringify([e.text, e.boxes ?? null, e.projectId ?? null, e.pageType, e.deletedAt ?? null]) }; })()`);
const ROW = (id) => `.wz-reorg-list-row[data-entry-id="${id}"]`;
const MORE = (id) => `${ROW(id)} [data-row-more="${id}"]`;
const LIST = "[...document.querySelectorAll('.wz-ctx [role=\"menuitem\"]')].map((b) => (b.textContent || '').trim())";
const esc = async (app) => { await app.evalJs("window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); null"); await sleep(300); };
// the row's tag as she sees it: what it says, what draws it, and whether it sits inside the row
const tagOf = (app, id) => app.evalJs(`(() => {
  const row = document.querySelector(${JSON.stringify(ROW(id))});
  if (!row) return { row: false };
  const t = row.querySelector('[data-colour-slot]');
  if (!t) return { row: true, tag: false };
  const r = t.getBoundingClientRect(), w = row.getBoundingClientRect();
  const s = getComputedStyle(t), after = getComputedStyle(t, '::after').content;
  const seen = (c) => !!c && c !== 'transparent' && !/rgba\\([^)]*,\\s*0\\)$/.test(c);
  return {
    row: true, tag: true, slot: t.getAttribute('data-colour-slot'), named: t.getAttribute('aria-label'), letter: (t.textContent || '').trim(),
    inside: r.width >= 3 && r.height >= 8 && r.left >= w.left - 1 && r.right <= w.right + 1 && r.top >= w.top - 1 && r.bottom <= w.bottom + 1,
    letterShows: parseFloat(s.fontSize) > 0, code: after && after !== 'none' && after !== 'normal' ? after.replace(/["']/g, '') : '',
    filled: seen(s.backgroundColor), edged: ['Top', 'Left'].some((side) => parseFloat(s['border' + side + 'Width']) > 0 && s['border' + side + 'Style'] !== 'none' && seen(s['border' + side + 'Color'])),
  };
})()`);
const drawn = (t) => !!t.tag && t.inside && (t.letterShows || !!t.code) && (t.filled || t.edged);

async function open(app, theme, door) {
  await app.evalJs(`window.wrizoTheme.set('${theme}'); history.replaceState(null, '', '/?reorg=1#/page/bc-a'); null`);
  await app.reload();
  await app.waitFor("!!document.querySelector('.reorg-top')", { label: 'the page', timeout: 20000 }).catch(() => {});
  await sleep(1200);
  await door();
  await sleep(900);
}

await withHarness(async (app) => {
  const { press, unreached } = presser(app, sleep);
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await app.evalJs("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); null");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk' });
  await app.evalJs(`(() => {
    const W = window;
    const d = W.wrizoCreateDrawer('Grants');
    const p = W.wrizoCreateProject('Budget'); W.wrizoSetProjectDrawer(p.id, d.id);
    const card = (id, text) => ({ id, type: 'text', text, x: 0.05, y: 0.05, w: 0.3, h: 0.12, updatedAt: '2026-04-01T00:00:00.000Z' });
    W.wrizoCreateJournalPage({ id: 'bc-a', text: 'A project page.', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'project', projectId: p.id, orderIndex: 0 });
    for (const [t] of ${JSON.stringify(THEMES)}) {
      W.wrizoCreateJournalPage({ id: 'bc-board-' + t, text: 'Beats ' + t, createdAt: '2026-04-02T00:00:00.000Z', source: 'page', origin: 'project', projectId: p.id, orderIndex: 1, pageType: 'board', boxes: [card('k-' + t, 'A card')] });
      W.wrizoCreateJournalPage({ id: 'bc-loose-' + t, text: 'Loose ' + t, createdAt: '2026-04-03T00:00:00.000Z', source: 'page', origin: null, shelved: true, pageType: 'board', boxes: [card('l-' + t, 'A loose card')] });
    }
    W.wrizoFlushNow();
    return true;
  })()`);
  const before = await app.evalJs(WORDS);

  // press the menu line whose words are exactly `label` (marked first, then pressed by the pointer)
  const pick = async (label) => {
    const found = await app.evalJs(`(() => { document.querySelectorAll('[data-bc-pick]').forEach((e) => e.removeAttribute('data-bc-pick')); const b = [...document.querySelectorAll('.wz-ctx [role="menuitem"]')].find((x) => (x.textContent || '').trim() === ${JSON.stringify(label)}); if (!b) return false; b.setAttribute('data-bc-pick', ''); return true; })()`);
    return found ? press('[data-bc-pick]', 700) : false;
  };
  const menu = async (id) => { const hit = await press(MORE(id), 500); return hit ? app.evalJs(LIST) : []; };
  // SUPERSEDED (icons before words, Nick Dec 4; Fable, Dec 5: these menus draw marks and swatches, and each one's name is on it for a screen reader). As it stood, verbatim:
  // const colourLines = (list) => list.filter((l) => /^Colour: /.test(l));
  // SUCCESSOR (POLISH, Dec 24; Fable, 1:29 pm: American spelling in every word she reads). As it stood, verbatim:
  //> const colourLines = (list) => list.filter((l) => /^Colour: /.test(l));
  const colourLines = (list) => list.filter((l) => /^Color: /.test(l));
  // the one line of swatches: each as [its slot, its name, whether it is the one marked]
  const swatches = () => app.evalJs("[...document.querySelectorAll('.wz-ctx .wz-ctx-picks .wz-ctx-pick')].map((b) => [b.getAttribute('data-ctx-pick'), b.getAttribute('aria-label'), b.getAttribute('aria-checked')])");
  const lineOf = (sw, words, none, worn) => sw.length === 7 && sw[0][0] === 'none' && none.test(sw[0][1] || '') && same(sw.slice(1).map((x) => x[0]), SLOTS) && same(sw.slice(1).map((x) => x[1]), words) && same(sw.filter((x) => x[2] === 'true').map((x) => x[0]), [worn]);

  for (const [theme, name, words, none] of THEMES) {
    const board = `bc-board-${theme}`;
    const loose = `bc-loose-${theme}`;
    // SUCCESSOR (POLISH, Dec 24; Fable, 1:29 pm: American spelling in every word she reads). As it stood, verbatim:
    //> const want = words.map((w) => `Colour: ${w}`);
    const want = words.map((w) => `Color: ${w}`);
    // the door is pressed only when its list is not already open (the rail may come back as she left it)
    const unless = (rowId, door) => async () => { await sleep(300); if (!(await app.evalJs(`!!document.querySelector(${JSON.stringify(ROW(rowId))})`))) await press(door, 300); };
    const projectList = unless(board, '[data-reorg-rail] [data-reorg-where]');
    await open(app, theme, projectList);
    ok(`T [${name}]: the page wears ${theme}`, (await app.evalJs("document.documentElement.getAttribute('data-theme')")) === theme, await app.evalJs("document.documentElement.getAttribute('data-theme')"));

    const t0 = await tagOf(app, board);
    ok(`B1 [${name}]: a Board's row with no colour wears no tag`, t0.row && !t0.tag, t0);

    const m0 = await menu(board);
    // SUPERSEDED (icons before words, Nick Dec 4; Fable, Dec 5: these menus draw marks and swatches, and each one's name is on it for a screen reader). As it stood, verbatim:
    // ok(`B2 [${name}]: the Board's row menu holds the six colours in this theme's words, and no "No Colour"`, same(colourLines(m0), want) && !m0.some((l) => none.test(l)), m0);
    const sw0 = await swatches();
    ok(`B2 [icons successor] [${name}]: the Board's row menu holds one line of swatches, "no colour" first and marked, then the six in this theme's words; no "Colour: ..." line`, lineOf(sw0, words, none, 'none') && !colourLines(m0).length, { m0, sw0 });

    const s0 = await stored(app, board);
    // SUPERSEDED (icons before words, Nick Dec 4; Fable, Dec 5: these menus draw marks and swatches, and each one's name is on it for a screen reader). As it stood, verbatim:
    // await pick(want[2]);
    await press('.wz-ctx [data-ctx-pick="c"]', 700);
    const s1 = await stored(app, board);
    // SUPERSEDED (icons before words, Nick Dec 4; Fable, Dec 5: these menus draw marks and swatches, and each one's name is on it for a screen reader). As it stood, verbatim:
    // ok(`B3 [${name}]: pressing "${want[2]}" stores the slot in pageSettings.color, and nothing else changes`, !!s0 && !s0.has && !!s1 && s1.color === 'c' && s1.rest === s0.rest, { s0, s1 });
    ok(`B3 [icons successor] [${name}]: pressing the "${words[2]}" swatch stores the slot in pageSettings.color, and nothing else changes`, !!s0 && !s0.has && !!s1 && s1.color === 'c' && s1.rest === s0.rest, { s0, s1 });

    const t1 = await tagOf(app, board);
    ok(`B4 [${name}]: the row wears that slot's tag at once, named and drawn`, drawn(t1) && t1.slot === SLOTS[2] && t1.named === words[2], t1);

    await open(app, theme, projectList);
    const t2 = await tagOf(app, board);
    ok(`B5 [${name}]: the tag is still there after a reload`, drawn(t2) && t2.slot === SLOTS[2], t2);

    const m1 = await menu(board);
    // SUPERSEDED (icons before words, Nick Dec 4; Fable, Dec 5: these menus draw marks and swatches, and each one's name is on it for a screen reader). As it stood, verbatim:
    // const noWord = m1.find((l) => none.test(l));
    // const offered = !!noWord;
    // if (noWord) await pick(noWord); else await esc(app);
    const sw1 = await swatches();
    const offered = lineOf(sw1, words, none, SLOTS[2]);
    if (offered) await press('.wz-ctx [data-ctx-pick="none"]', 700); else await esc(app);
    const s2 = await stored(app, board);
    const t3 = await tagOf(app, board);
    // SUPERSEDED (icons before words, Nick Dec 4; Fable, Dec 5: these menus draw marks and swatches, and each one's name is on it for a screen reader). As it stood, verbatim:
    // ok(`B6 [${name}]: "No Colour" is offered, and pressing it removes the key and the tag`, offered && !!s2 && !s2.has && t3.row && !t3.tag, { m1, s2, t3 });
    ok(`B6 [icons successor] [${name}]: the worn swatch is the one marked, and pressing "no colour" removes the key and the tag`, offered && !!s2 && !s2.has && t3.row && !t3.tag, { m1, sw1, s2, t3 });

    const m2 = await menu('bc-a');
    ok(`B7 [${name}]: a Page's row menu is as it was (open, pin, trash)`, m2.length === 3 && /^Open/.test(m2[0]) && /^(Un)?[Pp]in/.test(m2[1]) && /^Trash/.test(m2[2]), m2);
    await esc(app);

    await open(app, theme, unless(loose, '[data-reorg-rail] [data-category="reorg-unfiled"]'));
    const u0 = await tagOf(app, loose);
    const m3 = await menu(loose);
    // SUPERSEDED (icons before words, Nick Dec 4; Fable, Dec 5: these menus draw marks and swatches, and each one's name is on it for a screen reader). As it stood, verbatim:
    // await pick(want[4]);
    const sw3 = await swatches();
    await press('.wz-ctx [data-ctx-pick="e"]', 700);
    const s3 = await stored(app, loose);
    const u1 = await tagOf(app, loose);
    // SUPERSEDED (icons before words, Nick Dec 4; Fable, Dec 5: these menus draw marks and swatches, and each one's name is on it for a screen reader). As it stood, verbatim:
    // ok(`B8 [${name}]: the Shelf's Board row does the same, beside "Add to a project"`, u0.row && !u0.tag && same(colourLines(m3), want) && m3.some((l) => /project/i.test(l)) && !!s3 && s3.color === 'e' && drawn(u1) && u1.slot === SLOTS[4], { u0, m3, s3, u1 });
    ok(`B8 [icons successor] [${name}]: the Shelf's Board row does the same, beside "Add to a project"`, u0.row && !u0.tag && lineOf(sw3, words, none, 'none') && m3.some((l) => /project/i.test(l)) && !!s3 && s3.color === 'e' && drawn(u1) && u1.slot === SLOTS[4], { u0, m3, sw3, s3, u1 });
  }
  ok('B9: not a word of any stored Page or Board changed', same(await app.evalJs(WORDS), before) && before.length >= 7, before);
  ok('R: every press was a press she could make', unreached.length === 0, unreached);
});

let bad = 0;
for (const c of checks) { console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  -- ${c.detail.slice(0, 500)}`}`); if (!c.pass) bad += 1; }
console.log(bad ? `\nVISUAL-2-BOARD-COLOUR VERIFY: FAIL - ${bad}/${checks.length} failed` : `\nVISUAL-2-BOARD-COLOUR VERIFY: PASS (${checks.length} checks)`);
process.exit(bad || !checks.length ? 1 : 0);
