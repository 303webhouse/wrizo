// THE BLUR BEHIND EVERY SIGN-IN POP-UP OVER A SPLASH (Nick, Dec 5; the intake brief's ruling 6 and piece C; Fable, Dec 5, 6:10 pm: "go. 8 px. Today's dims stay as they are; Machina gets the clear blur layer. Forgot password
// and Reset get the same dim and blur as the other two"). The blur on the splash's picture and the dim layer over it, on the one attribute data-over-splash (piece E wears it too). THE REAL APP, signed out, production's flags, 1366x768.
//   B0  (premise) on the doors there is no pop-up and nothing is blurred
//   B1  each face (sign in, create account, forgot password, reset): the splash's picture is blurred 8 px and nothing live blurs the backdrop (it cost every key typed 7 to 20 ms on Actions); the layer over it is today's dim for the theme (Machina: clear), above the picture and under the panel, over the whole door
//   B2  ON SCREEN: the picture's sharpest edges fall to half or less of what they are with its blur forced off; the panel's own stay sharp
//   B3  the face's first field takes a real pointer (the layer takes none)
//   M1  (mutant) the attribute taken away: the layer is gone and B1's read goes red
// Themes: Arbor, Flux, Machina, Nomad (behind its gate); all four faces by night, the sign-in face by day too where the theme has rooms, each room read back from the page.
// Run: node scripts/harness/splash-popout-blur.mjs   (from apps/desktop, dist-web built)
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_FLOURISH: '1', WS_PLACE: '1', WS_ANON: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? `  [${typeof detail === 'string' ? detail : JSON.stringify(detail)}]` : ''}`); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
const TOKEN = 'abcDEF0123456789_-abcDEF0123456789_-xyz0123';

const THEMES = [
  { key: 'plateau', name: 'Arbor', dim: 'rgba(10, 5, 3, 0.72)', door: '.arbor2-front-doors .arbor2-door.wz-arrival-signin', query: '', rooms: { attr: 'data-arbor2-room', night: 'night', day: 'day', clock: 'arbor2Clock' } },
  { key: 'flux', name: 'Flux', dim: 'rgba(2, 12, 16, 0.74)', door: '.wz-flux5 [data-flux-door=login]', query: '', rooms: null },
  { key: 'machina', name: 'Machina', dim: 'rgba(0, 0, 0, 0)', door: 'button.wz-arrival-signin', query: '', rooms: { attr: 'data-machina2-room', night: 'dark', day: 'light', clock: 'machina2Clock' } },
  // SUPERSEDED (Dec 26: Nomad's sign-in panel wears Nomad, and what is behind it is veiled in Nomad's own sky, by night and by day, and no more in a brown; nomad-splash.css), verbatim:
  //> { key: 'nomad', name: 'Nomad', dim: 'rgba(8, 4, 0, 0.55)', door: 'button.wz-arrival-signin, .nomad-front [data-nomad-door=signin] button.hit', query: '?nomad=1', rooms: { attr: 'data-nomad-room', night: 'dark', day: 'light', pick: true } },
  { key: 'nomad', name: 'Nomad', dim: { night: 'color(srgb 0.0784314 0.027451 0.0313726 / 0.45)', day: 'color(srgb 0.960784 0.956863 0.901961 / 0.45)' }, door: 'button.wz-arrival-signin, .nomad-front [data-nomad-door=signin] button.hit', query: '?nomad=1', rooms: { attr: 'data-nomad-room', night: 'dark', day: 'light', pick: true } },
];

const REACH = (sel) => `(() => { const b = [...document.querySelectorAll(${J(sel)})].find((e) => e.getBoundingClientRect().width > 0); if (!b) return null; const r = b.getBoundingClientRect(); const x = r.left + r.width / 2, y = r.top + r.height / 2; const t = document.elementFromPoint(x, y); return t && (t === b || b.contains(t)) ? { x: Math.round(x), y: Math.round(y) } : null; })()`;

// what the splash holds behind a pop-up, by theme: Arbor's drawing, Flux's chart (and Nomad v4's), the logo block and corner mark of the rest
const PICTURE = '.wz-arrival > :is(.wz-popout-chart, .wz-hero.behind, .wz-mark), .wz-arrival > .arbor2-front.behind > *';
const LAYER = `(() => {
  const arr = document.querySelector('.wz-arrival'); if (!arr) return null;
  const l = getComputedStyle(arr, '::after'), pop = document.querySelector('.wz-popout'), r = arr.getBoundingClientRect();
  const pics = [...document.querySelectorAll(${J(PICTURE)})].filter((e) => getComputedStyle(e).visibility !== 'hidden' && e.getBoundingClientRect().width > 0).map((e) => getComputedStyle(e).filter);
  return { stage: arr.getAttribute('data-stage'), over: arr.hasAttribute('data-over-splash'), content: l.content, live: l.backdropFilter || 'none', pics, bg: l.backgroundColor, z: l.zIndex, w: l.width, h: l.height, arrW: Math.round(r.width), arrH: Math.round(r.height),
    pop: pop ? pop.getAttribute('data-popout') : null, popZ: pop ? getComputedStyle(pop).zIndex : null };
})()`;
// the picture is blurred 8 px (every part that shows), nothing live blurs the backdrop (it cost every key typed 7 to 20 ms), the layer is the theme's dim, above the picture and under the panel, over the whole door
const dimOf = (t, tag) => (typeof t.dim === 'string' ? t.dim : t.dim[/ day$/.test(tag ?? '') ? 'day' : 'night']);
const blurred = (l, t, tag) => !!l && l.over && l.content !== 'none' && l.live === 'none' && l.pics.length > 0 && l.pics.every((f) => f === 'blur(8px)') && l.bg === dimOf(t, tag) && l.z === '7' && Number(l.popZ) > 7 && l.w === `${l.arrW}px` && l.h === `${l.arrH}px`;

// the picture behind (whichever this theme holds there) and the panel, in the screen's own pixels
const RECTS = `(() => {
  const els = ['.arbor2-front-mark', '.wz-popout-chart', '.nomad-behind', '.wz-arrival .wz-hero .wz-logo', '.wz-arrival .wz-hero .wz-tagline'].flatMap((s) => [...document.querySelectorAll(s)])
    .filter((e) => getComputedStyle(e).visibility !== 'hidden' && e.getBoundingClientRect().width > 0);
  if (!els.length) return null;
  const rs = els.map((e) => e.getBoundingClientRect());
  const box = (r) => ({ l: r.left, t: r.top, r: r.right, b: r.bottom });
  const picture = { l: Math.max(0, Math.min(...rs.map((r) => r.left))), t: Math.max(0, Math.min(...rs.map((r) => r.top))), r: Math.min(innerWidth, Math.max(...rs.map((r) => r.right))), b: Math.min(innerHeight, Math.max(...rs.map((r) => r.bottom))) };
  const pop = document.querySelector('.wz-popout');
  return { picture, panel: pop ? box(pop.getBoundingClientRect()) : null, of: els.map((e) => e.getAttribute('class') && String(e.getAttribute('class')).split(' ')[0]) };
})()`;

// how sharp a shot is: the mean of the 200 largest side-by-side brightness steps, in the picture (the panel and 10 px round it left out) and inside the panel
const SHARP = (png, rects) => `(async () => {
  const bin = atob(${J(png)}); const u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
  const bmp = await createImageBitmap(new Blob([u], { type: 'image/png' }));
  const c = new OffscreenCanvas(bmp.width, bmp.height), g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(bmp, 0, 0);
  const R = ${J(rects)};
  const read = (a, hole) => {
    const x0 = Math.max(0, Math.floor(a.l)), y0 = Math.max(0, Math.floor(a.t)), w = Math.min(bmp.width, Math.ceil(a.r)) - x0, h = Math.min(bmp.height, Math.ceil(a.b)) - y0;
    if (w < 2 || h < 1) return { sharp: 0, n: 0 };
    const d = g.getImageData(x0, y0, w, h).data, L = (i) => 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2], steps = [];
    for (let y = 0; y < h; y++) for (let x = 0; x < w - 1; x++) {
      const px = x0 + x, py = y0 + y;
      if (hole && px >= hole.l - 10 && px <= hole.r + 10 && py >= hole.t - 10 && py <= hole.b + 10) continue;
      steps.push(Math.abs(L((y * w + x + 1) * 4) - L((y * w + x) * 4)));
    }
    steps.sort((p, q) => q - p);
    const top = steps.slice(0, 200);
    return { sharp: top.length ? Math.round((top.reduce((s, v) => s + v, 0) / top.length) * 10) / 10 : 0, n: steps.length };
  };
  return { picture: read(R.picture, R.panel), panel: read({ l: R.panel.l + 2, t: R.panel.t + 2, r: R.panel.r - 2, b: R.panel.b - 2 }, null) };
})()`;

process.env.WS_INTAKE = '0';   // FIX, Dec 16: the first-time intake is on for everyone. This file reads every pop-out over a splash, sign-up among them: its device holds the way back, ?intake=0. The first-time doors are read by intake-on-dec16.mjs.
await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const soft = async (expr, timeout = 20000) => { try { await app.waitFor(expr, { label: expr.slice(0, 70), timeout }); return true; } catch { return false; } };
  const press = async (sel) => {
    await soft(`!!(${REACH(sel)})`, 15000);
    const at = await ev(REACH(sel));
    if (!at) return false;
    await app.mouseMove(at.x, at.y); await app.mouseDown(at.x, at.y); await app.mouseUp(at.x, at.y); await sleep(700); return true;
  };
  await app.emulateDpr(1, 1366, 768);

  // a fresh signed-out device wearing the theme, in the room asked, on its front door (or on the reset link)
  const front = async (t, room, { reset = false } = {}) => {
    await app.goto('/');
    await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-theme','${t.key}'); history.replaceState(null,'','/${t.query}#/')`);
    await app.reload();
    await soft("!document.querySelector('.wz-splash')", 25000);
    if (t.rooms && t.rooms.pick) {
      await soft(`!!window.wrizoPrefs && !!document.documentElement.getAttribute('${t.rooms.attr}')`, 15000);
      await ev(`document.documentElement.setAttribute('data-room', '${t.rooms[room]}')`);
      await soft(`window.wrizoPrefs.pref('room')?.value === '${t.rooms[room]}'`, 6000);
    }
    if (reset) await ev(`sessionStorage.clear(); history.replaceState(null,'','/${t.query}#/?reset=${TOKEN}')`);
    if (reset || (t.rooms && t.rooms.pick)) { await app.reload(); await soft("!document.querySelector('.wz-splash')", 25000); }
    await soft("!!document.querySelector('.wz-arrival')", 15000);
    if (t.rooms && t.rooms.clock) { await soft(`typeof window.${t.rooms.clock} === 'function'`, 10000); await ev(`window.${t.rooms.clock}('${room === 'day' ? '12:00' : '23:00'}'); null`); }
    if (t.rooms) await soft(`document.documentElement.getAttribute('${t.rooms.attr}') === '${t.rooms[room]}'`, 8000);
    await sleep(900);
    return t.rooms ? (await ev(`document.documentElement.getAttribute('${t.rooms.attr}')`)) === t.rooms[room] : true;
  };

  const face = async (t, tag, name) => {
    await soft(`(() => { const p = document.querySelector('.wz-popout'); return !!p && p.getAttribute('data-popout') === '${name}' && !!p.querySelector('input.wz-field'); })()`, 10000);
    await sleep(900);   // the picture behind settles (.35 s)
    const l = await ev(LAYER);
    ok(`[${tag}] B1 ${name}: the picture is blurred 8 px, nothing live blurs the backdrop, the layer is the theme's dim, above the picture and under the panel, over the whole door`, !!l && l.pop === name && blurred(l, t, tag), l);
    const rects = await ev(RECTS);
    let on = null, off = null;
    if (rects && rects.panel) {
      // the field's caret blinks between the two shots and is among the panel's sharpest edges: not drawn for the pair
      await ev("(() => { const s = document.createElement('style'); s.id = 'no-caret'; s.textContent = '.wz-popout input{ caret-color:transparent !important; }'; document.head.appendChild(s); })()");
      await sleep(150);
      on = await ev(SHARP(await app.screenshot(), rects));
      await ev(`(() => { const s = document.createElement('style'); s.id = 'blur-off'; s.textContent = ${J(`${PICTURE}{ filter:none !important; }`)}; document.head.appendChild(s); })()`);
      await sleep(250);
      off = await ev(SHARP(await app.screenshot(), rects));
      await ev("document.getElementById('blur-off')?.remove(); document.getElementById('no-caret')?.remove()");
      await sleep(150);
      // (Dec 17, train L86; check only) a tall panel can cover every sharp thing in the picture: Flux's create-account box stands over both door words, and this read was passing on 6 px of the bracket of [ LAUNCH ], which [ ENTER ] does not reach.
      // Where the picture outside the panel has nothing to measure, both of its shots are taken again with the panel not drawn and nothing left out. The panel's own read stays from the shots above; every other face reads as it did.
      if (off.picture.sharp <= 6) {
        const whole = { ...rects, panel: { l: -1000, t: -1000, r: -990, b: -990 } };
        const addStyle = (id, css) => ev(`(() => { const s = document.createElement('style'); s.id = ${J(id)}; s.textContent = ${J(css)}; document.head.appendChild(s); })()`);
        await addStyle('no-panel', '.wz-popout, .wz-popout *{ visibility:hidden !important; }');
        await sleep(250);
        on = { ...on, picture: (await ev(SHARP(await app.screenshot(), whole))).picture };
        await addStyle('blur-off', `${PICTURE}{ filter:none !important; }`);
        await sleep(250);
        off = { ...off, picture: (await ev(SHARP(await app.screenshot(), whole))).picture };
        await ev("document.getElementById('blur-off')?.remove(); document.getElementById('no-panel')?.remove()");
        await sleep(250);
      }
    }
    ok(`[${tag}] B2 ${name}: on screen the picture's sharpest edges fall to half or less with its blur, and the panel's stay sharp`,
      !!on && !!off && off.picture.n > 2000 && off.picture.sharp > 6 && on.picture.sharp <= off.picture.sharp * 0.5 && off.panel.sharp > 6 && on.panel.sharp >= off.panel.sharp * 0.9,
      { of: rects && rects.of, on, off });
    const at = await ev(REACH('.wz-popout input.wz-field'));
    ok(`[${tag}] B3 ${name}: its first field takes a real pointer`, !!at, at);
  };

  for (const t of THEMES) {
    const night = `${t.name}${t.rooms ? ' night' : ''}`;
    try {
      const room = await front(t, 'night');
      const doors = await ev(LAYER);
      ok(`[${night}] B0 (premise) on the doors: no pop-up, nothing blurred, the room asked for`, room && !!doors && doors.pop === null && !doors.over && doors.live === 'none' && doors.pics.every((f) => f === 'none'), doors);
      const pressed = await press(t.door);
      ok(`[${night}] B0b (premise) the Sign in door, pressed with a real pointer`, pressed, t.door);
      await face(t, night, 'signin');
      await press('.wz-popout-switch');
      await face(t, night, 'account');
      await press('.wz-popout-back');
      await press('.wz-popout-forgot');
      await face(t, night, 'forgot');
      await front(t, 'night', { reset: true });
      await face(t, night, 'reset');
      const mut = await ev("(() => { const a = document.querySelector('.wz-arrival'); a.removeAttribute('data-over-splash'); return null; })()").then(() => ev(LAYER));
      ok(`[${night}] M1 (mutant) the attribute taken away: the layer goes and B1's read goes red`, !!mut && !mut.over && !blurred(mut, t, night), mut);
      if (t.rooms) {
        const day = await front(t, 'day');
        ok(`[${t.name} day] B0 (premise) the day room, read back from the page`, day);
        await press(t.door);
        await face(t, `${t.name} day`, 'signin');
      }
    } catch (e) {
      ok(`[${night}] threw`, false, String((e && e.message) || e).slice(0, 240));
    }
  }
});

const failed = checks.filter((c) => !c.pass).length;
console.log(`\nSPLASH-POPOUT-BLUR VERIFY: ${failed ? `FAIL - ${failed}/${checks.length} failed` : `PASS - ${checks.length}/${checks.length}`}`);
process.exit(failed ? 1 : 0);
