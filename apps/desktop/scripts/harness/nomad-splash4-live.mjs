// nomad-splash4-live.mjs - NOMAD'S SPLASH "Braid" v4 AS HER FRONT DOOR (Fable's orders, Dec 5 3:07 pm; the drawing itself is held by nomad-s5b.mjs and nomad-s5b-live.mjs).
//   H1  when the splash leaves, its drawing stays on the front door in the same box, in place of the plain front door
//   H2  start writing and resume writing can be seen and reached by a real pointer, and are tall enough to press
//   H3  a door wears no colour of its own until the pointer is on it
//   H4  pressing Write opens a new page
//   H5  pressing Sign in opens the sign-in panel, the finished picture behind it with no doors
//   H6  Tab reaches Write, then Sign in; the door with the keyboard shows it; Enter presses it
//   H7  a key during the splash goes straight to the finished front door
//   H8  Enter during the splash writes
//   H9  by day the doors wear the day's inks
//   H10 reduced motion: the finished front door
//   H11 another theme, and a device that never asked for Nomad, keep their own front door
//   H12 over a page the splash draws no doors
//   H13 signed in, the second door says Open, and pressing it leaves the front door
//   H14 the doors' words are set in the app's own Figtree
//   H15 behind the sign-in panel the picture stands on its own ground, by day and by night
//   H16 the doors are stacked to the right of the mark, left-aligned (Nick's D2, Dec 6)
//   (Dec 9, "Braid" v5.1: the doors are two glyphs side by side, their names in a small box under each; H2, H3, H6, H9, H13 and H16 are parked beside their successors, and H17 and H18 are new)
//   H17 a door's name shows in a small box under its glyph on hover and on Tab, and not otherwise
//   H18 on a 390 px phone each door's press area is 44 px or more, the two apart, its words readable, and a press opens the sign-in panel
//   (Dec 10, Nick: the glyphs are 22 px on a phone)
//   H19 on a phone (390 and 320 wide) the wider glyph is 22 px, the two apart, clear of the mark, each inside its press area and above its name box
//   H20 on a wide screen the glyphs are drawn as the page draws them, not grown
//   (Dec 10, Fable: at 320 the name box showed no bottom line)
//   H21 on a phone (390 and 320 wide) each name box ends a screen px or more inside the picture, so its bottom line is drawn
// Run: node scripts/harness/nomad-splash4-live.mjs   (from apps/desktop, dist-web built; a box turn on the box, or the harness job on Actions)
import { withHarness } from '../runtime-verify.mjs';

process.env.WS_REORG = '1';   // the look she has: without it the harness opens the old one (Fable, Dec 22, 9:19 pm: every check of Nomad's)

process.env.WS_FLOURISH = '1';   // the moving splash is a flourish; the driver pins flourishes off unless a file asks
process.env.WS_ANON = '1';       // signed out, as a visitor meets her (the double signs every boot in otherwise); H13 signs in
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail });
// PARKED (Dec 10: H19 and H20), verbatim:
//   const TOTAL = 18;
// PARKED (Dec 10: H21), verbatim:
//   const TOTAL = 20;
const TOTAL = 21;
// the two glyphs as the screen shows them, with the mark, each one's press area and name box
const GLYPHS = `(() => {
  const svg = document.querySelector('.nomad-front svg.wz-nomad-splash'); if (!svg) return null;
  const r = (e) => e.getBoundingClientRect(), one = (v) => Math.round(v * 10) / 10;
  const doors = [...svg.querySelectorAll('[data-nomad-door]')].map((d) => {
    const drawing = d.querySelector('.dg > g'), g = r(drawing), hit = r(d.querySelector('.hit')), tip = r(d.querySelector('.tip rect'));
    return { l: one(g.left), r: one(g.right), w: one(g.width), inHit: g.left >= hit.left - 0.5 && g.right <= hit.right + 0.5 && g.top >= hit.top && g.bottom <= hit.bottom, overBox: one(tip.top - g.bottom), how: drawing.getAttribute('transform') };
  });
  return { vw: innerWidth, picture: one(r(svg).width), mark: one(r(svg.querySelector('.mark')).right), doors };
})()`;

const FRONT = `(() => {
  const front = document.querySelector('.wz-arrival .nomad-front'); const art = front && front.querySelector('.wz-nomad-splash');
  const box = (e) => { if (!e) return null; const r = e.getBoundingClientRect(); return { l: Math.round(r.left), t: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height) }; };
  const seen = (e) => { if (!e) return false; const s = getComputedStyle(e); const r = e.getBoundingClientRect(); return s.visibility !== 'hidden' && s.display !== 'none' && r.width > 0 && r.height > 0; };
  const doors = art ? [...art.querySelectorAll('[data-nomad-door]')].map((d) => {
    const r = d.querySelector('.hit').getBoundingClientRect(); const x = r.left + r.width / 2, y = r.top + r.height / 2; const top = document.elementFromPoint(x, y);
    const g = getComputedStyle(d.querySelector('.dg')), t = getComputedStyle(d.querySelector('text'));
    return { id: d.getAttribute('data-nomad-door'), word: d.querySelector('text').textContent.replace(/\\u00a0/g, ' '), x: Math.round(x), y: Math.round(y), h: Math.round(r.height), l: Math.round(r.left), t: Math.round(r.top), w: Math.round(r.width), reached: !!top && d.contains(top),
      ink: g.stroke, word_ink: t.fill, shown: Number(g.opacity), button: !!d.querySelector('button.hit'), focused: d.contains(document.activeElement),
      // the glyph as drawn, and the small box with the door's name (the words' size as the screen shows them)
      glyph: box(d.querySelector('.dg')), tip: d.querySelector('.tip') ? Number(getComputedStyle(d.querySelector('.tip')).opacity) : -1, plate: box(d.querySelector('.tip rect')),
      px: Math.round(parseFloat(t.fontSize) * (art.getBoundingClientRect().width / art.viewBox.baseVal.width) * 10) / 10 };
  }) : [];
  return { theme: document.documentElement.getAttribute('data-theme'), room: document.documentElement.getAttribute('data-nomad-room'), splash: !!document.querySelector('.wz-splash'), front: seen(front), art: box(art), doors,
    plain: seen(document.querySelector('.wz-arrival .wz-hero')), write: seen(document.querySelector('.wz-arrival .wz-arrival-write')), hash: location.hash };
})()`;

process.env.WS_INTAKE = '0';   // FIX, Dec 16: the first-time intake is on for everyone. This file reads the two glyph doors, at phone widths too, and Write opening a Page: its device holds the way back, ?intake=0. The first-time doors are read by intake-on-dec16.mjs.
await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const soft = async (expr, timeout = 15000) => { try { await app.waitFor(expr, { label: expr.slice(0, 60), timeout }); return true; } catch { return false; } };
  const part = async (name, fn) => { try { await fn(); } catch (e) { ok(`${name}: threw`, false, String((e && e.message) || e).slice(0, 220)); } };
  const motion = (reduced) => app.cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: reduced ? 'reduce' : 'no-preference' }] });

  // the page in the tab has finished loading (no answer from between two documents counts)
  const loaded = async (also = 'true') => { for (let i = 0; i < 200; i += 1) { try { if (await ev(`document.readyState === 'complete' && (${also})`)) return; } catch { /* between documents */ } await sleep(100); } throw new Error('the page never finished loading'); };
  // a reload that has really happened: reload() alone can answer on the left page's own late load event (the harness hands a file its first page before that page has loaded)
  const fresh = async () => { await ev('window.__wzLeft = true'); await app.reload(); await loaded('!window.__wzLeft'); };

  // a fresh device wearing a theme, its room chosen, then a load whose splash is watched
  const load = async ({ theme = 'nomad', room = 'dark', gate = true, reduced = false, hash = '#/', size = [1366, 768] } = {}) => {
    await app.emulateDpr(1, ...size);
    await motion(reduced);
    await app.goto('/');
    await loaded();
    await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-theme','${theme}'); history.replaceState(null,'','/?nomad=${gate ? 1 : 0}#/')`);
    // PARKED (Dec 10: the same step as nomad-s5b-live's, which read the wrong ground in L69's pair), verbatim:
    //   await app.reload();
    //   await soft("!document.querySelector('.wz-splash')", 20000);
    //   await ev(`document.documentElement.setAttribute('data-room','${room}')`);
    //   await sleep(1800);
    //   await ev(`history.replaceState(null,'','/?nomad=${gate ? 1 : 0}${hash}')`);
    //   await app.reload();
    await fresh();
    await soft("!document.querySelector('.wz-splash')", 20000);
    // her Room pick: set until the app has SAVED it (its own record on the device), since the next load reads the saved one
    await app.waitFor(`(document.documentElement.setAttribute('data-room','${room}'), (JSON.parse(localStorage.getItem('wrizo-reorg-prefs') || '{}').room || {}).value === '${room}')`, { timeout: 20000, label: 'her room pick, saved' });
    await sleep(1800);
    await ev(`history.replaceState(null,'','/?nomad=${gate ? 1 : 0}${hash}')`);
    await fresh();
    // the ground that follows must be HER PICK's, not the hour's: Nomad's clock is the machine's own (the harness pins only Arbor's and Machina's), so a lost pick shows only by day, or only by night
    const worn = await ev("document.documentElement.getAttribute('data-room')");
    if (worn !== room) throw new Error(`this load does not wear her room pick: asked ${room}, data-room is ${worn}`);
  };
  const arrive = async (opts) => {
    await load(opts);
    await soft("!document.querySelector('.wz-splash') && !!document.querySelector('.wz-arrival')", 20000);
    await soft("!!document.querySelector('.nomad-front [data-nomad-door] button.hit:not([disabled])')", 8000);
    await sleep(500);
    return ev(FRONT);
  };
  const press = async (x, y) => { await app.mouseMove(x, y); await app.mouseDown(x, y); await sleep(60); await app.mouseUp(x, y); };
  const writing = () => soft("!!document.querySelector('.forward-only-editor') && /^#\\/page\\//.test(location.hash)", 10000);

  await part('H1', async () => {
    await load({});
    if (!(await soft("!!document.querySelector('.wz-splash .wz-nomad-splash')", 8000))) throw new Error('no Nomad splash appeared');
    await sleep(600);
    const during = await ev("(() => { const r = document.querySelector('.wz-splash .wz-nomad-splash').getBoundingClientRect(); return { l: Math.round(r.left), t: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height) }; })()");
    await soft("!document.querySelector('.wz-splash')", 12000);
    await sleep(600);
    const f = await ev(FRONT);
    const same = !!f.art && ['l', 't', 'w', 'h'].every((k) => Math.abs(f.art[k] - during[k]) <= 1);
    ok('H1 the splash\'s drawing stays on the front door in the same box, in place of the plain one', f.theme === 'nomad' && f.front && same && !f.plain, JSON.stringify({ during, after: f.art, front: f.front, plain: f.plain, theme: f.theme }));
  });

  let night = null;
  await part('H2-H3', async () => {
    night = await arrive({});
    const d = night.doors;
    // PARKED (Dec 6, Braid v4.1: "start writing" and "resume writing"), verbatim:
    //   ok('H2 Write and Sign in can be seen and reached by a real pointer', d.length === 2 && d.map((x) => x.word).join('|') === 'Write|Sign in' && d.every((x) => x.reached && x.h >= 24 && x.shown === 1), JSON.stringify(d));
    // PARKED (Dec 9, Braid v5.1: the names are Start Writing and Resume Writing, and a press area is 44 px or more), verbatim:
    //   ok('H2 start writing and resume writing can be seen and reached by a real pointer', d.length === 2 && d.map((x) => x.word).join('|') === 'start writing|resume writing' && d.every((x) => x.reached && x.h >= 24 && x.shown === 1), JSON.stringify(d));
    // PARKED Dec 16, Nick 2:02 and 2:04 pm: the doors lose "Writing" - New and Continue, Write and Resume in Arbor. Was, verbatim:
    //> ok('H2 Start Writing and Resume Writing can be seen and reached by a real pointer', d.length === 2 && d.map((x) => x.word).join('|') === 'Start Writing|Resume Writing' && d.every((x) => x.reached && x.h >= 44 && x.w >= 44 && x.shown === 1), JSON.stringify(d));
    ok('H2 new and continue can be seen and reached by a real pointer', d.length === 2 && d.map((x) => x.word).join('|') === 'new|continue' && d.every((x) => x.reached && x.h >= 44 && x.w >= 44 && x.shown === 1), JSON.stringify(d));
    // PARKED (Dec 9, Braid v5.1: the two glyphs stand side by side), verbatim:
    //   // H16 (Nick's D2, Dec 6): stacked on the right of the mark, left-aligned, the first above the second, their press areas not overlapping
    //   const markRight = await ev("Math.round(document.querySelector('.nomad-front .wz-nomad-splash path.mark').getBoundingClientRect().right)");
    //   ok('H16 the doors are stacked to the right of the mark: left-aligned, start writing above resume writing, press areas apart', d.length === 2 && Math.abs(d[0].l - d[1].l) <= 1 && d[0].t + d[0].h <= d[1].t + 1 && d[0].l > markRight && d[1].y - d[0].y >= 24, JSON.stringify({ markRight, doors: d.map((x) => [x.id, x.l, x.t, x.w, x.h]) }));
    const markRight = await ev("Math.round(document.querySelector('.nomad-front .wz-nomad-splash path.mark').getBoundingClientRect().right)");
    // PARKED Dec 16, Nick 2:02 and 2:04 pm: the doors lose "Writing" - New and Continue, Write and Resume in Arbor. Was, verbatim:
    //> ok('H16 the two glyphs stand side by side past the mark, Start Writing first, their press areas apart', d.length === 2 && d[0].glyph.l > markRight && d[0].glyph.l + d[0].glyph.w < d[1].glyph.l && Math.abs(d[0].glyph.t - d[1].glyph.t) <= 12 && d[0].l + d[0].w <= d[1].l + 1,
    ok('H16 the two glyphs stand side by side past the mark, new first, their press areas apart', d.length === 2 && d[0].glyph.l > markRight && d[0].glyph.l + d[0].glyph.w < d[1].glyph.l && Math.abs(d[0].glyph.t - d[1].glyph.t) <= 12 && d[0].l + d[0].w <= d[1].l + 1,
      JSON.stringify({ markRight, doors: d.map((x) => [x.id, x.glyph, x.l, x.w]) }));
    await app.mouseMove(d[0].x, d[0].y); await sleep(400);
    const over = (await ev(FRONT)).doors;
    // PARKED (Dec 9, Braid v5.1: a glyph wears the mark's ink, and its name stays in that ink), verbatim:
    //   const rest = 'rgb(201, 169, 138)', hi = 'rgb(243, 231, 214)';
    //   ok('H3 a door wears no colour of its own until the pointer is on it', night.room === 'dark' && d.every((x) => x.ink === rest && x.word_ink === rest) && over[0].ink === hi && over[0].word_ink === hi && over[1].ink === rest,
    //     JSON.stringify({ rest: d.map((x) => x.ink), over: over.map((x) => x.ink) }));
    const rest = 'rgb(183, 188, 154)', hi = 'rgb(243, 231, 214)';
    ok('H3 a glyph wears the mark\'s ink until the pointer is on it', night.room === 'dark' && d.every((x) => x.ink === rest) && over[0].ink === hi && over[1].ink === rest, JSON.stringify({ rest: d.map((x) => x.ink), over: over.map((x) => x.ink) }));
    const under = (x) => !!x.plate && x.plate.t >= x.glyph.t + x.glyph.h - 1 && Math.abs(x.plate.l + x.plate.w / 2 - (x.glyph.l + x.glyph.w / 2)) <= 12;
    ok('H17 a door\'s name shows in a small box under its glyph on hover, and not otherwise', d.every((x) => x.tip === 0) && over[0].tip === 1 && over[1].tip === 0 && under(over[0]) && over[0].px >= 11.5,
      JSON.stringify({ rest: d.map((x) => x.tip), over: over.map((x) => [x.tip, x.plate, x.glyph, x.px]) }));
  });

  await part('H18', async () => {
    const f = await arrive({ size: [390, 844] });
    const d = f.doors;
    if (d.length < 2) throw new Error('no doors on the phone');
    const sized = d.every((x) => x.reached && x.w >= 44 && x.h >= 44 && x.px >= 11.5) && d[0].l + d[0].w <= d[1].l + 1 && d.every((x) => x.l >= 0 && x.l + x.w <= 390);
    await press(d[1].x, d[1].y);
    const open = await soft("!!document.querySelector('.wz-popout[data-popout=\"signin\"]')", 8000);
    ok('H18 on a 390 px phone each press area is 44 px or more, the two apart, the words readable, and a press opens the sign-in panel', sized && open, JSON.stringify({ open, doors: d.map((x) => [x.id, x.l, x.t, x.w, x.h, x.px, x.reached]) }));
  });

  await part('H19', async () => {
    const seen = [];
    for (const size of [[390, 844], [320, 640]]) { await arrive({ size }); seen.push(await ev(GLYPHS)); }
    const good = seen.every((s) => !!s && s.doors.length === 2 && Math.abs(Math.max(s.doors[0].w, s.doors[1].w) - 22) <= 0.5 && s.doors[1].l - s.doors[0].r >= 4.5
      && s.doors[0].l - s.mark >= 6 && s.doors.every((d) => d.inHit && d.overBox >= 2 && d.r <= s.vw));
    ok('H19 on a phone (390 and 320 wide) the wider glyph is 22 px, the two apart, clear of the mark, each inside its press area and above its name box', good, JSON.stringify(seen));
  });

  await part('H20', async () => {
    await arrive({});
    const s = await ev(GLYPHS);
    const good = !!s && s.doors.length === 2 && s.doors.every((d) => /^translate\([\d.]+ [\d.]+\) scale\(2\.4\)$/.test(d.how)) && Math.abs(Math.max(s.doors[0].w, s.doors[1].w) - (48.4 * s.picture) / 900) <= 0.6;
    ok('H20 on a wide screen the glyphs are drawn as the page draws them, not grown', good, JSON.stringify(s));
  });

  await part('H21', async () => {
    const seen = [];
    for (const size of [[390, 844], [320, 640]]) {
      await arrive({ size });
      seen.push(await ev(`(() => { const svg = document.querySelector('.nomad-front svg.wz-nomad-splash'); if (!svg) return null; const edge = svg.getBoundingClientRect().bottom;
        return { vw: innerWidth, under: [...svg.querySelectorAll('[data-nomad-door] .tip rect')].map((e) => Math.round((edge - e.getBoundingClientRect().bottom) * 100) / 100) }; })()`));
    }
    const good = seen.every((s) => !!s && s.under.length === 2 && s.under.every((u) => u >= 0.95));
    ok('H21 on a phone (390 and 320 wide) each name box ends a screen px or more inside the picture, so its bottom line is drawn', good, JSON.stringify(seen));
  });

  await part('H4', async () => {
    const f = await arrive({});
    if (!f.doors.length) throw new Error('no doors');
    await press(f.doors[0].x, f.doors[0].y);
    const went = await writing();
    ok('H4 pressing Write opens a new page', went, JSON.stringify(await ev('location.hash')));
  });

  await part('H5', async () => {
    const f = await arrive({});
    if (f.doors.length < 2) throw new Error('no doors');
    await press(f.doors[1].x, f.doors[1].y);
    const open = await soft("!!document.querySelector('.wz-popout[data-popout=\"signin\"]')", 8000);
    await sleep(700);
    const behind = await ev("(() => { const a = document.querySelector('.nomad-behind .wz-nomad-splash'); const h = document.querySelector('.wz-arrival .wz-hero'); return { art: !!a && a.getBoundingClientRect().width > 300, doors: a ? a.querySelectorAll('[data-nomad-door]').length : -1, hero: h ? getComputedStyle(h).visibility : 'none' }; })()");
    ok('H5 pressing Sign in opens the sign-in panel, the finished picture behind it with no doors', open && behind.art && behind.doors === 0 && behind.hero === 'hidden', JSON.stringify({ open, behind }));
  });

  await part('H6', async () => {
    await arrive({});
    const at = () => ev("document.activeElement && document.activeElement.closest('[data-nomad-door]') && document.activeElement.closest('[data-nomad-door]').getAttribute('data-nomad-door')");
    let first = null;
    for (let i = 0; i < 6 && !first; i += 1) { await app.key('Tab'); await sleep(80); first = await at(); }
    const onFirst = await ev(FRONT);
    await app.key('Tab'); await sleep(80);
    const second = await at();
    await app.key('Tab', { shift: true }); await sleep(80);
    await app.typeKeys('\n');   // Enter with the character a keyboard sends: a real button presses itself only on that (app.key sends the key alone)
    const went = await writing();
    // PARKED (Dec 9, Braid v5.1: the ink at rest is the mark's, and the keyboard's door shows its name), verbatim:
    //   ok('H6Tab reaches Write then Sign in, the door with the keyboard shows it, and Enter presses it',
    //     first === 'write' && second === 'signin' && onFirst.doors[0].ink === 'rgb(243, 231, 214)' && onFirst.doors[1].ink === 'rgb(201, 169, 138)' && went, JSON.stringify({ first, second, inks: onFirst.doors.map((x) => x.ink), went }));
    ok('H6 Tab reaches Write then Sign in, the door with the keyboard shows it and its name, and Enter presses it',
      first === 'write' && second === 'signin' && onFirst.doors[0].ink === 'rgb(243, 231, 214)' && onFirst.doors[1].ink === 'rgb(183, 188, 154)' && onFirst.doors[0].tip > 0 && onFirst.doors[1].tip === 0 && went,
      JSON.stringify({ first, second, inks: onFirst.doors.map((x) => x.ink), tips: onFirst.doors.map((x) => x.tip), went }));
  });

  await part('H7', async () => {
    await load({});
    if (!(await soft("!!document.querySelector('.wz-splash .wz-nomad-splash')", 8000))) throw new Error('no Nomad splash appeared');
    await sleep(300);
    await app.key('Escape');
    const gone = await soft("!document.querySelector('.wz-splash')", 1200);
    await sleep(600);
    const f = await ev(FRONT);
    ok('H7 a key during the splash goes straight to the finished front door', gone && f.front && f.doors.length === 2 && f.doors.every((x) => x.shown === 1 && x.reached) && f.hash.replace('#', '') === '/', JSON.stringify({ gone, front: f.front, doors: f.doors.map((x) => [x.id, x.shown, x.reached]), hash: f.hash }));
  });

  await part('H8', async () => {
    await load({});
    if (!(await soft("!!document.querySelector('.wz-splash .wz-nomad-splash')", 8000))) throw new Error('no Nomad splash appeared');
    await sleep(700);   // the session has answered
    await app.key('Enter');
    const went = await writing();
    ok('H8 Enter during the splash writes', went && !(await ev("!!document.querySelector('.wz-splash')")), JSON.stringify(await ev('location.hash')));
  });

  await part('H9', async () => {
    const f = await arrive({ room: 'light' });
    if (!f.doors.length) throw new Error('no doors');
    await app.mouseMove(f.doors[0].x, f.doors[0].y); await sleep(200);
    const over = (await ev(FRONT)).doors;
    const ground = await ev("getComputedStyle(document.querySelector('.nomad-front')).backgroundColor");
    // PARKED (Dec 9, Braid v5.1: by day a glyph wears the mark's olive), verbatim:
    //   ok('H9 by day the doors wear the day\'s inks on the day ground', f.room === 'light' && ground === 'rgb(245, 244, 230)' && f.doors.every((x) => x.ink === 'rgb(94, 101, 67)') && over[0].ink === 'rgb(47, 52, 32)',
    ok('H9 by day the doors wear the day\'s inks on the day ground', f.room === 'light' && ground === 'rgb(245, 244, 230)' && f.doors.every((x) => x.ink === 'rgb(110, 117, 79)') && over[0].ink === 'rgb(47, 52, 32)',
      JSON.stringify({ room: f.room, ground, rest: f.doors.map((x) => x.ink), over: over[0] && over[0].ink }));
  });

  await part('H10', async () => {
    const f = await arrive({ reduced: true });
    const still = await ev("!!document.querySelector('.nomad-front .wz-nomad-splash.still')");
    ok('H10 reduced motion: the finished front door', f.front && still && f.doors.length === 2 && f.doors.every((x) => x.shown === 1), JSON.stringify({ front: f.front, still, doors: f.doors.length }));
  });

  await part('H11', async () => {
    const other = async (opts) => { await load(opts); await soft("!document.querySelector('.wz-splash') && !!document.querySelector('.wz-arrival')", 20000); await sleep(900); return ev(FRONT); };
    const machina = await other({ theme: 'machina' });
    const ungated = await other({ gate: false });
    ok('H11 another theme, and a device that never asked for Nomad, keep their own front door',
      machina.theme === 'machina' && !machina.front && machina.write && ungated.theme !== 'nomad' && !ungated.front && !(await ev("!!document.querySelector('.wz-nomad-splash')")),
      JSON.stringify({ machina: [machina.theme, machina.front, machina.write], ungated: [ungated.theme, ungated.front] }));
  });

  await part('H12', async () => {
    await load({ hash: '#/journal' });
    if (!(await soft("!!document.querySelector('.wz-splash .wz-nomad-splash')", 8000))) throw new Error('no Nomad splash appeared');
    const n = await ev("document.querySelectorAll('.wz-splash [data-nomad-door]').length");
    ok('H12 over a page the splash draws no doors', n === 0, String(n));
  });

  await part('H13', async () => {
    delete process.env.WS_ANON;
    const f = await arrive({});
    if (f.doors.length < 2) throw new Error('no doors');
    await press(f.doors[1].x, f.doors[1].y);
    const left = await soft("!document.querySelector('.nomad-front') && !document.querySelector('.wz-popout')", 8000);
    // PARKED (Dec 6, Braid v4.1: signed in the second door says resume writing, as in every theme), verbatim:
    //   ok('H13 signed in, the second door says Open, and pressing it leaves the front door', f.doors[1].id === 'open' && f.doors[1].word === 'Open' && f.doors[1].reached && left, JSON.stringify({ door: [f.doors[1].id, f.doors[1].word], left, hash: await ev('location.hash') }));
    // PARKED (Dec 9, Braid v5.1: the name is as the words table writes it), verbatim:
    //   ok('H13 signed in, the second door says resume writing, and pressing it leaves the front door', f.doors[1].id === 'open' && f.doors[1].word === 'resume writing' && f.doors[1].reached && left, JSON.stringify({ door: [f.doors[1].id, f.doors[1].word], left, hash: await ev('location.hash') }));
    // PARKED Dec 16, Nick 2:02 and 2:04 pm: the doors lose "Writing" - New and Continue, Write and Resume in Arbor. Was, verbatim:
    //> ok('H13 signed in, the second door says Resume Writing, and pressing it leaves the front door', f.doors[1].id === 'open' && f.doors[1].word === 'Resume Writing' && f.doors[1].reached && left, JSON.stringify({ door: [f.doors[1].id, f.doors[1].word], left, hash: await ev('location.hash') }));
    ok('H13 signed in, the second door says continue, and pressing it leaves the front door', f.doors[1].id === 'open' && f.doors[1].word === 'continue' && f.doors[1].reached && left, JSON.stringify({ door: [f.doors[1].id, f.doors[1].word], left, hash: await ev('location.hash') }));
    process.env.WS_ANON = '1';
  });
  // H14, H15 (the first screenshots: the doors' words came out in the fallback face, and by day the picture was lost on the home screen's dark ground)
  await part('H14', async () => {
    await arrive({});
    const f = await ev("(async () => { await document.fonts.ready; const t = document.querySelector('.nomad-front .wz-nomad-splash .door text'); return { family: getComputedStyle(t).fontFamily, loaded: [...document.fonts].some((x) => /Figtree Variable/.test(x.family) && x.status === 'loaded') }; })()");
    ok('H14 the doors\' words are set in the app\'s own Figtree', /^["']?Figtree Variable/.test(f.family) && f.loaded, JSON.stringify(f));
  });

  await part('H15', async () => {
    const behind = async (room) => {
      const f = await arrive({ room });
      if (f.doors.length < 2) throw new Error('no doors');
      await press(f.doors[1].x, f.doors[1].y);
      if (!(await soft("!!document.querySelector('.wz-popout[data-popout=\"signin\"]') && !!document.querySelector('.nomad-behind .wz-nomad-splash')", 8000))) throw new Error('no panel');
      await sleep(700);
      return ev("(() => ({ room: document.documentElement.getAttribute('data-nomad-room'), ground: getComputedStyle(document.querySelector('.wz-arrival')).backgroundColor, glow: getComputedStyle(document.querySelector('.wz-arrival .wz-ambient')).display }))()");
    };
    const day = await behind('light');
    const night = await behind('dark');
    ok('H15 behind the sign-in panel the picture stands on its own ground, by day and by night',
      day.room === 'light' && day.ground === 'rgb(245, 244, 230)' && day.glow === 'none' && night.room === 'dark' && night.ground === 'rgb(20, 7, 8)' && night.glow === 'none', JSON.stringify({ day, night }));
  });
  await motion(false);
});

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.detail ? `  [${c.detail}]` : ''}`);
const passed = checks.filter((c) => c.pass).length;
// PARKED (Dec 10: H19 and H20), verbatim:
//   console.log(passed === checks.length && checks.length === TOTAL ? 'NOMAD-SPLASH4-LIVE VERIFY: PASS (18 checks)' : `NOMAD-SPLASH4-LIVE VERIFY: FAIL (${checks.length - passed} of ${checks.length})`);
// PARKED (Dec 10: H21), verbatim:
//   console.log(passed === checks.length && checks.length === TOTAL ? 'NOMAD-SPLASH4-LIVE VERIFY: PASS (20 checks)' : `NOMAD-SPLASH4-LIVE VERIFY: FAIL (${checks.length - passed} of ${checks.length})`);
console.log(passed === checks.length && checks.length === TOTAL ? 'NOMAD-SPLASH4-LIVE VERIFY: PASS (21 checks)' : `NOMAD-SPLASH4-LIVE VERIFY: FAIL (${checks.length - passed} of ${checks.length})`);
process.exit(passed === checks.length && checks.length === TOTAL ? 0 : 1);
