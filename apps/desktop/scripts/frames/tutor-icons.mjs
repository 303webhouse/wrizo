// FRAMES ONLY, never a tip: Feedback's Send and Add, for Fable (Dec 4, 8:32 pm: "frames first"). Made-up writing; nothing of anyone's is on a screen.
// gh workflow run frames.yml --ref ci/actions-harness -f ref=<this branch> -f screens_file=apps/desktop/scripts/frames/tutor-icons.mjs -f screens=send-off,send-typed,add,day-send -f themes=plateau,flux,machina -f tones=light -f widths=1366
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = JSON.stringify;

async function feedback(app, { clock = '23:00' } = {}) {
  await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && typeof window.wrizoCreateProject === 'function'", { label: 'the seams', timeout: 20000 });
  await app.evalJs(`(() => { localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version', '5');
    const p = window.wrizoCreateProject('The Mill', 'fiction');
    window.wrizoCreateJournalPage({ id: 'ic-p', text: 'The train was late and the coat stayed on the seat.', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'project', projectId: p.id, orderIndex: 0 });
    localStorage.setItem('wrizo-mode-page-ic-p', 'drafting'); history.replaceState(null, '', '/?reorg=1#/page/ic-p'); return null; })()`);
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-tutor-grip')", { label: 'the Page', timeout: 20000 });
  await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 20000 });
  await app.evalJs(`(window.arbor2Clock || window.machina2Clock) && (window.arbor2Clock || window.machina2Clock)(${J(clock)}); null`);
  await sleep(1200);
  if (!(await app.evalJs("document.querySelector('.wz-tutor-panel')?.getAttribute('data-open') === 'true'"))) { await press(app, '.wz-tutor-grip'); }
  if (await app.evalJs("!!document.querySelector('#wz-tutor-tab-tutor')")) await press(app, '#wz-tutor-tab-tutor');
  await app.waitFor("!!document.querySelector('.wz-tutor-convo-send')", { label: 'Feedback', timeout: 20000 });
}
const at = (app, sel) => app.evalJs(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; const r = e.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()`);
const rest = async (app, sel) => {
  await app.mouseMove(2, 2);
  await app.evalJs(`document.querySelector(${J(sel)})?.scrollIntoView({ block: 'center' }); null`);
  await sleep(500);
  const p = await at(app, sel);
  if (!p) throw new Error('not found: ' + sel);
  await app.mouseMove(p.x - 1, p.y); await app.mouseMove(p.x, p.y); await sleep(600);
  return p;
};
async function press(app, sel) { const p = await rest(app, sel); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(900); }
const type = (app, sel, text) => app.evalJs(`(() => { const t = document.querySelector(${J(sel)}); const set = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(t), 'value').set; set.call(t, ${J(text)}); t.dispatchEvent(new Event('input', { bubbles: true })); return true; })()`);
const BIBLE = '.wz-tutor-section:not([data-testid="tutor-notes"]) .wz-tutor-bible-row';

export default {
  'send-off': async (app) => { await feedback(app); await rest(app, '.wz-tutor-convo-send'); },
  'send-typed': async (app) => { await feedback(app); await type(app, '.wz-tutor-convo-input', 'What should I keep?'); await app.mouseMove(2, 2); await sleep(600); },
  add: async (app) => { await feedback(app); await type(app, `${BIBLE} input`, 'The ferry runs at six.'); await rest(app, `${BIBLE} .wz-tutor-bible-add`); },
  'day-send': async (app) => { await feedback(app, { clock: '12:00' }); await type(app, '.wz-tutor-convo-input', 'What should I keep?'); await rest(app, '.wz-tutor-convo-send'); },
};
