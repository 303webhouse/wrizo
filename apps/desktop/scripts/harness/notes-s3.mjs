// TRUST - NOTES, SLICE 3, ON THE SCREEN (Fable, Dec 17, 1:51 pm; the picture wrizors-dec16-notes R2): the Back menu's middle tab reads Notes, and its first group is From This Page: the notes she jotted while she was on this Page,
// with a + beside the head that is New Note. Boards and Sources stand under it as they did. Read live on the redesign (?reorg=1) at 1366 x 768, in Arbor, Flux and Machina.
// Run on Actions (never on the box without a grant):  node apps/desktop/scripts/harness/notes-s3.mjs
//
//   T1  the Back menu's tab row reads Plan · Notes · Feedback (Flux says its own word for Plan), and no tab says Assets, Inputs, Sources or Grafts
//   N1  Notes opens with From This Page first: this Page's notes only, newest first, each with its words and when; a note from another Page, or from none, is not there
//   N2  the head says how many; on another Page it is that Page's own
//   N3  a Page with no notes has the head and the +, and no rows
//   N4  the Sources list stands under the group, as it did
//   N5  a tag in a note is drawn as a tag
//   P1  PAGE IS PRIMARY: changing between Feedback and Notes leaves the Page's rect and its editor as they were
//   A1  the + opens New Note with her Page named in it; Keep puts the note at the top of From This Page at once, and the Page is the same editor in the same rect
//   R1  a row opens the Notes Board, with Back; Back returns her to the Page, in the stage she left it
//   N7  (Fable, Dec 17, 5:25 pm, item 3) the old "+ Source…" row above the Sources head is gone: the head's own + is the one way to add
//   N8  in Flux the one "?" stands beside that head's +, on its row, and opening it does not move the Page
//   W1  in Nomad the middle tab shows the word Notes, not the Sources glyph (Nick, Dec 16: a place with no glyph of his stays a word); Plan and Feedback keep theirs
import { withHarness } from '../runtime-verify.mjs';
const { menuAt } = await import('../menu-at.mjs');

const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
const same = (a, b) => J(a) === J(b);
const THEMES = [['plateau', 'Arbor'], ['flux', 'Flux'], ['machina', 'Machina']];
const press = (app, sel) => app.evalJs(`(() => { const b = document.querySelector(${J(sel)}); if (!b) return false; b.click(); return true; })()`);
const there = (app, sel) => app.evalJs(`!!document.querySelector(${J(sel)})`);
const key = async (app, k, code, vk, modifiers = 0) => {
  await app.cdp('Input.dispatchKeyEvent', { type: 'rawKeyDown', key: k, code, windowsVirtualKeyCode: vk, modifiers });
  await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: k, code, windowsVirtualKeyCode: vk, modifiers });
};
const one = async (name, fn) => { try { await fn(); } catch (e) { ok(name, false, String((e && e.message) || e).slice(0, 400)); } };

const TABS = "[...document.querySelectorAll('[role=\"tab\"][id^=\"wz-tutor-tab-\"]')].map((e) => [e.id.replace('wz-tutor-tab-', ''), (e.textContent || '').trim()])";
const ROWS = "[...document.querySelectorAll('[data-notes-here] [data-notes-here-row]')].map((r) => ({ words: (r.querySelector('[data-notes-here-words]')?.textContent || '').trim(), when: (r.querySelector('[data-notes-here-when]')?.textContent || '').trim(), tags: [...r.querySelectorAll('[data-notes-here-tag]')].map((t) => t.textContent.trim()) }))";
const RECT = "(() => { const p = document.querySelector('.mode-pagecol'); if (!p) return null; const r = p.getBoundingClientRect(); return [r.left, r.top, r.width, r.height].map(Math.round); })()";

const T = (ms) => new Date(Date.now() - ms).toISOString();
const note = (id, y, text, ago, page) => ({ id, kind: 'text', x: 0.05, y, w: 0.3, h: 0.1, z: y * 100 + 1, text, madeAt: T(ago), ...(page ? { fromPage: page } : {}) });

async function open(app, theme, id) {
  await app.evalJs(`window.wrizoTheme.set('${theme}'); localStorage.setItem('wrizo-mode-page-${id}', 'drafting'); history.replaceState(null, '', '/?reorg=1#/page/${id}'); null`);
  await app.reload();
  await app.waitFor("!!document.querySelector('.reorg-top') && !!document.querySelector('.wz-tutor-grip')", { label: `the page ${id}`, timeout: 20000 }).catch(() => {});
  await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 }).catch(() => {});
  await sleep(1200);
  await press(app, '.reorg-top [data-mode-key="draft"]');
  await sleep(800);
  // SUPERSEDED (PRESETS-B, Dec 25: the handle is gone since the Edge; scripts/menu-at.mjs opens the menu at its tab as a hand does). As it stood:
  //> if (!(await app.evalJs("document.querySelector('.wz-tutor-panel')?.getAttribute('data-open') === 'true'"))) { await press(app, '.wz-tutor-grip'); await sleep(900); }
  await menuAt(app, 'right', 'plan');
}
// SUPERSEDED (PRESETS-B, Dec 25: the handle is gone since the Edge; scripts/menu-at.mjs opens the menu at its tab as a hand does). As it stood:
//> const notesTab = async (app) => { await press(app, '#wz-tutor-tab-links'); await sleep(600); };
const notesTab = async (app) => { await menuAt(app, 'right', 'links'); await sleep(600); };

await withHarness(async (app) => {
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await app.evalJs("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); null");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk' });
  await app.evalJs(`(() => {
    const W = window;
    W.wrizoCreateJournalPage({ id: 'ns-a', text: 'Chapter one, low water.', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'loose' });
    W.wrizoCreateJournalPage({ id: 'ns-b', text: 'Chapter two, the bell.', createdAt: '2026-04-02T00:00:00.000Z', source: 'page', origin: 'loose' });
    W.wrizoCreateJournalPage({ id: 'ns-e', text: 'Chapter three, nothing said yet.', createdAt: '2026-04-03T00:00:00.000Z', source: 'page', origin: 'loose' });
    W.wrizoCreateJournalPage({ id: 'ns-notes', text: 'Notes', origin: 'system', source: 'page', pageType: 'board', boxes: [
      { id: 'm', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, systemKind: 'notes', journalMoved: '2026-12-01T00:00:00.000Z' },
      ${J(note('n1', 0.06, 'Odren coat, salt dried white on the shoulders #ch3', 3 * 86400000, 'ns-a'))},
      ${J(note('n2', 0.19, 'What if the Warden was a diver from Corrow', 3600000, 'ns-a'))},
      ${J(note('n3', 0.32, 'Tolling is slow strokes for the dead', 7200000, 'ns-b'))},
      ${J(note('n4', 0.45, 'A thought that came from no Page', 18000000, null))},
    ] });
    W.wrizoFlushNow();
    return true;
  })()`);

  for (const [theme, name] of THEMES) {
    await one(`T1 [${name}]`, async () => {
      await open(app, theme, 'ns-a');
      const tabs = await app.evalJs(TABS);
      const words = tabs.map((t) => t[1].toLowerCase());
      // PARKED (Fable, Dec 30; Nick, 5:26 pm: the tab last used stays as the opening tab, so it leads the row and the others follow it in their order). As it stood:
      //> ok(`T1 [${name}]: the tab row reads Plan · Notes · Feedback, and no tab is called Assets, Inputs, Sources or Grafts`,
      //>   same(tabs.map((t) => t[0]), ['plan', 'links', 'tutor']) && words[1] === 'notes' && !words.some((w) => /assets|inputs|sources|grafts/.test(w)), tabs);
      const rest = await app.evalJs("JSON.parse(sessionStorage.getItem('wz-last-menus') ?? '{}').right ?? 'plan'");   // the Back tab last used in this sitting (store/pageEdge.ts)
      ok(`T1 [${name}] [successor]: the tab row holds Plan, Notes and Feedback, the last one used first and the others in their order, and no tab is called Assets, Inputs, Sources or Grafts`,
        same(tabs.map((t) => t[0]), [rest, ...['plan', 'links', 'tutor'].filter((x) => x !== rest)]) && words[tabs.findIndex((t) => t[0] === 'links')] === 'notes' && !words.some((w) => /assets|inputs|sources|grafts/.test(w)), { rest, tabs });
    });
    await one(`N1 [${name}]`, async () => {
      await notesTab(app);
      const rows = await app.evalJs(ROWS);
      ok(`N1 [${name}]: From This Page lists this Page's two notes, newest first, with their words and when; the other Page's note and the note from no Page are not there`,
        rows.length === 2 && /Warden was a diver/.test(rows[0].words) && /Odren coat/.test(rows[1].words) && rows.every((r) => r.when.length > 0), rows);
      const head = await app.evalJs("(document.querySelector('[data-notes-here] [data-notes-here-head]')?.textContent || '').replace(/\\s+/g, ' ').trim()");
      // SUPERSEDED (PRESETS-B, Dec 25: the insides of Plan and Notes (Fable, Dec 25, 3:11 and 4:19 am)). As it stood:
      //> ok(`N2 [${name}]: the head says From This Page and how many`, /^from this page\b/i.test(head) && /\b2\b/.test(head), head);
      ok(`N2 [successor] [${name}]: a blank note stands first, with no head and no count`, !head && await there(app, '[data-notes-here] [data-notes-here-blank]'), head);
    });
  }

  await one('Machina', async () => {
    await open(app, 'machina', 'ns-a');
    await notesTab(app);
    const rows = await app.evalJs(ROWS);
    ok('N5: a tag in a note is drawn as a tag', same(rows[1] && rows[1].tags, ['#ch3']), rows);
    ok('N4: the Sources list stands under the group', await app.evalJs("(() => { const g = document.querySelector('[data-notes-here]'), s = document.querySelector('[data-back-assets]'); return !!g && !!s && !!(g.compareDocumentPosition(s) & Node.DOCUMENT_POSITION_FOLLOWING); })()"));

    await app.evalJs("window.__ed = document.querySelector('.forward-only-editor'); null");
    // SUPERSEDED (PRESETS-B, Dec 25: the handle is gone since the Edge; scripts/menu-at.mjs opens the menu at its tab as a hand does). As it stood:
    //> await press(app, '#wz-tutor-tab-tutor'); await sleep(500);
    await menuAt(app, 'right', 'tutor'); await sleep(500);
    const r0 = await app.evalJs(RECT);
    await notesTab(app);
    const r1 = await app.evalJs(RECT);
    // SUPERSEDED (PRESETS-B, Dec 25: the handle is gone since the Edge; scripts/menu-at.mjs opens the menu at its tab as a hand does). As it stood:
    //> await press(app, '#wz-tutor-tab-tutor'); await sleep(500);
    await menuAt(app, 'right', 'tutor'); await sleep(500);
    const r2 = await app.evalJs(RECT);
    ok('P1: changing between Feedback and Notes leaves the Page\'s rect and its editor as they were', !!r0 && same(r0, r1) && same(r0, r2) && (await app.evalJs("window.__ed === document.querySelector('.forward-only-editor')")), { r0, r1, r2 });

    await notesTab(app);
    // SUPERSEDED (PRESETS-B, Dec 25: the insides of Plan and Notes (Fable, Dec 25, 3:11 and 4:19 am)). As it stood:
    //> ok('A1a: the + is beside the head', await there(app, '[data-notes-here] [data-notes-here-new]'));
    ok('A1a [successor]: a blank note stands to type in', await there(app, '[data-notes-here] [data-notes-here-blank]'));
    // SUPERSEDED (PRESETS-B, Dec 25: the insides of Plan and Notes (Fable, Dec 25, 3:11 and 4:19 am)). As it stood:
    //> await press(app, '[data-notes-here] [data-notes-here-new]');
    // PARKED (INK, Dec 25: a click() from a script gives a text box no caret, so the words went to the Page behind it: a real pointer press, as a hand makes). As it stood, verbatim:
    //> await press(app, '[data-notes-here] [data-notes-here-blank]');
    const at = await app.evalJs("(() => { const r = document.querySelector('[data-notes-here] [data-notes-here-blank]')?.getBoundingClientRect(); return r ? { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) } : null; })()");
    if (at) { await app.mouseMove(at.x, at.y); await app.mouseDown(at.x, at.y); await app.mouseUp(at.x, at.y); }
    // SUPERSEDED (PRESETS-B, Dec 25: the insides of Plan and Notes (Fable, Dec 25, 3:11 and 4:19 am)). As it stood:
    //> await app.waitFor("!!document.querySelector('[data-new-note] textarea')", { label: 'the New Note box', timeout: 5000 }).catch(() => {});
    // she types straight into the blank note
    await sleep(300);
    // SUPERSEDED (PRESETS-B, Dec 25: the insides of Plan and Notes (Fable, Dec 25, 3:11 and 4:19 am)). As it stood:
    //> const named = await app.evalJs("(document.querySelector('[data-new-note] .wz-note-from-name')?.textContent || '').trim()");
    const named = null;
    await app.type('A line jotted from the tab'); await sleep(150);
    // SUPERSEDED (PRESETS-B, Dec 25: the insides of Plan and Notes (Fable, Dec 25, 3:11 and 4:19 am)). As it stood:
    //> await key(app, 'Enter', 'Enter', 13, 2); await sleep(700);
    await key(app, 'Enter', 'Enter', 13, 0); await sleep(700);
    const fromPage = await app.evalJs("(window.wrizoFlushNow(), JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').flatMap((e) => e.boxes || []).find((b) => b.text === 'A line jotted from the tab')?.fromPage || null)");
    const after = await app.evalJs(ROWS);
    const r3 = await app.evalJs(RECT);
    // SUPERSEDED (PRESETS-B, Dec 25: the insides of Plan and Notes (Fable, Dec 25, 3:11 and 4:19 am)). As it stood:
    //> ok('A1: the + opens New Note with her Page named in it; Keep puts the note at the top of From This Page at once; the Page is the same editor in the same rect',
    ok('A1 [successor]: Enter in the blank note keeps it with her Page, at the top at once; the Page is the same editor in the same rect',
      // SUPERSEDED (PRESETS-B, Dec 25: the insides of Plan and Notes (Fable, Dec 25, 3:11 and 4:19 am)). As it stood:
      //> /Chapter one/.test(named) && after.length === 3 && /jotted from the tab/.test(after[0].words) && same(r3, r0) && (await app.evalJs("window.__ed === document.querySelector('.forward-only-editor')")), { named, after, r0, r3 });
      fromPage === 'ns-a' && after.length === 3 && /jotted from the tab/.test(after[0].words) && same(r3, r0) && (await app.evalJs("window.__ed === document.querySelector('.forward-only-editor')")), { fromPage, after, r0, r3 });

    await press(app, '[data-notes-here] [data-notes-here-row]'); await sleep(1500);
    const onBoard = await app.evalJs("location.hash");
    const back = await there(app, '.reorg-top [data-top-back]');
    ok('R1a: a row opens the Notes Board, with Back', /#\/page\/ns-notes$/.test(onBoard) && back, { onBoard, back });
    await press(app, '.reorg-top [data-top-back]'); await sleep(1800);
    const stage = await app.evalJs("[...document.querySelectorAll('.reorg-top .desk-mode-tab[aria-selected=\"true\"]')].map((b) => b.getAttribute('data-mode-key'))");
    ok('R1: Back returns her to the Page, in the stage she left it (Draft)', (await app.evalJs('location.hash')) === '#/page/ns-a' && same(stage, ['draft']), { hash: await app.evalJs('location.hash'), stage });
  });

  await one('Machina, a Page with no notes', async () => {
    await open(app, 'machina', 'ns-e');
    await notesTab(app);
    const rows = await app.evalJs(ROWS);
    // SUPERSEDED (PRESETS-B, Dec 25: the insides of Plan and Notes (Fable, Dec 25, 3:11 and 4:19 am)). As it stood:
    //> ok('N3: a Page with no notes has the head and the +, and no rows', rows.length === 0 && (await there(app, '[data-notes-here] [data-notes-here-head]')) && (await there(app, '[data-notes-here] [data-notes-here-new]')), rows);
    ok('N3 [successor]: a Page with no notes has the blank note, and no rows', rows.length === 0 && (await there(app, '[data-notes-here] [data-notes-here-blank]')), rows);
    await open(app, 'machina', 'ns-b');
    await notesTab(app);
    const b = await app.evalJs(ROWS);
    ok('N2b: on another Page the group is that Page\'s own', b.length === 1 && /Tolling/.test(b[0].words), b);
  });
  await one('Machina, the old add row', async () => {
    await open(app, 'machina', 'ns-a');
    await notesTab(app);
    ok('N7: the "+ Source…" row above the Sources head is gone; the head\'s own + is there', !(await there(app, '[data-graft-add]')) && (await there(app, '[data-back-assets] [data-assets-add]')));
  });

  await one('Flux, the help', async () => {
    await open(app, 'flux', 'ns-a');
    await notesTab(app);
    const note = await app.evalJs("(() => { const hs = [...document.querySelectorAll('.wz-tutor-panel .wz-help')], a = document.querySelector('.wz-tutor-panel [data-back-assets] [data-assets-add]'); if (hs.length !== 1 || !a) return { n: hs.length, a: !!a }; const ra = a.getBoundingClientRect(), rb = hs[0].getBoundingClientRect(); return { n: 1, oneRow: Math.abs((ra.top + ra.height / 2) - (rb.top + rb.height / 2)) <= 2, row: !!document.querySelector('.wz-graft-add-row') }; })()");
    const r0 = await app.evalJs(RECT);
    await app.evalJs("document.querySelector('.wz-tutor-panel .wz-help')?.click(); null"); await sleep(250);
    const r1 = await app.evalJs(RECT);
    await app.evalJs("document.querySelector('.wz-tutor-panel .wz-help')?.click(); null"); await sleep(200);
    // PARKED (INK, Dec 25: the insides of Notes carry no "?" (Fable, Dec 25, 3:11 and 4:19 am)). As it stood, verbatim:
    //> ok('N8: in Flux the one "?" stands beside the Sources head\'s +, on its row, and opening it does not move the Page', note && note.n === 1 && note.oneRow === true && note.row === false && same(r0, r1), { note, r0, r1 });
    ok('N8 [successor]: in Flux no "?" stands in Notes, and the Page is where it was', note && note.n === 0 && note.a === true && same(r0, r1), { note, r0, r1 });
  });

  await one('Nomad', async () => {
    await app.evalJs("localStorage.setItem('wrizo-nomad', '1'); localStorage.setItem('wrizo-theme', 'nomad'); localStorage.setItem('wrizo-mode-page-ns-a', 'drafting'); history.replaceState(null, '', '/?reorg=1&nomad=1#/page/ns-a'); null");
    await app.reload();
    await app.waitFor("!!document.querySelector('.wz-tutor-grip') && !document.querySelector('.wz-splash')", { label: 'Nomad page', timeout: 25000 }).catch(() => {});
    await sleep(1500);
    // SUPERSEDED (PRESETS-B, Dec 25: the handle is gone since the Edge; scripts/menu-at.mjs opens the menu at its tab as a hand does). As it stood:
    //> if (!(await app.evalJs("document.querySelector('.wz-tutor-panel')?.getAttribute('data-open') === 'true'"))) { await press(app, '.wz-tutor-grip'); await sleep(900); }
    await menuAt(app, 'right', 'plan');
    const t = await app.evalJs("(() => { const one = (id) => { const e = document.querySelector('#wz-tutor-tab-' + id); if (!e) return null; const a = getComputedStyle(e, '::before'); return { text: (e.textContent || '').trim(), size: parseFloat(getComputedStyle(e).fontSize), glyph: a.content, mask: a.webkitMaskImage, edge: !!e.closest('.wz-pgedge') }; }; return { theme: document.documentElement.getAttribute('data-theme'), plan: one('plan'), links: one('links'), tutor: one('tutor') }; })()");
    // SUPERSEDED (INK, Dec 26: Nomad's signs, Nick, Dec 25: the three stand on the Page's edge, each a sign; Notes is no longer the one word among them), verbatim:
    //> ok('W1: in Nomad the middle tab shows the word Notes and no glyph; Plan and Feedback keep their glyphs', t.theme === 'nomad' && t.links && t.links.text === 'Notes' && t.links.size > 0 && /^(none|normal)$/.test(t.links.glyph) && t.plan.size === 0 && t.tutor.size === 0 && t.plan.glyph !== 'none', t);
    ok('W1 [successor, the signs]: in Nomad the three stand on the Page’s edge, each with a sign of its own and its name', t.theme === 'nomad' && [t.plan, t.links, t.tutor].every((x) => !!x && x.edge && x.mask.startsWith('url(')) && new Set([t.plan.mask, t.links.mask, t.tutor.mask]).size === 3 && [t.plan.text, t.links.text, t.tutor.text].join('|') === 'Plan|Notes|Feedback', { theme: t.theme, plan: t.plan && { ...t.plan, mask: t.plan.mask.slice(0, 40) }, links: t.links && { ...t.links, mask: t.links.mask.slice(0, 40) }, tutor: t.tutor && { ...t.tutor, mask: t.tutor.mask.slice(0, 40) } });
  });
});

let bad = 0;
for (const c of checks) { console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  -- ${c.detail.slice(0, 600)}`}`); if (!c.pass) bad += 1; }
console.log(bad ? `\nNOTES-S3 VERIFY: FAIL - ${bad}/${checks.length} failed` : `\nNOTES-S3 VERIFY: PASS (${checks.length} checks)`);
process.exit(bad || !checks.length ? 1 : 0);
