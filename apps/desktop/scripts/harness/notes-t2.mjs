// TRUST, T2 in the app (the notes brief of Dec 9): behind ?notes=1, in Machina, typing "#" in a Card's editor offers her tags. Real keys. Red first.
//
//   O1  switch off: "#od" brings no list, and Tab moves the focus as it does today
//   P1  "#" offers her tags, most used first, each with its count; no "New tag" row; the hint line
//   A1  ↓ and ↑ move the lit row, round and back, and her caret stays where it was (Fable, Dec 9, 6:00 pm)
//   A2  Tab picks the lit one; Enter closes the list and starts a new line
//   P2  letters narrow the list, and "New Tag #…" stands while no tag is exactly that (it read "New tag" until Fable, Dec 10, 9:25 am)
//   P3  Tab picks: her words take the tag, the list closes, she is still typing in the Card
//   P4  one Ctrl+Z gives back what she had typed
//   P5  Space keeps typing: the list closes and nothing is replaced
//   P6  Esc closes the list and leaves her words; the Card stays open; the next letter does not bring it back; a second Esc closes the Card as today
//   P7  a tag that is new: Tab leaves her words as typed
//   P8  "#1" and "a#b" offer nothing
//   P9  a press on a row picks it
//   N1  Arbor with the switch on: no list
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
const card = (id, text, x, y) => ({ id, kind: 'text', text, x, y, w: 0.22, h: 0.1, z: 0 });
const CARDS = [
  card('t-a', '#odren at the gate', 0.04, 0.05),
  card('t-b', '#odren again, and an #oak', 0.36, 0.05),
  card('t-c', 'in #ch3', 0.68, 0.05),
  card('t-n', 'a note', 0.04, 0.4),
  card('t-m', 'second', 0.36, 0.4),
];
const FRAMES = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'notes-t2-frames');

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    // the Board saves a Card's words 2 s after the last change (components/board/geometry.ts AUTOSAVE_MS): read them only after that
    const words = async (id) => { await sleep(2400); return ev(`window.wrizoFlushNow(); ((JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === 't-board') || {}).boxes || []).find((b) => b.id === '${id}')?.text ?? null`); };
    const shown = async () => { const w = await words(openId); return w === null ? null : w.split(B).join(''); };
    const list = () => ev("(() => { const l = document.querySelector('.wz-tag-picker'); return l ? { rows: [...l.querySelectorAll('[data-tag-offer]')].map((r) => [r.dataset.tagOffer, r.querySelector('.wz-tag-count')?.textContent]), fresh: l.querySelector('[data-tag-new]')?.textContent.trim() ?? null, hint: l.querySelector('.wz-tag-hint')?.textContent ?? null } : null; })()");
    const where = () => ev("(() => ({ popup: !!document.querySelector('.board-popup-editor'), inEditor: !!document.activeElement?.classList.contains('board-popup-editor') }))()");
    let openId = 't-n';
    const openCard = async (id) => {
      openId = id;
      await ev(`(() => { const el = document.querySelector('.board-canvas [data-box-id="${id}"]'); const r = el.getBoundingClientRect(); el.dispatchEvent(new MouseEvent('dblclick', { bubbles: true, clientX: r.left + r.width / 2, clientY: r.top + r.height / 2 })); })()`);
      await app.waitFor("!!document.querySelector('.board-popup-editor')", { label: 'the Card editor', timeout: 8000 });
      await sleep(400);
      await ev("(() => { const el = document.querySelector('.board-popup-editor'); el.focus(); const s = getSelection(); s.selectAllChildren(el); s.collapseToEnd(); })()");
      await sleep(200);
    };
    const closeCard = async () => { await ev("document.querySelector('.board-popup-done')?.click(); null"); await sleep(500); };
    const type = async (t) => { await app.typeKeys(t); await sleep(350); };
    const press = async (k) => { await app.key(k); await sleep(350); };
    const open = async (ask) => {
      await ev(`history.replaceState(null, '', '/?reorg=1${ask}#/page/t-board'); null`);
      await app.reload();
      await app.waitFor("document.querySelectorAll('.board-canvas .board-box[data-box-id] .board-text').length >= 5 && !document.querySelector('.wz-splash')", { label: 'the Board', timeout: 20000 });
      await sleep(1500);
    };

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
    await openCard('t-m');
    await type(' #od');
    const offList = await list();
    await press('Tab');
    const offWhere = await where();
    ok('O1 switch off: no list, and Tab moves the focus as it does today', offList === null && offWhere.popup && !offWhere.inEditor && (await shown()) === 'second #od', { offList, offWhere, words: await shown() });
    // take the typed tag out again, so the counts below are the seeded Cards' own
    await ev("(() => { const el = document.querySelector('.board-popup-editor'); el.focus(); const s = getSelection(); s.selectAllChildren(el); s.collapseToEnd(); })()");
    for (let i = 0; i < 4; i += 1) await app.key('Backspace');
    await sleep(400);
    ok('O2 the Card is as it was seeded again', (await shown()) === 'second', { words: await shown() });
    await closeCard();

    await open('&notes=1');
    await openCard('t-n');
    await type(' #');
    const p1 = await list();
    ok('P1 "#" offers her tags, most used first, each with its count; no "New tag"; the hint',
      !!p1 && J(p1.rows) === J([['odren', '2'], ['ch3', '1'], ['oak', '1']]) && p1.fresh === null && p1.hint === 'Tab picks · Space keeps typing', p1);
    const lit = () => ev("(() => { const r = document.querySelector('.wz-tag-picker [aria-selected=\"true\"]'); return r ? (r.dataset.tagOffer ?? 'new') : null; })()");
    const walked = [await lit()];
    for (const k of ['ArrowDown', 'ArrowDown', 'ArrowDown', 'ArrowUp']) { await press(k); walked.push(await lit()); }
    const a1 = { walked, list: !!(await list()), words: await shown() };
    ok('A1 ↓ and ↑ move the lit row, round and back; her words stay', J(walked) === J(['odren', 'ch3', 'oak', 'odren', 'oak']) && a1.list && a1.words === 'a note #', a1);
    await type('o');
    const p2a = await list();
    await type('d');
    const p2 = await list();
    // PARKED (Dec 10: Title Case), the old lines verbatim:
    //   ok('P2 letters narrow the list, and "New tag #…" stands while no tag is exactly that',
    //     J(p2a?.rows) === J([['odren', '2'], ['oak', '1']]) && J(p2?.rows) === J([['odren', '2']]) && p2.fresh === '+ New tag #od', { p2a, p2 });
    // SUCCESSOR:
    ok('P2 letters narrow the list, and "New Tag #…" stands while no tag is exactly that',
      J(p2a?.rows) === J([['odren', '2'], ['oak', '1']]) && J(p2?.rows) === J([['odren', '2']]) && p2.fresh === '+ New Tag #od', { p2a, p2 });
    fs.mkdirSync(FRAMES, { recursive: true });
    for (const [name, room] of [['day', 'light'], ['night', 'dark']]) {
      await ev(`document.documentElement.setAttribute('data-room', '${room}'); null`);
      await sleep(900);
      const worn = await ev("document.documentElement.getAttribute('data-room')");
      const shot = await app.cdp('Page.captureScreenshot', { format: 'png' });
      fs.writeFileSync(path.join(FRAMES, `notes-t2-machina-${name}-1366.png`), Buffer.from(shot.data, 'base64'));
      ok(`F ${name}: a frame with the list open (the room read back)`, worn === room && !!(await list()), { worn });
    }
    await press('Tab');
    const p3 = { list: await list(), where: await where(), words: await shown() };
    ok('P3 Tab picks: her words take the tag, the list closes, she is still in the Card', p3.list === null && p3.where.popup && p3.where.inEditor && p3.words === 'a note #odren', p3);
    await app.keyCombo('z');
    await sleep(400);
    ok('P4 one Ctrl+Z gives back what she had typed', (await shown()) === 'a note #od', { words: await shown() });

    await type(' #o');
    await type(' x');
    ok('P5 Space keeps typing: the list closes and nothing is replaced', (await list()) === null && (await shown()) === 'a note #od #o x', { words: await shown(), list: await list() });

    await type(' #od');
    const before = await list();
    await press('Escape');
    const afterEsc = { list: await list(), where: await where(), words: await shown() };
    await type('x');
    const next = { list: await list(), words: await shown() };
    await press('Escape');
    const second = await where();
    ok('P6 Esc closes the list and leaves her words; the next letter does not bring it back; a second Esc closes the Card',
      !!before && afterEsc.list === null && afterEsc.where.popup && afterEsc.words.endsWith(' #od') && next.list === null && next.words.endsWith(' #odx') && !second.popup, { before, afterEsc, next, second });

    await openCard('t-m');
    await type(' #zzz');
    const p7list = await list();
    await press('Tab');
    const p7 = { list: await list(), where: await where(), words: await shown() };
    // PARKED (Dec 10: Title Case), the old line verbatim:
    //   ok('P7 a tag that is new: only "New tag", and Tab leaves her words as typed', J(p7list?.rows) === '[]' && p7list.fresh === '+ New tag #zzz' && p7.list === null && p7.where.inEditor && p7.words === 'second #zzz', { p7list, p7 });
    // SUCCESSOR:
    ok('P7 a tag that is new: only "New Tag", and Tab leaves her words as typed', J(p7list?.rows) === '[]' && p7list.fresh === '+ New Tag #zzz' && p7.list === null && p7.where.inEditor && p7.words === 'second #zzz', { p7list, p7 });
    await type(' #1');
    const one = await list();
    await type(' a#b');
    ok('P8 "#1" and "a#b" offer nothing', one === null && (await list()) === null, { one, then: await list() });
    await type(' #ch');
    const at = await ev("(() => { const r = document.querySelector('.wz-tag-picker [data-tag-offer=\"ch3\"]')?.getBoundingClientRect(); return r ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : null; })()");
    if (at) for (const t of ['mousePressed', 'mouseReleased']) await app.cdp('Input.dispatchMouseEvent', { type: t, x: at.x, y: at.y, button: 'left', clickCount: 1 });
    await sleep(500);
    const p9 = { at, list: await list(), where: await where(), words: await shown() };
    ok('P9 a press on a row picks it', !!at && p9.list === null && p9.where.popup && p9.words.endsWith(' a#b #ch3'), p9);
    await type(' #');
    await press('ArrowDown');
    const chosen = await lit();
    await press('Tab');
    const picked = await shown();
    await type(' #o');
    const open2 = !!(await list());
    await press('Enter');
    const closed = (await list()) === null;
    await type('k');
    const a2 = { chosen, picked, open2, closed, words: await shown() };
    ok('A2 Tab picks the lit one; Enter closes the list and starts a new line', !!chosen && chosen !== 'new' && picked.toLowerCase().endsWith(` #${chosen}`) && open2 && closed && a2.words.endsWith([' #o', 'k'].join(String.fromCharCode(10))), a2);
    await closeCard();

    // PARKED (Dec 16: tags are dressed in Arbor), the old line verbatim:
    //   await ev("window.wrizoTheme.set('plateau'); null");
    // SUCCESSOR:
    await ev("window.wrizoTheme.set('flux'); null");
    await sleep(1500);
    await openCard('t-m');
    await type(' #od');
    // PARKED (Dec 16: tags are dressed in Arbor), the old lines verbatim:
    //   const arbor = { worn: await ev("document.documentElement.getAttribute('data-theme')"), list: await list() };
    //   ok('N1 Arbor with the switch on: no list', arbor.worn === 'plateau' && arbor.list === null, arbor);
    // SUCCESSOR:
    const other = { worn: await ev("document.documentElement.getAttribute('data-theme')"), list: await list() };
    // PARKED (Dec 16: tags are dressed in Flux), the old line verbatim:
    //   ok('N1 Flux with the switch on: no list', other.worn === 'flux' && other.list === null, other);
    // SUCCESSOR:
    ok('N1 Flux with the switch on: her list is offered', other.worn === 'flux' && !!other.list && other.list.rows.some(([t]) => t === 'odren'), other);
  });
} catch (e) {
  fails += 1;
  console.log(`HARNESS ERROR ${e && e.stack ? e.stack : e}`);
}
console.log(`\nNOTES-T2 VERIFY: ${fails ? `FAIL - ${fails}/${count}` : `PASS (${count} checks)`}`);
process.exit(fails ? 1 : 0);
