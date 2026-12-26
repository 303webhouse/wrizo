// TRUST, from POLISH's notes walk (Fable, Dec 10, 9:25 am, lines 3, 4, 7 and 8). Behind ?notes=1, in Machina. Real keys. Red first.
//
//   E1  Enter at the end of a tick line starts the next box
//   E2  Enter on an empty tick line clears the box and leaves a plain line; E3 one Ctrl+Z brings the box back
//   E4  after a ticked line the next box is not ticked; E5 a list's tick line goes on as a list's
//   E6  a line that ends in bold keeps its bold and leaves no lone mark behind
//   E7  Enter in the middle of a tick line splits it as today
//   E8  switch off: Enter is a plain new line
//   O1  the Outline shows a Card's words with no stored backslash, the title and the rest
//   O2  looking at a row and leaving writes nothing
//   O3  a changed title keeps her bold, and a sign she types stays a sign
//   S1  the "#" list spells a tag as most of its Cards do, whatever this Card says
//   S2  a tag's view is named the same way
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${JSON.stringify(got)}`}`); };

const B = String.fromCharCode(92);
const NL = String.fromCharCode(10);
const AT = '2026-04-01T00:00:00.000Z';
const card = (id, text, x, y) => ({ id, kind: 'text', text, x, y, w: 0.22, h: 0.12, z: 0 });
const OPEN = `${B}[ ${B}]`;   // "[ ]" as typing stores it
const DONE = `${B}[x${B}]`;
const bare = (s) => (s === null ? null : s.split(B).join(''));

const ENTER_CARDS = [
  card('e-a', `${OPEN} milk`, 0.04, 0.05),
  card('e-b', `${DONE} done`, 0.36, 0.05),
  card('e-c', `- ${OPEN} one`, 0.68, 0.05),
  card('e-d', `${OPEN} **bold**`, 0.04, 0.4),
  card('e-e', `${OPEN} split here`, 0.36, 0.4),
  card('e-f', `${OPEN} off`, 0.68, 0.4),
];
const OUT_CARDS = [
  card('o-a', `${B}#gate ${OPEN} third thing${NL}and a ${B}# in the rest`, 0.04, 0.05),
  card('o-b', '**bold** word', 0.36, 0.05),
  card('o-c', 'plain', 0.68, 0.05),
];
const SPELL_CARDS = [card('s-a', '#Ch3 first', 0.04, 0.05), card('s-b', '#ch3 two', 0.36, 0.05), card('s-c', '#ch3 three', 0.68, 0.05), card('s-d', 'mine #CH3 and', 0.04, 0.4), card('s-e', '#Oak', 0.36, 0.4), card('s-f', '#oak', 0.68, 0.4)];

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const stored = async (board, id) => { await sleep(2400); return ev(`window.wrizoFlushNow(); ((JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === '${board}') || {}).boxes || []).find((b) => b.id === '${id}')?.text ?? null`); };
    const openBoard = async (board, ask) => {
      await ev(`history.replaceState(null, '', '/?reorg=1${ask}#/page/${board}'); null`);
      await app.reload();
      await app.waitFor("!!document.querySelector('.board-canvas .board-box[data-box-id], [data-board-projection]') && !document.querySelector('.wz-splash')", { label: 'the Board', timeout: 20000 });
      await sleep(1500);
    };
    const openCard = async (id, atEnd = true) => {
      await ev(`(() => { const el = document.querySelector('.board-canvas [data-box-id="${id}"]'); const r = el.getBoundingClientRect(); el.dispatchEvent(new MouseEvent('dblclick', { bubbles: true, clientX: r.left + r.width / 2, clientY: r.top + r.height / 2 })); })()`);
      await app.waitFor("!!document.querySelector('.board-popup-editor')", { label: 'the Card editor', timeout: 8000 });
      await sleep(400);
      if (atEnd) await ev("(() => { const el = document.querySelector('.board-popup-editor'); el.focus(); const s = getSelection(); s.selectAllChildren(el); s.collapseToEnd(); })()");
      await sleep(300);
    };
    const closeCard = async () => { await ev("document.querySelector('.board-popup-done')?.click(); null"); await sleep(500); };
    const type = async (t) => { await app.typeKeys(t); await sleep(350); };
    const press = async (k) => { await app.key(k); await sleep(350); };

    await app.emulateDpr(1, 1366, 768);
    await app.goto('/');
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-theme','machina'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-version','5'); null");
    await app.reload();
    await app.waitFor("typeof window.wrizoApplyRemoteBoard === 'function'", { label: 'the seams', timeout: 20000 });
    for (const [id, boxes] of [['e-board', ENTER_CARDS], ['o-board', OUT_CARDS], ['s-board', SPELL_CARDS]]) {
      await ev(`window.wrizoApplyRemoteBoard(${J({ id, text: id, pageType: 'board', projectId: null, source: 'page', origin: 'loose', createdAt: AT, updatedAt: AT, boxes })}); window.wrizoFlushNow(); null`);
    }

    await openBoard('e-board', '&notes=1');
    await openCard('e-a');
    await press('Enter');
    await type('eggs');
    const e1 = await stored('e-board', 'e-a');
    ok('E1 Enter at the end of a tick line starts the next box', bare(e1) === `[ ] milk${NL}[ ] eggs` && e1.split(NL)[1].startsWith(`${OPEN} `), { e1 });
    await press('Enter');
    await press('Enter');
    const cleared = await stored('e-board', 'e-a');
    await app.keyCombo('z');
    await sleep(400);
    const back = await stored('e-board', 'e-a');
    await app.keyCombo('y');
    await sleep(400);
    await type('plain');
    const e2 = await stored('e-board', 'e-a');
    ok('E2 Enter on an empty tick line clears the box and leaves a plain line', bare(cleared) === `[ ] milk${NL}[ ] eggs${NL}` && bare(e2) === `[ ] milk${NL}[ ] eggs${NL}plain`, { cleared, e2 });
    ok('E3 one Ctrl+Z brings the box back', bare(back) === `[ ] milk${NL}[ ] eggs${NL}[ ] `, { back });
    await closeCard();

    await openCard('e-b');
    await press('Enter');
    await type('next');
    const e4 = await stored('e-board', 'e-b');
    ok('E4 after a ticked line the next box is not ticked', bare(e4) === `[x] done${NL}[ ] next`, { e4 });
    await closeCard();
    await openCard('e-c');
    await press('Enter');
    await type('two');
    const e5 = await stored('e-board', 'e-c');
    ok('E5 a list\'s tick line goes on as a list\'s', bare(e5) === `- [ ] one${NL}- [ ] two`, { e5 });
    await closeCard();
    await openCard('e-d');
    await press('Enter');
    await type('after');
    const e6 = await stored('e-board', 'e-d');
    const lines = (e6 ?? '').split(NL);
    ok('E6 a line that ends in bold keeps it, and no lone mark is left', lines[0] === `${OPEN} **bold**` && bare(lines[1]) === '[ ] after', { e6 });
    await closeCard();
    await openCard('e-e');
    for (let i = 0; i < 'here'.length; i += 1) await app.key('ArrowLeft');
    await sleep(300);
    await press('Enter');
    const e7 = await stored('e-board', 'e-e');
    ok('E7 Enter in the middle of a tick line splits it as today', bare(e7) === `[ ] split ${NL}here`, { e7 });
    await closeCard();

    await openBoard('e-board', '&notes=0');   // opening once with ?notes=1 keeps it on for the device (store/notesGate.ts)
    await openCard('e-f');
    await press('Enter');
    await type('x');
    const e8 = await stored('e-board', 'e-f');
    ok('E8 switch off: Enter is a plain new line', bare(e8) === `[ ] off${NL}x`, { e8 });
    await closeCard();

    await openBoard('o-board', '&notes=1');
    // SUPERSEDED (Dec 25, piece H: a Board's views are words; the Walk, the Outline, the Table and the Web stand under More), verbatim:
    //> await ev("document.querySelector('[data-board-mode-tab=\"outline\"]')?.click(); null");
    await ev("(() => { if (!document.querySelector('.show-as-btn[data-view=\"outline\"]')) document.querySelector('[data-board-more]')?.click(); return true; })()"); await sleep(300);
    await ev("document.querySelector('[data-board-mode-tab=\"outline\"]')?.click(); null");
    await app.waitFor("!!document.querySelector('[data-board-projection=outline] [data-outline-input=\"o-a\"]')", { label: 'the Outline', timeout: 10000 });
    await sleep(800);
    const rows = () => ev(`(() => Object.fromEntries(['o-a', 'o-b'].map((id) => { const r = document.querySelector('[data-outline-row="' + id + '"]'); return [id, { title: r?.querySelector('input')?.value ?? null, body: r?.querySelector('.board-outline-body')?.textContent ?? null }]; })))()`);
    const o1 = await rows();
    ok('O1 the Outline shows no stored backslash, in the title or the rest', o1['o-a'].title === '#gate [ ] third thing' && o1['o-a'].body === 'and a # in the rest' && o1['o-b'].title === 'bold word', o1);
    const before = [await stored('o-board', 'o-a'), await stored('o-board', 'o-b')];
    await ev("(() => { for (const id of ['o-a', 'o-b']) { const i = document.querySelector('[data-outline-input=\"' + id + '\"]'); i.focus(); i.blur(); } })()");
    const untouched = [await stored('o-board', 'o-a'), await stored('o-board', 'o-b')];
    ok('O2 looking at a row and leaving writes nothing', J(before) === J(untouched), { before, untouched });
    const rename = (id, value) => ev(`(() => { const i = document.querySelector('[data-outline-input="${id}"]'); i.focus(); i.value = ${J(value)}; i.dispatchEvent(new Event('input', { bubbles: true })); i.blur(); })()`);
    await rename('o-b', 'bold words *here*');
    await rename('o-a', '#gate [ ] third thing, then');
    const o3 = [await stored('o-board', 'o-a'), await stored('o-board', 'o-b')];
    ok('O3 a changed title keeps her bold, and a sign she types stays a sign',
      o3[1] === `**bold** words ${B}*here${B}*` && o3[0] === `${B}#gate ${OPEN} third thing, then${NL}and a ${B}# in the rest`, { o3 });

    await openBoard('s-board', '&notes=1');
    await openCard('s-d');
    await type(' #ch');
    const s1 = await ev("(() => [...document.querySelectorAll('.wz-tag-picker [data-tag-offer] .wz-tag-name')].map((e) => e.textContent))()");
    ok('S1 the "#" list spells a tag as most of its Cards do, whatever this Card says', J(s1) === J(['#ch3']), { s1 });
    await press('Escape');
    await closeCard();
    const viewName = async (key) => {
      await ev(`history.replaceState(null, '', '/?reorg=1&notes=1#/tags/${key}'); null`);
      await app.reload();
      await app.waitFor("!!document.querySelector('[data-tag-view] [data-top-name=\"view\"]') && !document.querySelector('.wz-splash')", { label: 'the view', timeout: 20000 });
      await sleep(900);
      return ev("document.querySelector('[data-tag-view] [data-top-name=\"view\"]').textContent.trim()");
    };
    const s2 = { ch3: await viewName('ch3'), oak: await viewName('oak') };
    ok('S2 a tag\'s view is named the same way (on a tie, the spelling met first)', s2.ch3.includes('#ch3') && s2.oak.includes('#Oak'), s2);
  });
} catch (e) {
  fails += 1;
  console.log(`HARNESS ERROR ${e && e.stack ? e.stack : e}`);
}
console.log(`\nNOTES-WALK-MENDS VERIFY: ${fails ? `FAIL - ${fails}/${count}` : `PASS (${count} checks)`}`);
process.exit(fails ? 1 : 0);
