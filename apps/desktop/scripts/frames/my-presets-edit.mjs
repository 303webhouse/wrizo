// THE PRESET EDITOR, as frames (PRESETS-B, P3; behind ?plans=1, Machina). 1366 wide, against mockup presets-dec6-A3-preset-editor:
//   a3-new       a new preset: nothing in it yet
//   a3-editor    the drawing's preset, typed by hand into the editor: seven rows, two levels, colours, questions, three Sections
//   a3-colour    the same, the colour choices open on a row
//   a3-box       My Presets after saving it: New Preset, and the chosen card's Edit, Duplicate and Delete
//   gh workflow run frames.yml --ref ci/actions-harness -f ref=<sha> -f themes=machina -f widths=1366 -f tones=dark \
//      -f screens_file=apps/desktop/scripts/frames/my-presets-edit.mjs -f screens=a3-new,a3-editor,a3-colour,a3-box
// A frame is a LOOK (a PNG a person reads), never a verdict. Seeded through the app's own seams, never raw storage.
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const q = (s) => JSON.stringify(s);

const press = async (app, sel) => {
  const at = await app.evalJs(`(() => { const e = document.querySelector(${q(sel)}); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return r.width ? { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) } : null; })()`);
  if (!at) return false;
  await app.mouseMove(at.x, at.y); await app.mouseDown(at.x, at.y); await app.mouseUp(at.x, at.y); await sleep(350); return true;
};
const type = async (app, text) => { for (const ch of text) await app.typeKeys(ch); await sleep(120); };
const altKey = async (app, key) => {
  const vk = { ArrowLeft: 37, ArrowRight: 39 }[key];
  const p = { key, code: key, windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk, modifiers: 1 };
  await app.cdp('Input.dispatchKeyEvent', { type: 'rawKeyDown', ...p });
  await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', ...p });
  await sleep(250);
};

async function mine(app) {
  await app.evalJs("localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-first-run-done','1'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); null");
  try { await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoTheme", { label: 'the seams', timeout: 30000 }); } catch { /* the frame shows what is there */ }
  await app.evalJs("(() => { if (!localStorage.getItem('mpe-page')) { window.wrizoCreateJournalPage({ id: 'mpe-page', text: 'The tide went out farther than anyone in Corrow had seen.', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'loose' }); window.wrizoFlushNow(); localStorage.setItem('mpe-page', '1'); } return null; })()");
  await app.evalJs("window.wrizoTheme.set('machina'); localStorage.setItem('wrizo-mode-page-mpe-page', 'drafting'); history.replaceState(null, '', '/?reorg=1&arbor2=0&flux3=0&plans=1#/page/mpe-page'); null");
  await app.reload();
  try { await app.waitFor("!!document.querySelector('.forward-only-editor') && !!document.querySelector('.wz-tutor-grip')", { label: 'the page', timeout: 20000 }); } catch { /* the frame shows what is there */ }
  await sleep(900);
  // the mockups are Machina NIGHT: the room is chosen here and does not follow the runner's clock
  await app.evalJs("document.documentElement.setAttribute('data-room', 'dark'); null"); await sleep(300);
  if (!(await app.evalJs("document.querySelector('.wz-tutor-panel')?.getAttribute('data-open') === 'true'"))) { await app.evalJs("document.querySelector('.wz-tutor-grip')?.click(); null"); await sleep(700); }
  await app.evalJs("document.getElementById('wz-tutor-tab-plan')?.click(); null"); await sleep(700);
  await press(app, '[data-plan-presets]');
  await press(app, '[data-plan-my-presets]');
}

// the drawing's rows: [name, level, question, colour]
const ROWS = [
  ['The Ordinary Before the Crime', 0, 'Who would the reader trust here, and why is that a mistake?', 'c'],
  ['The Crime', 1, 'What is taken, and who notices first?', 'd'],
  ['The Detective’s Blind Spot', 1, 'What does she refuse to see about herself?', 'd'],
  ['Every Clue in Plain Sight', 0, 'Could a careful reader list each clue by the halfway point?', 'd'],
  ['The False Solution', 1, 'Which wrong answer would a careful reader also reach?', 'd'],
  ['The Second Crime', 1, '', 'e'],
  ['The Gathering', 0, 'Who must be in the room, and what does each stand to lose?', 'e'],
];
const SECTIONS = [['Part One · The Crime', 'c'], ['Part Two · The Clues', 'd'], ['Part Three · The Truth', 'e']];
const row = (n) => `[data-preset-editor] [data-pe-row]:nth-of-type(${n})`;

async function drawn(app) {
  await mine(app);
  await press(app, '[data-mine-new]');
  await type(app, 'Mystery · Fair-Play Clues');
  await press(app, '[data-pe-add-row]');
  let level = 0;
  for (let i = 0; i < ROWS.length; i += 1) {
    const [name, want] = ROWS[i];
    if (i) { await app.key('Enter'); await sleep(200); }
    await type(app, name);
    if (want > level) await altKey(app, 'ArrowRight'); else if (want < level) await altKey(app, 'ArrowLeft');
    level = want;
  }
  for (let i = 0; i < ROWS.length; i += 1) {
    const [, , ask, colour] = ROWS[i];
    await press(app, `${row(i + 1)} [data-pe-colour]`);
    await press(app, `[data-pe-swatch="${colour}"]`);
    if (!ask) continue;
    await press(app, `${row(i + 1)} [data-pe-text]`);
    await press(app, '[data-pe-add-ask]');
    await type(app, ask);
  }
  for (const [name, colour] of SECTIONS) {
    await press(app, '[data-pe-add-section]');
    await type(app, name);
    await press(app, '[data-pe-section]:last-of-type [data-pe-section-colour]');
    await press(app, `[data-pe-swatch="${colour}"]`);
  }
  // as the drawing: the fourth row in hand, the list at its top
  await press(app, `${row(4)} [data-pe-text]`);
  await app.evalJs("const m = document.querySelector('.wz-pe-main'); if (m) m.scrollTop = 0; null"); await sleep(500);
}

export default {
  'a3-new': async (app) => { await mine(app); await press(app, '[data-mine-new]'); await sleep(500); },
  'a3-editor': drawn,
  'a3-colour': async (app) => { await drawn(app); await press(app, `${row(2)} [data-pe-colour]`); await sleep(500); },
  'a3-box': async (app) => { await drawn(app); await press(app, '[data-pe-save]'); await sleep(900); },
};
