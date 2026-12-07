// THE PLAN'S BASICS, as frames (VISUAL-B, Dec 7; step 1 of the Dec 6 features, behind ?plans=1, Machina). One screen per mockup it answers (F:\wrizo-work\wrizors-dec6-presets\), 1366 wide, Machina night:
//   b5-empty-plan            the empty Plan on a born Page: heading, one line, three doors
//   b9-plan-from-sections    A Plan From My Sections: her five Sections left, the five rows right, Make the Plan and Cancel
//   b9-after-make            what "Make the Plan" leaves: the five rows, four ticked, and the one Undo line (the mockups have no frame for it)
//   b4-plan-foot             the foot of a Plan with nine rows: the "+" and its hint, "no Section" on the rows without one, and "3 of 9 rows have Sections"
//   gh workflow run frames.yml --ref ci/actions-harness -f ref=<sha> -f themes=machina -f widths=1366 -f tones=dark \
//      -f screens_file=apps/desktop/scripts/frames/plan-basics.mjs -f screens=b5-empty-plan,b9-plan-from-sections,b9-after-make,b4-plan-foot
// A frame is a LOOK (a PNG a person reads), never a verdict: it writes no assertion. Seeded through the app's own seams (window.wrizo*), never raw storage; the Plan switch is the address's ?plans=1.
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const q = (s) => JSON.stringify(s);
const NAMES = ['Chapter 1 \u00b7 Low Water', 'Chapter 2 \u00b7 The Stone Road', 'Chapter 3 \u00b7 Under the Wreck', 'Chapter 4 \u00b7 What the Warden Said', 'Chapter 5'];
const WORDS = [1204, 2310, 1876, 944, 0];
const COLOURS = ['a', 'a', 'c', 'c', 'e'];
const OPENING = 'CHAPTER 1 \u00b7 LOW WATER\n\nThe tide went out farther than anyone in Corrow had seen it go, and it did not come back for three days.\n\nOn the second morning Ilse walked out past the last of the mooring posts, past the wreck of the Gull, onto sand that had been sea floor for as long as there had been a town to remember it.\n\nHer father had told her the crown was down there. Everyone\'s father had told them that.';
const card = (id, text, seq, y) => ({ id, kind: 'text', x: 0.05, y, w: 0.3, h: 0.1, z: seq + 1, text, seq });
const stamp = '2026-04-01T00:00:00.000Z';

async function seed(app, { board = 0 } = {}) {
  await app.evalJs("localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); null");
  try { await app.waitFor("typeof window.wrizoParts === 'object' && typeof window.wrizoCreateBinder === 'function'", { label: 'the seams', timeout: 30000 }); } catch { /* the frame shows what is there */ }
  const have = await app.evalJs("(JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]')).some((e) => e.id === 'pf-board')");
  if (have) return;
  await app.evalJs(`(() => {
    const W = window, P = W.wrizoParts;
    const drawer = W.wrizoCreateDrawer('Salt Crown').id;
    const doc = W.wrizoCreateBinder('Tidebreak', 'book', drawer).id;
    const names = ${q(NAMES)}, words = ${q(WORDS)}, colours = ${q(COLOURS)};
    const ids = [];
    for (let i = 0; i < names.length; i += 1) {
      const id = P.newPart(doc);
      W.wrizoPatchEntry(id, { text: (() => { const base = ${q(OPENING)}.split(/\\s+/).filter(Boolean); const fill = (n) => Array.from({ length: n }, (_, k) => base[k % base.length]).join(' '); return i === 0 ? ${q(OPENING)} + ' ' + fill(Math.max(0, words[0] - base.length)) : fill(words[i]); })() });
      P.renamePart(id, names[i]);
      if (P.setPartColor) P.setPartColor(id, colours[i]);
      ids.push(id);
    }
    W.wrizoCreateJournalPage({ id: 'pf-board', text: 'Plan', createdAt: ${q(stamp)}, source: 'page', origin: 'loose', pageType: 'board', boxes: [] });
    W.wrizoFlushNow();
    return ids;
  })()`);
  await sleep(400);
}
async function ids(app) { return app.evalJs("(() => { const p = window.wrizoParts; const e = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]'); const doc = e.find((x) => x.pageSettings && x.projectId && x.text && x.text.startsWith('CHAPTER 1')); return doc ? p.partsOfDoc(doc.projectId).map((x) => x.id) : []; })()"); }

async function open(app, id) {
  await app.waitFor('!!window.wrizoTheme', { label: 'the theme seam', timeout: 20000 }).catch(() => {});
  await app.evalJs(`window.wrizoTheme.set('machina'); localStorage.setItem('wrizo-mode-page-${id}', 'drafting'); history.replaceState(null, '', '/?reorg=1&arbor2=0&flux3=0&plans=1#/page/${id}'); null`);
  await app.reload();
  try { await app.waitFor("!!document.querySelector('.forward-only-editor') && !!document.querySelector('.wz-tutor-grip')", { label: 'the page', timeout: 20000 }); } catch { /* the frame shows what is there */ }
  await sleep(900);
  if (!(await app.evalJs("document.querySelector('.wz-tutor-panel')?.getAttribute('data-open') === 'true'"))) { await app.evalJs("document.querySelector('.wz-tutor-grip')?.click(); null"); await sleep(700); }
  await app.evalJs("document.getElementById('wz-tutor-tab-plan')?.click(); null"); await sleep(700);
  // a desktop with a mouse: headless Chrome reports (hover:none), so the stylesheet's own (hover:hover) rules are laid down unconditionally - the rows' doors then wake on hover as they do for her, not the pointer-less show-all
  await app.evalJs(`(() => { for (const sh of [...document.styleSheets]) { let rules; try { rules = [...sh.cssRules]; } catch { continue; } for (const r of rules) { if (r.type === CSSRule.MEDIA_RULE && /hover:\\s*hover/.test(r.conditionText) && !/pointer|min-width|max-width/.test(r.conditionText)) for (const inner of [...r.cssRules]) { try { sh.insertRule(inner.cssText, sh.cssRules.length); } catch { /* a rule the sheet will not take */ } } } } return null; })()`); await sleep(300);
  await app.evalJs("(() => { document.querySelectorAll('*').forEach((e) => { if (e.scrollTop > 0 && !e.closest('.wz-tutor-panel')) e.scrollTop = 0; }); return null; })()"); await sleep(300);
}
const press = async (app, sel) => {
  const at = await app.evalJs(`(() => { const e = document.querySelector(${q(sel)}); if (!e) return null; const r = e.getBoundingClientRect(); return r.width ? { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) } : null; })()`);
  if (!at) return false;
  await app.mouseMove(at.x, at.y); await app.mouseDown(at.x, at.y); await app.mouseUp(at.x, at.y); await sleep(600); return true;
};

const SCREENS = {
  'b5-empty-plan': async (app) => { await seed(app); const [first] = await ids(app); await open(app, first); },
  'b9-plan-from-sections': async (app) => { await seed(app); const [first] = await ids(app); await open(app, first); await press(app, '[data-plan-empty-sections]'); await sleep(400); },
  'b9-after-make': async (app) => { await seed(app); const [first] = await ids(app); await open(app, first); await press(app, '[data-plan-empty-sections]'); await press(app, '[data-plan-sections-make]'); await sleep(500); },
  'b4-plan-foot': async (app) => {
    await seed(app);
    const all = await ids(app);
    const first = all[0];
    // nine rows: the five Sections' names, three of them linked to their Sections (the board's own records) and four rows still to come
    const rows = ['Ordinary Tide', 'The Road Appears', 'Crown Out', 'Ilse Finds the Wreck', 'The Warden Waits', 'Bell at Dusk', 'What the Crown Was', 'The Tide Turns', 'Everyone Walks Them Home'];
    await app.evalJs(`(() => {
      const W = window;
      const boxes = ${q(rows)}.map((t, i) => ({ id: 'pf-c' + i, kind: 'text', x: 0.05, y: 0.05 + i * 0.1, w: 0.3, h: 0.08, z: i + 1, text: t, seq: i }));
      const links = ${q(all)}.slice(0, 3).map((sid, i) => ({ id: 'pf-l' + i, aEntryId: 'pf-board', aBoxId: 'pf-c' + i, bEntryId: sid, createdAt: ${q(stamp)}, updatedAt: ${q(stamp)} }));
      W.wrizoPatchEntry('pf-board', { boxes, pageLinks: links });
      W.wrizoPatchEntry(${q(first)}, { planBoardId: 'pf-board' });
      W.wrizoFlushNow();
      return null;
    })()`);
    await sleep(400);
    await open(app, first);
    await app.evalJs("(() => { const l = document.querySelector('.wz-back-plan'); if (l) l.scrollTop = l.scrollHeight; return null; })()");
  },
};
export default SCREENS;
