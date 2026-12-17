// TRUST, T6 in the app (the notes brief of Dec 9): behind ?notes=1, in Machina, a line that starts "[ ]" draws an empty box and "[x]" a ticked one with the line struck; a press rewrites that mark
// in her words. Real pointer and keys. Red first.
//
//   O1  switch off: no box anywhere
//   N1  ?notes=1: boxes where lines start so, struck where ticked; a mark mid-line and a ported Card show none; every face's text is still her words
//   N2  a press ticks: her words change by that one mark, no Card moves, no editor opens
//   N3  one Ctrl+Z undoes the tick
//   N4  a double press ticks and unticks and opens nothing; a drag that starts on the box moves no Card
//   N5  Space on the box ticks it, and the box keeps the focus
//   N6  Arbor with the switch on draws today's Card: no box
//   N8  list lines ("- [ ]", "* [x]", as typed or pasted) draw as boxes with no dash or bullet beside them; a press changes only the one mark (Fable, Dec 9, 6:00 pm)
//   N7  words typed after a tick stay when Ctrl+Z turns it back
//   S1  a Board beside a Page: a press ticks, and Ctrl+Z gives it back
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
const card = (id, text, x, y, over = {}) => ({ id, kind: 'text', text, x, y, w: 0.26, h: 0.16, z: 0, ...over });
const TYPED = `${B}[ ${B}] call the guild\n${B}[x${B}] the salt coat\nand [ ] mid line`;
const CARDS = [
  card('t-a', TYPED, 0.04, 0.05),
  card('t-b', '[ ] bare one #odren', 0.4, 0.05),
  card('t-e', '[ ] ported words', 0.04, 0.45, { sourceEntryId: 't-nowhere' }),
  card('t-f', 'no tick at all', 0.4, 0.45),
  card('t-l', `- [ ] pasted
* [x] starred
${B}- ${B}[ ${B}] typed`, 0.7, 0.05),
];
const FRAMES = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'notes-t6-frames');

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    // the Board saves 2 s after the last change (components/board/geometry.ts AUTOSAVE_MS): read what is stored only after that
    const stored = async () => { await sleep(2400); return ev("window.wrizoFlushNow(); Object.fromEntries(((JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === 't-board') || {}).boxes || []).map((b) => [b.id, { text: b.text, x: Math.round(b.x * 1000), y: Math.round(b.y * 1000) }]))"); };
    const faces = () => ev(`Object.fromEntries([...document.querySelectorAll('.board-canvas .board-box[data-box-id]')].map((b) => { const f = b.querySelector('.board-text'); return [b.dataset.boxId, { text: f ? f.textContent : null, boxes: [...b.querySelectorAll('.wz-tick-box')].map((c) => c.getAttribute('aria-checked')), struck: [...b.querySelectorAll('.wz-tick-done')].map((s) => s.textContent).join(''), marks: [...b.querySelectorAll('.wz-tick-mark')].map((m) => Math.round(m.getBoundingClientRect().width)) }]; }))`);
    const spot = (scope, line = 0) => ev(`(() => { const b = document.querySelector('${scope} [data-tick="${line}"]'); if (!b) return null; const r = b.getBoundingClientRect(); const x = r.left + r.width / 2, y = r.top + r.height / 2; return document.elementFromPoint(x, y) === b ? { x, y } : null; })()`);
    const mouse = (type, p, clickCount = 1) => app.cdp('Input.dispatchMouseEvent', { type, x: p.x, y: p.y, button: 'left', buttons: type === 'mouseReleased' ? 0 : 1, clickCount, pointerType: 'mouse' });
    const press = async (p, clickCount = 1) => { await mouse('mousePressed', p, clickCount); await mouse('mouseReleased', p, clickCount); await sleep(250); };
    const popup = () => ev("!!document.querySelector('.board-popup-editor')");
    const A = '.board-canvas [data-box-id="t-a"]';
    const open = async (ask) => {
      await ev(`history.replaceState(null, '', '/?reorg=1${ask}#/page/t-board'); null`);
      await app.reload();
      await app.waitFor("document.querySelectorAll('.board-canvas .board-box[data-box-id] .board-text').length >= 4 && !document.querySelector('.wz-splash')", { label: 'the Board', timeout: 20000 });
      await sleep(1500);
    };

    await app.emulateDpr(1, 1366, 768);
    await app.goto('/');
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-theme','machina'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-version','5'); null");
    await app.reload();
    await app.waitFor("typeof window.wrizoApplyRemoteBoard === 'function'", { label: 'the seams', timeout: 20000 });
    await ev(`window.wrizoApplyRemoteBoard(${J({ id: 't-board', text: 'Tick board', pageType: 'board', projectId: null, source: 'page', origin: 'loose', createdAt: AT, updatedAt: AT, boxes: CARDS })}); window.wrizoCreateJournalPage({ id: 't-page', text: 'Chapter one.', createdAt: '${AT}', source: 'page', origin: 'loose' }); window.wrizoFlushNow(); null`);

    // PARKED (Dec 16: Nick's standing rule, the notes switch is on by default), the old line verbatim:
    //   await open('');
    // SUCCESSOR (off is asked for now):
    await open('&notes=0');
    const off = await faces();
    ok('O1 switch off: no box anywhere', Object.values(off).every((f) => f.boxes.length === 0) && (await ev("document.querySelectorAll('.wz-tick-box, .wz-tick-done').length")) === 0, off);

    await open('&notes=1');
    const on = await faces();
    const was = await stored();
    ok('N1 boxes where lines start so, struck where ticked; mid-line and a ported Card show none; the text is still her words',
      J(on['t-a'].boxes) === J(['false', 'true']) && on['t-a'].struck === 'the salt coat' && J(on['t-b'].boxes) === J(['false']) && on['t-e'].boxes.length === 0 && on['t-f'].boxes.length === 0
      && ['t-a', 't-b', 't-f'].every((id) => on[id].text === off[id].text) && on['t-a'].text === TYPED && on['t-a'].marks.length >= 2 && on['t-a'].marks.every((w) => w === 0), on);   // her mark is still in the text; it draws at no width

    const p = await spot(A);
    if (p) await press(p);
    const ticked = await stored();
    const after = await faces();
    ok('N2 a press ticks: one mark of her words changes, no Card moves, no editor opens',
      !!p && ticked['t-a'].text === TYPED.replace(`${B}[ ${B}]`, `${B}[x${B}]`) && ticked['t-a'].x === was['t-a'].x && ticked['t-a'].y === was['t-a'].y && !(await popup())
      && J(after['t-a'].boxes) === J(['true', 'true']), { p, ticked: ticked['t-a'], boxes: after['t-a'].boxes });
    fs.mkdirSync(FRAMES, { recursive: true });
    for (const [name, room] of [['day', 'light'], ['night', 'dark']]) {
      await ev(`document.documentElement.setAttribute('data-room', '${room}'); null`);
      await sleep(900);
      const worn = await ev("document.documentElement.getAttribute('data-room')");
      const shot = await app.cdp('Page.captureScreenshot', { format: 'png' });
      fs.writeFileSync(path.join(FRAMES, `notes-t6-machina-${name}-1366.png`), Buffer.from(shot.data, 'base64'));
      ok(`F ${name}: a frame by ${name} (the room read back)`, worn === room, { worn });
    }
    await app.keyCombo('z');
    const undone = await stored();
    ok('N3 one Ctrl+Z undoes the tick', undone['t-a'].text === TYPED, undone['t-a']);

    const p2 = await spot(A);
    if (p2) { await press(p2, 1); await press(p2, 2); await ev(`document.querySelector('${A} [data-tick="0"]')?.dispatchEvent(new MouseEvent('dblclick', { bubbles: true })); null`); }
    await sleep(500);
    const twice = await stored();
    const opened = await popup();
    const p3 = await spot(A);
    if (p3) {
      await mouse('mousePressed', p3);
      for (let i = 1; i <= 8; i += 1) { await mouse('mouseMoved', { x: p3.x + i * 12, y: p3.y + i * 8 }); await sleep(30); }
      await mouse('mouseReleased', { x: p3.x + 96, y: p3.y + 64 });
    }
    await sleep(600);
    const dragged = await stored();
    ok('N4 a double press ticks and unticks and opens nothing; a drag from the box moves no Card',
      !!p2 && !!p3 && twice['t-a'].text === TYPED && !opened && dragged['t-a'].x === was['t-a'].x && dragged['t-a'].y === was['t-a'].y && !(await popup()), { twice: twice['t-a'], dragged: dragged['t-a'], opened });

    await ev(`document.querySelector('.board-canvas [data-box-id="t-b"] [data-tick="0"]')?.focus(); null`);
    await app.typeKeys(' ');
    await sleep(500);
    const spaced = await stored();
    const focus = await ev("document.activeElement?.getAttribute('data-tick') + ':' + document.activeElement?.getAttribute('aria-checked')");
    ok('N5 Space on the box ticks it, and the box keeps the focus', spaced['t-b'].text === '[x] bare one #odren' && focus === '0:true' && !(await popup()), { text: spaced['t-b'].text, focus });

    // N7: she types on that line after the tick; Ctrl+Z on the Board turns the box back and keeps the words
    await ev(`(() => { const el = document.querySelector('.board-canvas [data-box-id="t-b"]'); const r = el.getBoundingClientRect(); el.dispatchEvent(new MouseEvent('dblclick', { bubbles: true, clientX: r.right - 12, clientY: r.bottom - 8 })); })()`);
    await app.waitFor("!!document.querySelector('.board-popup-editor')", { label: 'the Card editor', timeout: 8000 });
    await sleep(400);
    await ev("(() => { const el = document.querySelector('.board-popup-editor'); el.focus(); const s = getSelection(); s.selectAllChildren(el); s.collapseToEnd(); })()");
    await app.typeKeys(' more');
    await sleep(400);
    await ev("document.querySelector('.board-popup-done')?.click(); null");
    await sleep(600);
    await ev("document.activeElement?.blur?.(); null");
    await app.keyCombo('z');
    const kept = await stored();
    ok('N7 words typed after a tick stay when Ctrl+Z turns it back', kept['t-b'].text === '[ ] bare one #odren more', kept['t-b']);

    const L = '.board-canvas [data-box-id="t-l"]';
    const listFace = (await faces())['t-l'];
    const bullets = await ev(`[...document.querySelectorAll('${L} .md-bullet')].map((l) => getComputedStyle(l, '::before').content)`);
    const lp = await spot(L, 0);
    if (lp) await press(lp);
    const lt = (await stored())['t-l'].text;
    ok('N8 list lines draw as boxes with no dash or bullet beside them, and a press changes only the one mark',
      J(listFace.boxes) === J(['false', 'true', 'false']) && listFace.marks.length >= 3 && listFace.marks.every((w) => w === 0) && bullets.every((c) => c === 'none')
      && lt === ['- [x] pasted', '* [x] starred', `${B}- ${B}[ ${B}] typed`].join(String.fromCharCode(10)), { listFace, bullets, lt });

    // PARKED (Dec 16: tags are dressed in Arbor), the old line verbatim:
    //   await ev("window.wrizoTheme.set('plateau'); null");
    // SUCCESSOR:
    await ev("window.wrizoTheme.set('flux'); null");
    await sleep(1500);
    // PARKED (Dec 16: tags are dressed in Arbor), the old lines verbatim:
    //   const arbor = { worn: await ev("document.documentElement.getAttribute('data-theme')"), boxes: await ev("document.querySelectorAll('.wz-tick-box').length"), cards: await ev("document.querySelectorAll('.board-canvas .board-text').length") };
    //   ok('N6 Arbor with the switch on draws today\'s Card', arbor.worn === 'plateau' && arbor.boxes === 0 && arbor.cards >= 4, arbor);
    // SUCCESSOR:
    const other = { worn: await ev("document.documentElement.getAttribute('data-theme')"), boxes: await ev("document.querySelectorAll('.wz-tick-box').length"), cards: await ev("document.querySelectorAll('.board-canvas .board-text').length") };
    // PARKED (Dec 16: tags are dressed in Flux), the old line verbatim:
    //   ok('N6 Flux with the switch on draws today\'s Card', other.worn === 'flux' && other.boxes === 0 && other.cards >= 4, other);
    // SUCCESSOR:
    ok('N6 Flux with the switch on draws her boxes', other.worn === 'flux' && other.boxes > 0 && other.cards >= 4, other);
    await ev("window.wrizoTheme.set('machina'); null");

    await app.emulateDpr(1, 1920, 1080);
    await ev("history.replaceState(null, '', '/?reorg=1&notes=1&arbor2=0#/page/t-page'); null");
    await app.reload();
    await app.waitFor("!!document.querySelector('.forward-only-editor') && !!window.wrizoSplit && !document.querySelector('.wz-splash')", { label: 'the page', timeout: 20000 });
    await sleep(900);
    await ev("document.querySelector('.reorg-top .desk-mode-tab[data-mode-key=\"draft\"]')?.click(); null");
    await sleep(900);
    await ev("window.wrizoSplit.open('t-page', { entryId: 't-board' }); null");
    const S = '.wz-split-asset [data-split-box="t-a"]';
    await app.waitFor(`!!document.querySelector('.wz-split-asset [data-split-box="t-a"]')`, { label: 'the Board in the split', timeout: 8000 });
    await sleep(900);
    const s0 = await stored();
    const sp = await spot(S);
    if (sp) await press(sp);
    const s1 = await stored();
    await app.keyCombo('z');
    const s2 = await stored();
    ok('S1 beside a Page: a press ticks, moves nothing and opens nothing, and Ctrl+Z gives it back',
      !!sp && s1['t-a'].text !== s0['t-a'].text && s1['t-a'].x === s0['t-a'].x && !(await popup()) && s2['t-a'].text === s0['t-a'].text, { sp, s0: s0['t-a'], s1: s1['t-a'], s2: s2['t-a'] });
  });
} catch (e) {
  fails += 1;
  console.log(`HARNESS ERROR ${e && e.stack ? e.stack : e}`);
}
console.log(`\nNOTES-T6 VERIFY: ${fails ? `FAIL - ${fails}/${count}` : `PASS (${count} checks)`}`);
process.exit(fails ? 1 : 0);
