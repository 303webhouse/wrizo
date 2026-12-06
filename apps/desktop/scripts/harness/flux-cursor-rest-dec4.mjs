// FLUX'S WORDMARK CURSOR YIELDS AT HER KEY (Fable, Dec 4, 7:01 pm). The blinking block after WRIZ is an animation on a drawn shape, so while it ran every typed key waited for the next frame.
// Nick likes it moving: at rest it blinks as before. While she writes it stands lit and still and blinks again at her pause; in Wire In, where it is hidden, it does not run; on the front door and
// the Desk, where it is not displayed, it does not run. The same tip: Arbor's sun no longer flutters a leaf that is never drawn.
//   R   at rest, Draft: the corner cursor is seen and blinks as before (1.05 s, about four changes in 2.1 s)
//   W   while she writes (real keys, gaps up to 0.9 s): it stands lit, and nothing runs for it
//   P   at her pause it blinks again          P2  and is seen blinking when the chrome returns
//   J   Wire In: no cursor blink runs, with the pointer still or moved     J2  Esc out: it is seen blinking again
//   F   the front door (signed out): no cursor blink runs on a cursor that is not displayed     F2  the Desk (signed in): the same
//   S   Arbor by day, 17 s: no leaf is ever set fluttering, and the sun still writes the afternoon's ground
//   M   (mutant) the held cursor made to blink: W's read goes red
// Run (repo root; the Actions harness): node apps/desktop/scripts/harness/flux-cursor-rest-dec4.mjs
Object.assign(process.env, { WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_REORG: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'} ${name}${pass || !detail ? '' : '  ' + String(detail).slice(0, 1200)}`); };
const J = (v) => JSON.stringify(v);
const ID = 'fcr1';
// the corner cursor: whether it is seen, what it is told to run, and what runs
const CUR = `(() => { const c = document.querySelector('[data-flux-appmark] [data-flux-cursor]'); if (!c) return null;
  let o = 1, shown = true; for (let n = c; n && n.nodeType === 1; n = n.parentNode) { const s = getComputedStyle(n); if (n !== c) o *= parseFloat(s.opacity); if (s.display === 'none' || s.visibility === 'hidden' || n.getAttribute('display') === 'none') shown = false; }   // its own opacity is the blink, not whether it is seen
  const s = getComputedStyle(c), r = c.getBoundingClientRect();
  return { own: s.opacity, seen: shown && o > 0.5 && r.width > 0 && r.height > 0, name: s.animationName, dur: s.animationDuration, running: c.getAnimations().filter((a) => a.playState === 'running').length, keys: !!c.closest('.flux5-mark[data-keys]') }; })()`;
// how many times its own opacity changes in 2.1 s
const CHANGES = `new Promise((done) => { const c = document.querySelector('[data-flux-appmark] [data-flux-cursor]'); if (!c) return done(-1); let was = getComputedStyle(c).opacity, n = 0; const t0 = performance.now();
  const t = setInterval(() => { const now = getComputedStyle(c).opacity; if (now !== was) { n += 1; was = now; } if (performance.now() - t0 >= 2100) { clearInterval(t); done(n); } }, 40); })`;
// every cursor blink the page counts as running, with whether its shape is displayed
const BLINKS = `document.getAnimations().filter((a) => a.animationName === 'flux5-blink' && a.playState === 'running').map((a) => { const c = a.effect.target; let why = 'displayed';
  for (let n = c; n && n.nodeType === 1; n = n.parentNode) { const s = getComputedStyle(n); if (s.display === 'none' || n.getAttribute('display') === 'none') { why = 'not displayed: ' + n.tagName + ' ' + (n.getAttribute('class') || [...n.attributes].map((x) => x.name).join(' ')); break; } if (s.visibility === 'hidden') { why = 'hidden: ' + n.tagName + ' ' + (n.getAttribute('class') || ''); break; } }
  return why; })`;

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const soft = async (expr, timeout = 20000) => { try { await app.waitFor(expr, { label: expr.slice(0, 60), timeout }); return true; } catch { return false; } };
  const press = (c) => app.cdp('Input.dispatchKeyEvent', { type: 'keyDown', key: c, text: c, unmodifiedText: c, code: 'KeyA', windowsVirtualKeyCode: 65 }).then(() => app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: c, code: 'KeyA', windowsVirtualKeyCode: 65 }));
  const move = async (x, y) => { await app.mouseMove(x, y); await app.mouseMove(x + 8, y + 6); await sleep(300); };
  const boot = async (hash, ready) => {
    await ev(`history.replaceState(null, '', '/#${hash}'); null`);
    await app.reload();
    const stood = await soft(`${ready} && !document.querySelector('.wz-splash')`, 60000);
    await sleep(1200);
    return stood;
  };
  const PAGE = "!!document.querySelector('.forward-only-editor')";
  const standDraft = async () => {
    await ev(`localStorage.setItem('wrizo-theme', 'flux'); localStorage.setItem('wrizo-mode-page-${ID}', 'drafting'); null`);
    await boot(`/page/${ID}`, PAGE);
    await move(1300, 700);
    await sleep(800);
  };
  const theme = () => ev("document.documentElement.getAttribute('data-theme')");
  // type at the page's end with gaps as a writer leaves them, reading the cursor after each key
  const write = async () => {
    await ev("document.querySelector('.forward-only-editor').focus(); true");
    const reads = [];
    for (const gap of [150, 150, 400, 900, 150, 900, 150, 150]) { await press('a'); await sleep(gap); reads.push(await ev(CUR)); }
    return reads;
  };
  const heldLit = (reads) => reads.length === 8 && reads.every((x) => x && x.running === 0 && x.own === '1');

  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); localStorage.setItem('wrizo-theme','flux'); true");
  await app.reload();
  await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 20000 });
  await ev(`window.wrizoCreateJournalPage(${J({ id: ID, text: 'The lamp is warm and the river is loud tonight.', createdAt: '2026-04-01T00:00:00.000Z', origin: 'loose', source: 'page' })}); window.wrizoFlushNow(); true`);

  await standDraft();
  const r = await ev(CUR), rn = await ev(CHANGES);
  ok(`R at rest the corner cursor is seen and blinks, 1.05 s, as before (${rn} changes in 2.1 s)`, (await theme()) === 'flux' && !!r && r.seen && r.name === 'flux5-blink' && r.dur === '1.05s' && r.running === 1 && rn >= 3 && rn <= 5, J({ r, rn }));

  const w = await write();
  ok('W while she writes it stands lit and still: after each of 8 keys, gaps up to 0.9 s, nothing runs for it', heldLit(w), J(w));
  await sleep(2200);
  const p = await ev(CUR), pn = await ev(CHANGES);
  ok(`P at her pause it blinks again (${pn} changes in 2.1 s)`, !!p && p.name === 'flux5-blink' && p.running === 1 && pn >= 3 && pn <= 5, J({ p, pn }));
  await move(900, 300);
  await sleep(2200);
  const p2 = await ev(CUR);
  ok('P2 and it is seen blinking when the chrome returns', !!p2 && p2.seen && p2.running === 1, J(p2));

  await ev(`localStorage.setItem('wrizo-mode-page-${ID}', 'journal'); null`);
  await boot(`/page/${ID}`, `${PAGE} && document.documentElement.hasAttribute('data-flux3-jacked')`);
  await sleep(3000);
  const jacked = await ev("document.documentElement.hasAttribute('data-flux3-jacked')");
  const j1 = await ev(BLINKS);
  await move(700, 400);
  const j2 = await ev(BLINKS);
  ok('J in Wire In no cursor blink runs, with the pointer still or moved', jacked && j1.length === 0 && j2.length === 0, J({ jacked, still: j1, moved: j2 }));
  await app.cdp('Input.dispatchKeyEvent', { type: 'rawKeyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
  await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
  await soft("!document.documentElement.hasAttribute('data-flux3-jacked')");
  await sleep(2200); await move(900, 300); await sleep(1500);
  const out = await ev(CUR);
  ok('J2 out of Wire In by Esc it is seen blinking again', !!out && out.seen && out.running === 1 && out.name === 'flux5-blink', J(out));

  process.env.WS_ANON = '1';
  // TRUST piece D (Dec 5): F is a device that never signed in. A device that signed in earlier and then finds no session is LOCKED on the sign-in form (its session ended; nothing is removed),
  // so the marks of the signed-in sections above (who held the device, when it last synced) are forgotten first.
  await ev("localStorage.removeItem('wz.owner'); localStorage.removeItem('writer-studio-last-sync'); null");
  let door, doorUp;
  try {
    doorUp = await boot('/', "!!document.querySelector('.wz-arrival') && !!document.querySelector('.wz-flux5')");
    await sleep(7000);
    door = await ev(BLINKS);
  } finally { delete process.env.WS_ANON; }
  ok('F on the front door no cursor blink runs on a cursor that is not displayed', doorUp && door.every((x) => x === 'displayed'), J({ doorUp, door }));
  const deskUp = await boot('/', "!!document.querySelector('.wz-arrival')");
  await sleep(7000);
  const desk = await ev(BLINKS);
  ok('F2 on the Desk, signed in, the same', deskUp && (await theme()) === 'flux' && desk.every((x) => x === 'displayed'), J({ deskUp, desk }));

  await ev("localStorage.setItem('wrizo-theme', 'plateau'); localStorage.setItem('wrizo-mode-page-" + ID + "', 'drafting'); null");
  await boot(`/page/${ID}`, PAGE);
  await ev("document.documentElement.setAttribute('data-room', 'light'); null");
  await soft("document.documentElement.getAttribute('data-arbor2-room') === 'day' && !!document.querySelector('.arbor2-sun-leaf')");
  const room = await ev("[document.documentElement.getAttribute('data-theme'), document.documentElement.getAttribute('data-arbor2-room'), document.querySelectorAll('.arbor2-sun-leaf').length]");
  await ev("window.__flut = 0; new MutationObserver((l) => { for (const m of l) if (m.target.hasAttribute('data-flutter')) window.__flut += 1; }).observe(document.querySelector('.arbor2-sun'), { subtree: true, attributes: true, attributeFilter: ['data-flutter'] }); true");
  await sleep(17000);
  const flut = await ev('window.__flut');
  const ground = await ev("[document.documentElement.style.getPropertyValue('--arbor2-day-ground'), document.documentElement.style.getPropertyValue('--arbor2-afternoon')]");
  ok(`S Arbor by day, 17 s: no leaf is set fluttering (${flut}), and the sun still writes the afternoon's ground`, room[0] === 'plateau' && room[1] === 'day' && room[2] > 0 && flut === 0 && /^#/.test(ground[0]) && ground[1] !== '', J({ room, flut, ground }));

  await standDraft();
  await ev("(() => { const s = document.createElement('style'); s.textContent = '.flux5-mark[data-keys] [data-flux-cursor]{ animation:flux5-blink 1.05s steps(1) infinite !important; }'; document.head.appendChild(s); return true; })()");
  const m = await write();
  ok('M (mutant) the held cursor made to blink: it landed, and W goes red', m.some((x) => x && x.keys && x.running === 1) && !heldLit(m), J(m));
});

const bad = checks.filter((c) => !c.pass).length;
console.log(bad || checks.length !== 10 ? `\nFLUX-CURSOR-REST-DEC4 VERIFY: FAIL - ${bad}/${checks.length} failed${checks.length !== 10 ? ' (10 expected)' : ''}` : `\nFLUX-CURSOR-REST-DEC4 VERIFY: PASS (${checks.length} checks)`);
process.exit(bad || checks.length !== 10 ? 1 : 0);
