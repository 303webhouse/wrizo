// HER WALK BY DAY (Nick, Dec 26, 6:02 pm; Fable's brief of 7:35 pm; nomad/sky/walk/NewWalk.tsx; NOMAD's checks). His words: "20(?) different zig-zagging paths through the dunes, crisscrossing the screen as well as staying on just one side. When the goal is met, a brass
// line should 'connect the dots' the way it does for the constellations and then everything, including the prints, should fade away." 2560 x 1250, 1366 x 768, 1366 x 625.
//   E1  marks come as she writes, at her pause and none under her fingers; after a reload the same walk stands as far as she had gone
//   E2  each is pressed into the sand: something is drawn there, and more of it as she goes on
//   E3  at the goal, with fifty marks still to make, the rest of the walk is made and a brass line runs along all of it, and stands whole for a moment
//   E4  then everything goes, the line and the marks, by fading; the sand is bare, and another walk begins
//   E5  she writes on at her goal: no mark is pressed under her fingers, and the line still comes when she rests
//   E6  a walk nearly done lies under her words, and they read as well as before: 4.5 to 1 or better
//   E7  turned off in Themes: no mark
//   E8  she opens another Page while the line runs: that Page has its own walk, as far as it has come, and no line
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1', WS_FLOURISH: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const { kit, tally, say, sleep, PLAIN, INK } = await import('../nomad-sky-kit.mjs');
const EXPECTED = 24, { ok, end } = tally('NOMAD-STEPS-DEC26');
const PRINTS = "(() => { const c = document.querySelector('.nomad-prints'); return c ? { walk: c.dataset.walk ?? null, marks: Number(c.dataset.marks ?? -1), of: Number(c.dataset.of ?? -1), wide: c.width } : null; })()";
// how many of the canvas's points have anything on them
const PRESSED = "(() => { const c = document.querySelector('.nomad-prints'); if (!c || c.width < 2) return 0; const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 8) n += 1; return n; })()";
const TRACE = `(() => { const t = document.querySelector('.nomad-trace'), c = document.querySelector('.nomad-prints'); return { there: !!t, op: t ? Number(getComputedStyle(t).opacity) : 0, whole: !!t && [...t.querySelectorAll('path')].every((p) => Math.abs(parseFloat(getComputedStyle(p).strokeDashoffset) || 0) < 0.02), paths: t?.querySelectorAll('path').length ?? 0,
  brass: t ? getComputedStyle(t.querySelector('path')).stroke : '', prints: c ? Number(getComputedStyle(c).opacity) : 0, marks: Number(c?.dataset.marks ?? 0), of: Number(c?.dataset.of ?? 0), walk: c?.dataset.walk ?? null }; })()`;
/** From the line's first moment until nothing is left of it, ten times a second. */
const follow = async (k, ms = 14000) => { const t0 = Date.now(), seen = []; let was = false; while (Date.now() - t0 < ms) { const s = await k.ev(TRACE); if (s.there) { was = true; seen.push({ t: Date.now(), ...s }); } else if (was) break; await sleep(90); } return seen; };
const stands = (seen) => { const w = seen.filter((s) => s.whole && s.op > 0.9); return w.length ? w[w.length - 1].t - w[0].t : 0; };
try {
  await withHarness(async (app) => {
    const k = await kit(app), { ev, until } = k;
    for (const [W, H] of [[2560, 1250], [1366, 768], [1366, 625]]) {
      const tag = `[${W} x ${H}]`;
      try {
        await k.start(W, H, { text: say(560, PLAIN) }); await k.go('light'); await until("Number(document.querySelector('.nomad-prints')?.dataset.marks ?? 0) > 10"); await sleep(1200); const first = await ev(PRINTS), ink1 = await ev(PRESSED); await k.away();
        await k.write(say(80, PLAIN)); const typed = await k.letters(' and so it went', 45, "Number(document.querySelector('.nomad-prints').dataset.marks)"); await until(`Number(document.querySelector('.nomad-prints').dataset.marks) > ${first?.marks ?? 0} + 60`, 12000); await sleep(1500); const mid = await ev(PRINTS), ink2 = await ev(PRESSED); await k.shot(`steps-${W}x${H}-1`);
        await k.go('light'); await until(`Number(document.querySelector('.nomad-prints')?.dataset.marks ?? 0) >= ${mid?.marks ?? 1}`); await sleep(500); const back = await ev(PRINTS);
        ok(`${tag} E1 marks come at her pause, none under her fingers, and the same walk stands after a reload`, first?.marks > 10 && typed.length === 15 && typed.every((v) => v === first.marks) && mid.marks > first.marks + 60 && mid.walk === first.walk && back?.walk === mid.walk && back.marks === mid.marks && mid.of > 150, { first, typed: typed.filter((v) => v !== first?.marks).length, mid, back });
        ok(`${tag} E2 each is pressed into the sand, and there is more of it as she goes on`, ink1 > 150 && ink2 > ink1 * 1.2, { ink1, ink2 });

        await k.away(); await k.write(say(80, PLAIN)); await until(`Number(document.querySelector('.nomad-prints').dataset.marks) > ${mid?.marks ?? 0} + 40`, 14000); await sleep(1500); const nearly = await ev(PRINTS), read = await ev(INK); await k.shot(`steps-${W}x${H}-2-nearly`);
        ok(`${tag} E6 with the walk nearly done her words read at 4.5 to 1 or better`, nearly.marks > nearly.of * 0.75 && read?.worst >= 4.5, { nearly, read });

        await k.write(say(30, PLAIN)); const t0 = Date.now(), seen = await follow(k), last = seen[seen.length - 1], whole = seen.filter((s) => s.whole)[0]; const ms = stands(seen);
        console.log(`READ ${tag} left to press ${nearly.of - nearly.marks} of ${nearly.of}; the line began ${seen[0] ? seen[0].t - t0 : 'never'} ms after her last word, was whole ${whole ? whole.t - seen[0].t : 'never'} ms later and stood whole ${ms} ms; it left at ${last?.op}, the marks at ${last?.prints}`);
        ok(`${tag} E3 at the goal a brass line runs along the whole walk and stands a moment`, seen.length > 5 && seen[0].marks === seen[0].of && seen[0].paths >= 1 && seen[0].brass === 'rgb(196, 118, 27)' && ms >= 700, { seen: seen.length, first: seen[0], ms });
        await sleep(700); const bare = await ev(PRESSED), next = await ev(PRINTS); await sleep(2500); const then = await ev(PRINTS);
        ok(`${tag} E4 then all of it fades, the sand is bare, and another walk begins`, !!last && last.op < 0.2 && last.prints < 0.2 && bare < ink1 && then.walk !== nearly.walk && then.marks < 30, { left: last && [last.op, last.prints], bare, next, then });

        // E5: she comes to her goal and writes on
        await k.start(W, H, { text: say(722, PLAIN) }); await k.go('light'); await until("Number(document.querySelector('.nomad-prints')?.dataset.marks ?? 0) > 200"); await sleep(1500); const was = await ev(PRINTS); await k.away(); await k.write(say(34, PLAIN)); await until(`Number(document.querySelector('.nomad-prints').dataset.marks) > ${was.marks}`, 9000, 30);
        const on = await k.letters('and then it was the same as it had been for them and then it was the same as it had been for them and so on', 60, "[Number(document.querySelector('.nomad-prints').dataset.marks), document.querySelector('.nomad-trace') ? 1 : 0].join()"); await k.shot(`steps-${W}x${H}-3-writing`); const later = await follow(k);
        ok(`${tag} E5 she writes on at her goal: nothing is pressed under her fingers, and the line comes when she rests`, was.marks > 200 && on.length > 90 && on.slice(3).every((v) => v === on[2]) && Number(on[2].split(',')[0]) < was.of && later.length > 5 && stands(later) >= 700, { was, on: [on[0], on[2], on[on.length - 1]], line: later.length, stood: stands(later) });

        await k.start(W, H, { text: say(720, PLAIN) }); await k.go('light'); await until("Number(document.querySelector('.nomad-prints')?.dataset.marks ?? 0) > 200"); await sleep(800); await k.away(); await k.write(say(40, PLAIN)); const ran = await until("!!document.querySelector('.nomad-trace')", 9000); await sleep(500); await ev("location.hash = '#/page/nk2'; true"); await sleep(8500); const other = await ev(PRINTS), line = await ev("document.querySelectorAll('.nomad-trace').length");
        ok(`${tag} E8 another Page opened in that moment has its own walk and no line`, ran === true && line === 0 && other?.marks > 90 && other.marks < other.of * 0.6, { ran, line, other });

        await k.start(W, H, { text: say(700, PLAIN), off: true }); await k.go('light'); await sleep(2000); const none = [await ev(PRESSED), await ev("document.querySelectorAll('.nomad-trace').length")];
        ok(`${tag} E7 turned off in Themes: no mark`, none[0] === 0 && none[1] === 0, none);
      } catch (e) { ok(`${tag} ran to its end`, false, String(e).slice(0, 300)); }
    }
  });
} catch (e) { ok('the run ended', false, String(e).slice(0, 300)); }
end(EXPECTED);
