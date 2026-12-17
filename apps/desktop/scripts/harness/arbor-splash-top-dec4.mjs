// ARBOR'S SPLASH, ITS TOP: THE LOGO WRITTEN OUT AND THE TAGLINE TYPED (Fable, Dec 4, 3:31 pm: "No check reads Arbor's redrawn splash: put one on your list, low"). Other checks press its doors
// and read its mechanics; none read these two. Read while the splash is up, in the night room and the day room (chosen by URL and read back).
//   L   the logo is written out stroke by stroke, then stands as the still drawing, shown and loaded
//   T   "For humans who write." is typed out, letter by letter, to the end
//   C   the tagline reads on the splash's own ground at 4.5:1 or better
//   S   by day the splash is the night splash: same ink, same places, the ground within 2 levels of 255 (arbor-v2.css, "THE SPLASH IS UNTOUCHED": its day rule gives #0A0503, brown B's night is #080402)
//   Q   reduced motion: no writing, no typing - both stand finished
//   M1  (mutant) the day room's rule for the splash taken away: S goes red        M2  (mutant) the tagline inked dark: C goes red
// Run (repo root; the Actions harness): node apps/desktop/scripts/harness/arbor-splash-top-dec4.mjs
process.env.WS_ARBOR2 = 'default';
const { withHarness } = await import('../runtime-verify.mjs');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'} ${name}${pass || !detail ? '' : '  ' + String(detail).slice(0, 1200)}`); };
const J = (v) => JSON.stringify(v);
const WORDS = 'For humans who write.';
// PARKED Dec 16 (the Arbor splash v2.1, Nick: one combined fade, his hand-lettered doors). Was, verbatim:
// (READ's last line)
//> tag: tag ? { state: tag.getAttribute('data-state'), typed: tag.querySelector('.arbor2-tag-typed')?.textContent ?? null, colour: getComputedStyle(tag).color, box: box(tag), seen: getComputedStyle(tag).visibility !== 'hidden' } : null }; })()`;
const READ = `(() => { const s = document.querySelector('.wz-splash'); const root = document.documentElement;
  const out = { splash: !!s, theme: root.getAttribute('data-theme'), room: root.getAttribute('data-arbor2-room') };
  if (!s) return out;
  const box = (e) => { if (!e) return null; const r = e.getBoundingClientRect(); return [r.left, r.top, r.width, r.height].map((v) => Math.round(v)); };
  const bg = [s.querySelector('.wz-splash-veil'), s].map((e) => e && getComputedStyle(e).backgroundColor).find((c) => c && c !== 'rgba(0, 0, 0, 0)') || null;
  const logo = s.querySelector('.arbor2-top-logo'), tag = s.querySelector('.arbor2-top-tagline');
  const still = logo && logo.querySelector('.arbor2-top-still');
  return { ...out, ground: bg, leaving: s.getAttribute('data-leaving'),
    logo: logo ? { writing: logo.getAttribute('data-writing'), strokes: logo.querySelectorAll('.arbor2-logo-stroke').length, still: still ? still.getAttribute('href') : null, box: box(logo), seen: getComputedStyle(logo).visibility !== 'hidden' } : null,
    tag: tag ? { state: tag.getAttribute('data-state'), text: (tag.textContent || '').trim(), typing: !!tag.querySelector('.arbor2-tag-typed'), colour: getComputedStyle(tag).color, box: box(tag), seen: getComputedStyle(tag).visibility !== 'hidden' } : null }; })()`;
const rgb = (c) => { const m = String(c).match(/[\d.]+/g); return m ? m.slice(0, 3).map(Number) : null; };
const lum = (c) => { const [r, g, b] = rgb(c).map((v) => { const x = v / 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const contrast = (a, b) => (rgb(a) && rgb(b) ? (Math.max(lum(a), lum(b)) + 0.05) / (Math.min(lum(a), lum(b)) + 0.05) : 0);
const finished = (x) => !!x && x.splash && x.logo?.writing === 'still' && x.tag?.state === 'done';

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-theme','plateau'); true");

  // open the app in a room and look every 60 ms until the splash has gone (or 20 s)
  const open = async (room, css) => {
    await ev(`history.replaceState(null, '', '/?arbor2room=${room}#/'); true`);
    if (css) await app.cdp('Page.addScriptToEvaluateOnNewDocument', { source: `addEventListener('DOMContentLoaded', () => { const s = document.createElement('style'); s.textContent = ${J(css)}; document.documentElement.appendChild(s); });` });
    await app.reload();
    const looks = [];
    const t0 = Date.now();
    let had = false;
    while (Date.now() - t0 < 20000) {
      const x = await ev(READ).catch(() => null);
      if (x) { looks.push(x); had = had || x.splash; if (had && !x.splash) break; }
      await sleep(60);
    }
    const up = looks.filter((x) => x.splash);
    return { up, end: up.filter(finished).pop() || null };
  };

  const rooms = {};
  for (const room of ['night', 'day']) {
    const r = rooms[room] = await open(room);
    const last = r.up[r.up.length - 1];
    ok(`P [${room}] Arbor's splash stood, in the ${room} room`, r.up.length > 20 && last.theme === 'plateau' && last.room === room, J({ looks: r.up.length, last }));
    // PARKED Dec 16 (the Arbor splash v2.1, Nick: one combined fade, his hand-lettered doors). Was, verbatim:
    //> const written = r.up.filter((x) => x.logo?.writing === 'true');
    const drawn = r.up.filter((x) => x.logo);
    const still = r.end?.logo;
    const loads = still?.still ? await ev(`fetch(${J(still.still)}).then((x) => x.ok && /image/.test(x.headers.get('content-type') || ''))`) : false;
    // PARKED Dec 16 (the Arbor splash v2.1, Nick: one combined fade, his hand-lettered doors). Was, verbatim:
    //> ok(`L [${room}] the logo is written out (${written.length} looks, ${written[0]?.logo.strokes} strokes), then stands as the still drawing, shown and loaded`,
    //> written.length >= 5 && written[0].logo.strokes > 5 && !!still && still.seen && still.box[2] > 50 && loads, J({ written: written.length, still, loads }));
    ok(`L [${room}] [successor] the logo is not written out: it is the still drawing from its first look to its last (${drawn.length} looks), shown and loaded`,
      drawn.length >= 5 && drawn.every((x) => x.logo.writing !== 'true' && x.logo.strokes === 0) && !!still && still.seen && still.box[2] > 50 && loads, J({ looks: drawn.length, states: [...new Set(drawn.map((x) => `${x.logo.writing}/${x.logo.strokes}`))], still, loads }));
    // PARKED Dec 16 (the Arbor splash v2.1, Nick: one combined fade, his hand-lettered doors). Was, verbatim:
    //> const typed = [...new Set(r.up.map((x) => x.tag?.typed).filter((v) => v != null && v !== ''))];
    const said = [...new Set(r.up.filter((x) => x.tag).map((x) => x.tag.text))];
    // PARKED Dec 16 (the Arbor splash v2.1, Nick: one combined fade, his hand-lettered doors). Was, verbatim:
    //> ok(`T [${room}] the tagline is typed to the end (${typed.length} lengths seen)`, typed.length >= 6 && typed.every((v) => WORDS.startsWith(v)) && r.end?.tag.typed === WORDS && r.end.tag.seen, J({ typed }));
    ok(`T [${room}] [successor] the tagline is not typed: it is whole from its first look`, said.length === 1 && said[0] === WORDS && !r.up.some((x) => x.tag?.typing) && r.end?.tag.seen, J({ said, typing: r.up.filter((x) => x.tag?.typing).length }));
    const k = r.end ? contrast(r.end.tag.colour, r.end.ground) : 0;
    ok(`C [${room}] the tagline reads on the splash's ground (${k.toFixed(2)}:1)`, k >= 4.5, J({ colour: r.end?.tag.colour, ground: r.end?.ground }));
  }
  const face = (x) => x && ({ ground: x.ground, ink: x.tag.colour, logo: x.logo.box, tag: x.tag.box });
  const apart = (a, b) => (rgb(a) && rgb(b) ? Math.max(...rgb(a).map((v, i) => Math.abs(v - rgb(b)[i]))) : 255);
  const same = (a, b) => !!a && !!b && a.tag.colour === b.tag.colour && J([a.logo.box, a.tag.box]) === J([b.logo.box, b.tag.box]) && apart(a.ground, b.ground) <= 2;
  ok('S by day the splash is the night splash: same ink, same places, the ground within 2 levels', same(rooms.night.end, rooms.day.end), J({ night: face(rooms.night.end), day: face(rooms.day.end) }));

  await app.cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  // (under reduced motion the splash is gone at once, onto the front door that wears the same top: both are read wherever they stand)
  await ev("history.replaceState(null, '', '/?arbor2room=night#/'); true");
  await app.reload();
  const quiet = [];
  const q0 = Date.now();
  while (Date.now() - q0 < 6000) {
    // PARKED Dec 16 (the Arbor splash v2.1, Nick: one combined fade, his hand-lettered doors). Was, verbatim:
    //> const x = await ev("(() => ({ logo: document.querySelector('.arbor2-top-logo')?.getAttribute('data-writing') ?? null, tag: document.querySelector('.arbor2-top-tagline')?.getAttribute('data-state') ?? null, typed: document.querySelector('.arbor2-tag-typed')?.textContent ?? null }))()").catch(() => null);
    const x = await ev("(() => ({ logo: document.querySelector('.arbor2-top-logo')?.getAttribute('data-writing') ?? null, tag: document.querySelector('.arbor2-top-tagline')?.getAttribute('data-state') ?? null, said: (document.querySelector('.arbor2-top-tagline')?.textContent || '').trim() }))()").catch(() => null);
    if (x) quiet.push(x);
    await sleep(60);
  }
  // PARKED Dec 16 (the Arbor splash v2.1, Nick: one combined fade, his hand-lettered doors). Was, verbatim:
  //> ok('Q reduced motion: nothing is written or typed - both stand finished', quiet.every((x) => x.logo !== 'true' && x.tag !== 'typing') && quiet.some((x) => x.logo === 'still' && x.tag === 'done' && x.typed === WORDS), J({ states: [...new Set(quiet.map((x) => `${x.logo}/${x.tag}`))] }));
  ok('Q [successor] reduced motion: the logo and the tagline both stand finished', quiet.every((x) => x.logo !== 'true' && x.tag !== 'typing') && quiet.some((x) => x.logo === 'still' && x.tag === 'done' && x.said === WORDS), J({ states: [...new Set(quiet.map((x) => `${x.logo}/${x.tag}`))] }));
  await app.cdp('Emulation.setEmulatedMedia', { features: [] });

  // mutants: each must turn its line red
  const m1 = await open('day', ":root[data-arbor2][data-theme='plateau'][data-arbor2-room='day'] .wz-splash{ --ink-950:#F3EDE1 !important; --ink-900:#EDE6D6 !important; --text-hi:#1F1711 !important; }");
  ok('M1 (mutant) the splash given a day ground: it landed, and S goes red', !!m1.end && m1.end.ground !== rooms.day.end?.ground && !same(rooms.night.end, m1.end), J(face(m1.end)));
  const m2 = await open('night', ':root .arbor2-top-tagline{ color:#2A2018 !important; }');
  const k2 = m2.end ? contrast(m2.end.tag.colour, m2.end.ground) : 0;
  ok(`M2 (mutant) the tagline inked dark: it landed, and C goes red (${k2.toFixed(2)}:1)`, !!m2.end && m2.end.tag.colour === 'rgb(42, 32, 24)' && k2 < 4.5, J(m2.end?.tag));
});

const bad = checks.filter((c) => !c.pass).length;
console.log(bad || checks.length !== 12 ? `\nARBOR-SPLASH-TOP-DEC4 VERIFY: FAIL - ${bad}/${checks.length} failed${checks.length !== 12 ? ' (12 expected)' : ''}` : `\nARBOR-SPLASH-TOP-DEC4 VERIFY: PASS (${checks.length} checks)`);
process.exit(bad || checks.length !== 12 ? 1 : 0);
