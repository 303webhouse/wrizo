// D3, THE ACCOUNT BOX IN THE MIDDLE OF THE WINDOW (Nick, Dec 6, 3:06 am, from the Wrizors' box-01 to box-04: "Middle of the window in every theme is fine"; Fable's 3:06 am entry, D3), signed out, production's flags:
//   gh workflow run frames.yml --ref ci/actions-harness -f ref=<branch> -f themes=plateau -f widths=1366 -f tones=dark -f screens_file=apps/desktop/scripts/frames/d3-account-box.mjs -f screens=<names below>
//   <theme>-<face>-<size>   theme: arbor | machina | flux | nomad;  face: signin | account (Create Account) | forgot | reset;  size: 1366 (a 1366 x 768 window) | 390 (a 390 x 844 phone-width window)
//   arbor-signin-day-1366, machina-signin-day-1366   the same sign-in face in the day room (the box keeps its own colours)
//   machina-account-short-1366                        Create Account in a short window (1366 x 560): it scrolls INSIDE the box, 24 px clear above and below
// Each screen picks its own theme (the job's theme input is not used). Each prints `D3-BOX <screen> {...}`: the window, the box's rect, and how far the box's centre is from the window's centre (0 means the middle).
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_FLOURISH: '1', WS_PLACE: '1' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
const TOKEN = 'abcDEF0123456789_-abcDEF0123456789_-xyz0123';
const THEMES = {
  arbor: { key: 'plateau', door: '.arbor2-front-doors .arbor2-door', text: 'Resume Writing', query: '', room: { attr: 'data-arbor2-room', night: 'night', day: 'day', clock: 'arbor2Clock' } },
  flux: { key: 'flux', door: '.wz-flux5 [data-flux-door=login]', query: '' },
  machina: { key: 'machina', door: 'button.wz-arrival-signin', query: '', room: { attr: 'data-machina2-room', night: 'dark', day: 'light', clock: 'machina2Clock' } },
  nomad: { key: 'nomad', door: 'button.wz-arrival-signin, .nomad-front [data-nomad-door=signin] button.hit', query: '?nomad=1' },
};
const REACH = (sel, text) => `(() => { const b = [...document.querySelectorAll(${J(sel)})].find((e) => e.getBoundingClientRect().width > 0 && (${J(text || '')} === '' || e.textContent.trim() === ${J(text || '')})); if (!b) return null; const r = b.getBoundingClientRect(); const x = r.left + r.width / 2, y = r.top + r.height / 2; const t = document.elementFromPoint(x, y); return t && (b === t || b.contains(t)) ? { x, y } : { x, y, covered: true }; })()`;

const press = async (app, sel, text) => {
  await app.waitFor(`!!(${REACH(sel, text)})`, { label: sel.slice(0, 60), timeout: 15000 });
  const at = await app.evalJs(REACH(sel, text));
  await app.mouseMove(at.x, at.y); await app.mouseDown(at.x, at.y); await app.mouseUp(at.x, at.y); await sleep(500);
};

const SIZES = { 1366: [1366, 768], 390: [390, 844], short: [1366, 560] };
const READ = "(() => { const p = document.querySelector('.wz-popout'); const a = document.querySelector('.wz-arrival'); if (!p || !a) return null; const r = p.getBoundingClientRect(); const w = a.getBoundingClientRect(); return { win: [innerWidth, innerHeight], arrival: [Math.round(w.width), Math.round(w.height)], box: [Math.round(r.left * 10) / 10, Math.round(r.top * 10) / 10, Math.round(r.width * 10) / 10, Math.round(r.height * 10) / 10], dx: Math.round(((r.left + r.width / 2) - (w.left + w.width / 2)) * 10) / 10, dy: Math.round(((r.top + r.height / 2) - (w.top + w.height / 2)) * 10) / 10, scrolls: p.scrollHeight > p.clientHeight + 1 || [...p.querySelectorAll('.wz-popout-scroll')].some((s) => s.scrollHeight > s.clientHeight + 1) }; })()";

const shot = ({ theme, face, size = '1366', room = 'night' }) => async (app) => {
  const t = THEMES[theme];
  process.env.WS_ANON = '1';
  const hash = face === 'reset' ? `#/?reset=${TOKEN}` : '#/';
  await app.evalJs(`localStorage.clear(); localStorage.setItem('wrizo-theme', '${t.key}'); sessionStorage.clear(); history.replaceState(null, '', '/${t.query}${hash}'); null`);
  const [w, h] = SIZES[size];
  await app.emulateDpr(1, w, h);
  await app.reload();
  await app.waitFor("!document.querySelector('.wz-splash') && !!document.querySelector('.wz-arrival')", { label: 'the front door', timeout: 25000 });
  if (t.room && t.room.clock) {
    await app.waitFor(`typeof window.${t.room.clock} === 'function'`, { label: 'the room clock', timeout: 10000 });
    await app.evalJs(`window.${t.room.clock}('${room === 'day' ? '12:00' : '23:00'}'); null`);
    await app.waitFor(`document.documentElement.getAttribute('${t.room.attr}') === '${t.room[room]}'`, { label: `the ${room} room`, timeout: 8000 });
  }
  // (a device that holds marks boots onto the sign-in form: the door is not there to press)
  if (face !== 'reset' && !(await app.evalJs("!!document.querySelector('.wz-popout')"))) await press(app, t.door, t.text);
  if (face === 'forgot') await press(app, '.wz-popout-forgot');
  if (face === 'account') await press(app, '.wz-popout-switch:not(.wz-popout-intake)');
  await app.waitFor(`document.querySelector('.wz-popout')?.getAttribute('data-popout') === '${face}'`, { label: `the ${face} face`, timeout: 10000 });
  const worn = await app.evalJs("document.documentElement.getAttribute('data-theme')");
  if (worn !== t.key) throw new Error(`the page wears ${worn}, not ${t.key}`);
  await app.mouseMove(5, h - 8);
  await sleep(1200);
  console.log(`D3-BOX ${theme}-${face}-${size}${room === 'day' ? '-day' : ''} ` + J(await app.evalJs(READ)));
};

const screens = {};
for (const theme of Object.keys(THEMES)) for (const face of ['signin', 'account', 'forgot', 'reset']) for (const size of ['1366', '390']) screens[`${theme}-${face}-${size}`] = shot({ theme, face, size });
screens['arbor-signin-day-1366'] = shot({ theme: 'arbor', face: 'signin', room: 'day' });
screens['machina-signin-day-1366'] = shot({ theme: 'machina', face: 'signin', room: 'day' });
screens['machina-account-short-1366'] = shot({ theme: 'machina', face: 'account', size: 'short' });
screens['arbor-account-short-1366'] = shot({ theme: 'arbor', face: 'account', size: 'short' });
export default screens;
