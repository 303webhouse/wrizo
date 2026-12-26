// THE FRONT DOORS' PRESS AREA ON A NARROW WINDOW (POLISH; Fable, Dec 6, 4:55 am line 7 and Dec 9, 1:19 pm: "Start Writing and Resume Writing get a press area 44 px tall under 600 px wide (today 50 x 22 at 390). The
// drawing does not move."). Read live on the redesigns as they ship, signed out and signed in, in Arbor, Machina and Flux, at 390 x 844 and 599 x 800 (and 600 x 800, where nothing changes).
// NOT Nomad (gated, ?nomad=1): its two doors are drawn 16 px apart at 390 (22 at 599), so two 44 px press areas cannot exist without moving the drawing; measured 16 and 22 px tall, reported to Fable and NOMAD.
// The press area is MEASURED, not read from a stylesheet: from the door's middle, how many pixels up and down still land on that door (document.elementFromPoint).
//
//   T1  under 600 px every front door's press area is 44 px tall or more, and 44 px wide or more
//   T2  the doors keep to themselves: each door's own middle lands on it, no point lands on two doors' words, and Arbor's "Create Account" link under the second door is still pressable
//   T3  a real press at the top edge of a door's press area, and at its bottom edge, does what the door does (signed out: Resume Writing opens sign-in)
//   T4  (mutant, asserted landed) the pads taken away: the press area falls under 44, and the drawing stands exactly where it stood (the pads move nothing)
//   T5  at 600 px nothing is padded (the rule is for under 600 px only)
//
// Run (the Actions harness, or a box turn):  node apps/desktop/scripts/harness/door-press-44.mjs
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

// the redesigns as they ship: asked for before the driver is loaded (it pins the old looks for files that do not ask)
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default' });
const { withHarness } = await import('../runtime-verify.mjs');
const FRAMES = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'door-press-44');
fs.mkdirSync(FRAMES, { recursive: true });
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
const waitSoft = async (app, expr, opts) => { try { await app.waitFor(expr, opts); return true; } catch { return false; } };

const THEMES = {
  plateau: { sel: '.arbor2-front-doors .arbor2-door', query: '' },
  machina: { sel: '.wz-arrival-doors:not(.wz-arrival-doors-ghost) button', query: '' },
  flux: { sel: '.wz-flux5 [data-flux-door]', query: '' },
};
const doorsOf = (sel) => `[...document.querySelectorAll(${J(sel)})].filter((b) => b.getBoundingClientRect().width > 2 && getComputedStyle(b).visibility !== 'hidden')`;
// what she sees of a door: its word (Arbor's word span, Flux's drawn text, Nomad's drawn group) or the button itself
const READ = (sel) => `(() => { const bs = ${doorsOf(sel)}; const q = (v) => Math.round(v * 10) / 10;
  const own = (b, h) => !!h && (h === b || b.contains(h));
  const look = (b) => b.querySelector('.arbor2-door-hand') || b.querySelector('text.cmd') || (b.closest('[data-nomad-door]') ? b.closest('[data-nomad-door]').querySelector('text') : null) || b;
  return { W: innerWidth, H: innerHeight, theme: document.documentElement.getAttribute('data-theme'),
    create: (() => { const c = document.querySelector('.arbor2-door-create'); if (!c || c.getBoundingClientRect().width < 2) return null; const r = c.getBoundingClientRect(); const x = r.left + r.width / 2, y = r.top + r.height / 2; return { reached: own(c, document.elementFromPoint(x, y)), y: q(y) }; })(),
    doors: bs.map((b) => { const r = b.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2; const mid = own(b, document.elementFromPoint(x, y));
      let up = 0, down = 0, left = 0, right = 0;
      if (mid) { while (up < 60 && own(b, document.elementFromPoint(x, y - up - 1))) up++; while (down < 60 && own(b, document.elementFromPoint(x, y + down + 1))) down++;
        while (left < 200 && own(b, document.elementFromPoint(x - left - 1, y))) left++; while (right < 200 && own(b, document.elementFromPoint(x + right + 1, y))) right++; }
      const w = look(b).getBoundingClientRect();
      return { word: (b.getAttribute('aria-label') || b.textContent || '').replace(/\\s+/g, ' ').trim(), mid, up, down, tall: mid ? up + down + 1 : 0, wide: mid ? left + right + 1 : 0, x: q(x), y: q(y), look: [q(w.left), q(w.top), q(w.width), q(w.height)] }; }) }; })()`;
const SIGNIN = "!!document.querySelector(\".wz-arrival input.wz-field[type='password']\")";
const GONE = "!document.querySelector('.wz-arrival-write') && !document.querySelector('.wz-flux5[role=group]')";
const PAGE = "!!document.querySelector('.forward-only-editor, .mode-page textarea, .mode-page [contenteditable=\"true\"]')";
// the mutant: every pad this tip adds, taken back out
const NOPADS = `:root[data-arbor2] .arbor2-door.arbor2-door.arbor2-door::after{ top:50% !important; bottom:auto !important; translate:-50% -50% !important; width:max(100%, 24px) !important; height:max(100%, 24px) !important; }
:root .wz-arrival .wz-arrival-doors.wz-arrival-doors button.wz-link::after{ content:none !important; }
:root .machina-front.machina-front .machina-door{ height:38px !important; }
:root[data-flux3] .wz-flux5.wz-flux5 [data-flux-door] .hit{ stroke-width:12px !important; }`;

for (const authed of [false, true]) {
  if (authed) delete process.env.WS_ANON; else process.env.WS_ANON = '1';
  for (const theme of Object.keys(THEMES)) {
    const { sel, query } = THEMES[theme];
    const tag = `[${theme} ${authed ? 'signed in' : 'signed out'}]`;
    const DOORS = doorsOf(sel);
    try {
      process.env.WS_INTAKE = '0';   // FIX, Dec 16: the first-time intake is on for everyone. This file reads the two doors on a narrow window, which a new phone no longer shows: its device holds the way back, ?intake=0. The first-time doors are read by intake-on-dec16.mjs.
      await withHarness(async (app) => {
        const front = async (w, h) => {
          await app.emulateDpr(1, w, h);
          await app.goto('/');
          await app.evalJs("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); null");
          await app.reload();
          await app.waitFor('!!window.wrizoTheme', { label: 'the theme seam', timeout: 20000 });
          await app.evalJs(`window.wrizoTheme.set('${theme}'); localStorage.setItem('wrizo-theme', '${theme}'); history.replaceState(null, '', '/${query}#/'); null`);
          await app.reload();
          await waitSoft(app, "!document.querySelector('.wz-splash')", { label: 'the splash gone', timeout: 30000 });
          await waitSoft(app, `(() => { const bs = ${DOORS}; if (bs.length < 2 || bs.some((b) => b.disabled || b.hasAttribute('data-wait'))) return false; const r = bs[0].getBoundingClientRect(); const h = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !!h && (h === bs[0] || bs[0].contains(h)); })()`, { label: 'the doors live', timeout: 30000 });
          await sleep(1200);
          return app.evalJs(READ(sel));
        };
        const pressAt = async (x, y) => { await app.mouseMove(x, y); await app.mouseDown(x, y); await app.mouseUp(x, y); };
        for (const [w, h] of [[390, 844], [599, 800]]) {
          const at = `${tag} ${w}`;
          const m = await front(w, h);
          fs.writeFileSync(path.join(FRAMES, `${theme}-${authed ? 'in' : 'out'}-${w}.png`), Buffer.from(await app.screenshot(), 'base64'));
          console.log(`DOOR-PRESS ${at} ` + J({ theme: m.theme, doors: m.doors.map((d) => ({ word: d.word, tall: d.tall, wide: d.wide, look: d.look })), create: m.create }));
          ok(`T1 ${at}: two doors, each press area 44 px tall and 44 px wide or more`, m.theme === theme && m.doors.length === 2 && m.doors.every((d) => d.tall >= 44 && d.wide >= 44), m);
          const clash = await app.evalJs(`(() => { const bs = ${DOORS}; return bs.map((b, i) => { const s = (b.querySelector('.arbor2-door-hand') || b.querySelector('text.cmd') || b).getBoundingClientRect(); const o = bs[1 - i]; let hit = 0; for (const px of [s.left + 3, s.left + s.width / 2, s.right - 3]) for (const py of [s.top + 2, s.top + s.height / 2, s.bottom - 2]) { const t = document.elementFromPoint(px, py); if (o && t && (t === o || o.contains(t))) hit++; } return hit; }); })()`);
          ok(`T2 ${at}: each door's middle is its own, no part of one door's word lands on the other${m.create ? ', and "Create Account" is still pressable' : ''}`, m.doors.every((d) => d.mid) && clash.every((n) => n === 0) && (!m.create || m.create.reached), { clash, create: m.create, m });
          for (const edge of ['top', 'bottom']) {
            const mm = edge === 'top' ? m : await front(w, h);
            const d = mm.doors[1];
            const y = d ? (edge === 'top' ? d.y - d.up + 1 : d.y + d.down - 1) : 0;
            if (d) await pressAt(d.x, y);
            const done = !!d && await waitSoft(app, authed ? GONE : SIGNIN, { label: 'resume', timeout: 12000 });
            // PARKED Dec 16, Nick 2:02 and 2:04 pm: the doors lose "Writing" - New and Continue, Write and Resume in Arbor. Was, verbatim:
            //> ok(`T3 ${at}: a press at the ${edge} edge of Resume Writing's area ${authed ? 'leaves the front door' : 'opens sign-in'}`, done && d.tall >= 44, { d, y, done });
            ok(`T3 ${at}: a press at the ${edge} edge of the second door's area ${authed ? 'leaves the front door' : 'opens sign-in'}`, done && d.tall >= 44, { d, y, done });
          }
          for (const edge of ['top', 'bottom']) {
            const m0 = await front(w, h);
            const p0 = m0.doors[0];
            if (p0) await pressAt(p0.x, edge === 'top' ? p0.y - p0.up + 1 : p0.y + p0.down - 1);
            const page = !!p0 && await waitSoft(app, PAGE, { label: 'a page', timeout: 20000 });
            // PARKED Dec 16, Nick 2:02 and 2:04 pm: the doors lose "Writing" - New and Continue, Write and Resume in Arbor. Was, verbatim:
            //> ok(`T3 ${at}: a press at the ${edge} edge of Start Writing's area gives a page to write on`, page && p0.tall >= 44, { p0, page });
            ok(`T3 ${at}: a press at the ${edge} edge of the first door's area gives a page to write on`, page && p0.tall >= 44, { p0, page });
          }
        }
        const m1 = await front(390, 844);
        await app.evalJs(`(() => { const s = document.createElement('style'); s.id = 'mut-pads'; s.textContent = ${J(NOPADS)}; document.head.appendChild(s); })(); null`);
        await sleep(250);
        const m2 = await app.evalJs(READ(sel));
        const landed = m2.doors.length === 2 && m2.doors.some((d) => d.tall < 44);
        // ---- PARKED - SUPERSEDED (Fable, Dec 26, L124: Machina's two doors are hairline boxes under the splash's finished frame, and at a phone's width the box itself is 44 px, so what she sees is what she presses). The original line, verbatim:
        //> ok(`T4 ${tag} (mutant): the pads taken away: a door falls under 44 px, and what she sees stands exactly where it stood`, landed && J(m1.doors.map((d) => d.look)) === J(m2.doors.map((d) => d.look)), { landed, with: m1.doors.map((d) => ({ tall: d.tall, look: d.look })), without: m2.doors.map((d) => ({ tall: d.tall, look: d.look })) });
        ok(`T4b ${tag} (mutant): the pads (Machina's: the box's own 44 px) taken away: a door falls under 44 px, and what she sees of the others stands exactly where it stood`, landed && (theme === 'machina' || J(m1.doors.map((d) => d.look)) === J(m2.doors.map((d) => d.look))), { landed, with: m1.doors.map((d) => ({ tall: d.tall, look: d.look })), without: m2.doors.map((d) => ({ tall: d.tall, look: d.look })) });
        const wide = await front(600, 800);
        await app.evalJs(`(() => { const s = document.createElement('style'); s.id = 'mut-pads'; s.textContent = ${J(NOPADS)}; document.head.appendChild(s); })(); null`);
        await sleep(250);
        const wide2 = await app.evalJs(READ(sel));
        ok(`T5 ${tag}: at 600 px nothing is padded (taking the pads out changes no press area)`, wide.doors.length === 2 && J(wide.doors.map((d) => [d.tall, d.wide])) === J(wide2.doors.map((d) => [d.tall, d.wide])), { wide: wide.doors.map((d) => [d.tall, d.wide]), without: wide2.doors.map((d) => [d.tall, d.wide]) });
      }, { label: `door-press ${theme} ${authed ? 'in' : 'out'}` });
    } catch (e) {
      ok(`RUN ${tag}`, false, String(e && e.message ? e.message : e).slice(0, 300));
    }
  }
}

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  -- ${c.detail.slice(0, 900)}`}`);
const failed = checks.filter((c) => !c.pass).length;
console.log('');
console.log(failed ? `DOOR-PRESS-44 VERIFY: FAIL - ${failed}/${checks.length} failed` : `DOOR-PRESS-44 VERIFY: PASS (${checks.length} checks)`);
process.exit(failed ? 1 : 0);
