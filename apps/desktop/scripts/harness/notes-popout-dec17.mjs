// INK - NOTES, SLICE 2, THE POP-OUT AND THE BOX (Fable, Dec 17, 1:51 pm, item f; the pictures wrizors-dec16-notes R1 and R5). The Notes pop-out gains a search field with its "#" hint, a Tags row and "N new" with its line; the New Note box offers her tags
// when she types "#". Read live on the redesign (?reorg=1) at 1366 x 768, in Machina. Run on Actions (never on the box without a grant):  node apps/desktop/scripts/harness/notes-popout-dec17.mjs
//   P1  the pop-out holds a search field naming its "#", a Tags row with how many tags she has, and Open Notes
//   P2  letters in the field narrow her notes to those whose words say them, newest first; none says "No notes match"
//   P3  "#" in the field lists her tags with their counts, most used first; a press opens that tag's view
//   P4  the Tags row lists her tags in the pop-out; a press opens that tag's view
//   P5  the first time it is read there is nothing new; notes kept since then read "N new" with the line that says what that is
//   P6  opening Notes puts the count away, and it comes back for the next note kept
//   P7  the Notes door on the rail wears no number
//   B1  in the New Note box "#od" offers her tags that start so, each with its count, and "New Tag #od"
//   B2  Tab picks the lit tag; the words read as if she had typed it, and the box stays open
//   B3  Esc closes the list and not the box; the list stays shut for that tag
//   B4  a tag she has not got is offered as new, and Tab writes nothing
//   B5  a "#" inside a word (c#) offers nothing
import { withHarness } from '../runtime-verify.mjs';

const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
const EXPECTED = 13;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const js = (app, code) => app.evalJs(code);
const click = (app, sel) => js(app, `(() => { const b = document.querySelector(${JSON.stringify(sel)}); if (!b) return false; b.click(); return true; })()`);
const there = (app, sel) => js(app, `!!document.querySelector(${JSON.stringify(sel)})`);
const text = (app, sel) => js(app, `(document.querySelector(${JSON.stringify(sel)})?.textContent || '').trim()`);
const key = async (app, k, code, vk, modifiers = 0) => {
  await app.cdp('Input.dispatchKeyEvent', { type: 'rawKeyDown', key: k, code, windowsVirtualKeyCode: vk, modifiers });
  await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: k, code, windowsVirtualKeyCode: vk, modifiers });
};
const settle = async (app) => {
  await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 }).catch(() => {});
  await sleep(1400);
};
const PANEL = '.wz-cascade-panel[data-category="journal"]';
const rail = (app) => js(app, "(() => { const b = document.querySelector('[data-reorg-rail] [data-category=\"journal\"]'); if (b && !document.querySelector('" + PANEL + "')) b.click(); return !!b; })()").then(() => sleep(1000));
const shut = async (app) => { await js(app, "document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); null"); await sleep(700); };
const rows = (app) => js(app, `[...document.querySelectorAll('${PANEL} [data-notes-row]')].map((r) => r.textContent)`);
const field = (app, words) => js(app, `(() => { const f = document.querySelector('${PANEL} [data-notes-search]'); if (!f) return false; f.focus(); const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; set.call(f, ${JSON.stringify(words)}); f.dispatchEvent(new Event('input', { bubbles: true })); return true; })()`).then(() => sleep(500));
const boxOpen = async (app) => { await app.waitFor("!!document.querySelector('[data-new-note] textarea')", { label: 'the box', timeout: 4000 }).catch(() => {}); await sleep(250); return there(app, '[data-new-note] textarea'); };
const boxShut = async (app) => { if (await there(app, '[data-new-note]')) { await click(app, '[data-new-note] [data-new-note-close]'); await sleep(300); } };
const picker = (app) => js(app, "(() => { const p = document.querySelector('.wz-tag-picker'); return p ? { rows: [...p.querySelectorAll('[data-tag-offer]')].map((r) => r.dataset.tagOffer + ':' + (r.querySelector('.wz-tag-count')?.textContent || '')), fresh: (p.querySelector('[data-tag-new]')?.textContent || '').replace(/\\s+/g, ' ').trim(), lit: [...p.querySelectorAll('[role=option]')].findIndex((r) => r.getAttribute('aria-selected') === 'true') } : null; })()");
const one = async (name, fn) => { try { await fn(); } catch (e) { ok(name, false, String((e && e.message) || e).slice(0, 400)); } };
const add = (app, words) => js(app, `window.wrizoNotes.add(${JSON.stringify(words)}); null`).then(() => sleep(300));

await withHarness(async (app) => {
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await js(app, "localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-theme','machina'); localStorage.setItem('wrizo-notes-journal-told','1'); null");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk' });
  await js(app, `(() => {
    const W = window;
    W.wrizoCreateDrawer('Salt Crown');
    W.wrizoCreateJournalPage({ id: 'po-a', text: 'Salt on his coat when he came in.', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'loose' });
    W.wrizoFlushNow();
    return true;
  })()`);
  await js(app, "history.replaceState(null, '', '/?reorg=1#/page/po-a'); null");
  await app.reload();
  await app.waitFor("!!document.querySelector('[data-reorg-rail]')", { label: 'the rail', timeout: 20000 }).catch(() => {});
  await settle(app);
  // her notes, as the app keeps them: three tags, one said twice
  await add(app, "Odren's coat: salt dried white. #odren #ch3");
  await add(app, 'The Warden was a diver once. #warden #odren');
  await add(app, 'Names for the Guild captains. #names');
  await add(app, 'Old Fen ringing, slow strokes. #old-fen');

  await one('P5a', async () => {
    await shut(app); await rail(app);
    const first = { header: await text(app, `${PANEL} [data-notes-new-count]`), line: await there(app, `${PANEL} [data-notes-new-line]`) };
    ok('P5 [first read]: the first time it is read there is nothing new', first.header === '' && !first.line, first);
    await shut(app);
  });
  await one('P1', async () => {
    await rail(app);
    const got = await js(app, `(() => { const p = document.querySelector('${PANEL}'); if (!p) return null; const f = p.querySelector('[data-notes-search]'); return { field: !!f, label: f?.getAttribute('aria-label'), hint: (p.querySelector('[data-notes-search-hint]')?.textContent || '').trim(), tags: (p.querySelector('[data-notes-tags]')?.textContent || '').replace(/\\s+/g, ' ').trim(), open: !!p.querySelector('[data-notes-open]') }; })()`);
    ok('P1: the pop-out holds a search field naming its "#", a Tags row with how many tags she has, and Open Notes', got && got.field && /Search notes/i.test(got.label || '') && got.hint === '#' && /Tags\s*5/.test(got.tags) && got.open, got);
  });
  await one('P2', async () => {
    await field(app, 'diver');
    const hit = await rows(app);
    await field(app, 'zzzz');
    const none = await text(app, `${PANEL} .wz-cascade-empty`);
    await field(app, 'o');
    const many = await rows(app);
    ok('P2: letters in the field narrow her notes to those whose words say them, newest first; none says "No notes match"', hit.length === 1 && /diver/.test(hit[0]) && /No notes match/.test(none) && many.length >= 3 && /Old Fen/.test(many[0]), { hit, none, many });
    await field(app, '');
  });
  await one('P3', async () => {
    await field(app, '#');
    const tags = await js(app, `[...document.querySelectorAll('${PANEL} [data-notes-tag]')].map((r) => r.dataset.notesTag + ':' + (r.querySelector('[data-notes-tag-count]')?.textContent || '').trim())`);
    const pressed = await click(app, `${PANEL} [data-notes-tag="odren"]`); await sleep(1800);
    const at = await js(app, 'location.hash');
    ok('P3: "#" in the field lists her tags with their counts, most used first; a press opens that tag\'s view', tags[0] === 'odren:2' && tags.length === 5 && pressed && /^#\/tags\/odren/.test(at), { tags, at });
  });
  await one('P4', async () => {
    await js(app, "location.hash = '#/page/po-a'; null"); await sleep(1800);
    await shut(app); await rail(app);
    await click(app, `${PANEL} [data-notes-tags]`); await sleep(500);
    const tags = await js(app, `[...document.querySelectorAll('${PANEL} [data-notes-tag]')].map((r) => r.dataset.notesTag)`);
    const pressed = await click(app, `${PANEL} [data-notes-tag="names"]`); await sleep(1800);
    const at = await js(app, 'location.hash');
    ok('P4: the Tags row lists her tags in the pop-out; a press opens that tag\'s view', tags.length === 5 && tags[0] === 'odren' && pressed && /^#\/tags\/names/.test(at), { tags, at });
  });
  await one('P5', async () => {
    await js(app, "location.hash = '#/page/po-a'; null"); await sleep(1800);
    await shut(app); await rail(app);
    await shut(app);
    // Dec 18 (Fable, 12:52 am: "not a flake until it is traced"): a sleep after Esc is not a settle. The panel is waited out before the stamp and the notes, and waited for before the count is read; the unsettled lines are kept parked.
    await app.waitFor(`!document.querySelector('${PANEL}')`, { label: 'the panel gone', timeout: 8000 }).catch(() => {});
    // the cause, traced (notes-p5-trace-dec18, run 50252480049): a stamp of "now" and the first note's madeAt a CDP call later fall in the same millisecond, and new is strictly later than the stamp. She last opened Notes a second ago.
    //> await js(app, "localStorage.setItem('wrizo-notes-opened', new Date().toISOString()); null");
    await js(app, "localStorage.setItem('wrizo-notes-opened', new Date(Date.now() - 1000).toISOString()); null");
    await add(app, 'A fifth note, after she last opened Notes.');
    await add(app, 'And a sixth.');
    await rail(app);
    await app.waitFor(`!!document.querySelector('${PANEL} [data-notes-new-count]')`, { label: 'the count', timeout: 8000 }).catch(() => {});
    //> await rail(app);   (read straight after a 1 s sleep)
    const got = { header: await text(app, `${PANEL} [data-notes-new-count]`), line: await text(app, `${PANEL} [data-notes-new-line]`) };
    ok('P5: notes kept since she last opened Notes read "N new" with the line that says what that is', /^2 new$/.test(got.header) && /jotted since you last opened Notes/i.test(got.line), got);
  });
  await one('P6', async () => {
    await click(app, `${PANEL} [data-notes-open]`); await sleep(2000);
    await js(app, "location.hash = '#/page/po-a'; null"); await sleep(1800);
    await shut(app); await rail(app);
    const gone = await text(app, `${PANEL} [data-notes-new-count]`);
    await shut(app);
    await add(app, 'A seventh, after.');
    await rail(app);
    const back = await text(app, `${PANEL} [data-notes-new-count]`);
    ok('P6: opening Notes puts the count away, and it comes back for the next note kept', gone === '' && back === '1 new', { gone, back });
    await shut(app);
  });
  await one('P7', async () => {
    const got = await js(app, "(() => { const b = document.querySelector('[data-reorg-rail] [data-category=\"journal\"]'); return b ? { words: (b.textContent || '').replace(/\\s+/g, ' ').trim(), digits: /\\d/.test(b.textContent || '') } : null; })()");
    ok('P7: the Notes door on the rail wears no number', got && !got.digits, got);
  });
  // SUCCESSOR's helper (FIX; Nick, Dec 30, 7:14: the top row is the modes'; the New Note button left it, and the same box is asked by its key, Alt + J)
  const byNoteKey = async (app) => { for (const type of ['rawKeyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type, key: 'j', code: 'KeyJ', windowsVirtualKeyCode: 74, nativeVirtualKeyCode: 74, modifiers: 1 }); return true; };

  await one('B1', async () => {
    // SUCCESSOR (FIX; Nick, Dec 30, 7:14: the top row is the modes'; the New Note button left it, and the same box is asked by its key, Alt + J). The old line, verbatim:
    //> await click(app, '[data-top-notes]');
    await byNoteKey(app);
    const open = await boxOpen(app);
    await app.type('Use it at the bell #od'); await sleep(500);
    const got = await picker(app);
    ok('B1: in the New Note box "#od" offers her tags that start so, each with its count, and "New Tag #od"', open && got && got.rows.join() === 'odren:2' && /New Tag\s*#od/.test(got.fresh), { open, got });
  });
  await one('B2', async () => {
    await key(app, 'Tab', 'Tab', 9); await sleep(400);
    const words = await js(app, "document.querySelector('[data-new-note] textarea')?.value");
    const still = await there(app, '[data-new-note]');
    ok('B2: Tab picks the lit tag; the words read as if she had typed it, and the box stays open', still && /Use it at the bell #odren$/.test(words || '') && !(await there(app, '.wz-tag-picker')), { words, still });
  });
  await one('B3', async () => {
    await app.type(' #wa'); await sleep(400);
    const open = await picker(app);
    await key(app, 'Escape', 'Escape', 27); await sleep(300);
    const after = { list: await there(app, '.wz-tag-picker'), box: await there(app, '[data-new-note]') };
    await app.type('r'); await sleep(300);
    const quiet = !(await there(app, '.wz-tag-picker'));
    ok('B3: Esc closes the list and not the box; the list stays shut for that tag', !!open && !after.list && after.box && quiet, { open, after, quiet });
  });
  await one('B4', async () => {
    await app.type(' #brandnew'); await sleep(400);
    const got = await picker(app);
    await key(app, 'Tab', 'Tab', 9); await sleep(300);
    const words = await js(app, "document.querySelector('[data-new-note] textarea')?.value");
    ok('B4: a tag she has not got is offered as new, and Tab writes nothing', got && got.rows.length === 0 && /New Tag\s*#brandnew/.test(got.fresh) && /#brandnew$/.test(words || ''), { got, words });
  });
  await one('B5', async () => {
    await js(app, "(() => { const f = document.querySelector('[data-new-note] textarea'); const set = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set; set.call(f, ''); f.dispatchEvent(new Event('input', { bubbles: true })); f.focus(); return null; })()");
    await sleep(200);
    await app.type('c#'); await sleep(400);
    const inWord = await there(app, '.wz-tag-picker');
    await app.type(' and #od'); await sleep(400);
    const after = await picker(app);
    await boxShut(app);
    ok('B5: a "#" inside a word (c#) offers nothing, and one after a space does', !inWord && !!after && after.rows.join() === 'odren:2', { inWord, after });
  });
});

let bad = 0;
for (const c of checks) { console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  -- ${c.detail.slice(0, 900)}`}`); if (!c.pass) bad += 1; }
if (checks.length !== EXPECTED) { bad += 1; console.log(`FAIL  ${checks.length} checks ran; ${EXPECTED} expected`); }
console.log(bad ? `\nNOTES-POPOUT-DEC17 VERIFY: FAIL - ${bad}/${checks.length} failed` : `\nNOTES-POPOUT-DEC17 VERIFY: PASS (${checks.length} checks)`);
process.exit(bad ? 1 : 0);
