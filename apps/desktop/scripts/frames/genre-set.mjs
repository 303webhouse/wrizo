// A GENRE SET'S TAG (step 4 S4; answers presets-dec9-B7-genre-tag-per-plan.png). Machina behind ?plans=1; the tone picks the room (dark = night, light = day).
//   genre-tag    her two rows and the four "Mystery" rows, the tag above them, the eye's name out under the pointer
//   genre-away   the same with the set hidden
//   genre-removed after "Remove Set": her two rows, and "Mystery removed." with its Undo
//   genre-list   the Presets list with "Genre Sets" at its foot
//   gh workflow run frames.yml -R 303webhouse/wrizo --ref ci/actions-harness -f ref=<sha> -f themes=machina -f widths=1366 -f tones=dark,light \
//      -f screens_file=apps/desktop/scripts/frames/genre-set.mjs -f screens=genre-tag,genre-away,genre-removed,genre-list
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const q = (s) => JSON.stringify(s);
const HEIGHT = { 1366: 768, 1920: 1080 };
const click = async (app, sel, wait = 700) => { await app.evalJs(`document.querySelector(${q(sel)})?.click(); null`); await sleep(wait); };

async function plan(app, ctx, { load = true } = {}) {
  const width = ctx?.width || 1366, theme = ctx?.theme || 'machina';
  await app.emulateDpr(1, width, HEIGHT[width] || 768);
  await app.evalJs("localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); null");
  try { await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoTheme && !!window.wrizoPairing", { label: 'the seams', timeout: 30000 }); } catch { /* the frame shows what is there */ }
  await app.evalJs(`(() => { const W = window; W.wrizoTheme.set(${q(theme)});
    const row = (id, text, seq) => ({ id, kind: 'text', x: 0.05, y: 0.05 + seq * 0.12, w: 0.3, h: 0.1, z: seq + 1, text, seq });
    W.wrizoCreateJournalPage({ id: 'gsf-page', text: 'The tide went out farther than anyone in Corrow had seen it go, and it did not come back for three days.', createdAt: '2026-04-01T00:00:00.000Z', origin: 'loose', source: 'page' });
    W.wrizoCreateJournalPage({ id: 'gsf-plan', text: 'Tidebreak', createdAt: '2026-04-01T00:00:00.000Z', origin: 'loose', source: 'page', pageType: 'board', boxes: [row('f1', 'The Ordinary Tide', 0), row('f2', 'The Stone Road Appears', 1)] });
    W.wrizoPairing.pair('gsf-plan', 'gsf-page'); W.wrizoFlushNow(); localStorage.setItem('wrizo-mode-page-gsf-page', 'drafting'); history.replaceState(null, '', '/?reorg=1&plans=1#/page/gsf-page'); return true; })()`);
  await app.reload();
  try { await app.waitFor("!!document.querySelector('.wz-tutor-grip')", { label: 'the Page', timeout: 20000 }); } catch { /* the frame shows what is there */ }
  try { await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 }); } catch { /* the frame shows what is there */ }
  await sleep(1000);
  await app.evalJs(`document.documentElement.setAttribute('data-room', ${q(ctx?.tone === 'light' ? 'light' : 'dark')}); null`);
  await click(app, '.wz-tutor-grip', 800);
  await click(app, '#wz-tutor-tab-plan', 700);
  await click(app, '[data-back-plan] [data-plan-presets]', 600);
  if (load) { await click(app, '[data-plan-preset="mystery"]', 900); await click(app, '[data-meet-go]', 1200); }
}

export default {
  'genre-tag': async (app, ctx) => {
    await plan(app, ctx);
    const at = await app.evalJs("(() => { const r = document.querySelector('[data-plan-set-eye]')?.getBoundingClientRect(); return r ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : null; })()");
    if (at) { await app.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: at.x, y: at.y }); await sleep(500); }
  },
  'genre-away': async (app, ctx) => { await plan(app, ctx); await click(app, '[data-plan-set-eye]', 800); },
  'genre-removed': async (app, ctx) => {
    await plan(app, ctx);
    await click(app, '[data-plan-set-x]', 1200);
    await app.evalJs("document.querySelector('[data-back-plan] [data-graft-undo]')?.scrollIntoView({ block: 'nearest' }); null");
    await sleep(400);
  },
  'genre-list': async (app, ctx) => {
    await plan(app, ctx, { load: false });
    await app.evalJs("document.querySelector('[data-plan-preset=\"mystery\"]')?.scrollIntoView({ block: 'center' }); null");
    await sleep(500);
  },
};
