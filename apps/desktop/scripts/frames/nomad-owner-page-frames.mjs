// nomad-owner-page-frames.mjs - frames of the owner's page IN THE APP (apps/desktop/src/owner/, F3), for the frames job (.github/workflows/frames.yml, "screens_file"). Never merged.
//   gh workflow run frames.yml --ref ci/actions-harness -f ref=<sha> -f themes=machina -f screens=owner-code,owner-this-week,owner-coming-back,owner-writing,owner-doors,owner-first-steps,owner-upkeep,owner-support -f widths=1366 -f screens_file=apps/desktop/scripts/frames/nomad-owner-page-frames.mjs
// The job's two tones are asked of the page as a light and a dark device. The page's own fetch is stood in for /api/owner/*: every number is MADE UP and nothing is sent anywhere.
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
const N = (value) => ({ kind: 'exact', value, of: null, text: String(value) });
const U = { kind: 'under5', value: null, of: null, text: 'under 5' };
const S = { kind: 'soon', value: null, of: null, text: 'not counted yet' };
const T = (...v) => v.map((x) => (x === null ? U : N(x)));
const BODIES = {
  this_week: { weekStart: '2027-01-11', weekEnd: '2027-01-17', countedOn: '2027-01-18',
    accounts: { open: N(34) },
    joined: { weeks: [{ start: '2026-12-28', cell: N(6) }, { start: '2027-01-04', cell: U }, { start: '2027-01-11', cell: N(7) }], thisWeek: N(7) },
    deleted: { count: U },
    wrote: { writers: N(21), trend: T(12, 14, 13, 17, 19, 21) },
    minutes: { total: N(1840), trend: T(900, 1120, 1080, 1430, 1610, 1840) },
    words: { total: N(61250), trend: T(30100, 38400, 36900, 47200, 52800, 61250) } },
  coming_back: { cohorts: [
    { start: '2026-11-01', joined: N(19), back: [N(11), N(9), N(6)] },
    { start: '2026-12-01', joined: N(24), back: [N(15), N(12), U] },
    { start: '2027-01-01', joined: N(13), back: [N(8), S, S] }] },
  writing: { weeks: [{ start: '2027-01-11', shape: 'three', bands: [{ label: '1 day', cell: N(7) }, { label: '2 to 3 days', cell: N(9) }, { label: '4 days or more', cell: N(5) }] },
      { start: '2027-01-04', shape: 'soon', bands: [] }],
    sitting: { value: N(23), trend: T(18, 19, 21, 20, 22, 23) }, words: { value: N(410), trend: T(330, 360, 350, 390, 400, 410) }, first: { value: N(41), trend: T(66, 61, 55, 52, 46, 41) } },
  doors: { weekStart: '2027-01-11', countedOn: '2027-01-18',
    doors: { group: 21, rows: [{ word: 'new:story', name: 'Story', cell: N(14) }, { word: 'new:poem', name: 'Poem', cell: N(6) }, { word: 'new:essay', name: 'Essay', cell: U }] },
    modes: { group: 21, rows: [{ word: 'mode:draft', name: 'Draft', cell: N(19) }, { word: 'mode:edit', name: 'Edit', cell: N(8) }, { word: 'mode:typewriter', name: 'Typewriter', cell: U }] },
    surfaces: { group: 21, rows: [{ word: 'page', name: 'Page', cell: N(20) }, { word: 'board', name: 'Board', cell: N(5) }, { word: 'journal', name: 'Journal', cell: U }] } },
  first_steps: { weekStart: '2027-01-11',
    steps: [{ step: 'started', cell: N(58), trend: T(31, 37, 42, 45, 51, 58) }, { step: 'reached', cell: N(33), trend: T(15, 19, 22, 26, 29, 33) }, { step: 'theme', cell: N(21), trend: T(9, 12, 14, 15, 18, 21) }],
    madeAccount: { cell: N(7), trend: T(null, 5, 6, null, 6, 7) } },
  upkeep: { asks: { day: '2027-01-17', asks: { asked: { cell: N(143), trend: T(88, 102, 97, 121, 118, 130, 143) }, stopped: { cell: N(6), trend: T(null, null, 5, 7, null, 5, 6) } } },
    storage: { day: '2027-01-17', files: { cell: N(212000000), trend: T(171000000, 178000000, 186000000, 193000000, 199000000, 205000000, 212000000) }, db: { cell: N(1800000000), trend: T(1500000000, 1560000000, 1600000000, 1660000000, 1710000000, 1750000000, 1800000000) } },
    copies: { madeOn: '2027-01-17', bytes: 1800000000, seen: true, seenOn: '2027-01-17', text: 'Made Jan 17, 1.8 GB. Seen on the other drive Jan 17.' } },
  support: { opened: [
    { at: '2027-01-18T16:04:31Z', who: 'owner', screen: 'support' },
    { at: '2027-01-18T16:04:09Z', who: 'owner', screen: 'first_steps' },
    { at: '2027-01-18T16:03:52Z', who: 'owner', screen: 'this_week' },
    { at: '2027-01-18T16:03:50Z', who: 'owner', screen: 'sign_in' },
    { at: '2027-01-12T03:41:12Z', who: 'owner', screen: 'upkeep' },
    { at: '2027-01-12T03:40:58Z', who: 'owner', screen: 'sign_in' }] },
};
const stub = (status) => `(() => {
  const bodies = ${J(BODIES)}; const status = ${status};
  const real = window.__realFetch || (window.__realFetch = window.fetch);
  window.fetch = async (u, o) => {
    const url = String(u && u.url ? u.url : u);
    if (!url.includes('/api/owner')) return real(u, o);
    const body = url === '/api/owner/lookup' ? { kind: 'found', madeOn: '2026-12-03', alpha: 'said yes', leftOut: false, state: 'open', lastSignedInOn: '2027-01-09' } : status === 200 ? bodies[url.replace('/api/owner/screen/', '')] : { error: 'code' };
    return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
  };
  return 1;
})()`;

const draw = (id) => async (app, ctx) => {
  const scheme = ctx.tone === 'light' ? 'light' : 'dark';
  await app.emulateMedia([{ name: 'prefers-color-scheme', value: scheme }]);
  await app.evalJs(`localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); history.replaceState(null, '', '/?reorg=1&owner=1#/'); 1`);
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival') && typeof window.wrizoFlushNow === 'function'", { label: 'the app with the switch', timeout: 30000 });
  await app.evalJs(stub(id === 'code' ? 401 : 200));
  await sleep(800);
  await app.evalJs("location.hash = '#/owner'; 1");
  await app.waitFor(id === 'code' ? "!!document.querySelector('input[data-owner-code]')" : "!!document.querySelector('[data-owner-screen=this_week]')", { label: `owner ${id}`, timeout: 20000 });
  if (id !== 'code' && id !== 'this_week') {
    await app.evalJs(`document.querySelector('[data-owner-go=${id}]').click(); 1`);
    await app.waitFor(`!!document.querySelector('[data-owner-screen=${id}]')`, { label: `owner ${id}`, timeout: 20000 });
  }
  await sleep(900);
  const seen = await app.evalJs(`(() => { const d = document.querySelector('[data-owner-door]'); const m = d.querySelector('.od-main') || d.querySelector('.owner-door-card'); const r = m.getBoundingClientRect();
    return { state: d.getAttribute('data-owner-door'), room: getComputedStyle(d).backgroundColor, size: [innerWidth, innerHeight], content: [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)], scroll: [m.scrollWidth, m.scrollHeight] }; })()`);
  console.log(`owner-${id}`, ctx.tone, JSON.stringify(seen));
  const room = scheme === 'dark' ? 'rgb(26, 29, 33)' : 'rgb(243, 243, 240)';
  if (seen.room !== room) throw new Error(`owner ${id} did not draw ${scheme}: ${seen.room}`);
};

const lookup = async (app, ctx) => {
  await draw('support')(app, ctx);
  await app.evalJs("document.querySelector('input[data-owner-email]').focus(); 1");
  await app.typeKeys('someone@example.test');
  await sleep(400);
  await app.evalJs("document.querySelector('[data-owner-look]').click(); 1");
  await app.waitFor("!!document.querySelector('[data-owner-answer]') && document.querySelector('[data-owner-answer]').innerText.includes('Dec 3')", { label: 'the found account', timeout: 10000 });
  await sleep(700);
  console.log('owner-lookup', ctx.tone, JSON.stringify(await app.evalJs("document.querySelector('[data-owner-answer]').innerText")));
};
const IDS = ['code', 'this_week', 'coming_back', 'writing', 'doors', 'first_steps', 'upkeep', 'support'];
export default { ...Object.fromEntries(IDS.map((id) => [`owner-${id.replace(/_/g, '-')}`, draw(id)])), 'owner-lookup': lookup };
