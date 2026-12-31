// THE NIGHT SHE WRITES (Nick, Dec 26, 6:02 pm; Fable's brief of 7:35 pm; nomad/sky/NewSky.tsx, SkyHands.tsx; NOMAD's checks). His words: "stars of various brightnesses and hues begin appearing anywhere in the sky as the writer makes progress toward their goal. What's
// embedded, though, are certain stars that will end up making up the final constellation"; "if the User holds their mouse for a few seconds over any of the stars in one of the previous constellations, it will pop back out in brass and stay there until the User moves their
// mouse off of it"; "click on any of the stars in a constellation to keep the brass outline revealed until/unless they unclick one of the stars". 2560 x 1250, 1366 x 768, 1366 x 625.
//   S1  a Page about a harbor grows a constellation of the sea, and after a reload it is the same one in the same places
//   S2  stars come out as she writes, at her pause and never under her fingers; before the goal no line is drawn and nothing says which stars are which
//   S3  at the goal the constellation shows itself in brass with its name, made of stars she had been watching; then the lines go, and every star that was no part of it, and the finished one stands in the sky
//   S4  no star of it stands on her words or on anything she presses
//   S5  a hand crossing the sky lights nothing; resting a few seconds on one of its stars brings the outline back; leaving takes it away
//   S6  a press keeps it, the hand gone; it is so after a reload; a press again lets it go, and that is so after a reload
//   S7  her other computer: a copy she wrote on later but never pressed does not put it out; a later press there does
//   S8  the next one is another constellation, somewhere else
//   S9  with a side menu open the stars keep their places, and those her words now lie on are put out
//   S10 typing: while she types nothing is painted, not even with the outline in the sky, and a letter comes as soon as it did before
//   S11 turned off in Themes: no star of hers, nothing to press
//   S13 she opens another Page while the constellation shows itself: nothing of it goes with her, and that Page has its own stars
//   S12 a goal counted in lines: after a reload it is still the same constellation (at 1366 x 768 alone)
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1', WS_FLOURISH: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const { kit, tally, say, sleep, HARBOR, PLAIN, LIGHT } = await import('../nomad-sky-kit.mjs');
const { menuAt } = await import('../menu-at.mjs');
const J = JSON.stringify, EXPECTED = 40, { ok, end } = tally('NOMAD-SKY-DEC26');
const SEA = ['sailboat', 'anchor', 'lighthouse', 'ship', 'wave', 'whale', 'fish', 'gull', 'shell', 'island'];
const HEAVEN = `(() => { const h = document.querySelector('.nomad-heaven'); if (!h) return null; return { figure: h.dataset.figure, goal: Number(h.dataset.goal), out: Number(h.dataset.out), of: Number(h.dataset.of), kept: Number(h.dataset.kept), lines: h.querySelectorAll('.nomad-lines').length,
  stars: [...h.querySelectorAll('.nomad-s:not(.nomad-s-gone):not(.nomad-s-stays)')].map((g) => { const c = [...g.querySelectorAll('circle:not(.nomad-dot)')].pop(); return [Math.round(+c.getAttribute('cx') * 10) / 10, Math.round(+c.getAttribute('cy') * 10) / 10, g.dataset.off === 'true']; }) }; })()`;
const LINES = `(() => { const g = document.querySelector('.nomad-lines'); if (!g) return null; const l = g.querySelector('line'); return { kind: g.dataset.kind, seed: g.dataset.outline, name: g.querySelector('text')?.textContent ?? '', said: document.querySelector('[data-sky-says]')?.textContent ?? '', lines: g.querySelectorAll('line').length, brass: getComputedStyle(l).stroke, at: [...g.querySelectorAll('circle:not(.nomad-dot)')].map((c) => [+c.getAttribute('cx'), +c.getAttribute('cy')]) }; })()`;
const near = (a, b, d = 1.5) => Math.hypot(a[0] - b[0], a[1] - b[1]) < d;
// from the key to the second frame after it, for every letter
const METER = "(() => { window.__ms = []; if (window.__meter) return true; window.__meter = true; document.addEventListener('keydown', () => { const t = performance.now(); requestAnimationFrame(() => requestAnimationFrame(() => window.__ms.push(performance.now() - t))); }, true); return true; })()";
const middle = (a) => [...a].sort((x, y) => x - y)[a.length >> 1] ?? 999;
try {
  await withHarness(async (app) => {
    const k = await kit(app), { ev, until } = k;
    for (const [W, H] of [[2560, 1250], [1366, 768], [1366, 625]]) {
      const tag = `[${W} x ${H}]`;
      try {
        await k.start(W, H, { text: say(510, HARBOR) }); await k.go('dark'); const first = await until(HEAVEN); await k.go('dark'); const again = await until(HEAVEN);
        ok(`${tag} S1 a Page about a harbor grows a constellation of the sea, the same after a reload`, !!first && SEA.includes(first.figure) && first.goal === 2 && first.out > 0 && first.out < 12 && J(first) === J(again), { first: { ...first, stars: first?.stars.length }, again: { ...again, stars: again?.stars.length } });

        await k.away(); await k.write(say(90, HARBOR)); const typed = await k.letters(' and so it went', 45, "Number(document.querySelector('.nomad-heaven').dataset.out)"); await until(`Number(document.querySelector('.nomad-heaven').dataset.out) > ${first?.out ?? 0}`); await sleep(400); const mid = await ev(HEAVEN);
        await k.write(say(120, HARBOR)); await until(`Number(document.querySelector('.nomad-heaven').dataset.out) > ${mid?.out ?? 0}`); await sleep(2600); const late = await ev(HEAVEN), marked = await ev("[...document.querySelectorAll('.nomad-s')].map((g) => g.className.baseVal.replace(' nomad-s-new', '') + [...g.attributes].filter((a) => !['class', 'style'].includes(a.name)).map((a) => a.name).join()).filter((v, i, a) => a.indexOf(v) === i)"); await k.shot(`sky-${W}x${H}-1-before`);
        ok(`${tag} S2 stars come out at her pause, never under her fingers, and before the goal no line is drawn and none is marked`, typed.length === 15 && typed.every((v) => v === first.out) && mid.out > first.out + 8 && late.out > mid.out + 8 && late.out < late.of && !mid.lines && !late.lines && marked.every((v) => v === 'nomad-s' || v === 'nomad-sdata-off'), { typed: typed.filter((v) => v !== first.out).length, out: [first.out, mid.out, late.out, late.of], lines: [mid.lines, late.lines], marked });

        await k.write(say(42, HARBOR)); const goal = await until(LINES, 9000); await sleep(2300); await k.shot(`sky-${W}x${H}-2-goal`); const own = goal?.at ?? [], seen = own.filter((p) => late.stars.some((s) => near(p, s))).length, strays = late.stars.filter((s) => !own.some((p) => near(p, s))).slice(0, 30);
        await until("!document.querySelector('.nomad-lines[data-kind=\"goal\"]') && !document.querySelector('.nomad-s-gone')", 9000); await sleep(600); const after = await ev(HEAVEN), stays = own.length ? await ev(LIGHT(own)) : [], gone = strays.length ? await ev(LIGHT(strays)) : []; await k.shot(`sky-${W}x${H}-3-after`); const kept = await k.kept();
        // SUCCESSOR (Fable; Nick, Dec 30, 10:48 pm: "We need to lose the text pop-up along with the constellation ... for blind users, the text can be read to them"). As it stood, verbatim:
        //> ok(`${tag} S3 at the goal it shows itself in brass, with its name, out of stars she had been watching`, goal?.kind === 'goal' && goal.lines >= 5 && goal.name.length > 2 && goal.brass === 'rgb(227, 164, 87)' && seen >= own.length * 0.75, { goal: { ...goal, at: own.length }, seen });
        ok(`${tag} S3 [successor] at the goal it shows itself in brass, its name said and not drawn, out of stars she had been watching`, goal?.kind === 'goal' && goal.lines >= 5 && !goal.name && /come out: \S/.test(goal.said) && goal.brass === 'rgb(227, 164, 87)' && seen >= own.length * 0.75, { goal: { ...goal, at: own.length }, seen });
        ok(`${tag} S3b then the lines go, and every star that was no part of it; the finished one stands in the sky and is kept`, after && !after.lines && after.kept === 1 && after.out <= 6 && stays.length > 0 && stays.filter((v) => v > 26).length >= stays.length * 0.9 && gone.filter((v) => v > 60).length <= gone.length * 0.25 && kept.length === 1 && kept[0].figure === first.figure, { after: { ...after, stars: after?.stars.length }, stays, gone, kept });
        ok(`${tag} S8 the next one is another constellation, somewhere else`, after && after.figure !== first.figure && after.goal === 3 && after.stars.every((s) => !own.some((p) => near(p, s, 8))), { was: first?.figure, now: after?.figure });

        const bars = await ev("[...document.querySelectorAll('.forward-only-editor, .wz-strip-item, .reorg-top button, .wz-sliver-grip, .wz-tutor-grip, .wz-edge button, .desk-frame-instrument, .nomad-one-sign')].map((e) => { const r = e.getBoundingClientRect(); return r.width > 2 && r.height > 2 && getComputedStyle(e).visibility !== 'hidden' ? [r.left, r.top, r.right, r.bottom, e.className?.toString().slice(0, 40)] : null; }).filter(Boolean)");
        const hits = own.flatMap(([x, y]) => bars.filter((b) => x > b[0] - 2 && x < b[2] + 2 && y > b[1] - 2 && y < b[3] + 2).map((b) => [Math.round(x), Math.round(y), b[4]]));
        ok(`${tag} S4 no star of it stands on her words or on anything she presses`, own.length > 0 && bars.length > 5 && hits.length === 0 && own.every(([x, y]) => x > 0 && x < W && y > 0 && y < H), hits.slice(0, 6));

        const star = own[Math.floor(own.length / 2)] ?? [0, 0], SHOWN = "document.querySelector('.nomad-lines')?.dataset.kind ?? null"; await k.away();
        await app.mouseMove(star[0] - 60, star[1] - 40); await sleep(50); await app.mouseMove(star[0], star[1]); await sleep(420); const crossing = await ev(SHOWN); await app.mouseMove(star[0] + 90, star[1] + 70); await sleep(1900); const crossed = await ev(SHOWN);
        await app.mouseMove(star[0] - 3, star[1]); await sleep(40); await app.mouseMove(star[0], star[1]); await sleep(2300); const rested = await ev(LINES); await k.shot(`sky-${W}x${H}-4-rest`); await k.away(); await sleep(700); const left = await ev(SHOWN);
        ok(`${tag} S5 crossing it lights nothing, resting on a star brings it back, leaving takes it away`, crossing === null && crossed === null && rested?.kind === 'shown' && rested.seed === goal?.seed && rested.name === goal.name && left === null, { crossing, crossed, rested: rested && { ...rested, at: 0 }, left });

        await k.press(star[0], star[1]); await k.away(); await sleep(900); const on = await ev(SHOWN), said = (await k.kept())[0]?.lit; await k.go('dark'); const still = await until(SHOWN, 4000); await k.shot(`sky-${W}x${H}-5-kept`);
        await k.press(star[0], star[1]); await sleep(200); const off = await ev(SHOWN); await k.away(); await k.go('dark'); await sleep(600); const offStill = await ev(SHOWN), saidOff = (await k.kept())[0]?.lit;
        ok(`${tag} S6 a press keeps it when her hand is gone, and after a reload; a press again lets it go, and that stays too`, on === 'lit' && said === true && still === 'lit' && off === null && offStill === null && saidOff === false, { on, said, still, off, offStill, saidOff });

        // her other computer: the same Page, written on later there. `lit` as it was before she pressed here, then pressed there later still
        await k.press(star[0], star[1]); await k.away(); const REMOTE = (lit, by) => `(() => { window.wrizoFlushNow(); const e = structuredClone(JSON.parse(localStorage.getItem('writer-studio-journal-entries')).find((x) => x.id === 'nk')), g = e.pageSettings.nomadSky.goals[0], at = (ms) => new Date(Date.now() + ms).toISOString(); e.updatedAt = at(60000 + ${by}); if (e.pageSettings.updatedAt) e.pageSettings.updatedAt = e.updatedAt; ${lit === null ? 'delete g.lit; delete g.litAt;' : `g.lit = ${lit}; g.litAt = at(${by});`} window.wrizoApplyRemoteBoard(e); return { now: at(0), sent: g.litAt ?? null, of: e.pageSettings.nomadSky.goals.map((q) => q.seed) }; })()`;
        await ev(REMOTE(null, 0)); await k.go('dark'); const unpressed = await until(SHOWN, 3000), a = (await k.kept())[0]?.lit; const b0 = (await k.kept())[0], said2 = await ev(REMOTE(false, 90000)), b1 = (await k.kept())[0]; await k.go('dark'); await sleep(600); const pressed = await ev(SHOWN), b = (await k.kept())[0]?.lit;
        ok(`${tag} S7 her other computer: a copy never pressed does not put it out, a later press there does`, unpressed === 'lit' && a === true && pressed === null && b === false, { unpressed, a, pressed, b, before: b0 && [b0.lit, b0.litAt], said2, after: b1 && [b1.lit, b1.litAt] });

        await k.write(say(120, PLAIN)); await until(`Number(document.querySelector('.nomad-heaven')?.dataset.out ?? 0) > 12`); await sleep(500); const shut = await ev(HEAVEN); await k.wake(); const stood = await menuAt(app, 'left', 'text'); await sleep(2200); const open = await ev(HEAVEN), box = await ev("(() => { const r = document.querySelector('.mode-page').getBoundingClientRect(); return [r.left + r.width * 0.05 + 2, r.right - r.width * 0.05 - 2, r.top]; })()"); await k.shot(`sky-${W}x${H}-6-menu`);
        const under = open.stars.filter(([x, y]) => x > box[0] && x < box[1] && y > box[2]); ok(`${tag} S9 a side menu moves no star, and those her words now lie on are put out`, stood && shut.out > 12 && J(shut.stars.map((s) => s.slice(0, 2))) === J(open.stars.map((s) => s.slice(0, 2))) && under.every((s) => s[2]), { stood, out: [shut.out, open.out], under: under.length, lit: under.filter((s) => !s[2]).length });

        await k.go('dark'); await k.press(star[0], star[1]); await k.away(); await k.toEnd(); await ev(METER); await k.letters('and then it was the same ', 70); const calm = await ev('window.__ms.splice(0)'); await sleep(2600);
        const words = await ev("Number(document.querySelector('.nomad-heaven').dataset.out) / Number(document.querySelector('.nomad-heaven').dataset.of)"); await k.write(say(Math.max(12, Math.round((1 - words) * 250) + 6), PLAIN)); const lit = await until("document.querySelector('.nomad-lines[data-kind=\"goal\"]') ? 'goal' : null"); await sleep(250); const pens = await ev('window.__pens'); await ev('window.__ms.splice(0)');
        const held = await k.letters('and then it was the same as it had been ', 70, 'window.__pens'), busy = await ev('window.__ms.splice(0)');
        ok(`${tag} S10 while she types nothing is painted, with the outline in the sky, and a letter comes as soon as before`, lit === 'goal' && held.length === 40 && held.slice(2).every((v) => v === held[1]) && calm.length > 15 && busy.length > 25 && middle(busy) <= middle(calm) + 17, { lit, pens, held: [held[0], held[1], held[39]], calm: Math.round(middle(calm)), busy: Math.round(middle(busy)) });
        console.log(`READ ${tag} from the key to the second frame: ${Math.round(middle(calm))} ms with a kept outline, ${Math.round(middle(busy))} ms with the goal's own; stars at the goal ${own.length}, others ${late.stars.length - seen}`);

        await k.start(W, H, { text: say(720, HARBOR) }); await k.go('dark'); await k.away(); await k.write(say(40, HARBOR)); const shows = await until("!!document.querySelector('.nomad-lines[data-kind=\"goal\"]')"); await sleep(900); await ev("location.hash = '#/page/nk2'; true"); await sleep(8500); const other = await ev(HEAVEN), ghosts = await ev("document.querySelectorAll('.nomad-s-gone, .nomad-s-stays').length");
        ok(`${tag} S13 another Page opened in that moment has its own stars, and nothing of the constellation`, shows === true && other?.goal === 2 && other.out > other.of * 0.3 && other.lines === 0 && ghosts === 0, { shows, other: other && { ...other, stars: other.stars.length }, ghosts });

        await k.start(W, H, { text: say(700, HARBOR), off: true }); await k.go('dark'); await sleep(1500); const none = await ev("({ sky: document.querySelectorAll('.nomad-heaven, .nomad-lines').length, doors: document.querySelectorAll('.nomad-sky-star').length, hers: Number(document.querySelector('.nomad-land-back').dataset.hers) })");
        ok(`${tag} S11 turned off in Themes: no star of hers, nothing to press`, none.sky === 0 && none.doors === 0 && none.hers === 0, none);
      } catch (e) { ok(`${tag} ran to its end`, false, String(e).slice(0, 300)); }
    }
    // S12: fourteen lines about the harbor, ten about candles, and then short ones. The count begins at her twenty-fifth line: the candles are the last thing she wrote of
    try {
      const text = [...Array.from({ length: 14 }, () => 'the harbor and the boat'), ...Array.from({ length: 10 }, () => 'candle candle candle candle'), 'and'].join('\n'); await k.start(1366, 768, { text, goal: { n: 24, unit: 'lines' } }); await k.go('dark'); const was = await until(HEAVEN);
      await k.away(); await k.toEnd(); await app.typeKeys('\nand'.repeat(17)); await until(`Number(document.querySelector('.nomad-heaven')?.dataset.out ?? 0) > ${(was?.out ?? 0) + 3}`, 12000); await sleep(400); const grown = await ev(HEAVEN); await k.go('dark'); const now = await until(HEAVEN);
      ok('[1366 x 768] S12 a goal counted in lines: after a reload it is the same constellation', was?.figure === 'candle' && was.goal === 1 && grown?.goal === 1 && grown.out > was.out && grown.figure === 'candle' && now?.figure === 'candle', { was: [was?.figure, was?.goal, was?.out], grown: [grown?.figure, grown?.goal, grown?.out], now: [now?.figure, now?.goal, now?.out] });
    } catch (e) { ok('[1366 x 768] S12 ran to its end', false, String(e).slice(0, 300)); }
  });
} catch (e) { ok('the run ended', false, String(e).slice(0, 300)); }
end(EXPECTED);
