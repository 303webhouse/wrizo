// THE DOORS' WORDS (POLISH, Dec 5; piece B of the intake. Nick, Dec 5: the doors read "Start Writing" and "Resume Writing" in every theme; Fable, 5:59 pm and 7:11 pm: Arbor and Machina here, Flux's drawn
// doors are FIX's, Nomad's wait for a drawing; behaviour unchanged for now: Start Writing is today's Write, Resume Writing is today's Sign in when signed out and today's Open when signed in).
// Read live on the redesign as it ships, signed out and signed in, at 1366 x 768 and a phone's 390 x 844.
//
//   D1  two doors, in order, "Start Writing" and "Resume Writing", and no other door
//   D2  each word is drawn where it can be read: not cut, inside the window and (Arbor) inside its box with 2 px of room all round, the two overlapping nothing of each other, each reached by a real pointer
//   D3  Resume Writing, pressed: signed out it opens sign-in; signed in it leaves the front door as Open did
//   D4  Start Writing, pressed: a page to write on
//   M1  (mutant, asserted landed) the second door taken away: D3's path fails
//   (POLISH, Dec 9: the plain row's second door has a clear press pad under 600 px that hangs below the word, so its scroll height is taller than its box with nothing cut) D2 is D2-B: "cut" is read from the letters
//   themselves; M2 (mutant, asserted landed) the word's box squeezed with its overflow hidden: D2-B's read goes red
//
// Run (repo root; the Actions harness, or a box turn):  node apps/desktop/scripts/harness/door-words-dec5.mjs
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { withHarness } from '../runtime-verify.mjs';
// SUCCESSOR, Dec 17 (FIX, the intake on for everyone): this file reads the front door's doors and links as they stand with the intake off. A new device with the intake on is read in intake-on-dec16.mjs.
process.env.WS_INTAKE = '0';

const FRAMES = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'door-words');
fs.mkdirSync(FRAMES, { recursive: true });
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
const waitSoft = async (app, expr, opts) => { try { await app.waitFor(expr, opts); return true; } catch { return false; } };
// PARKED Dec 16, Nick 2:02 and 2:04 pm: the doors lose "Writing" - New and Continue, Write and Resume in Arbor. Was, verbatim:
//> const WANT_WORDS = ['Start Writing', 'Resume Writing'];
// Arbor's doors say Write and Resume; Flux's say Enter and Reboot; Machina's say New and Continue (Nick, Dec 16)
const wantOf = (theme) => (theme === 'plateau' ? ['Write', 'Resume'] : theme === 'flux' ? ['Enter', 'Reboot'] : ['New', 'Continue']);

// the doors she sees: Arbor's drawn boxes, or the plain row (never the ghost behind a pop-up)
const DOORS = `[...document.querySelectorAll('.arbor2-front-doors .arbor2-door, .wz-arrival-doors:not(.wz-arrival-doors-ghost) button')].filter((b) => b.getBoundingClientRect().width > 2 && getComputedStyle(b).visibility !== 'hidden')`;
const LETTERS = "(w) => { const g = document.createRange(); g.selectNodeContents(w); const t = g.getBoundingClientRect(), o = w.getBoundingClientRect(); return w.scrollWidth > w.clientWidth + 1 || t.top < o.top - 1.5 || t.bottom > o.bottom + 1.5 || t.left < o.left - 1.5 || t.right > o.right + 1.5; }";
// PARKED Dec 16 (the Arbor splash v2.1, Nick: one combined fade, his hand-lettered doors). Was, verbatim:
// (READ's last line; its successor also reads the door's drawing)
//> room: (() => { const hd = b.querySelector('.arbor2-door-hand'); if (!hd) return true; const hr = hd.getBoundingClientRect(); return q.left - hr.left >= 2 && hr.right - q.right >= 2 && q.top - hr.top >= 2 && hr.bottom - q.bottom >= 2; })() }; }) }; })()`;
const READ = `(() => { const cutOf = ${LETTERS}; const bs = ${DOORS}; return { theme: document.documentElement.getAttribute('data-theme'), W: window.innerWidth, H: window.innerHeight, doors: bs.map((b) => {
  const w = b.querySelector('.arbor2-door-word') || b; const r = b.getBoundingClientRect(), q = w.getBoundingClientRect(); const h = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
  return { word: (b.textContent || '').replace(/\\s+/g, ' ').trim(), wordW: Math.round(q.width), wordH: Math.round(q.height), cut: cutOf(w),
    rect: [Math.round(r.left), Math.round(r.top), Math.round(r.right), Math.round(r.bottom)], inside: q.left >= 0 && q.right <= window.innerWidth + 0.5 && q.top >= 0 && q.bottom <= window.innerHeight + 0.5,
    reached: !!h && (h === b || b.contains(h)), font: getComputedStyle(w).fontFamily,
    room: (() => { const hd = b.querySelector('.arbor2-door-hand'); if (!hd) return true; const hr = hd.getBoundingClientRect(); return q.left - hr.left >= 2 && hr.right - q.right >= 2 && q.top - hr.top >= 2 && hr.bottom - q.bottom >= 2; })(),
    hand: (() => { const hd = b.querySelector('.arbor2-door-hand'); if (!hd) return null; const s = getComputedStyle(hd), hr = hd.getBoundingClientRect(), k = String(s.maskImage || s.webkitMaskImage || ''); return { file: k.includes('arbor-hand-write.png') ? 'write' : k.includes('arbor-hand-resume.png') ? 'resume' : null, w: Math.round(hr.width), h: Math.round(hr.height) }; })() }; }) }; })()`;
// PARKED 2026-12-09 (POLISH, the doors' 44 px press area): the read inside READ was, verbatim:
//   cut: w.scrollWidth > w.clientWidth + 1 || w.scrollHeight > w.clientHeight + 1,
// and its check was named `D2 ${at}: each word is drawn whole, inside the window, the doors apart and reached`. SUCCESSOR D2-B, below.
// Arbor's two words are Nick's drawings (Dec 16), so there a word is drawn whole when his file for it is on the door at a size that reads; the other themes' words are type
const drawnWhole = (theme, d) => (theme === 'plateau' ? !!d.hand && d.hand.file === d.word.toLowerCase() && d.hand.w >= 40 && d.hand.h >= 18 : d.wordW >= 20 && d.wordH >= 10 && !d.cut && d.room);
const apart = (d) => d.length === 2 && (d[0].rect[2] <= d[1].rect[0] || d[1].rect[2] <= d[0].rect[0] || d[0].rect[3] <= d[1].rect[1] || d[1].rect[3] <= d[0].rect[1]);
const SIGNIN = "!!document.querySelector(\".wz-arrival input.wz-field[type='password']\")";
const GONE = "!document.querySelector('.wz-arrival-write')";
const PAGE = "!!document.querySelector('.forward-only-editor, .mode-page textarea, .mode-page [contenteditable=\"true\"]')";

for (const authed of [false, true]) {
  if (authed) delete process.env.WS_ANON; else process.env.WS_ANON = '1';
  for (const theme of ['plateau', 'machina']) {
    const tag = `[${theme} ${authed ? 'signed in' : 'signed out'}]`;
    try {
      await withHarness(async (app) => {
        const press = async (i) => {
          const at = await app.evalJs(`(() => { const b = ${DOORS}[${i}]; if (!b || b.disabled) return null; const r = b.getBoundingClientRect(); const x = r.left + r.width / 2, y = r.top + r.height / 2; const h = document.elementFromPoint(x, y); return h && (h === b || b.contains(h)) ? { x, y } : null; })()`);
          if (!at) return false;
          await app.mouseMove(at.x, at.y); await app.mouseDown(at.x, at.y); await app.mouseUp(at.x, at.y); return true;
        };
        const front = async (w, h) => {
          await app.emulateDpr(1, w, h);
          await app.goto('/');
          await app.evalJs("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); null");
          await app.reload();
          await app.waitFor('!!window.wrizoTheme', { label: 'the theme seam', timeout: 20000 });
          await app.evalJs(`window.wrizoTheme.set('${theme}'); history.replaceState(null, '', '/#/'); null`);
          await app.reload();
          await waitSoft(app, "!document.querySelector('.wz-splash')", { label: 'the splash gone', timeout: 25000 });
          await waitSoft(app, `(() => { const bs = ${DOORS}; if (!bs.length || bs.some((b) => b.disabled)) return false; const r = bs[0].getBoundingClientRect(); const h = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !!h && (h === bs[0] || bs[0].contains(h)); })()`, { label: 'the doors live', timeout: 25000 });
          await sleep(900);
          return app.evalJs(READ);
        };
        for (const [w, h] of [[1366, 768], [390, 844]]) {
          const at = `${tag} ${w}`;
          const m = await front(w, h);
          fs.writeFileSync(path.join(FRAMES, `${theme}-${authed ? 'in' : 'out'}-${w}.png`), Buffer.from(await app.screenshot(), 'base64'));
          // PARKED Dec 16, Nick 2:02 and 2:04 pm: the doors lose "Writing" - New and Continue, Write and Resume in Arbor. Was, verbatim:
          //> ok(`D1 ${at}: two doors, "Start Writing" then "Resume Writing"`, m.theme === theme && J(m.doors.map((d) => d.word)) === J(WANT_WORDS), m);
          // PARKED Dec 16 (the doors' new words; read from the first run). Was, verbatim:
          //> ok(`D1 ${at}: two doors, "New" then "Continue"`, m.theme === theme && J(m.doors.map((d) => d.word)) === J(WANT_WORDS), m);
          ok(`D1 ${at}: two doors, ${J(wantOf(theme))}`, m.theme === theme && J(m.doors.map((d) => d.word)) === J(wantOf(theme)), m);
          ok(`D2-B ${at}: each word is drawn whole, inside the window, the doors apart and reached`,
            // PARKED Dec 16, Nick 2:02 and 2:04 pm: the doors lose "Writing" - New and Continue, Write and Resume in Arbor. Was, verbatim:
            //> apart(m.doors) && m.doors.every((d) => d.wordW >= 40 && d.wordH >= 10 && !d.cut && d.inside && d.reached && d.room), m);
            // PARKED Dec 16 (the Arbor splash v2.1, Nick: one combined fade, his hand-lettered doors). Was, verbatim:
            //> apart(m.doors) && m.doors.every((d) => d.wordW >= 20 && d.wordH >= 10 && !d.cut && d.inside && d.reached && d.room), m);
            apart(m.doors) && m.doors.every((d) => drawnWhole(theme, d) && d.inside && d.reached), m);
          const p3 = await press(1);
          const r3 = p3 && await waitSoft(app, authed ? GONE : SIGNIN, { label: 'resume', timeout: 15000 });
          // PARKED Dec 16, Nick 2:02 and 2:04 pm: the doors lose "Writing" - New and Continue, Write and Resume in Arbor. Was, verbatim:
          //> ok(`D3 ${at}: Resume Writing ${authed ? 'leaves the front door' : 'opens sign-in'}`, !!r3, { p3, r3 });
          ok(`D3 ${at}: the second door ${authed ? 'leaves the front door' : 'opens sign-in'}`, !!r3, { p3, r3 });
          await front(w, h);
          const p4 = await press(0);
          const r4 = p4 && await waitSoft(app, PAGE, { label: 'a page', timeout: 20000 });
          // PARKED Dec 16, Nick 2:02 and 2:04 pm: the doors lose "Writing" - New and Continue, Write and Resume in Arbor. Was, verbatim:
          //> ok(`D4 ${at}: Start Writing gives a page to write on`, !!r4, { p4, r4 });
          ok(`D4 ${at}: the first door gives a page to write on`, !!r4, { p4, r4 });
        }
        await front(390, 844);
        // PARKED Dec 16 (the Arbor splash v2.1, Nick: one combined fade, his hand-lettered doors). Was, verbatim:
        //> const m2 = await app.evalJs(`(() => { const cutOf = ${LETTERS}; const b = ${DOORS}[1]; if (!b) return null; const e = b.querySelector('.arbor2-door-word') || b; const before = cutOf(e); e.style.cssText += ';display:inline-block;width:24px;min-height:0;height:8px;overflow:hidden;white-space:nowrap'; return { before, after: cutOf(e), width: Math.round(e.getBoundingClientRect().width) }; })()`);
        const m2 = theme === 'plateau'
          ? await app.evalJs(`(() => { const b = ${DOORS}[1], hd = b && b.querySelector('.arbor2-door-hand'); if (!hd) return null; const has = () => String(getComputedStyle(hd).maskImage || '').includes('arbor-hand-resume.png'); const before = !has(); hd.style.setProperty('mask-image', 'none', 'important'); hd.style.setProperty('-webkit-mask-image', 'none', 'important'); return { before, after: !has() }; })()`)
          : await app.evalJs(`(() => { const cutOf = ${LETTERS}; const b = ${DOORS}[1]; if (!b) return null; const e = b.querySelector('.arbor2-door-word') || b; const before = cutOf(e); e.style.cssText += ';display:inline-block;width:24px;min-height:0;height:8px;overflow:hidden;white-space:nowrap'; return { before, after: cutOf(e), width: Math.round(e.getBoundingClientRect().width) }; })()`);
        // PARKED Dec 16 (the Arbor splash v2.1, Nick: one combined fade, his hand-lettered doors). Was, verbatim:
        //> ok(`M2 ${tag}: (mutant) the second word's box squeezed, its overflow hidden: D2-B calls it cut`, !!m2 && m2.before === false && m2.after === true, m2);
        ok(`M2 ${tag}: (mutant) ${theme === 'plateau' ? 'his drawing taken off the second door' : "the second word's box squeezed, its overflow hidden"}: D2-B calls it`, !!m2 && m2.before === false && m2.after === true, m2);
        await front(1366, 768);
        await app.evalJs(`${DOORS}[1]?.remove(); null`);
        const pm = await press(1);
        ok(`M1 ${tag}: (mutant) the second door taken away: there is nothing to press`, !pm, { pm });
      }, { label: `door-words ${theme} ${authed ? 'in' : 'out'}` });
    } catch (e) {
      ok(`RUN ${tag}: the walk ran to its end`, false, String(e && e.message || e));
    }
  }
}

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  -- ${c.detail.slice(0, 600)}`}`);
// PARKED 2026-12-09, verbatim: if (process.env.HARNESS_PARKED === '1') console.log('\nDOOR-WORDS-DEC5 PARKED: PASS (0 records) - a new file; it parks nothing of its own');
if (process.env.HARNESS_PARKED === '1') console.log('\nDOOR-WORDS-DEC5 PARKED: PASS (1 record) - D2, whose cut read is parked above its successor D2-B');
const EXPECTED = 40;   // was 36 until M2 (Dec 9), one for each theme, signed out and in
const pass = checks.length === EXPECTED && checks.every((c) => c.pass);
console.log(pass ? `\nDOOR-WORDS-DEC5 VERIFY: PASS (${checks.length} checks)` : `\nDOOR-WORDS-DEC5 VERIFY: FAIL - ${checks.filter((c) => !c.pass).length}/${checks.length} failed${checks.length === EXPECTED ? '' : ` (expected ${EXPECTED} checks)`}`);
process.exit(pass ? 0 : 1);
