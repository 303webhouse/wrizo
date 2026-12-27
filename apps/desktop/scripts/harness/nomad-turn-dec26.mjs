// TRANSITION, AND THE LEAST GOAL (Nick, Dec 26, 6:02 pm; Fable's brief of 7:35 pm; nomad/turn.ts, lights.ts, duneRoom.ts, store/writingGoal.ts; NOMAD's checks). His words: "a 'Transition' option for Nomad ... where every goal the writer hits starts to shift the day toward
// sunset or the night toward sunrise until at 5 goals, say?, the theme changes over to the other time of day"; "I'm also good with a minimum number goal that can be set in Nomad like 250 words". 2560 x 1250, 1366 x 768, 1366 x 625.
//   T1  as the app comes it is off: a goal moves nothing
//   T2  on, from day and from night: four steps, each another light, and at the fifth the room is the other one, with the count begun again
//   T3  at every step, by day and by night, her own words read at 4.5 to 1 or better against what lies behind them, from the Page's top to 84 percent of the window
//   T4  and so does every other word on the screen: the rail, the names, the foot (her own lowest lines, under 84 percent, thin out over the land at every hour: they are T3's)
//   T5  a goal she writes her way to moves the light one step, once what the goal brought has shown itself, and never while she types
//   T6  a letter while the old light goes: nothing is painted for it, and it is in her Page at once. A letter while day and night cross: the crossing gives way, and she sees what she writes
//   T7  her own pick ends it: Light, Dark, and Automatic also when it stood on Automatic already
//   T8  the switch in Customize Nomad turns it on, and off again brings back the hour's own light
//   T9  loaded again, the light is the hour's own
//   G1  a goal of 100 words asked for in Nomad becomes 250, and the row says why; her 100 is still 100 in Machina (at 1366 x 768 alone)
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1', WS_FLOURISH: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const { kit, tally, say, sleep, PLAIN, INK } = await import('../nomad-sky-kit.mjs');
const { readWords, under } = await import('../word-meter.mjs');
const EXPECTED = 38, { ok, end } = tally('NOMAD-TURN-DEC26');
const LOOK = "({ room: document.documentElement.getAttribute('data-nomad-room'), step: document.documentElement.getAttribute('data-nomad-step'), laid: document.documentElement.getAttribute('data-nomad-laid'), was: !!document.querySelector('.nomad-land-was'), turning: document.documentElement.hasAttribute('data-nomad-turning') })";
// a small picture of the land, to tell one light from another
const TINT = "(() => { const c = document.querySelector('.nomad-land-back:not(.nomad-land-was)'), t = document.createElement('canvas'); t.width = 16; t.height = 9; const g = t.getContext('2d'); g.drawImage(c, 0, 0, 16, 9); return [...g.getImageData(0, 0, 16, 9).data].filter((_, i) => i % 4 < 3); })()";
const apart = (a, b) => a.reduce((s, v, i) => s + Math.abs(v - b[i]), 0) / a.length;
const STEP = "document.documentElement.getAttribute('data-nomad-step')";
const press = (sel) => `(() => { const b = document.querySelector(${JSON.stringify(sel)}); if (!b || b.disabled) return false; b.click(); return true; })()`;
try {
  await withHarness(async (app) => {
    const k = await kit(app), { ev, until } = k;
    const settled = async (step) => { await until(`(${STEP} ?? '0') === '${step}'`, 9000); await until("!document.querySelector('.nomad-land-was') && !document.documentElement.hasAttribute('data-nomad-turning')", 14000, 150); await sleep(500); };
    const themes = async () => { await ev("(() => { if (!document.querySelector('[data-tc-fold]')) document.querySelector('.wz-reorg-rail [data-category=\"theme\"], .wz-strip-item[data-category=\"theme\"]')?.click(); return true; })()"); await until("!!document.querySelector('[data-tc-fold]')", 6000); await ev("(() => { const f = document.querySelector('[data-tc-fold]'); if (f && f.getAttribute('aria-expanded') !== 'true') f.click(); return true; })()"); await sleep(600); };
    const pickRoom = (word) => ev(`(() => { const b = [...document.querySelectorAll('.nomad-theme-room button')].find((x) => x.textContent.trim() === '${word}'); if (!b) return false; b.click(); return true; })()`);
    for (const [W, H] of [[2560, 1250], [1366, 768], [1366, 625]]) {
      const tag = `[${W} x ${H}]`;
      try {
        await k.start(W, H, { text: say(900, PLAIN) }); await k.go('light'); await ev('window.wrizoNomadTurn(); null'); await sleep(2500); const off = await ev(LOOK); ok(`${tag} T1 off as the app comes: nothing moves`, off.step === null && off.room === 'light' && !off.was, off);

        for (const [from, to] of [['light', 'dark'], ['dark', 'light']]) {
          await k.start(W, H, { text: say(900, PLAIN), transition: true }); await k.go(from, from === 'light' ? 720 : 1260); await k.away(); await sleep(800);
          const steps = [], tints = [await ev(TINT)], reads = [], low = []; let veils = 0;
          for (let n = 0; n < 5; n += 1) {
            if (n) { await ev('window.wrizoNomadTurn(); null'); if (await until("!!document.querySelector('.nomad-land-was')", 6000)) veils += 1; await settled(n); tints.push(await ev(TINT)); }
            steps.push(await ev(LOOK)); reads.push({ step: n, ...(await ev(INK)) }); const w = await readWords(app); low.push([n, Array.isArray(w) ? w.length : 0, under(w).filter((q) => !(/wz-row/.test(q.cls) && q.y + 30 > H * 0.84)).slice(0, 5).map((q) => [q.word, q.cls, q.x, q.y, q.most])]); await k.shot(`turn-${W}x${H}-${from}-${n}`);
          }
          await ev('window.wrizoNomadTurn(); null'); await until(`document.documentElement.getAttribute('data-nomad-room') === '${to}'`, 12000); await settled(0); const fifth = await ev(LOOK); await k.shot(`turn-${W}x${H}-${from}-5`); await ev('window.wrizoNomadTurn(); null'); await settled(1); const on = await ev(LOOK);
          const jumps = tints.slice(1).map((t, i) => Math.round(apart(t, tints[i]) * 10) / 10);
          ok(`${tag} T2 from ${from === 'light' ? 'day' : 'night'}: four steps, each another light, and the fifth turns the room and begins again`, steps.every((s, n) => s.room === from && (s.step ?? '0') === String(n)) && veils === 4 && jumps.every((j) => j > 1.2) && fifth.room === to && fifth.step === null && fifth.laid === (to === 'dark' ? 'night' : 'day') && on.room === to && on.step === '1', { steps, veils, jumps, fifth, on });
          console.log(`READ ${tag} from ${from}: her words ${JSON.stringify(reads.map((r) => [r.step, r.worst, r.middle]))}; the light moved ${jumps.join(', ')}`);
          ok(`${tag} T3 from ${from === 'light' ? 'day' : 'night'}: her words read at 4.5 to 1 or better at every step`, reads.length === 5 && reads.every((r) => r.worst >= 4.5), reads);
          ok(`${tag} T4 from ${from === 'light' ? 'day' : 'night'}: so does every other word on the screen`, low.every(([, many, bad]) => many > 12 && bad.length === 0), low.filter(([, , bad]) => bad.length));
        }

        // T5: her goal, by her own hand. 700 of 750 stand; she writes past it, rests, and writes on when the light would move
        await k.start(W, H, { text: say(700, PLAIN), transition: true }); await k.go('light'); await k.away(); await k.write(say(56, PLAIN)); await until("Number(document.querySelector('.nomad-prints').dataset.marks) === Number(document.querySelector('.nomad-prints').dataset.of)", 12000); const early = await ev(STEP); await until("!!document.querySelector('.nomad-trace')", 6000); const during = await ev(STEP);
        await until("!document.querySelector('.nomad-trace')", 9000); const typed = await k.letters('and then it was the same as it had been for them and ', 60, `[${STEP}, document.querySelector('.nomad-land-was') ? 1 : 0].join()`); const moved = await until(`${STEP} === '1'`, 9000);
        ok(`${tag} T5 a goal reached moves the light one step when it has had its moment, and never while she types`, early === null && during === null && typed.length > 40 && typed.slice(-30).every((v) => v === typed[typed.length - 30]) && moved === true, { early, during, typed: [typed[0], typed[typed.length - 1]], moved });

        // T6
        await settled(1); await ev('window.wrizoNomadTurn(); null'); await until("!!document.querySelector('.nomad-land-was')", 8000); await k.toEnd(); await sleep(200); const pens = await ev('window.__pens'), veil = await k.letters('zqveil zqveil zqveil', 60, "[window.__pens, (document.querySelector('.forward-only-editor').textContent.match(/zqveil/g) || []).length].join()"), there = await ev("(document.querySelector('.forward-only-editor').textContent.match(/zqveil/g) || []).length");
        await until("!document.querySelector('.nomad-land-was')", 12000); for (const n of [3, 4]) { await sleep(1600); await ev('window.wrizoNomadTurn(); null'); await settled(n); } await sleep(1600); await ev('window.wrizoNomadTurn(); null'); const crossed = await until("document.documentElement.hasAttribute('data-nomad-turning')", 12000, 25); await sleep(500); const amid = await ev(LOOK); await k.toEnd(); await app.typeKeys('q'); await sleep(260); const gave = await ev(LOOK); await k.shot(`turn-${W}x${H}-letter-amid`);
        ok(`${tag} T6 a letter while the old light goes costs no painting; while day and night cross, the crossing gives way to it`, veil.length === 20 && new Set(veil.slice(2).map((v) => v.split(',')[0])).size === 1 && there === 3 && veil[5]?.endsWith(',1') && veil[12]?.endsWith(',2') && crossed === true && amid.turning && !gave.turning && gave.room === 'dark', { pens, veil: [veil[0], veil[19]], there, crossed, amid, gave });

        // T7: the hour is noon, so Automatic is day
        const ends = []; for (const [stood, word, room] of [['light', 'Light', 'light'], ['light', 'Dark', 'dark'], ['', 'Automatic', 'light']]) {
          await k.start(W, H, { text: say(700, PLAIN), transition: true }); await k.go('light'); if (!stood) { await ev("document.documentElement.removeAttribute('data-room'); null"); await sleep(1500); } await k.away(); await sleep(1300);
          for (let n = 1; n <= (stood ? 2 : 5); n += 1) { await ev('window.wrizoNomadTurn(); null'); if (n < 5) await settled(n); else { await until("document.documentElement.getAttribute('data-nomad-room') === 'dark'", 12000); await settled(0); } }
          const before = await ev(LOOK); await themes(); const did = await pickRoom(word); await sleep(700); await until(`document.documentElement.getAttribute('data-nomad-laid') === '${room === 'dark' ? 'night' : 'day'}'`, 9000); const after = await ev(LOOK); ends.push({ word, did, before: [before.room, before.step], after: [after.room, after.step], right: did && (stood ? before.step === '2' : before.room === 'dark') && after.step === null && after.room === room });
        }
        ok(`${tag} T7 her own pick ends it: Light, Dark, and Automatic also when it stood there already`, ends.every((e) => e.right), ends);

        await k.start(W, H, { text: say(700, PLAIN) }); await k.go('light'); await k.away(); await themes(); const ROW = "[data-tc-row='transition'] [role='switch']", is = () => ev(`document.querySelector("${ROW}")?.getAttribute('aria-checked') ?? null`), had = await is(), one = await ev(press(ROW)); await sleep(500); const now = await is(); await k.shot(`turn-${W}x${H}-row`); await sleep(1300); await ev('window.wrizoNomadTurn(); null'); await settled(1); const lit = await ev(STEP); await ev(press(ROW)); await sleep(900); const out = [await is(), await ev(STEP)];
        ok(`${tag} T8 the switch turns it on; off again brings the hour's own light back`, had === 'false' && one && now === 'true' && lit === '1' && out[0] === 'false' && out[1] === null, { had, one, now, lit, out });

        await k.start(W, H, { text: say(700, PLAIN), transition: true }); await k.go('light'); await k.away(); await sleep(1300); await ev('window.wrizoNomadTurn(); null'); await settled(1); const one2 = await ev(STEP); await k.go('light'); const fresh = await ev(LOOK); ok(`${tag} T9 loaded again, the light is the hour's own`, one2 === '1' && fresh.step === null && fresh.room === 'light', { one2, fresh });
      } catch (e) { ok(`${tag} ran to its end`, false, String(e).slice(0, 300)); }
    }
    try {
      const FIELD = "document.querySelector('[data-session-row=\"goal\"] input[type=\"number\"], .wz-reorg-session-goal')", read = () => ev(`(() => { const f = ${FIELD}; return f ? { n: f.value, least: f.min, said: document.querySelector('[data-goal-least]')?.textContent ?? '', saved: localStorage.getItem('wrizo-writing-goal-lines') } : null; })()`);
      const ask = async (n) => { await ev(`(() => { const f = ${FIELD}; if (!f) return false; f.scrollIntoView({ block: 'center' }); f.focus(); f.select(); return true; })()`); await app.typeKeys(String(n)); await app.typeKeys('\n'); await sleep(500); return read(); };
      const open = async () => { await ev("document.querySelector('[data-reorg-rail] [data-category=\"settings\"]')?.click(); null"); await sleep(900); await ev("document.querySelector('.wz-cascade-panel [data-defaults-fold]')?.click(); null"); await sleep(250); await ev("(() => { const f = document.querySelector('.wz-cascade-panel [data-session-fold]'); if (f && f.getAttribute('aria-expanded') !== 'true') f.click(); return true; })()"); await sleep(500); return ev(`!!${FIELD}`); };
      await k.start(1366, 768, { text: say(60, PLAIN), goal: { n: 300, unit: 'words' } }); await k.go('dark'); const stood = await open(), was = await read(), low = await ask(100), high = await ask(400);
      ok('[1366 x 768] G1 a hundred words asked for become 250, and the row says why; four hundred stay', stood && was?.n === '300' && was.least === '250' && low?.n === '250' && /250|100/.test(low.said) && high?.n === '400' && high.said === '', { stood, was, low, high });
      await k.start(1366, 768, { text: say(60, PLAIN), goal: { n: 100, unit: 'words' }, theme: 'machina' }); await ev("history.replaceState(null, '', '/?reorg=1#/page/nk'); null"); await app.reload(); await app.waitFor("!document.querySelector('.wz-splash') && !!document.querySelector('.forward-only-editor')", { label: 'Machina', timeout: 25000 }); await sleep(2500); const stood2 = await open(), mach = await read(), small = await ask(40);
      ok('[1366 x 768] G1b in Machina a goal of a hundred is a hundred, and forty may be asked for', stood2 && mach?.n === '100' && small?.n === '40' && small.said === '', { stood2, mach, small });
    } catch (e) { ok('[1366 x 768] G1 ran to its end', false, String(e).slice(0, 300)); }
  });
} catch (e) { ok('the run ended', false, String(e).slice(0, 300)); }
end(EXPECTED);
