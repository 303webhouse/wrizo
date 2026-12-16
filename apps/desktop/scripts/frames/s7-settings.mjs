// TRUST S7a, S7c and S7d: THE SETTINGS ROWS, as frames (Fable, Dec 14, 3:39 pm: "send me a frame of each from the real build before any turn-on; their words are proposed until Nick has seen them").
//   gh workflow run frames.yml --ref ci/actions-harness -f ref=<branch> -f screens=s7-switch-off,s7-switch-on,s7-staff-list,s7-staff-empty,s7-send-copy,s7-send-copy-sent -f themes=plateau -f tones=light,dark -f screens_file=apps/desktop/scripts/frames/s7-settings.mjs
// The routes are OFF in the shipped server (a 404), so the rows are hidden; a frame stands them up the way the harness does (store/totalsOut.ts and store/staffActions.ts keep a window door): window.fetch answers the two reads with a stand-in server, then the writer is signed in to the stores.
// The words are the proposed ones from the lexicon, drawn by the real Settings panel, in the real build. A frame is a LOOK (a PNG a person reads), never a verdict: it writes no assertion.
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const q = (s) => JSON.stringify(s);

const STAFF = [{ day: '2026-12-09', what: 'account_restored', why: 'restored at your request' }, { day: '2026-12-01', what: 'password_set', why: 'password set at your request' }];

async function open(app, room, { out, items, copy = false, press = false }) {
  await app.evalJs(`(() => { const W = window; W.wrizoCreateJournalPage({ id: 's7-1', text: 'The harbour was quiet when she arrived. Nobody met her at the quay.', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'loose' }); W.wrizoFlushNow(); return true; })()`);
  await sleep(400);
  await app.evalJs(`localStorage.setItem('wrizo-theme', 'plateau'); history.replaceState(null, '', '/?reorg=1&reorglift=plateau.rail&arbor2room=${room}#/page/s7-1'); null`);
  await app.reload();
  await app.waitFor("!!document.querySelector('[data-reorg-rail]') && !!document.querySelector('.forward-only-editor')", { label: 'the reorg rail in Arbor', timeout: 20000 }).catch(() => {});
  await sleep(1200);
  // a stand-in server for the two reads, then the stores read it
  await app.evalJs(`(() => {
    const real = window.fetch.bind(window);
    window.fetch = (url, init) => {
      const u = String(url);
      if (u === '/api/totals-out') return Promise.resolve(new Response(JSON.stringify({ out: ${out ? 'true' : 'false'} }), { status: 200, headers: { 'Content-Type': 'application/json' } }));
      if (u === '/api/staff-actions') return Promise.resolve(new Response(JSON.stringify({ items: ${q(items)} }), { status: 200, headers: { 'Content-Type': 'application/json' } }));
      if (u === '/api/support-copy') return Promise.resolve(init && init.method === 'POST' ? new Response(null, { status: 204 }) : new Response(JSON.stringify({ left: 5 }), { status: 200, headers: { 'Content-Type': 'application/json' } }));
      return real(url, init);
    };
    window.wrizoTotalsOut && window.wrizoTotalsOut.signIn('frame-writer');
    window.wrizoStaffActions && window.wrizoStaffActions.signIn('frame-writer');
    ${copy ? "window.wrizoSupportCopy && window.wrizoSupportCopy.signIn('frame-writer');" : ''}
    return true;
  })()`);
  await sleep(600);
  await app.evalJs(`document.querySelector('[data-reorg-rail] [data-category="settings"]')?.click(); null`);
  await sleep(1000);
  if (press) { await app.evalJs("document.querySelector('[data-support-copy]')?.click(); null"); await sleep(700); }
  await app.evalJs("(() => { const el = document.querySelector('[data-totals-out], [data-staff-actions], [data-support-copy]'); if (el && el.scrollIntoView) el.scrollIntoView({ block: 'center' }); return null; })()");
  await sleep(500);
}
const setRoom = async (app, tone) => { await app.evalJs(`document.documentElement.setAttribute('data-room', ${q(tone === 'dark' ? 'dark' : 'light')}); null`); await sleep(900); };
const SCREENS = {
  's7-switch-off': (app, ctx) => open(app, ctx && ctx.tone === 'dark' ? 'dark' : 'light', { out: false, items: [] }),
  's7-switch-on': (app, ctx) => open(app, ctx && ctx.tone === 'dark' ? 'dark' : 'light', { out: true, items: [] }),
  's7-staff-list': (app, ctx) => open(app, ctx && ctx.tone === 'dark' ? 'dark' : 'light', { out: false, items: STAFF }),
  's7-send-copy': (app, ctx) => open(app, ctx && ctx.tone === 'dark' ? 'dark' : 'light', { out: false, items: [], copy: true }),
  's7-send-copy-sent': (app, ctx) => open(app, ctx && ctx.tone === 'dark' ? 'dark' : 'light', { out: false, items: [], copy: true, press: true }),
  's7-staff-empty': (app, ctx) => open(app, ctx && ctx.tone === 'dark' ? 'dark' : 'light', { out: false, items: [] }),
};
export default Object.fromEntries(Object.entries(SCREENS).map(([name, fn]) => [name, async (app, ctx) => { await fn(app, ctx); await setRoom(app, ctx && ctx.tone); }]));
