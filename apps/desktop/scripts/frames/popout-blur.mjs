// THE BLUR BEHIND THE SIGN-IN POP-UPS (piece C; Fable, Dec 5, 6:10 pm: "One frame per theme of today's dim beside a lighter one, so Nick can choose later; ship with today's"), signed out, production's flags:
//   gh workflow run frames.yml --ref ci/actions-harness -f ref=<branch> -f themes=plateau -f widths=1366 -f tones=dark -f screens_file=apps/desktop/scripts/frames/popout-blur.mjs
//     -f screens=arbor-live,arbor-today,arbor-lighter,flux-live,flux-today,flux-lighter,nomad-live,nomad-today,nomad-lighter,machina-before,machina-blur,arbor-forgot,arbor-reset
//   <theme>-live      the sign-in pop-up as it is live without the blur (today's dim, sharp picture)
//   <theme>-today     the sign-in pop-up as built (today's dim, now with the 8 px blur)
//   <theme>-lighter   the same with a lighter dim, for Nick's choice later (not built)
//   machina-before    Machina with no layer, as live today; machina-blur: its clear blur layer as built (Machina has no dim to lighten)
// Each screen picks its own theme (the job's theme input is not used).
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_FLOURISH: '1', WS_PLACE: '1' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
const TOKEN = 'abcDEF0123456789_-abcDEF0123456789_-xyz0123';
const THEMES = {
  arbor: { key: 'plateau', door: '.arbor2-front-doors .arbor2-door.wz-arrival-signin', query: '', room: { attr: 'data-arbor2-room', night: 'night', day: 'day', clock: 'arbor2Clock' }, lighter: 'rgba(10,5,3,.45)' },
  flux: { key: 'flux', door: '.wz-flux5 [data-flux-door=login]', query: '', lighter: 'rgba(2,12,16,.45)' },
  machina: { key: 'machina', door: 'button.wz-arrival-signin', query: '', room: { attr: 'data-machina2-room', night: 'dark', day: 'light', clock: 'machina2Clock' } },
  nomad: { key: 'nomad', door: 'button.wz-arrival-signin, .nomad-front [data-nomad-door=signin] button.hit', query: '?nomad=1', lighter: 'rgba(8,4,0,.35)' },
};
const REACH = (sel) => `(() => { const b = [...document.querySelectorAll(${J(sel)})].find((e) => e.getBoundingClientRect().width > 0); if (!b) return null; const r = b.getBoundingClientRect(); const x = r.left + r.width / 2, y = r.top + r.height / 2; const t = document.elementFromPoint(x, y); return t && (t === b || b.contains(t)) ? { x: Math.round(x), y: Math.round(y) } : null; })()`;

const press = async (app, sel) => {
  await app.waitFor(`!!(${REACH(sel)})`, { label: sel.slice(0, 60), timeout: 15000 });
  const at = await app.evalJs(REACH(sel));
  await app.mouseMove(at.x, at.y); await app.mouseDown(at.x, at.y); await app.mouseUp(at.x, at.y); await sleep(500);
};

const shot = ({ theme, room = 'night', face = 'signin', style = null }) => async (app) => {
  const t = THEMES[theme];
  process.env.WS_ANON = '1';
  const hash = face === 'reset' ? `#/?reset=${TOKEN}` : '#/';
  await app.evalJs(`localStorage.setItem('wrizo-theme', '${t.key}'); sessionStorage.clear(); history.replaceState(null, '', '/${t.query}${hash}'); null`);
  await app.reload();
  await app.waitFor("!document.querySelector('.wz-splash') && !!document.querySelector('.wz-arrival')", { label: 'the front door', timeout: 25000 });
  if (t.room && t.room.clock) {
    await app.waitFor(`typeof window.${t.room.clock} === 'function'`, { label: 'the room clock', timeout: 10000 });
    await app.evalJs(`window.${t.room.clock}('${room === 'day' ? '12:00' : '23:00'}'); null`);
    await app.waitFor(`document.documentElement.getAttribute('${t.room.attr}') === '${t.room[room]}'`, { label: `the ${room} room`, timeout: 8000 });
  }
  if (face === 'signin' || face === 'forgot') await press(app, t.door);
  if (face === 'forgot') await press(app, '.wz-popout-forgot');
  await app.waitFor(`document.querySelector('.wz-popout')?.getAttribute('data-popout') === '${face}'`, { label: `the ${face} face`, timeout: 10000 });
  const worn = await app.evalJs("document.documentElement.getAttribute('data-theme')");
  if (worn !== t.key) throw new Error(`the page wears ${worn}, not ${t.key}`);
  if (style) await app.evalJs(`(() => { const s = document.createElement('style'); s.textContent = ${J(style)}; document.head.appendChild(s); })(); null`);
  await app.mouseMove(5, 760);
  await sleep(1200);
};

const lighter = (theme) => `.wz-arrival::after{ background:${THEMES[theme].lighter} !important; }`;
const PICTURE = '.wz-arrival > :is(.wz-popout-chart, .wz-hero.behind, .wz-mark), .wz-arrival > .arbor2-front.behind > *';
const SHARP = `${PICTURE}{ filter:none !important; }`;   // the picture as it is live today: sharp

export default {
  'arbor-live': shot({ theme: 'arbor', style: SHARP }),
  'flux-live': shot({ theme: 'flux', style: SHARP }),
  'nomad-live': shot({ theme: 'nomad', style: SHARP }),
  'arbor-today': shot({ theme: 'arbor' }),
  'arbor-lighter': shot({ theme: 'arbor', style: lighter('arbor') }),
  'flux-today': shot({ theme: 'flux' }),
  'flux-lighter': shot({ theme: 'flux', style: lighter('flux') }),
  'machina-before': shot({ theme: 'machina', style: `${SHARP} .wz-arrival::after{ display:none !important; }` }),
  'machina-blur': shot({ theme: 'machina' }),
  'nomad-today': shot({ theme: 'nomad' }),
  'nomad-lighter': shot({ theme: 'nomad', style: lighter('nomad') }),
  'arbor-forgot': shot({ theme: 'arbor', face: 'forgot' }),
  'arbor-reset': shot({ theme: 'arbor', face: 'reset' }),
};
