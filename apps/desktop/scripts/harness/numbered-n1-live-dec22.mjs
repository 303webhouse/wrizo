// N-1 LIVE (INK, Dec 22; the numbered-lists plan, docs/plans/numbered-lists-dec22.md; Fable's 8:11 pm: N-1 does not wait for a box turn, page rects are measured on GitHub's machines).
// The lists as she meets them in the Draft: typed "1. " starts a list and ONE Undo takes it back, Enter makes the next item and Enter on an empty item ends the list,
// Tab and Shift Tab go a level, the number is DRAWN from the count and is in no saved text, the page does not move or resize while she does any of it (PAGE IS PRIMARY:
// the rect of the page is the same before and after, top, left and width; the height is the text's own), at 2560 and at 1366, and Free Write never starts a list.
// Run: node apps/desktop/scripts/harness/numbered-n1-live-dec22.mjs  (from apps/desktop, with dist-web built). A browser: GitHub's machines, or the box with a grant.
import { withHarness } from '../runtime-verify.mjs';
import { PAGE_ID, freeWriteStage } from './helpers/free-write-stage.mjs';

const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass, detail });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = JSON.stringify;

const EDITOR = '.forward-only-editor';
// the page's own editor: the hidden copy that measures the page (.wz-letter-measure) holds a second one, and a read of the first match can land in it (Fable, 11:02 pm)
const ED = `([...document.querySelectorAll('${EDITOR}')].find((e) => !e.closest('.wz-letter-measure')))`;
const freshDesk = async (app, width, height) => {
  await app.goto('/');
  await app.evalJs("localStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1')");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk before fixture' });
  await app.emulateDpr(1, width, height);
};
const freshProsePage = async (app, width, height) => {
  await freshDesk(app, width, height);
  await app.goto('/project/new');
  await app.waitFor("!!document.querySelector('[data-kind=\"book\"]')", { label: 'CreateProject picker (book)' });
  await app.evalJs("document.querySelector('[data-kind=\"book\"]').click()");
  await app.click('Start writing');
  await app.waitFor("!!document.querySelector('.forward-only-editor')", { label: 'PageEditor mounted, framed' });
  await freeWriteStage(app);   // B2: a page opens in Draft; the helper puts it in Free Write as her choosing would
  await sleep(250);
};
const toDraft = async (app) => {
  await app.click('Draft');
  await sleep(250);
  await app.evalJs(`${ED}.focus()`);
};

// the saved text of the open page, through the app's own flush
const savedText = async (app) => {
  await app.waitFor(`(() => { window.wrizoFlushNow && window.wrizoFlushNow(); const row = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((e) => e.id === ${PAGE_ID}); return !!(row && row.text); })()`, { label: 'the typed words saved', timeout: 8000 }).catch(() => null);
  return app.evalJs(`(() => {
  window.wrizoFlushNow && window.wrizoFlushNow();
  const id = ${PAGE_ID};
  const row = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((e) => e.id === id);
  return row ? row.text : null;
})()`);
};
const shownText = (app) => app.evalJs(`${ED}.textContent`);
// the page's rect: the frame and the editor's own left, top and width (the height is the text's)
const pageRect = (app) => app.evalJs(`(() => {
  const r = (el) => { const b = el.getBoundingClientRect(); return { left: Math.round(b.left * 10) / 10, top: Math.round(b.top * 10) / 10, width: Math.round(b.width * 10) / 10 }; };
  const e = ${ED};
  const frame = e.closest('.desk-frame') || e.parentElement;
  return { editor: r(e), frame: { ...r(frame), height: Math.round(frame.getBoundingClientRect().height * 10) / 10 } };
})()`);
// what the page DRAWS as each numbered line's number: the data-n and the pseudo-element's own content
const drawn = (app) => app.evalJs(`(() => [...${ED}.querySelectorAll('.md-number')].map((el) => ({
  n: el.getAttribute('data-n'),
  content: getComputedStyle(el, '::before').content,
  shown: !!(el.offsetParent) && el.getBoundingClientRect().height > 0,
})))()`);
const marks = (s) => (s ?? '').replace(/[\u00a0\u200b]/g, (c) => (c === '\u00a0' ? ' ' : ''));   // a no-break space reads as a space; the editor's zero-width placeholder in an empty row is not a character she wrote

for (const [w, h] of [[2560, 1300], [1366, 768]]) {
  const tag = `${w}`;
  await withHarness(async (app) => {
    await freshProsePage(app, w, h);
    await toDraft(app);
    const before = await pageRect(app);

    // 1. "1. " typed at the start of a line starts a list
    await app.typeKeys('1. ');
    await sleep(250);
    let t = marks(await shownText(app));
    ok(`${tag} L1: typing "1. " at the start of a line makes the list (the marker "#. " stands in the text), the typed characters are not left behind`, t.startsWith('#. ') && !t.includes('1.'), J(t));
    // one Undo gives her characters back
    await app.keyCombo('z');
    await sleep(250);
    t = marks(await shownText(app));
    ok(`${tag} L2: ONE Undo takes the list back to the characters she typed ("1. ")`, t === '1. ', J(t));
    await app.keyCombo('z', { shift: true });
    await sleep(250);
    t = marks(await shownText(app));
    ok(`${tag} L3: Redo makes the list again`, t.startsWith('#. '), J(t));

    // 2. Enter makes the next item; the numbers are drawn from the count
    await app.typeKeys('first');
    await app.key('Enter');
    await sleep(200);
    await app.typeKeys('second');
    await app.key('Enter');
    await sleep(200);
    await app.typeKeys('third');
    await sleep(250);
    const lines = marks(await shownText(app)).split('\n');
    ok(`${tag} L4: Enter makes the next item with the same marker (three items)`, lines.length >= 3 && lines.slice(0, 3).every((l) => l.startsWith('#. ')), J(lines));
    let nums = await drawn(app);
    ok(`${tag} L5: the page DRAWS 1. 2. 3. from the count (data-n and the drawn content), each on a visible line`, nums.length === 3 && nums.map((x) => x.n).join(',') === '1.,2.,3.' && nums.every((x) => x.content === `"${x.n}"` && x.shown), J({ nums, html: String(await app.evalJs(`${ED}.innerHTML`)).slice(0, 1600) }));
    const saved = marks(await savedText(app));
    ok(`${tag} L6: the number is in no saved text: the page keeps "#. first", "#. second", "#. third" and no counted number`, /^#\. first\n#\. second\n#\. third$/.test(saved) && !/(^|\n)\d+\./.test(saved), J({ saved, editors: await app.evalJs(`[...document.querySelectorAll('${EDITOR}')].map((e) => ({ rows: e.querySelectorAll('.md-number').length, w: Math.round(e.getBoundingClientRect().width), t: e.textContent.slice(0, 40) }))`), row: await app.evalJs(`(() => { const rows = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]'); return { hash: location.hash, n: rows.length, ids: rows.map((e) => e.id).slice(0, 5), keys: rows[0] ? Object.keys(rows[0]).slice(0, 30) : null }; })()`) }));

    // 3. Tab goes a level in, Shift Tab out
    await app.key('Tab');
    await sleep(250);
    nums = await drawn(app);
    ok(`${tag} L7: Tab takes the line a level in, and its number is the level's (a.)`, nums.length === 3 && nums[2].n === 'a.', J(nums.map((x) => x.n)));
    await app.key('Tab', { shift: true });
    await sleep(250);
    nums = await drawn(app);
    ok(`${tag} L8: Shift Tab brings it back out and the count reads 1. 2. 3.`, nums.map((x) => x.n).join(',') === '1.,2.,3.', J(nums.map((x) => x.n)));

    // 4. Enter on an empty item ends the list
    await app.key('Enter');
    await sleep(150);
    await app.key('Enter');
    await sleep(250);
    const after = marks(await shownText(app)).split('\n');
    nums = await drawn(app);
    ok(`${tag} L9: Enter on an empty item ends the list: the empty line has no marker and the count stays three`, nums.length === 3 && after[after.length - 1] === '' && after.slice(0, 3).every((l) => l.startsWith('#. ')), J(after));

    // 4b. a year is a sentence, not a list (Fable's 9:10 pm 3): only one or two digits start one
    await app.typeKeys('1918. The war ended');
    await sleep(250);
    const yr = marks(await shownText(app)).split('\n');
    ok(`${tag} L11: "1918. " at the start of a line stays words (no list starts)`, yr[yr.length - 1] === '1918. The war ended' && (await drawn(app)).length === 3, J(yr.slice(-2)));

    // 4c. THE LEVELS (Fable, Dec 22, 10:34 pm): an inner item stands one step in for each level, on its own line (no empty line above it), bullets and numbers alike
    const levelsOf = (app) => app.evalJs(`(() => {
      const ed = ${ED};
      const rows = [...ed.querySelectorAll('.wz-row')].filter((r) => r.querySelector('.md-line'));
      const base = ed.getBoundingClientRect().left;
      return rows.map((r) => {
        const line = r.querySelector('.md-line');
        const box = line.getBoundingClientRect();
        const rg = document.createRange(); rg.selectNodeContents(line);
        const words = [...line.childNodes].filter((n) => !(n.nodeType === 1 && n.classList.contains('md-mark')));
        const t = words.find((n) => n.nodeType === 3 && n.textContent.trim());
        let left = null;
        if (t) { const r2 = document.createRange(); r2.setStart(t, 0); r2.setEnd(t, 1); left = Math.round((r2.getBoundingClientRect().left - base) * 10) / 10; }
        const zoom = box.width / (line.offsetWidth || box.width);   // the page is drawn scaled: a rect is in screen pixels, a font size in the page's own
        const em = parseFloat(getComputedStyle(line).fontSize) * zoom;
        return { text: line.textContent.replace(/[\u200b]/g, '').slice(-12), left, em, top: Math.round(box.top * 10) / 10, height: Math.round(box.height * 10) / 10, lh: parseFloat(getComputedStyle(line).lineHeight) || null };
      });
    })()`);
    // a numbered list carries its marker on Enter; a bullet is typed on each line (Enter does not carry a bullet), and Tab takes the line its level
    const typeList = async (marker, carries) => {
      await app.key('Enter'); await sleep(120); await app.key('Enter'); await sleep(120);
      for (const [word, tabs] of [['zero', 0], ['one', 1], ['two', 2]]) {
        if (word !== 'zero') { await app.key('Enter'); await sleep(120); }
        if (!carries || word === 'zero') { await app.typeKeys(marker); await sleep(100); }
        // an item made by Enter stands at the level of the one above it: one Tab takes it a level further; a typed bullet starts at the margin
        for (let k = 0; k < (carries ? Math.min(tabs, 1) : tabs); k += 1) { await app.key('Tab'); await sleep(150); }
        await app.typeKeys(word); await sleep(200);
      }
    };
    const checkLevels = async (kind, typed) => {
      if (typed) await typeList('1. ', true);
      const all = await levelsOf(app);
      const mine = all.slice(-3);
      const em = mine[0] ? mine[0].em : 16;
      const lefts = mine.map((x) => x.left);
      const stepsOk = mine.length === 3 && lefts.every((x) => x !== null) && Math.abs((lefts[1] - lefts[0]) - 2 * em) < 3 && Math.abs((lefts[2] - lefts[1]) - 2 * em) < 3;
      ok(`${tag} L12 (${kind}): three levels, each item stands one step (2 em) further in than the one above it`, stepsOk, J({ lefts, em, tail: marks(await shownText(app)).split('\n').slice(-6), html: String(await app.evalJs(`${ED}.innerHTML`)).slice(-1500) }));
      const lineH = mine.map((x) => x.height);
      const tops = mine.map((x) => x.top);
      const oneLine = mine.length === 3 && lineH.every((h) => Math.abs(h - lineH[0]) < 2) && Math.abs((tops[1] - tops[0]) - lineH[0]) < 3 && Math.abs((tops[2] - tops[1]) - lineH[0]) < 3;
      ok(`${tag} L13 (${kind}): each item is one line of height and sits one line under the one above (no empty line above an inner item)`, oneLine, J({ tops, lineH }));
    };
    await checkLevels('numbers', true);

    // 5. PAGE IS PRIMARY: the page did not move or resize
    const end = await pageRect(app);
    ok(`${tag} L10: the page's rect is the same after the list (the editor's left, top and width and the frame's left, top and width; the height is the text's own)`,
      J(before.editor) === J(end.editor) && end.frame.left === before.frame.left && end.frame.top === before.frame.top && end.frame.width === before.frame.width, J({ before, end }));

    // 6. THE BULLETS' LEVELS: a bullet is made by the button (a typed "- " is kept as the characters she typed), so the list is seeded through the app's own seam and the page opened again
    const pageId = await app.evalJs(PAGE_ID);
    // the editor is mounted and holds her numbers: leaving it first lets it save what it holds, so the seed is not written over by it (the seeding law); the page is opened again by its own address
    await app.goto('/');
    await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk' });
    await app.evalJs(`window.wrizoPatchEntry(${J(pageId)}, { text: '- zero\\n\\t- one\\n\\t\\t- two' }); window.wrizoFlushNow(); null`);
    await app.reload();
    await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk again', timeout: 20000 });
    await app.goto(`/page/${pageId}`);
    await app.waitFor("!!document.querySelector('.forward-only-editor')", { label: 'the page again', timeout: 20000 });
    await sleep(500);
    await toDraft(app);
    await sleep(400);
    const seeded = marks(await shownText(app));
    ok(`${tag} L12 (bullets): the page holds the three bullets that were seeded, not the numbers (the levels below are the bullets' own)`, seeded === '- zero\n\t- one\n\t\t- two' && (await app.evalJs(`${ED}.querySelectorAll('.md-number').length`)) === 0, J(seeded));
    await checkLevels('bullets', false);
    // 7. ENTER CARRIES A BULLET (Fable, Dec 23, 1:45 am): the next line is a bullet at the same level, and Enter on an empty one ends the list
    await app.evalJs(`(() => { const ed = ${ED}; ed.focus(); const r = document.createRange(); r.selectNodeContents(ed); r.collapse(false); const sel = getSelection(); sel.removeAllRanges(); sel.addRange(r); return null; })()`);
    await app.key('Enter'); await sleep(150);
    await app.typeKeys('three'); await sleep(250);
    const bulletRows = () => app.evalJs(`${ED}.querySelectorAll('.md-bullet').length`);
    let tail = marks(await shownText(app)).split('\n');
    ok(`${tag} L14: Enter at the end of a bullet makes the next bullet at the same level (a fourth bullet, standing two levels in)`, tail[tail.length - 1] === '\t\t- three' && (await bulletRows()) === 4, J({ tail: tail.slice(-3), n: await bulletRows() }));
    await app.key('Enter'); await sleep(150);
    await app.key('Enter'); await sleep(250);
    tail = marks(await shownText(app)).split('\n');
    ok(`${tag} L15: Enter on an empty bullet ends the list: the empty line has no marker and no new bullet stands`, tail[tail.length - 1] === '' && (await bulletRows()) === 4, J({ tail: tail.slice(-3), n: await bulletRows() }));
  });
}

// Free Write is forward-only: a typed "1. " is only characters there, and no list starts
await withHarness(async (app) => {
  await freshProsePage(app, 1366, 768);
  await app.evalJs(`${ED}.focus()`);
  await app.typeKeys('1. no list');
  await sleep(250);
  const t = marks(await shownText(app));
  ok('FW: Free Write never starts a list: "1. no list" stays exactly as typed', t === '1. no list', J(t));
});

const pass = checks.every((c) => c.pass);
for (const c of checks) console.log(`${c.pass ? 'ok  ' : 'FAIL'} ${c.name}${c.pass ? '' : '  ::  ' + c.detail}`);
console.log(pass ? `\nNUMBERED-N1-LIVE-DEC22 VERIFY: PASS (${checks.length} checks)` : `\nNUMBERED-N1-LIVE-DEC22 VERIFY: FAIL - ${checks.filter((c) => !c.pass).length}/${checks.length} failed`);
process.exit(pass ? 0 : 1);
