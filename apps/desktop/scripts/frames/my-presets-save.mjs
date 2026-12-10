// SAVE AS PRESET, as frames (PRESETS-B, My Presets P1; behind ?plans=1, Machina). One screen per file, 1366 wide, against mockup presets-dec6-A2-save-as-preset:
//   a2-presets-foot       the Plan tab's Presets list with "Save as Preset" at its foot (the box's door)
//   a2-save-as-preset     the box, filled as the mockup draws it: five Sections, Chicago, nine Plan rows in two Acts
//   a2-saved              what Save Preset leaves: the Plan and the one Undo line
//   gh workflow run frames.yml --ref ci/actions-harness -f ref=<sha> -f themes=machina -f widths=1366 -f tones=dark \
//      -f screens_file=apps/desktop/scripts/frames/my-presets-save.mjs -f screens=a2-presets-foot,a2-save-as-preset,a2-saved
// A frame is a LOOK (a PNG a person reads), never a verdict. Seeded through the app's own seams, never raw storage.
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const q = (s) => JSON.stringify(s);
const NAMES = ['Chapter 1 · Low Water', 'Chapter 2 · The Stone Road', 'Chapter 3 · Under the Wreck', 'Chapter 4 · What the Warden Said', 'Chapter 5'];
const WORDS = [1204, 2310, 1876, 944, 0];
const ROWS = ['Act One · The Ordinary Tide', 'The Stone Road Appears', 'Ilse Walks Out', 'The Bell Calls Them Home', 'Act Two · Under the Sea Floor', 'The Drowned Gate', 'The Garden', 'The Warden Wakes', 'Low Water'];
const HEADS = [0, 4];

const press = async (app, sel) => {
  const at = await app.evalJs(`(() => { const e = document.querySelector(${q(sel)}); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return r.width ? { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) } : null; })()`);
  if (!at) return false;
  await app.mouseMove(at.x, at.y); await app.mouseDown(at.x, at.y); await app.mouseUp(at.x, at.y); await sleep(600); return true;
};

async function open(app, id) {
  await app.waitFor('!!window.wrizoTheme', { label: 'the theme seam', timeout: 20000 }).catch(() => {});
  await app.evalJs(`window.wrizoTheme.set('machina'); localStorage.setItem('wrizo-mode-page-${id}', 'drafting'); history.replaceState(null, '', '/?reorg=1&arbor2=0&flux3=0&plans=1#/page/${id}'); null`);
  await app.reload();
  try { await app.waitFor("!!document.querySelector('.forward-only-editor') && !!document.querySelector('.wz-tutor-grip')", { label: 'the page', timeout: 20000 }); } catch { /* the frame shows what is there */ }
  await sleep(900);
  // the mockups are Machina NIGHT: the room is chosen here and does not follow the runner's clock
  await app.evalJs("document.documentElement.setAttribute('data-room', 'dark'); null"); await sleep(300);
  if (!(await app.evalJs("document.querySelector('.wz-tutor-panel')?.getAttribute('data-open') === 'true'"))) { await app.evalJs("document.querySelector('.wz-tutor-grip')?.click(); null"); await sleep(700); }
  await app.evalJs("document.getElementById('wz-tutor-tab-plan')?.click(); null"); await sleep(700);
  // a desktop with a mouse: headless Chrome reports (hover:none), so the stylesheet's own (hover:hover) rules are laid down unconditionally - the rows' doors then wake on hover as they do for her, not the pointer-less show-all
  await app.evalJs(`(() => { for (const sh of [...document.styleSheets]) { let rules; try { rules = [...sh.cssRules]; } catch { continue; } for (const r of rules) { if (r.type === CSSRule.MEDIA_RULE && /hover:\\s*hover/.test(r.conditionText) && !/pointer|min-width|max-width/.test(r.conditionText)) for (const inner of [...r.cssRules]) { try { sh.insertRule(inner.cssText, sh.cssRules.length); } catch { /* a rule the sheet will not take */ } } } } return null; })()`); await sleep(300);
}

async function seed(app) {
  await app.evalJs("localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-first-run-done','1'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); null");
  try { await app.waitFor("typeof window.wrizoParts === 'object' && typeof window.wrizoCreateBinder === 'function'", { label: 'the seams', timeout: 30000 }); } catch { /* the frame shows what is there */ }
  let first = await app.evalJs("localStorage.getItem('mpf-page')");
  if (first) { await open(app, first); return first; }
  first = await app.evalJs(`(() => {
    const W = window, P = W.wrizoParts;
    const drawer = W.wrizoCreateDrawer('Salt Crown').id;
    const doc = W.wrizoCreateBinder('Tidebreak', 'book', drawer).id;
    const names = ${q(NAMES)}, words = ${q(WORDS)};
    const ids = [];
    for (let i = 0; i < names.length; i += 1) {
      const id = P.newPart(doc);
      W.wrizoPatchEntry(id, { text: Array.from({ length: words[i] }, (_, k) => ['The', 'tide', 'went', 'out', 'farther', 'than', 'anyone', 'in', 'Corrow', 'had', 'seen.'][k % 11]).join(' ') });
      P.renamePart(id, names[i]); P.setPartColor(id, i < 3 ? 'b' : 'd'); ids.push(id);
    }
    W.wrizoFlushNow();
    localStorage.setItem('mpf-page', ids[0]);
    return ids[0];
  })()`);
  await open(app, first);
  await app.evalJs(`window.wrizoDocSettings.set(${q(first)}, { styleGuide: 'chicago' })`);
  for (const row of ROWS) {
    await app.evalJs("document.querySelector('[data-plan-add]')?.focus(); null"); await sleep(120);
    for (const ch of row) await app.typeKeys(ch);
    await app.key('Enter'); await sleep(250);
  }
  // two levels and two colours, as the mockup draws them
  await app.evalJs(`(() => { window.wrizoFlushNow(); const all = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]'); const page = all.find((x) => x.id === ${q(first)}); const board = all.find((x) => x.id === page.planBoardId);
    const rows = ${q(ROWS)}, heads = ${q(HEADS)}; let head = null;
    const boxes = board.boxes.map((b) => { const i = rows.indexOf(b.text); if (i < 0) return b; const isHead = heads.includes(i); if (isHead) head = b.id; return Object.assign({}, b, { color: i < 4 ? 'b' : 'd' }, isHead ? {} : { parentId: head }); });
    window.wrizoPatchEntry(page.planBoardId, { boxes }); window.wrizoFlushNow(); return null; })()`);
  await open(app, first);
  return first;
}

const box = async (app) => {
  await seed(app);
  await press(app, '[data-plan-presets]');
  await press(app, '[data-plan-save-preset]');
  for (const ch of 'Fantasy · Three Acts') await app.typeKeys(ch);
  await sleep(500);
};

export default {
  'a2-presets-foot': async (app) => { await seed(app); await press(app, '[data-plan-presets]'); await app.evalJs("document.querySelector('[data-plan-save-preset]')?.scrollIntoView({ block: 'end' }); null"); await sleep(400); },
  'a2-save-as-preset': box,
  'a2-saved': async (app) => { await box(app); await press(app, '[data-save-preset-save]'); await sleep(500); },
};
