// A ONE-OFF MEASUREMENT (piece C; Fable, Dec 5, 6:10 pm: "Time the email field with it on and off"): typing into the sign-in pop-up's email field with the splash blurred behind it (J) and with the blur forced off (C),
// by the repo's L method (scripts/lib/l-method.mjs: clock and main-thread cost per key, six interleaved rounds, its own proof). Side branch only; not for a train.
const OFF = '.wz-arrival::after{ -webkit-backdrop-filter:none !important; backdrop-filter:none !important; }';
const PICTURE = '.wz-arrival[data-over-splash] > :is(.wz-popout-chart, .wz-hero.behind, .wz-mark), .wz-arrival[data-over-splash] > .arbor2-front.behind > *';
// the ways to blur, measured against no blur at all (C)
const VARIANTS = {
  picture: OFF + PICTURE + '{ filter:blur(8px) !important; }',
  layer: OFF + PICTURE + '{ filter:blur(8px) !important; will-change:transform !important; }',
  panel: '.wz-arrival .wz-popout{ will-change:transform !important; }',
  ship: '',   // the build as shipped (the picture blurred); C is the same build with the picture's blur forced off
};
const NO_PICTURE_BLUR = PICTURE + '{ filter:none !important; }';

export async function time(theme, variant = null) {
  Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_FLOURISH: '1', WS_PLACE: '1', WS_ANON: '1' });
  const { withHarness } = await import('../../runtime-verify.mjs');
  const { makeL } = await import('../../lib/l-method.mjs');
  const checks = [];
  const ok = (name, pass, detail = '') => { checks.push({ pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}  [${typeof detail === 'string' ? detail : JSON.stringify(detail)}]`); };
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const J = (v) => JSON.stringify(v);
  const T = {
    plateau: { door: '.arbor2-front-doors .arbor2-door.wz-arrival-signin', query: '' },
    flux: { door: '.wz-flux5 [data-flux-door=login]', query: '' },
    machina: { door: 'button.wz-arrival-signin', query: '' },
    nomad: { door: 'button.wz-arrival-signin, .nomad-front [data-door=signin]', query: '?nomad=1' },
  }[theme];
  const REACH = (sel) => `(() => { const b = [...document.querySelectorAll(${J(sel)})].find((e) => e.getBoundingClientRect().width > 0); if (!b) return null; const r = b.getBoundingClientRect(); const x = r.left + r.width / 2, y = r.top + r.height / 2; const t = document.elementFromPoint(x, y); return t && (t === b || b.contains(t)) ? { x: Math.round(x), y: Math.round(y) } : null; })()`;
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const press = async (sel) => {
      await app.waitFor(`!!(${REACH(sel)})`, { label: sel.slice(0, 60), timeout: 20000 });
      const at = await ev(REACH(sel));
      await app.mouseMove(at.x, at.y); await app.mouseDown(at.x, at.y); await app.mouseUp(at.x, at.y);
    };
    await app.emulateDpr(1, 1366, 768);
    const prepare = async (arm, on) => {
      await app.goto('/');
      await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-theme','${theme}'); history.replaceState(null,'','/${T.query}#/')`);
      await app.reload();
      await app.waitFor("!document.querySelector('.wz-splash') && !!document.querySelector('.wz-arrival')", { label: 'the front door', timeout: 25000 });
      const css = on ? (variant ? VARIANTS[variant] : '') : (variant === 'ship' ? NO_PICTURE_BLUR : OFF);
      if (css) await ev(`(() => { const s = document.createElement('style'); s.textContent = ${J(css)}; document.head.appendChild(s); })()`);
      await press(T.door);
      await app.waitFor("!!document.querySelector('.wz-popout input.wz-field')", { label: 'the pop-up', timeout: 10000 });
      await sleep(900);
      await press('.wz-popout input.wz-field');
      await sleep(300);
      return ev(`(() => { const f = document.querySelector('.wz-popout input.wz-field'); const pic = [...document.querySelectorAll(${J(PICTURE)})].filter((e) => getComputedStyle(e).visibility !== 'hidden' && e.getBoundingClientRect().width > 0); return { blur: getComputedStyle(document.querySelector('.wz-arrival'), '::after').backdropFilter, picture: pic.map((e) => getComputedStyle(e).filter), focused: document.activeElement === f, type: f.type }; })()`);
    };
    const stoodRight = (arm, on, s) => {
      if (!s || !s.focused || s.type !== 'email') return false;
      const blurred = s.picture.length > 0 && s.picture.every((f) => f === 'blur(8px)');
      if (!on) return s.blur === 'none' && !blurred && (variant !== 'ship' || s.picture.every((f) => f === 'none'));
      return variant === 'picture' || variant === 'layer' || variant === 'ship' ? s.blur === 'none' && blurred : s.blur === 'blur(8px)';
    };
    const L = makeL({ app, ev, sleep, prepare, stoodRight, cycle: 'thequickbrownfoxjumpsoverthelazydog' });
    if (!variant) await L.run(ok, { subject: `${theme}: the blur behind the sign-in pop-up` });
    else {
      const green = await L.runArms('the control against itself', { on: false });
      ok(`GREEN the control against itself: ${green.line}`, green.pass && green.enough && green.stoodRight, { enough: green.enough, stood: green.stoodRight });
      const l = await L.runArms(`${theme} ${variant}`, { on: true });
      ok(`L ${theme} ${variant}: no latency beyond the control's own spread: ${l.line}`, l.pass && l.enough && l.stoodRight, { enough: l.enough, stood: l.stoodRight });
    }
  });
  const failed = checks.filter((c) => !c.pass).length;
  console.log(`\nZZ-BLUR-TIMING-${theme.toUpperCase()}${variant ? `-${variant.toUpperCase()}` : ''} VERIFY: ${failed ? `FAIL - ${failed}/${checks.length} failed` : `PASS - ${checks.length}/${checks.length}`}`);
  process.exit(failed ? 1 : 0);
}
