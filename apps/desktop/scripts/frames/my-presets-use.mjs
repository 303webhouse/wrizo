// MY PRESETS, THE DOOR, as frames (PRESETS-B, P2; behind ?plans=1, Machina). One screen per file, 1366 wide, against mockup presets-dec6-A1-preset-picker-my-presets:
//   a1-door             the Pages panel with "My Presets" under the New Page doors
//   a1-new-page         the New Page box on My Presets, three presets of hers (made by the app from a seeded Page)
//   a1-made             what Make Page leaves: the new Page, its Sections, its Plan
//   a1-from-the-plan    the same box opened from the Plan tab's Presets list ("Fill the Plan")
//   a1-filled           a Plan filled from a preset, with the one Undo line
//   gh workflow run frames.yml --ref ci/actions-harness -f ref=<sha> -f themes=machina -f widths=1366 -f tones=dark \
//      -f screens_file=apps/desktop/scripts/frames/my-presets-use.mjs -f screens=a1-door,a1-new-page,a1-made,a1-from-the-plan,a1-filled
// A frame is a LOOK (a PNG a person reads), never a verdict. Seeded through the app's own seams, never raw storage.
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const q = (s) => JSON.stringify(s);

const press = async (app, sel) => {
  const at = await app.evalJs(`(() => { const e = document.querySelector(${q(sel)}); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return r.width ? { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) } : null; })()`);
  if (!at) return false;
  await app.mouseMove(at.x, at.y); await app.mouseDown(at.x, at.y); await app.mouseUp(at.x, at.y); await sleep(600); return true;
};

async function open(app, id, plan) {
  await app.waitFor('!!window.wrizoTheme', { label: 'the theme seam', timeout: 20000 }).catch(() => {});
  await app.evalJs(`window.wrizoTheme.set('machina'); localStorage.setItem('wrizo-mode-page-${id}', 'drafting'); history.replaceState(null, '', '/?reorg=1&arbor2=0&flux3=0&plans=1#/page/${id}'); null`);
  await app.reload();
  try { await app.waitFor("!!document.querySelector('.forward-only-editor') && !!document.querySelector('.wz-tutor-grip')", { label: 'the page', timeout: 20000 }); } catch { /* the frame shows what is there */ }
  await sleep(900);
  // the mockups are Machina NIGHT: the room is chosen here and does not follow the runner's clock
  await app.evalJs("document.documentElement.setAttribute('data-room', 'dark'); null"); await sleep(300);
  if (plan) {
    if (!(await app.evalJs("document.querySelector('.wz-tutor-panel')?.getAttribute('data-open') === 'true'"))) { await app.evalJs("document.querySelector('.wz-tutor-grip')?.click(); null"); await sleep(700); }
    await app.evalJs("document.getElementById('wz-tutor-tab-plan')?.click(); null"); await sleep(700);
  }
  // a desktop with a mouse: headless Chrome reports (hover:none), so the stylesheet's own (hover:hover) rules are laid down unconditionally
  await app.evalJs(`(() => { for (const sh of [...document.styleSheets]) { let rules; try { rules = [...sh.cssRules]; } catch { continue; } for (const r of rules) { if (r.type === CSSRule.MEDIA_RULE && /hover:\\s*hover/.test(r.conditionText) && !/pointer|min-width|max-width/.test(r.conditionText)) for (const inner of [...r.cssRules]) { try { sh.insertRule(inner.cssText, sh.cssRules.length); } catch { /* skip */ } } } } return null; })()`);
}

const PRESETS = [
  { name: 'Weekly Column', parts: ['The Hook', 'The Turn'], colours: ['b', 'b'], rows: [] },
  { name: 'My Fantasy Shape', parts: ['Act One', 'Act Two', 'Act Three'], colours: ['b', 'c', 'd'], rows: [['The Ordinary World', 0], ['The Call', 1], ['The Road', 0], ['The Ordeal', 1], ['Home Again', 0]] },
  { name: 'Mystery · Fair-Play Clues', parts: ['The Crime', 'The Search', 'The Answer'], colours: ['b', 'c', 'd'],
    rows: [['The Body', 0, 'Who finds it, and what do they miss?'], ['First Clue', 1, 'Is it in plain sight?'], ['The Suspects', 0], ['The Lie', 1, 'Who lies for a good reason?'], ['The Second Death', 0], ['The Red Herring', 1], ['The Turn', 0, 'What did the reader already see?'], ['The Gathering', 0], ['The Proof', 1], ['The Cost', 0]] },
];

// her own page with one Plan row, and three presets made by the app's own Save from three seeded Pages
async function seed(app, plan) {
  await app.evalJs("localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-first-run-done','1'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); null");
  try { await app.waitFor("typeof window.wrizoParts === 'object' && typeof window.wrizoCreateBinder === 'function'", { label: 'the seams', timeout: 30000 }); } catch { /* the frame shows what is there */ }
  let first = await app.evalJs("localStorage.getItem('mpu-page')");
  if (first) { await open(app, first, plan); return first; }
  const made = await app.evalJs(`(() => {
    const W = window, P = W.wrizoParts;
    const drawer = W.wrizoCreateDrawer('Salt Crown').id;
    const out = { mine: null, sources: [] };
    const doc0 = W.wrizoCreateBinder('Tidebreak', 'book', drawer).id;
    out.mine = P.newPart(doc0); P.renamePart(out.mine, 'Chapter 1 · Low Water'); W.wrizoPatchEntry(out.mine, { text: 'The tide went out farther than anyone in Corrow had seen.' });
    for (const p of ${q(PRESETS)}) {
      const doc = W.wrizoCreateBinder('From ' + p.name, 'book', drawer).id;
      const ids = p.parts.map((n, i) => { const id = P.newPart(doc); P.renamePart(id, n); P.setPartColor(id, p.colours[i]); return id; });
      out.sources.push(ids[0]);
    }
    W.wrizoFlushNow();
    localStorage.setItem('mpu-page', out.mine);
    return out;
  })()`);
  for (let i = 0; i < PRESETS.length; i += 1) {
    const p = PRESETS[i];
    await open(app, made.sources[i], true);
    for (const [row] of p.rows) {
      await app.evalJs("document.querySelector('[data-plan-add]')?.focus(); null"); await sleep(100);
      for (const ch of row) await app.typeKeys(ch);
      await app.key('Enter'); await sleep(220);
    }
    if (p.rows.length) await app.evalJs(`(() => { window.wrizoFlushNow(); const all = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]'); const page = all.find((x) => x.id === ${q(made.sources[i])}); const board = all.find((x) => x.id === page.planBoardId);
      const rows = ${q(p.rows)}; let head = null;
      const boxes = board.boxes.map((b) => { const at = rows.findIndex((r) => r[0] === b.text); if (at < 0) return b; const [, level, ask] = rows[at]; if (!level) head = b.id; return Object.assign({}, b, { color: ['b', 'c', 'd'][Math.min(2, Math.floor(at / 4))] }, level ? { parentId: head } : {}, ask ? { planHint: ask } : {}); });
      window.wrizoPatchEntry(page.planBoardId, { boxes }); window.wrizoFlushNow(); return null; })()`);
    await app.evalJs(`window.wrizoMyPresets.save(${q(made.sources[i])}, ${q(p.name)}); null`);
    await sleep(60);
  }
  await open(app, made.mine, true);
  await app.evalJs("document.querySelector('[data-plan-add]')?.focus(); null"); await sleep(120);
  for (const ch of 'Low Water') await app.typeKeys(ch);
  await app.key('Enter'); await sleep(500);
  await open(app, made.mine, plan);
  return made.mine;
}

const docs = async (app) => { await seed(app, false); await app.evalJs("document.querySelector('[data-reorg-rail] [data-category=\"reorg-docs\"]')?.click(); null"); await sleep(900); };
const newPage = async (app) => { await docs(app); await press(app, '[data-new-kind="mine"]'); await sleep(500); };
const fromPlan = async (app) => { await seed(app, true); await press(app, '[data-plan-presets]'); await press(app, '[data-plan-my-presets]'); await sleep(500); };

export default {
  'a1-delete': async (app) => { await newPage(app); await app.evalJs("document.querySelector('[data-mine-delete]')?.focus(); null"); await sleep(500); },
  'a1-deleted': async (app) => { await newPage(app); await press(app, '[data-mine-delete]'); await sleep(700); },
  'a1-door': async (app) => { await docs(app); await app.evalJs("document.querySelector('[data-new-kind=\"mine\"]')?.scrollIntoView({ block: 'center' }); null"); await sleep(400); },
  'a1-new-page': newPage,
  'a1-made': async (app) => { await newPage(app); await press(app, '[data-mine-use]'); await sleep(1500); await app.evalJs("document.documentElement.setAttribute('data-room', 'dark'); if (document.querySelector('.wz-tutor-panel')?.getAttribute('data-open') !== 'true') document.querySelector('.wz-tutor-grip')?.click(); null"); await sleep(700); await app.evalJs("document.getElementById('wz-tutor-tab-plan')?.click(); null"); await sleep(900); },
  'a1-from-the-plan': fromPlan,
  'a1-filled': async (app) => { await fromPlan(app); await press(app, '[data-mine-use]'); await sleep(900); await app.evalJs("document.querySelector('[data-graft-undo]')?.scrollIntoView({ block: 'center' }); null"); await sleep(400); },
};
