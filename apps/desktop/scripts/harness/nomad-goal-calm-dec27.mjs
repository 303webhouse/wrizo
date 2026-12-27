// THE GOAL COMES WITHOUT A BLINK (NOMAD, Dec 27; found in L129's pair: nomad-land G3 read eleven stars, then none; sky/NewSky.tsx, sky/walk/NewWalk.tsx). At a goal the next map, or the next walk, was drawn first, and only then was it known that the goal had its moment: for a frame, and for
// longer on a slow machine, her stars were gone and the next ones stood there; by day the walk she had made could be wiped for the next one and laid again. One goal is crossed here, from 215 words to 275 of 250 (scripts/nomad-sky-kit.mjs).
//   B1  by night: the first thing that changes in the sky at the goal is that the counted stars rest (0), never the next map's; when the constellation has gone, the next stars come
//   B2  by day: from her last word until the line runs over her walk, the walk she sees is not laid out anew once; after the line the next walk is
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1', WS_FLOURISH: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const { kit, say, sleep, tally, PLAIN } = await import('../nomad-sky-kit.mjs');
const { ok, end } = tally('NOMAD-GOAL-CALM-DEC27'), EXPECTED = 4;
// what changes, as it changes: the sky's count of stars, and every time the walk's canvas is laid out anew (its width set)
const WATCH = `(() => { const C = window.__calm = { outs: [], wipes: 0, atLine: null }, sky = document.querySelector('.nomad-heaven'), walk = document.querySelector('.nomad-prints'); if (sky) { let was = sky.getAttribute('data-out'); C.outs.push(Number(was)); new MutationObserver(() => { const v = document.querySelector('.nomad-heaven')?.getAttribute('data-out') ?? null; if (v !== was) { was = v; C.outs.push(v === null ? null : Number(v)); } }).observe(sky, { attributes: true, attributeFilter: ['data-out'] }); }
  if (walk) new MutationObserver((l) => { C.wipes += l.filter((m) => m.attributeName === 'width').length; }).observe(walk, { attributes: true, attributeFilter: ['width'] }); new MutationObserver(() => { if (C.atLine === null && document.querySelector('.nomad-trace')) C.atLine = C.wipes; }).observe(document.body, { childList: true, subtree: true }); return { goal: Number(sky?.dataset.goal ?? -1), of: Number(sky?.dataset.of ?? -1), marks: Number(walk?.dataset.marks ?? 0), ofMarks: Number(walk?.dataset.of ?? 0) }; })()`;
try {
  await withHarness(async (app) => {
    const k = await kit(app), { ev, until } = k;
    for (const [W, H] of [[2560, 1250], [1366, 768]]) for (const room of ['dark', 'light']) {
      const tag = `[${W}, ${room === 'dark' ? 'night' : 'day'}]`;
      try {
        await k.start(W, H, { text: say(215, PLAIN) }); await k.go(room); await until(room === 'dark' ? "Number(document.querySelector('.nomad-heaven')?.dataset.out ?? 0) > 5" : "Number(document.querySelector('.nomad-prints')?.dataset.marks ?? 0) > 10", 15000); await sleep(2500); await k.away(); const there = await ev(WATCH); await k.write(say(60, PLAIN));
        if (room === 'dark') { const lines = await until("!!document.querySelector('.nomad-lines[data-kind=\"goal\"]')", 15000); await until("!document.querySelector('.nomad-lines[data-kind=\"goal\"]') && Number(document.querySelector('.nomad-heaven')?.dataset.out ?? 0) > 0", 15000); await sleep(500); const outs = await ev('window.__calm.outs');
          ok(`${tag} B1 at the goal her counted stars rest before anything of the next map shows, and the next come after the constellation`, there.goal === 0 && lines === true && outs.length === 3 && outs[0] > 5 && outs[1] === 0 && outs[2] > 0, { there, lines, outs }); }
        else { const line = await until("!!document.querySelector('.nomad-trace')", 20000, 30), at = await ev('window.__calm.atLine'); await k.shot(`calm-${W}-line`); await until("!document.querySelector('.nomad-trace')", 15000); await sleep(3000); const after = await ev("({ wipes: window.__calm.wipes, marks: Number(document.querySelector('.nomad-prints')?.dataset.marks ?? 0) })");
          ok(`${tag} B2 her walk is not laid out anew once before the line runs over it; the next walk comes after`, there.marks > 10 && line === true && at === 0 && after.wipes >= 1 && after.marks > 0 && after.marks < there.marks, { there, line, at, after }); }
      } catch (e) { ok(`${tag} ran to its end`, false, String(e).slice(0, 300)); }
    }
  });
} catch (e) { ok('the run ended', false, String(e).slice(0, 300)); }
end(EXPECTED);
