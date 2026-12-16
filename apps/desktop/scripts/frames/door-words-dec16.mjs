// THE FRONT DOORS' WORDS, as frames to look at (VISUAL-B, Dec 16; Fable, 2:04 pm: "New" and "Continue" in Machina and Flux, and on hover in Nomad; Arbor's Write and Resume). Signed out, at 1366, production's flags.
//   gh workflow run frames.yml --ref ci/actions-harness -f ref=<sha> -f themes=plateau -f widths=1366 -f tones=dark -f screens_file=apps/desktop/scripts/frames/door-words-dec16.mjs -f screens=<names below>
// Each screen picks its own theme and room. A frame is a LOOK (a PNG a person reads), never a verdict; the checks are scripts/harness/door-words-dec5.mjs, flux-doors-d1.mjs, visual-3-lettering.mjs, nomad-splash4-live.mjs.
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_FLOURISH: '1', WS_PLACE: '1' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
const THEMES = {
  arbor: { key: 'plateau', door: '.arbor2-front-doors .arbor2-door', query: '', settle: 6500, room: { attr: 'data-arbor2-room', night: 'night', day: 'day', clock: 'arbor2Clock' } },
  machina: { key: 'machina', door: 'button.wz-arrival-signin', query: '', settle: 6500, room: { attr: 'data-machina2-room', night: 'dark', day: 'light', clock: 'machina2Clock' } },
  flux: { key: 'flux', door: '.wz-flux5 [data-flux-door=login]', query: '', settle: 8500 },
  nomad: { key: 'nomad', door: '[data-nomad-door] button.hit', query: '?nomad=1', settle: 11000 },
};
const shot = ({ theme, room = 'night', over = null }) => async (app) => {
  const t = THEMES[theme];
  process.env.WS_ANON = '1';
  await app.evalJs(`localStorage.clear(); localStorage.setItem('wrizo-theme', '${t.key}'); localStorage.setItem('wrizo-splash-hold', '50'); ${theme === 'nomad' ? "localStorage.setItem('wrizo-nomad', '1');" : ''} sessionStorage.clear(); history.replaceState(null, '', '/${t.query}#/'); null`);
  await app.emulateDpr(1, 1366, 768);
  await app.reload();
  try { await app.waitFor("!document.querySelector('.wz-splash') && !!document.querySelector('.wz-arrival')", { label: 'the front door', timeout: 40000 }); } catch { /* the frame shows what is there */ }
  if (t.room) {
    try {
      await app.waitFor(`typeof window.${t.room.clock} === 'function'`, { label: 'the room clock', timeout: 10000 });
      await app.evalJs(`window.${t.room.clock}('${room === 'day' ? '12:00' : '23:00'}'); null`);
      await app.waitFor(`document.documentElement.getAttribute('${t.room.attr}') === '${t.room[room]}'`, { label: `the ${room} room`, timeout: 8000 });
    } catch { /* the frame shows what is there */ }
  }
  await app.mouseMove(5, 760);
  await sleep(t.settle);
  if (theme === 'flux') {   // its doors glitch for a moment every few seconds: the frame is taken just after both read
    try { await app.waitFor("['[ NEW ]', '[ CONTINUE ]'].every((w) => (document.querySelector('.wz-flux5')?.textContent || '').includes(w))", { label: 'both doors reading', timeout: 12000 }); } catch { /* the frame shows what is there */ }
  }
  if (over !== null) {
    const at = await app.evalJs(`(() => { const b = [...document.querySelectorAll(${J(t.door)})][${over}]; if (!b) return null; const r = b.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()`);
    if (at) await app.mouseMove(at.x, at.y);
    await sleep(900);
  }
};
export default {
  'arbor-night': shot({ theme: 'arbor' }),
  'arbor-day': shot({ theme: 'arbor', room: 'day' }),
  'machina-night': shot({ theme: 'machina' }),
  'machina-day': shot({ theme: 'machina', room: 'day' }),
  flux: shot({ theme: 'flux' }),
  'nomad-new': shot({ theme: 'nomad', over: 0 }),
  'nomad-continue': shot({ theme: 'nomad', over: 1 }),
};
