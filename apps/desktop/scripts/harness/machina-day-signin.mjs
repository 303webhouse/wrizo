// MACHINA'S SIGN-IN BOX BY DAY (FIX; Fable, Dec 9, 4:53 pm (c); Nick with the Wrizors: the front door's ground stays the dark ember by day and by night, only the box changes). RED FIRST.
//   D1  by day the box's ground and words read the day room's tokens, on the sign-in, create-account and forgot faces
//   D2  by day every word in the box reads at 4.5:1 or better and every field's and button's edge at 3:1 or better; the 18+ tick's mark is ink
//   N1  by night every colour in the box is what it was
//   G1  the ground behind the box is the same by day and by night
//   C1  the neutral cast takes its own day tokens
//
// Run: node scripts/harness/machina-day-signin.mjs (from apps/desktop; Actions)
process.env.WS_MACHINA2 = 'default';   // the live look: the driver pins ?machina2=0 otherwise, and that Machina has no day room
const { withHarness } = await import('../runtime-verify.mjs');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
const J = JSON.stringify;
const wasAnon = process.env.WS_ANON;

// every colour the box shows, and the day tokens as the page resolves them
const READ = `(() => { const box = document.querySelector('.wz-popout'); if (!box) return null;
  const cs = (n, p) => getComputedStyle(n, p);
  const token = (name) => { const s = document.createElement('span'); s.style.color = 'var(' + name + ')'; box.appendChild(s); const c = getComputedStyle(s).color; s.remove(); return c; };
  const shown = (n) => n.getClientRects().length > 0 && cs(n).visibility !== 'hidden';
  const all = (sel) => [...box.querySelectorAll(sel)].filter(shown);
  const words = all('.wz-bighead, .wz-sub, .wz-error, .wz-link, .wz-adult, .wz-btn, .wz-field').map((n) => ({ cls: n.className, color: cs(n).color }));
  const edges = all('.wz-field, .wz-btn, .wz-adult-box').map((n) => ({ cls: n.className, focused: document.activeElement === n, color: cs(n).borderTopColor }));
  const field = all('.wz-field')[0];
  const tick = box.querySelector('.wz-adult-box');
  const front = document.querySelector('.wz-arrival');
  return { face: box.getAttribute('data-popout'), room: document.documentElement.getAttribute('data-machina2-room'), ground: cs(box).backgroundColor, edge: cs(box).borderTopColor,
    words, edges, placeholder: field ? cs(field, '::placeholder').color : null, mark: tick ? cs(tick).getPropertyValue('--adult-mark').trim() : null, markInk: tick ? token('--text-hi') : null,
    day: { surface: token('--chrome-surface'), hi: token('--text-hi'), low: token('--text-low') },
    covers: front ? (() => { const r = front.getBoundingClientRect(); return r.left <= 0 && r.top <= 0 && r.right >= innerWidth && r.bottom >= innerHeight; })() : false,
    behind: front ? [cs(front).backgroundColor, cs(front).backgroundImage, ...[...front.querySelectorAll(':scope > .wz-ambient')].map((a) => cs(a).backgroundImage)].join(' | ') : null }; })()`;

const rgb = (s) => (String(s).match(/[0-9.]+/g) || []).slice(0, 3).map(Number);
const lum = (s) => { const [r, g, b] = rgb(s).map((v) => { const c = v / 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };

process.env.WS_INTAKE = '0';   // FIX, Dec 16: the first-time intake is on for everyone. This file reads all three faces of the pop-out, sign-up among them: its device holds the way back, ?intake=0. The first-time doors are read by intake-on-dec16.mjs.
try { await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const soft = async (expr, timeout = 8000) => { try { await app.waitFor(expr, { timeout, label: expr.slice(0, 60) }); return true; } catch { return false; } };
  const open = async ({ room, cast = null }) => {
    process.env.WS_ANON = '1';
    await app.emulateDpr(1, 1366, 768);
    await app.goto('/');
    await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-theme', 'machina');
      ${cast ? `localStorage.setItem('wrizo-machina-cast', '${cast}');` : ''} history.replaceState(null, '', '/#/'); null`);
    await app.reload();
    await soft("!document.querySelector('.wz-splash') && !!document.querySelector('.wz-arrival')", 25000);
    if (cast) await soft(`document.documentElement.getAttribute('data-cast') === '${cast}'`);
    await ev(`document.documentElement.setAttribute('data-room', '${room}'); null`);
    await soft(`document.documentElement.getAttribute('data-machina2-room') === '${room}'`);
    if (!(await ev("!!document.querySelector('.wz-popout')"))) { await soft("(() => { const b = document.querySelector('.wz-arrival-signin'); return !!b && !b.disabled; })()", 15000); await ev("document.querySelector('.wz-arrival-signin')?.click(); null"); }
    await soft("!!document.querySelector('.wz-popout')");
    await sleep(500);
  };
  const face = async (sel) => { await ev(`document.querySelector(${J(sel)})?.click(); null`); await sleep(500); return ev(READ); };
  const faces = async (opts) => {
    await open(opts);
    const signin = await ev(READ);
    const account = await face('.wz-popout-switch');
    await open(opts);
    const forgot = await face('.wz-popout-forgot');
    return [signin, account, forgot];
  };

  const day = await faces({ room: 'light' });
  const names = ['signin', 'account', 'forgot'];
  const got = day.map((f) => f && f.face);
  const dayWords = (f) => f.words.every((w) => w.color === f.day.hi || w.color === f.day.low);
  ok('D1 by day the box\'s ground and words read the day tokens, on all three faces',
    J(got) === J(names) && day.every((f) => f && f.room === 'light' && f.ground === f.day.surface && f.words.length > 2 && dayWords(f) && (f.placeholder === null || f.placeholder === f.day.low)),
    { got, faces: day.map((f) => f && { ground: f.ground, day: f.day, off: f.words.filter((w) => w.color !== f.day.hi && w.color !== f.day.low).slice(0, 4), placeholder: f.placeholder }) });
  ok('D2 by day every word reads at 4.5:1, every edge at 3:1, and the tick\'s mark is ink',
    day.every((f) => f && lum(f.ground) > 0.7 && f.words.every((w) => ratio(w.color, f.ground) >= 4.5) && f.edges.length > 0 && f.edges.every((e) => ratio(e.color, f.ground) >= 3) && ratio(f.edge, f.ground) >= 3) && !!day[1].mark && !/ff9800|152, ?0\b/i.test(day[1].mark),
    day.map((f) => f && { ground: f.ground, weakWords: f.words.filter((w) => ratio(w.color, f.ground) < 4.5).slice(0, 3), weakEdges: f.edges.filter((e) => ratio(e.color, f.ground) < 3).slice(0, 3), box: Math.round(ratio(f.edge, f.ground) * 10) / 10, mark: f.mark }));

  const night = await faces({ room: 'dark' });
  const GROUND = 'rgb(21, 23, 25)', HI = 'rgb(230, 232, 234)', LOW = 'rgb(154, 161, 168)', CONSENT = 'rgb(140, 128, 112)';   // the consent line by night is the shared warm grey, as it was
  ok('N1 by night every colour in the box is what it was: the ground #151719, the words #E6E8EA and #9AA1A8, the edges #9AA1A8',
    night.every((f) => f && f.room === 'dark' && f.ground === GROUND && f.edge === LOW && f.words.every((w) => (/wz-consent/.test(w.cls) ? w.color === CONSENT : w.color === HI || w.color === LOW)) && f.edges.filter((e) => !e.focused).every((e) => e.color === LOW) && (f.placeholder === null || f.placeholder === LOW)),
    night.map((f) => f && { face: f.face, ground: f.ground, edge: f.edge, off: f.words.filter((w) => w.color !== HI && w.color !== LOW && w.color !== CONSENT).slice(0, 3), edges: f.edges.filter((e) => !e.focused && e.color !== LOW).slice(0, 3) }));
  // the front door is the ground: it fills the window and is opaque, so what the page paints under it is never seen
  // SUCCESSOR (Dec 26, Fable l124-fable-2: the front door wears the room's ground, light by day, dark by night; it still covers and is opaque). As it stood, verbatim:
  //> ok('G1 the ground behind the box is the same by day and by night', !!day[0] && !!night[0] && day[0].covers && night[0].covers && !/^rgba\(.*, 0\)/.test(day[0].behind) && day[0].behind === night[0].behind, { day: day[0] && day[0].behind, night: night[0] && night[0].behind });
  ok("G1 the ground behind the box is the room's own, light by day and dark by night, opaque and covering", !!day[0] && !!night[0] && day[0].covers && night[0].covers && !/^rgba\(.*, 0\)/.test(day[0].behind) && day[0].behind.startsWith(HI) && night[0].behind.startsWith(GROUND), { day: day[0] && day[0].behind, night: night[0] && night[0].behind });

  await open({ room: 'light', cast: 'neutral' });
  const warm = await ev(READ);
  ok('C1 the neutral cast takes its own day tokens', !!warm && warm.ground === warm.day.surface && !!day[0] && warm.day.surface !== day[0].day.surface && lum(warm.ground) > 0.7, { warm: warm && { ground: warm.ground, day: warm.day }, plain: day[0] && day[0].day });
}); } catch (e) { ok('the run finished', false, e.message); }
process.env.WS_ANON = wasAnon;

let bad = 0;
for (const c of checks) { console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  -- ${c.detail.slice(0, 900)}`}`); if (!c.pass) bad += 1; }
console.log(bad ? `\nMACHINA-DAY-SIGNIN VERIFY: FAIL - ${bad}/${checks.length} failed` : `\nMACHINA-DAY-SIGNIN VERIFY: PASS (${checks.length} checks)`);
process.exit(bad || !checks.length ? 1 : 0);
