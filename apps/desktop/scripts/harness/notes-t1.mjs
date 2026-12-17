// TRUST, T1 in the app (the notes brief of Dec 9): behind ?notes=1, in Machina, a tag on a Card's face draws as a quiet chip. Red first.
//
//   O1  switch off: no chip anywhere; the device holds no wrizo-notes
//   N1  ?notes=1: the tags show as chips, the typed form and the bare one alike; "#1", "a#b" and a ported Card show none
//   N2  every face's text is still her stored words, character for character, and no Card changes size
//   N3  Arbor and Flux with the switch on draw today's Card: no chip
//   N4  ?notes=0: every face is the very HTML it was before the switch
//   N5  nothing is saved: the Board's stored record is untouched by all of the above
//   F   frames for the read, Machina by day and by night
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${JSON.stringify(got)}`}`); };

const B = String.fromCharCode(92);
const AT = '2026-04-01T00:00:00.000Z';
const card = (id, text, x, y, over = {}) => ({ id, kind: 'text', text, x, y, w: 0.22, h: 0.1, z: 0, ...over });
const CARDS = [
  card('t-a', `${B}#idea at the gate #Place/gate`, 0.04, 0.05),
  card('t-b', '#ch3 and #1 and a#b', 0.36, 0.05),
  card('t-c', '**#odren** waits', 0.68, 0.05),
  card('t-d', '## #title\nand a second line #odren', 0.04, 0.35),
  card('t-e', '#ported words of a Page', 0.36, 0.35, { sourceEntryId: 't-nowhere' }),
  card('t-f', 'no tag at all', 0.68, 0.35),
];
const FRAMES = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'notes-t1-frames');

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const faces = () => ev(`Object.fromEntries([...document.querySelectorAll('.board-canvas .board-box[data-box-id]')].map((b) => { const f = b.querySelector('.board-text'); const r = b.getBoundingClientRect(); return [b.dataset.boxId, { html: f ? f.innerHTML : null, text: f ? f.textContent : null, chips: [...b.querySelectorAll('.wz-tag')].map((c) => [c.dataset.tag, c.textContent]), w: Math.round(r.width), h: Math.round(r.height) }]; }))`);
    const stored = () => ev("JSON.stringify((JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === 't-board') || {}).boxes || null)");
    const open = async (ask) => {
      await ev(`history.replaceState(null, '', '/?reorg=1${ask}#/page/t-board'); null`);
      await app.reload();
      await app.waitFor("document.querySelectorAll('.board-canvas .board-box[data-box-id] .board-text').length >= 6 && !document.querySelector('.wz-splash')", { label: 'the Board', timeout: 20000 });
      await sleep(1500);
    };
    // each chip's pieces joined by tag, in order
    const said = (chips) => chips.reduce((out, [k, t]) => { if (out.length && out[out.length - 1][0] === k && !t.startsWith('#') && t !== `${B}#`) out[out.length - 1][1] += t; else out.push([k, t]); return out; }, []).map(([, t]) => t.split(B).join(''));

    await app.emulateDpr(1, 1366, 768);
    await app.goto('/');
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-theme','machina'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-version','5'); null");
    await app.reload();
    await app.waitFor("typeof window.wrizoApplyRemoteBoard === 'function'", { label: 'the seams', timeout: 20000 });
    await ev(`window.wrizoApplyRemoteBoard(${J({ id: 't-board', text: 'Tag board', pageType: 'board', projectId: null, source: 'page', origin: 'loose', createdAt: AT, updatedAt: AT, boxes: CARDS })}); window.wrizoFlushNow(); null`);

    // PARKED (Dec 16: Nick's standing rule, the notes switch is on by default), the old line verbatim:
    //   await open('');
    // SUCCESSOR (off is asked for now):
    await open('&notes=0');
    const off = await faces();
    const kept = await stored();
    const offKey = await ev("localStorage.getItem('wrizo-notes')");
    // PARKED (Dec 16: Nick's standing rule, the notes switch is on by default), the old line verbatim:
    //   ok('O1 switch off: no chip anywhere, and the device holds no wrizo-notes', Object.values(off).every((f) => f.chips.length === 0) && offKey === null, { offKey, chips: Object.values(off).map((f) => f.chips) });
    // SUCCESSOR (off is asked for now):
    ok('O1 switch off (?notes=0): no chip anywhere, and the device keeps it off', Object.values(off).every((f) => f.chips.length === 0) && offKey === '0', { offKey, chips: Object.values(off).map((f) => f.chips) });

    await open('&notes=1');
    const on = await faces();
    // each chip on the typed Card is one she can see, and carries the rounded start (a hidden backslash is no chip)
    const edges = await ev(`[...document.querySelectorAll('.board-canvas [data-box-id="t-a"] .wz-tag')].map((c) => [c.classList.contains('wz-tag-first'), c.getBoundingClientRect().width > 2])`);
    ok('N1 the tags show as chips; "#1", "a#b" and a ported Card show none',
      J(said(on['t-a'].chips)) === J(['#idea', '#Place/gate']) && J(said(on['t-b'].chips)) === J(['#ch3']) && J(said(on['t-c'].chips)) === J(['#odren'])
      && J(said(on['t-d'].chips)) === J(['#title', '#odren']) && on['t-e'].chips.length === 0 && on['t-f'].chips.length === 0
      && JSON.stringify(edges) === JSON.stringify([[true, true], [true, true]]),
      { edges, chips: Object.fromEntries(Object.entries(on).map(([k, f]) => [k, f.chips])) });
    const moved = Object.keys(off).filter((k) => !on[k] || on[k].text !== off[k].text || on[k].w !== off[k].w || on[k].h !== off[k].h);
    ok('N2 every face\'s text is her stored words, and no Card changes size', moved.length === 0 && CARDS.filter((c) => !c.sourceEntryId).every((c) => on[c.id].text === c.text),
      { moved: moved.map((k) => [k, off[k], on[k]]) });

    fs.mkdirSync(FRAMES, { recursive: true });
    for (const [name, room] of [['day', 'light'], ['night', 'dark']]) {
      await ev(`document.documentElement.setAttribute('data-room', '${room}'); null`);
      await sleep(900);
      const worn = await ev("document.documentElement.getAttribute('data-room')");
      const shot = await app.cdp('Page.captureScreenshot', { format: 'png' });
      fs.writeFileSync(path.join(FRAMES, `notes-t1-machina-${name}-1366.png`), Buffer.from(shot.data, 'base64'));
      ok(`F ${name}: a frame by ${name} (the room read back)`, worn === room, { worn });
    }

    const others = {};
    // PARKED (Dec 16: tags are dressed in Arbor), the old line verbatim:
    //   for (const theme of ['plateau', 'flux']) {
    // SUCCESSOR:
    for (const theme of ['flux']) {
      await ev(`window.wrizoTheme.set('${theme}'); null`);
      await sleep(1200);
      others[theme] = { worn: await ev("document.documentElement.getAttribute('data-theme')"), chips: await ev("document.querySelectorAll('.wz-tag').length"), cards: await ev("document.querySelectorAll('.board-canvas .board-text').length") };
    }
    // PARKED (Dec 16: tags are dressed in Arbor), the old line verbatim:
    //   ok('N3 Arbor and Flux with the switch on draw today\'s Card', Object.entries(others).every(([t, v]) => v.worn === t && v.chips === 0 && v.cards >= 6), others);
    // SUCCESSOR:
    // PARKED (Dec 16: tags are dressed in Flux), the old line verbatim:
    //   ok('N3 Flux with the switch on draws today\'s Card', Object.entries(others).every(([t, v]) => v.worn === t && v.chips === 0 && v.cards >= 6), others);
    // SUCCESSOR:
    ok('N3 Flux with the switch on draws her tags as chips', Object.entries(others).every(([t, v]) => v.worn === t && v.chips > 0 && v.cards >= 6), others);
    await ev("window.wrizoTheme.set('machina'); null");
    await sleep(800);

    await open('&notes=0');
    const back = await faces();
    const differs = Object.keys(off).filter((k) => !back[k] || back[k].html !== off[k].html);
    ok('N4 ?notes=0: every face is the very HTML it was before', differs.length === 0 && Object.keys(back).length === Object.keys(off).length, { differs });
    ok('N5 nothing is saved: the Board\'s stored record is untouched', (await stored()) === kept && !!kept, { same: false });
  });
} catch (e) {
  fails += 1;
  console.log(`HARNESS ERROR ${e && e.stack ? e.stack : e}`);
}
console.log(`\nNOTES-T1 VERIFY: ${fails ? `FAIL - ${fails}/${count}` : `PASS (${count} checks)`}`);
process.exit(fails ? 1 : 0);
