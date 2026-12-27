// OPENING-DRESSED-DEC26 (Fable, Dec 26; src/firstLook.ts, src/store/ground.ts, index.html). By day Machina and Nomad opened white, brown, black, then light, and the letters changed face behind the splash. Now:
//   OD1  from the first frame the window is the colour of the splash she is about to see: four looks, her room by day and by night
//   OD2  the clock decides where she has picked nothing, by each look's own hours, and her pick beats the clock
//   OD3  when the splash is first drawn the look is on it: its own marks on the window, and every face its first screen is set in
//   OD4  the colour is lifted once the splash stands, never before
//   OD5  no face comes after that but the plain one her pages are counted in: nothing on her Page is laid out again
//   OD6  over the desert one line stands and stays ("Gathering your pages…"); Arbor's lines still go round
//   OD7  a look's sheet that never comes does not hold the app: it draws within a few seconds, dressed as it comes
//   OD8  the open drawer's edge is measured first and written after (Machina, Arbor): no measure of it stands between two writes on the window
//   OD9  the hidden copy her pages are counted in is out of every restyle, and the count is the one it gives in the open
// Run: node scripts/harness/opening-dressed-dec26.mjs   (from apps/desktop, built)
// the app as it ships: every look as drawn, its own clock, its moving splash
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_FLOURISH: '1', WS_ROOM: 'clock', WS_INTAKE: '0' });
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${got === undefined ? '' : `  ${J(got)?.slice(0, 1300)}`}`); };
// PARKED (VISUAL-B, Dec 26; Nick's yes, 6:52 pm: Arbor in its own serif, and an open door a green outline with nothing behind it). As it stood:
//> const LOOKS = { machina: ["500 13px 'IBM Plex Mono'", "400 13px 'IBM Plex Sans'", "400 16px 'Source Sans 3 Variable'"], plateau: ["500 13px 'Alegreya Sans'", "400 16px 'EB Garamond Variable'"], flux: ["600 13px 'Rajdhani'", "500 13px 'Chakra Petch'"], nomad: ["400 16px 'Figtree Variable'"] };
const LOOKS = { machina: ["500 13px 'IBM Plex Mono'", "400 13px 'IBM Plex Sans'", "400 16px 'Source Sans 3 Variable'"], plateau: ["400 13px 'Arbor Garamond'", "400 16px 'EB Garamond Variable'"], flux: ["600 13px 'Rajdhani'", "500 13px 'Chakra Petch'"], nomad: ["400 16px 'Figtree Variable'"] };
const MARK = { machina: 'data-machina2', plateau: 'data-arbor2', flux: 'data-flux3', nomad: 'data-nomad' };
const RECORDER = `(() => { const R = window.__od = { ground: null, splash: null, lift: null, after: [], faces: ${J(LOOKS)} }; const now = () => Math.round(performance.now());
  const look = () => { const g = document.getElementById('wz-ground'), r = document.documentElement, s = document.querySelector('.wz-splash');
    if (g && !R.ground) R.ground = { at: now(), hex: (/background:(#[0-9A-Fa-f]{6})/.exec(g.textContent) || [])[1] || null };
    if (!g && R.ground && R.lift === null) R.lift = now();
    if (s && !R.splash) { const v = s.querySelector('.wz-splash-veil'), t = r.getAttribute('data-theme'), c = (getComputedStyle(v).backgroundColor.match(/[\\d.]+/g) || []).slice(0, 3).map(Number);
      R.splash = { at: now(), veil: '#' + c.map((n) => n.toString(16).padStart(2, '0')).join('').toUpperCase(), look: t, marks: [...r.attributes].map((a) => a.name), out: (R.faces[t] || []).filter((f) => !document.fonts.check(f)) }; } };
  new MutationObserver(look).observe(document, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
  document.fonts.addEventListener('loadingdone', (e) => { if (R.splash) R.after.push(...[...e.fontfaces].map((f) => f.family.replace(/['"]/g, '') + ' ' + f.weight)); }); })()`;

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const soft = async (e, label, timeout = 15000) => { try { await app.waitFor(e, { label, timeout }); return true; } catch { return false; } };
    await app.emulateDpr(1, 1366, 768);
    await app.goto('/');
    const seed = (look, room, hold = '50') => ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-first-run-done', '1'); localStorage.setItem('wrizo-intake', '0'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version', '9'); localStorage.setItem('wrizo-nomad-tour-seen', '1'); localStorage.setItem('wrizo-nomad', '1'); localStorage.setItem('wrizo-theme', ${J(look)}); ${hold ? `localStorage.setItem('wrizo-splash-hold', ${J(hold)});` : ''} ${room ? `localStorage.setItem('wrizo-reorg-prefs', ${J(J({ room: { value: room, at: '2026-12-26T00:00:00.000Z' } }))});` : ''} null`);
    const { identifier } = await app.cdp('Page.addScriptToEvaluateOnNewDocument', { source: RECORDER });
    const open = async (look, room, hold) => { await seed(look, room, hold); await app.reload(); await soft('!!window.__od?.splash', `the splash in ${look}`); return ev('window.__od'); };

    // (each look once first, so its files are on this device: a cold start may well pass LOOK_WAIT, and OD7 is about that)
    for (const look of Object.keys(LOOKS)) { await open(look, 'light'); await sleep(2500); }
    const colours = [], undressed = [], early = [], late = [];
    for (const look of Object.keys(LOOKS)) for (const room of ['light', 'dark']) {
      let o = await open(look, room); const at = `${look} ${room}`;
      if (o?.splash?.out.length) { console.log(`(${at}: the files came after the wait's limit, ${o.splash.at} ms; opened once more)`); await sleep(2500); o = await open(look, room); }   // (a busy machine; OD7 is about the limit itself)
      if (!o?.ground || !o.splash || o.ground.hex?.toUpperCase() !== o.splash.veil) colours.push([at, o?.ground?.hex, o?.splash?.veil]);
      if (!o?.splash?.marks.includes(MARK[look]) || o.splash.out.length) undressed.push([at, o?.splash?.marks.includes(MARK[look]), o?.splash?.out]);
      await soft('window.__od.lift !== null', 'the colour lifted', 6000); await sleep(1500);
      const l = await ev('window.__od'); if (l.lift === null || l.lift < l.splash.at) early.push([at, l.lift, l.splash.at]);
      const more = l.after.filter((f) => !/^Tinos/.test(f)); if (more.length) late.push([at, more]);
    }
    ok('OD1 from the first frame the window is the colour of the splash to come: four looks, her room by day and by night', !colours.length, { colours });

    const hour = new Date().getUTCHours(), zone = (want) => { const d = ((want - hour + 36) % 24) - 12; return `Etc/GMT${d === 0 ? '' : d > 0 ? `-${d}` : `+${-d}`}`; };
    const read = {};
    for (const [name, look, want, room] of [['machina 10', 'machina', 10, null], ['machina 22', 'machina', 22, null], ['nomad 6', 'nomad', 6, null], ['machina 6', 'machina', 6, null], ['nomad 22, Day picked', 'nomad', 22, 'light'], ['machina 10, Night picked', 'machina', 10, 'dark']]) {
      await app.cdp('Emulation.setTimezoneOverride', { timezoneId: zone(want) }); const o = await open(look, room); read[name] = [o?.ground?.hex, o?.splash?.veil];
      await soft('window.__od.lift !== null', 'the colour lifted', 6000); await sleep(900);   // (the app still starting may write its own picks over the next seed)
    }
    await app.cdp('Emulation.setTimezoneOverride', { timezoneId: '' });
    const is = (n, hex) => read[n]?.[0] === hex && read[n][1] === hex;
    ok('OD2 the clock decides where nothing is picked, by each look\'s own hours; her pick beats it', is('machina 10', '#E6E8EA') && is('machina 22', '#151719') && is('nomad 6', '#F5F4E6') && is('machina 6', '#151719') && is('nomad 22, Day picked', '#F5F4E6') && is('machina 10, Night picked', '#151719'), read);
    ok('OD3 when the splash is first drawn the look is on it, its marks and its faces', !undressed.length, { undressed });
    ok('OD4 the colour is lifted once the splash stands, never before', !early.length, { early });
    ok('OD5 no face comes after that but the plain one her pages are counted in', !late.length, { late });

    const line = async (look) => { await open(look, 'light', null); await soft("!!document.querySelector('.wz-splash-loading-text')", 'the line', 6000); await ev("document.querySelector('.wz-splash-loading-text').__same = 1; null"); const said = []; for (let i = 0; i < 3; i += 1) { said.push(await ev("(() => { const e = document.querySelector('.wz-splash-loading-text'); return e ? [e.textContent, e.__same === 1] : null; })()")); await sleep(1450); } return said; };
    const desert = await line('nomad'), garden = await line('plateau');
    ok('OD6 over the desert one line stands and stays; Arbor\'s go round', desert.every((x) => x?.[0] === 'Gathering your pages…' && x[1]) && new Set(garden.map((x) => x?.[0])).size > 1, { desert, garden });

    await app.cdp('Fetch.enable', { patterns: [{ urlPattern: '*sheets-*' }] });
    const kept = await open('machina', 'light');
    await app.cdp('Fetch.disable');
    ok('OD7 a look\'s sheet that never comes does not hold the app', kept?.splash?.at > 1400 && kept.splash.at < 6500, { at: kept?.splash?.at });

    const edge = {};
    for (const look of ['machina', 'plateau']) {
      await open(look, 'light'); await ev("(() => { const W = window; W.wrizoCreateJournalPage({ id: 'od-1', text: 'The tide was late.', pageType: 'manuscript', origin: 'loose', source: 'page', createdAt: '2026-04-01T00:00:00.000Z' }); localStorage.setItem('wrizo-mode-page-od-1', 'drafting'); W.wrizoFlushNow(); location.hash = '#/page/od-1'; return null; })()");
      await soft("!!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", 'the Page', 20000); await sleep(1200); await ev("window.wrizoOpenMenuAt('feedback'); null"); await sleep(1200);
      edge[look] = await ev(`(async () => { const p = document.querySelector('.wz-tutor-panel'), root = document.documentElement; if (!p) return null; const log = [], own = (e) => e === p || e === document.querySelector('.wz-sliver-panel'); let just = false;   // just: the window was written in this very step
        const P = HTMLElement.prototype, D = Object.getOwnPropertyDescriptor(P, 'offsetWidth'), S = CSSStyleDeclaration.prototype.setProperty;
        Object.defineProperty(P, 'offsetWidth', { configurable: true, get() { if (own(this)) log.push(just ? 'read between' : 'read'); return D.get.call(this); } });
        CSSStyleDeclaration.prototype.setProperty = function (n, ...a) { if (this === root.style && /-drawer-r$/.test(n)) { log.push('WRITE'); just = true; queueMicrotask(() => { just = false; }); } return S.call(this, n, ...a); };
        p.style.setProperty('width', (p.clientWidth - 24) + 'px', 'important'); await new Promise((r) => setTimeout(r, 500)); p.style.removeProperty('width'); await new Promise((r) => setTimeout(r, 500));
        Object.defineProperty(P, 'offsetWidth', D); CSSStyleDeclaration.prototype.setProperty = S; return log; })()`);
    }
    ok('OD8 the open drawer\'s edge is measured first and written after, in Machina and Arbor', Object.values(edge).every((l) => l && l.includes('WRITE') && !l.includes('read between')), edge);

    await open('machina', 'light');
    await ev("(() => { const W = window, s = 'The water had been in the kitchen before it was in the street, and nobody had counted it. '; W.wrizoCreateJournalPage({ id: 'od-long', text: Array.from({ length: 160 }, () => s + s + s).join('\\n\\n'), pageType: 'manuscript', origin: 'loose', source: 'page', createdAt: '2026-04-01T00:00:00.000Z' }); localStorage.setItem('wrizo-mode-page-od-long', 'drafting'); W.wrizoFlushNow(); location.hash = '#/page/od-long'; return null; })()");
    await soft("/of \\d\\d/.test(document.querySelector('.wz-pagecount')?.textContent || '')", 'the count', 25000);
    const copy = await ev(`(() => { const e = document.querySelector('.wz-letter-measure'); if (!e) return null; const host = [...e.querySelectorAll('*')].filter((x) => x.className === 'forward-only-editor' || /forward-only-editor(\\s|$)/.test(x.className)).pop() || e; const h = () => Math.round(host.getBoundingClientRect().height); const hid = h(), was = e.style.contentVisibility; e.style.contentVisibility = 'visible'; const open = h(); e.style.contentVisibility = was; return { was, hid, open, said: document.querySelector('.wz-pagecount').textContent }; })()`);
    ok('OD9 the hidden copy her pages are counted in is out of every restyle, and lies as it does in the open', copy?.was === 'hidden' && copy.hid > 5000 && copy.hid === copy.open && /of \d\d/.test(copy.said), copy);
    await app.cdp('Page.removeScriptToEvaluateOnNewDocument', { identifier });
  }, { label: 'opening-dressed-dec26' });
} catch (e) { ok('the run held', false, String(e).slice(0, 300)); }
console.log(`\nOPENING-DRESSED-DEC26 VERIFY: ${fails ? `FAIL - ${fails}/${count} failed` : `PASS (${count} checks)`}`);
process.exit(fails ? 1 : 0);
