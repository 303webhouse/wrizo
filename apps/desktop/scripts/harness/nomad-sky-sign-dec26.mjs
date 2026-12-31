// HER SKY AND HER FLOATING SIGN TOGETHER (Fable's brief of Dec 26, 7:35 pm, point 4: "a star must never lie under the sign, nor the sign's ring over a lit outline's name; look at it at 1366 and 2560"; nomad/sky/ground.ts, NewSky.tsx, nomad/OneSign.tsx). A Page with nine
// constellations finished and two of them kept lit.
//   N1  no star of a finished constellation, and none of the one she is on, lies under the sign, also when she comes straight to the Page
//   N2  no name of a constellation is on the screen (Nick, Dec 30, 10:48 pm: "We need to lose the text pop-up along with the constellation"; it was: the name of a lit one is not under the sign)
//   N3  with the menus' signs out the lit ones stand, and still no name
//   N4  the sign dragged onto a star is still the sign: a press there opens the menus and does nothing to the star
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1', WS_FLOURISH: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const { kit, tally, say, sleep, PLAIN } = await import('../nomad-sky-kit.mjs');
const EXPECTED = 13, { ok, end } = tally('NOMAD-SKY-SIGN-DEC26'), J = JSON.stringify;
const NAMES = ['sailboat', 'key', 'oak', 'lighthouse', 'whale', 'candle', 'mountain', 'moon', 'anchor'];
const READ = `(() => { const box = (e) => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom].map((v) => Math.round(v * 10) / 10); }, sign = document.querySelector('[data-nomad-one-sign]'), h = document.querySelector('.nomad-heaven'); if (!sign || !h) return null;
  return { sign: box(sign), out: Number(h.dataset.out), kept: Number(h.dataset.kept), hers: Number(document.querySelector('.nomad-land-back').dataset.hers), stars: [...h.querySelectorAll('.nomad-s')].map((g) => { const c = [...g.querySelectorAll('circle:not(.nomad-dot)')].pop(); return [+c.getAttribute('cx'), +c.getAttribute('cy')]; }),
    lit: [...h.querySelectorAll('.nomad-lines[data-kind="lit"]')].map((g) => ({ name: g.querySelector('text')?.textContent ?? '', at: [...g.querySelectorAll('circle:not(.nomad-dot)')].map((c) => [+c.getAttribute('cx'), +c.getAttribute('cy')]) })), ring: [...document.querySelectorAll('[data-sign-of]')].map((e) => ({ id: e.dataset.signOf, box: box(e) })) }; })()`;
const in_ = ([x, y], b, by = 0) => x > b[0] - by && x < b[2] + by && y > b[1] - by && y < b[3] + by;
try {
  await withHarness(async (app) => {
    const k = await kit(app), { ev, until } = k; let read = 0;
    for (const [W, H] of [[2560, 1250], [1366, 768], [1366, 625]]) {
      const tag = `[${W} x ${H}]`;
      try {
        const seeded = async (lit) => { await k.start(W, H, { text: say(720, PLAIN) }); await ev(`(() => { const goals = ${J(NAMES)}.map((figure, i) => ({ seed: 'nk|' + (100 + i) + '|250words', section: 'One', figure, at: '2026-04-0' + (i + 1) + 'T00:00:00.000Z', ...(${J(lit)}.includes(i) ? { lit: true, litAt: '2026-04-20T00:00:00.000Z' } : {}) })); window.wrizoPatchEntry('nk', { pageSettings: { menuType: 'story', name: 'One', nomadSky: { goals } } }); window.wrizoFlushNow(); return true; })()`); await k.go('dark'); await until("document.querySelectorAll('.nomad-lines').length > 0 && Number(document.querySelector('.nomad-land-back').dataset.hers) > 40", 9000); await sleep(900); };
        // every finished one lit once, to read where all their stars stand; then two of them, as she would keep them
        await seeded(NAMES.map((_, i) => i)); const all = await ev(READ), under = [...(all?.stars ?? []), ...(all?.lit ?? []).flatMap((l) => l.at)].filter((p) => in_(p, all.sign, 4)); await k.shot(`skysign-${W}x${H}-all`); if (all?.lit.length === 9) read += 1;
        ok(`${tag} N1 no star lies under the sign`, all?.kept === 9 && all.lit.length === 9 && all.out > 15 && under.length === 0, { kept: all?.kept, lit: all?.lit.length, out: all?.out, sign: all?.sign, under });
        // SUCCESSOR (Fable; Nick, Dec 30: no name on the screen). As it stood, verbatim:
        //> ok(`${tag} N2 no name of a lit constellation is under the sign`, all?.lit.length === 9 && all.lit.every((l) => l.name.length > 1 && !over(l.box, all.sign)), all?.lit.filter((l) => over(l.box, all.sign)).map((l) => [l.name, l.box, all.sign]));
        ok(`${tag} N2 [successor] nine lit, and no name of any on the screen`, all?.lit.length === 9 && all.lit.every((l) => !l.name && l.at.length >= 5 && l.at.length <= 9), all?.lit.map((l) => [l.name, l.at.length]));
        const hits = []; for (const two of [[0, 4], [2, 7], [3, 8]]) { await seeded(two); const s = await ev(READ), x = (s.sign[0] + s.sign[2]) / 2, y = (s.sign[1] + s.sign[3]) / 2; await app.mouseMove(x - 80, y - 80); await sleep(300); await k.press(x, y); await sleep(1300); const o = await ev(READ); await k.shot(`skysign-${W}x${H}-ring-${two.join('')}`); hits.push({ two, ring: o.ring.length, lit: o.lit.length, names: o.lit.map((l) => l.name).join('') }); }
        // SUCCESSOR (the same ruling). As it stood, verbatim:
        //> over: o.lit.flatMap((l) => [...o.ring, { id: 'the sign', box: o.sign }].filter((r) => over(l.box, r.box)).map((r) => [l.name, r.id, l.box, r.box])) }); }
        //> ok(`${tag} N3 with the menus' signs out none lies over the name of a lit constellation`, hits.every((h) => h.ring > 3 && h.lit === 2 && h.over.length === 0), hits);
        ok(`${tag} N3 [successor] with the menus' signs out the two she kept stand lit, with no name`, hits.every((h) => h.ring > 3 && h.lit === 2 && !h.names), hits);
        await seeded([1]); const at = await ev(READ), star = at.lit[0].at[Math.floor(at.lit[0].at.length / 2)], x = (at.sign[0] + at.sign[2]) / 2, y = (at.sign[1] + at.sign[3]) / 2;
        await app.mouseMove(x - 60, y - 60); await sleep(250); await app.mouseMove(x, y); await sleep(90); await app.mouseDown(x, y); await sleep(90); for (let n = 1; n <= 14; n += 1) { await app.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: x + (star[0] - x) * n / 14, y: y + (star[1] - y) * n / 14, button: 'left', buttons: 1 }); await sleep(28); } await app.mouseUp(star[0], star[1]); await sleep(900);
        const moved = await ev(READ), on = in_(star, moved.sign), cx = (moved.sign[0] + moved.sign[2]) / 2, cy = (moved.sign[1] + moved.sign[3]) / 2, spot = on ? star : [cx, cy]; await k.press(spot[0], spot[1]); await sleep(1200); const after = await ev(READ), kept = await k.kept();
        ok(`${tag} N4 the sign laid on a star is still the sign`, on && after.ring.length > 3 && kept[1]?.lit === true && after.lit.length === 1, { on, from: at.sign, sign: moved.sign, kept: await ev("localStorage.getItem('wrizo-nomad-sign')"), star, ring: after.ring.length, lit: kept.map((g) => !!g.lit) });
      } catch (e) { ok(`${tag} ran to its end`, false, String(e).slice(0, 300)); }
    }
    ok('(premise) all nine were lit and read at every size', read === 3, read);
  });
} catch (e) { ok('the run ended', false, String(e).slice(0, 300)); }
end(EXPECTED);
