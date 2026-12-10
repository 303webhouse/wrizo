// A PRESET MEETS A PLAN, as frames (FIX, Dec 9; step 4 S3, behind ?plans=1, Machina). Against mockup B6 (F:\wrizo-work\wrizors-dec6-presets\), 1366 wide, Machina night:
//   b6-asks        a Plan with nine rows takes the Hero's Journey: the box, Add to This Plan chosen
//   b6-replace     the same box with Replace chosen
//   b6-replaced    after Replace: the preset's rows, and the one Undo line
//   gh workflow run frames.yml --ref ci/actions-harness -f ref=<sha> -f themes=machina -f widths=1366 -f tones=dark \
//      -f screens_file=apps/desktop/scripts/frames/plan-meets.mjs -f screens=b6-asks,b6-replace,b6-replaced
// A frame is a LOOK (a PNG a person reads), never a verdict. Seeded through the app's own seams; each screen takes its own Page, so one never wears the last one's act.
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const q = (s) => JSON.stringify(s);
const ROWS = ['The Ordinary Tide', 'The Road Appears', 'Ilse Walks Out', 'The Warden Calls Them Home', 'The Crown Under the Sea Floor', 'The Drowned Gate', 'A Bargain With the Warden', 'The Night The Crown Wakes', 'The Return of the Water'];

const click = async (app, sel, ms = 700) => { await app.evalJs(`document.querySelector(${q(sel)})?.click(); null`); await sleep(ms); };
async function open(app, key) {
  await app.evalJs("localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); null");
  await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoPairing && !!window.wrizoTheme", { label: 'the seams', timeout: 30000 }).catch(() => {});
  const id = `mf-${key}`;
  await app.evalJs(`(() => { const W = window; const at = '2026-04-01T00:00:00.000Z';
    if ((JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]')).some((e) => e.id === ${q(id)})) return;
    W.wrizoCreateJournalPage({ id: ${q(id)}, text: 'The tide went out farther than anyone in Corrow had seen it go, and it did not come back for three days.', createdAt: at, source: 'page', origin: 'loose' });
    W.wrizoCreateJournalPage({ id: ${q(id)} + '-plan', text: 'Tidebreak · Three Acts', createdAt: at, source: 'page', origin: 'loose', pageType: 'board',
      boxes: ${q(ROWS)}.map((text, i) => ({ id: ${q(id)} + '-' + i, kind: 'text', x: 0.05, y: 0.04 + i * 0.09, w: 0.3, h: 0.08, z: i + 1, text, seq: i })) });
    W.wrizoPairing.pair(${q(id)} + '-plan', ${q(id)}); W.wrizoFlushNow(); })()`);
  await app.evalJs(`window.wrizoTheme.set('machina'); localStorage.setItem('wrizo-mode-page-${id}', 'drafting'); window.wrizoFlushNow && window.wrizoFlushNow()`);
  await app.evalJs(`history.replaceState(null, '', '/?reorg=1&plans=1#/page/${id}')`);
  await app.reload();
  await app.waitFor("!!document.querySelector('.forward-only-editor') && !!document.querySelector('.wz-tutor-grip')", { label: 'the page', timeout: 20000 }).catch(() => {});
  await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 }).catch(() => {});
  await sleep(1000);
  if (!(await app.evalJs("document.querySelector('.wz-tutor-panel')?.getAttribute('data-open') === 'true'"))) await click(app, '.wz-tutor-grip', 900);
  await click(app, '#wz-tutor-tab-plan', 900);
  await app.evalJs("document.documentElement.setAttribute('data-room', 'dark'); null");
  await click(app, '[data-plan-presets]', 500);
  await click(app, '[data-plan-preset="hero"]', 900);
}

export default {
  'b6-asks': async (app) => { await open(app, 'asks'); },
  'b6-replace': async (app) => { await open(app, 'replace'); await click(app, '[data-meet="replace"]', 600); },
  'b6-replaced': async (app) => { await open(app, 'replaced'); await click(app, '[data-meet="replace"]', 400); await click(app, '[data-meet-go]', 1000); },
};
