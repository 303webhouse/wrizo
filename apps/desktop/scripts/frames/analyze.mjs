// ANALYZE MY PROJECT, THE FIRST SLICE, as frames (FIX, Dec 10). Machina. A frame is a LOOK, never a verdict. Seeded through the app's own seams.
//   locked-<w>     the card in Feedback and the drawer at Level 1: the last three levels locked in Draft
//   structure-<w>  Structure: the four counts, the two questions, her question typed, go to
//   noai-<w>       the same with No AI on
//   gh workflow run frames.yml --ref ci/actions-harness -f ref=<sha> -f themes=machina -f widths=1366 -f tones=dark,light -f screens_file=apps/desktop/scripts/frames/analyze.mjs -f screens=locked-1366,structure-1366,noai-1366,structure-1100
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const q = (s) => JSON.stringify(s);
const click = async (app, sel, ms = 700) => { await app.evalJs(`document.querySelector(${q(sel)})?.click(); null`); await sleep(ms); };

async function seed(app, key) {
  await app.evalJs("localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); null");
  await app.waitFor("typeof window.wrizoParts === 'object' && typeof window.wrizoCreateBinder === 'function' && !!window.wrizoPairing && !!window.wrizoTheme", { label: 'the seams', timeout: 30000 }).catch(() => {});
  return app.evalJs(`(() => {
    const W = window, P = W.wrizoParts, k = ${q(key)}; const had = localStorage.getItem('an-' + k); if (had) return had;
    const drawer = W.wrizoCreateDrawer('Salt Crown ' + k).id;
    const doc = W.wrizoCreateBinder('Tidebreak', 'book', drawer).id;
    const names = ['Chapter 1 · Low Water', 'Chapter 2 · The Stone Road', 'Chapter 3 · The Warden', 'Chapter 4 · What the Warden Said', 'Chapter 5 · The Bargain'];
    const parts = names.map((n, i) => { const id = P.newPart(doc); W.wrizoPatchEntry(id, { text: i < 4 ? 'The tide went out farther than anyone in Corrow had seen it go.' : '' }); P.renamePart(id, n); return id; });
    const row = (id, text, seq) => ({ id, kind: 'text', x: 0.05, y: 0.04 + seq * 0.07, w: 0.3, h: 0.06, z: seq + 1, text, seq });
    const plan = 'an-plan-' + k;
    W.wrizoCreateJournalPage({ id: plan, text: 'Tidebreak · Three Acts', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'loose', pageType: 'board',
      boxes: ['The Ordinary Tide', 'The Road Appears', 'Ilse Walks Out Past the Posts', 'The Warden Calls Them Home', 'Act Two', 'The Drowned Gate', 'A Bargain With the Warden'].map((t, i) => row(plan + '-' + i, t, i)) });
    W.wrizoPairing.pair(plan, parts[0]);
    [0, 1, 2, 4].forEach((r, i) => W.wrizoAddPageLink(plan, { aBoxId: plan + '-' + r, bEntryId: parts[i === 3 ? 4 : i] }));
    localStorage.setItem('an-' + k, parts[0]);
    W.wrizoFlushNow();
    return parts[0];
  })()`);
}

async function open(app, width, key, noAi, tone) {
  await app.emulateDpr(1, width, 768);
  const id = await seed(app, key);
  await app.evalJs(`window.wrizoTheme.set('machina'); localStorage.setItem('wrizo-mode-page-${id}', 'drafting'); window.wrizoFlushNow && window.wrizoFlushNow()`);
  await app.evalJs(`history.replaceState(null, '', '/?reorg=1&plans=1#/page/${id}')`);
  await app.reload();
  await app.waitFor("!!document.querySelector('.forward-only-editor') && !!document.querySelector('.wz-tutor-grip') && !!window.wrizoPrefs", { label: 'the page', timeout: 20000 }).catch(() => {});
  await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 }).catch(() => {});
  await app.evalJs(`window.wrizoPrefs.set('noAi', { on: ${noAi} }); null`);
  await sleep(1000);
  if (!(await app.evalJs("document.querySelector('.wz-tutor-panel')?.getAttribute('data-open') === 'true'"))) await click(app, '.wz-tutor-grip', 900);
  await click(app, '#wz-tutor-tab-tutor', 700);
  // night in the dark tone, day in the light one
  await app.evalJs(`document.documentElement.setAttribute('data-room', '${tone === 'light' ? 'light' : 'dark'}'); null`);
  await sleep(600);
  await click(app, '[data-analyze-card]', 900);
}
const type = async (app, text) => { await app.evalJs("document.querySelector('[data-an-field]')?.focus(); null"); await app.cdp('Input.insertText', { text }); await sleep(300); };
const say = async (app, name) => { console.log(`AN ${name} ${JSON.stringify(await app.evalJs(`(() => { const d = document.querySelector('[data-analyze]'); if (!d) return null; const r = d.getBoundingClientRect(); const s = d.querySelector('.wz-an-scroll'); const wide = [...d.querySelectorAll('button, span, b, li')].filter((e) => e.scrollWidth > e.clientWidth + 1 && e.clientWidth > 0).map((e) => e.textContent.trim().slice(0, 30)); return { win: innerWidth, drawer: [r.left, r.top, r.width, r.height].map(Math.round), below: s.scrollHeight - s.clientHeight, cut: wide }; })()`))}`); };

const screens = {};
for (const w of [1100, 1366]) {
  const go = async (app, ctx, name, noAi, then) => { const k = name + '-' + w + '-' + ctx.tone; await open(app, w, k, noAi, ctx.tone); await then(); await say(app, k + ' room=' + (await app.evalJs("document.documentElement.getAttribute('data-machina2-room')"))); };
  // locked-: Level 1 in Draft, the last three levels locked and the line that says so
  screens['locked-' + w] = (app, ctx) => go(app, ctx, 'locked', false, async () => {});
  screens['structure-' + w] = (app, ctx) => go(app, ctx, 'structure', false, async () => { await click(app, '[data-an-level="structure"]', 700); await type(app, 'Does the middle sag?'); });
  screens['noai-' + w] = (app, ctx) => go(app, ctx, 'noai', true, async () => { await click(app, '[data-an-level="structure"]', 700); await type(app, 'Is the bargain too early?'); });
}
export default screens;
