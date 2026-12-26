// FEEDBACK'S "SEND" AND "ADD" ARE ICONS (TUTOR-B; Nick's rule of Dec 4, 7:40 pm, "icons before words"; Fable, Dec 4, 8:32 pm): a send mark and the plus, each naming itself in a small pop-up on hover and on
// keyboard focus, and to a screen reader; nothing changes shape or grows a word. Arbor (both rooms), Flux and Machina at 1366 x 768; real pointer presses; the page's own send is stood in, NO AI IS CALLED.
//   S1  Send shows a drawing and no word; its spoken name is the word it had
//   S2  the pointer on it, box empty (it is off): the name comes out above it, inside the window; the row and the button keep their places
//   S3  with a question typed, a press sends it once, and the pop-up is gone
//   S4  reached by Tab: the name comes out; Escape takes it away
//   B1  the book's Bible "Add": a plus, no word, named; the pop-up on hover; a press adds her fact
//   N1  the notes on file "Add": the same; a press keeps her note
//   G0  every control pressed was reached by a real pointer, in the theme and room the check set
// Run (from apps/desktop; dist-web built; needs a box turn on the PC):  node scripts/harness/tutor-icons-dec4.mjs
process.env.WS_REORG = '1';
process.env.WS_ARBOR2 = 'default';
process.env.WS_MACHINA2 = 'default';
process.env.WS_FLUX3 = 'default';
const { withHarness } = await import('../runtime-verify.mjs');
const { openFoot } = await import('../menu-at.mjs');
const __fails = []; const __say = console.log.bind(console); console.log = (...a) => { const s = a.join(' '); if (/^\s*FAIL PROBE/.test(s)) __fails.push(s.trim().slice(0, 900)); __say(...a); }; process.on('exit', () => { if (__fails.length) process.stdout.write('\nDIAG VERIFY: ' + [...new Set(__fails)].slice(0, 4).join(' || ').slice(0, 3600) + '\n'); });

const VARIANTS = [['plateau', 'Arbor night', 'night'], ['plateau', 'Arbor day', 'day'], ['flux', 'Flux', null], ['machina', 'Machina', 'night']];
const checks = [];
const J = (v) => JSON.stringify(v);
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : J(detail) });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const until = (app, cond, label, timeout = 20000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);

const SPY = `(() => {
  window.__sent = [];
  if (!window.__realFetch) window.__realFetch = window.fetch;
  const real = window.__realFetch;
  window.fetch = async (u, o) => {
    if (String(u).includes('/api/tutor/chat')) { window.__sent.push('chat'); return new Response(JSON.stringify({ configured: true, reply: 'A reader keeps the coat.' }), { status: 200, headers: { 'Content-Type': 'application/json' } }); }
    return real(u, o);
  };
  null;
})()`;

const PANEL = '.wz-tutor-panel';
const INPUT = '.wz-tutor-convo-input';
const SEND = '.wz-tutor-convo-send';
const NOTES = '[data-testid="tutor-notes"]';
const BIBLE_ADD = '.wz-tutor-section:not([data-testid="tutor-notes"]) .wz-tutor-bible-add';
const BIBLE_INPUT = '.wz-tutor-section:not([data-testid="tutor-notes"]) .wz-tutor-bible-row input';
const NOTES_ADD = `${NOTES} .wz-tutor-bible-add`;
const NOTES_INPUT = `${NOTES} .wz-tutor-bible-row input`;
const TIP = '[data-icon-tip]';

let unreached = [];
const spot = (app, sel) => app.evalJs(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; const r = e.getBoundingClientRect(); return r.width && r.height ? { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) } : null; })()`);
// a real pointer onto the control (whether it is on or off), and what lies under it
const hover = async (app, sel) => {
  await app.mouseMove(2, 2);
  await app.evalJs(`document.querySelector(${J(sel)})?.scrollIntoView({ block: 'center' }); null`);
  await sleep(500);
  const at = await spot(app, sel);
  if (!at) { unreached.push(sel + ': not there'); return null; }
  const why = await app.evalJs(`(() => { const e = document.querySelector(${J(sel)}); const hit = document.elementFromPoint(${at.x}, ${at.y}); return hit && (e === hit || e.contains(hit)) ? '' : 'covered by ' + (hit ? hit.className : 'nothing'); })()`);
  if (why) { console.log('FAIL PROBE wide ' + await app.evalJs(`JSON.stringify((() => { const e = document.querySelector(${J(sel)}); const up = []; for (let p = e.parentElement; p && p !== document.body; p = p.parentElement) if (p.scrollLeft || p.scrollWidth > p.clientWidth + 2) up.push([String(p.className).slice(0, 28), 'left ' + p.scrollLeft, p.scrollWidth + '/' + p.clientWidth, getComputedStyle(p).overflowX]); const panel = document.querySelector('.wz-tutor-panel'); const edge = panel.getBoundingClientRect().left + panel.scrollLeft; const wide = [...panel.querySelectorAll('*')].filter((x) => x.getBoundingClientRect().width && x.getBoundingClientRect().right > panel.getBoundingClientRect().right + 2).slice(0, 4).map((x) => [String(x.className).slice(0, 28), Math.round(x.getBoundingClientRect().right - panel.getBoundingClientRect().right)]); return { up: up.slice(0, 6), wide }; })())`)); console.log('FAIL PROBE add ' + await app.evalJs(`JSON.stringify((() => { const e = document.querySelector(${J(sel)}); const r = (x) => { const b = x.getBoundingClientRect(); return [Math.round(b.left), Math.round(b.top), Math.round(b.width)]; }; const c = getComputedStyle(e), row = e.parentElement; const b = e.getBoundingClientRect(); return { btn: r(e), row: r(row), kids: [...row.children].map(r), pos: c.position, ml: c.marginLeft, tf: c.transform, rowCls: row.className, stack: document.elementsFromPoint(b.left + b.width / 2, b.top + b.height / 2).slice(0, 6).map((x) => String(x.className).slice(0, 24)), panelLeft: Math.round(document.querySelector('.wz-tutor-panel').getBoundingClientRect().left), scrollL: [...document.querySelectorAll('.wz-tutor-panel *')].filter((x) => x.scrollLeft).map((x) => [String(x.className).slice(0, 20), x.scrollLeft]).slice(0, 3) }; })())`)); }
  if (why) { unreached.push(sel + ': ' + why); return null; }
  await app.mouseMove(at.x - 1, at.y);
  await app.mouseMove(at.x, at.y);
  await sleep(400);
  return at;
};
const press = async (app, sel) => {
  const at = await hover(app, sel);
  if (!at) return false;
  await app.mouseDown(at.x, at.y); await app.mouseUp(at.x, at.y);
  await sleep(900);
  return true;
};
// what the button shows and says
const face = (app, sel) => app.evalJs(`(() => { const b = document.querySelector(${J(sel)}); if (!b) return null; const s = b.querySelector('svg'); const r = s?.getBoundingClientRect();
  return { shown: b.innerText.trim(), drawn: !!r && r.width >= 12 && r.height >= 12 && getComputedStyle(s).visibility !== 'hidden', name: b.getAttribute('aria-label'), title: b.getAttribute('title') }; })()`);
// the pop-up, against its button
const tip = (app, sel) => app.evalJs(`(() => { const t = document.querySelector(${J(TIP)}); if (!t) return null; const r = t.getBoundingClientRect(); const b = document.querySelector(${J(sel)})?.getBoundingClientRect();
  const cs = getComputedStyle(t);
  return { words: t.textContent.trim(), seen: cs.visibility !== 'hidden' && +cs.opacity > 0 && r.width > 0, inView: r.left >= 0 && r.top >= 0 && r.right <= innerWidth && r.bottom <= innerHeight, above: !!b && r.bottom <= b.top + 1, near: !!b && b.top - r.bottom <= 12 && r.left < b.right && r.right > b.left, px: parseFloat(cs.fontSize) }; })()`);
const named = (t, word) => !!t && t.words === word && t.seen && t.inView && t.above && t.near && t.px >= 11;
const rects = (app, sels) => app.evalJs(`${J(sels)}.map((s) => { const r = document.querySelector(s)?.getBoundingClientRect(); return r ? [r.left, r.top, r.width, r.height].map(Math.round).join(',') : null; })`);
const type = (app, sel, text) => app.evalJs(`(() => { const t = document.querySelector(${J(sel)}); if (!t) return false; const set = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(t), 'value').set; set.call(t, ${J(text)}); t.dispatchEvent(new Event('input', { bubbles: true })); return true; })()`);
const valueOf = (app, sel) => app.evalJs(`document.querySelector(${J(sel)})?.value ?? null`);
const isFace = (f, word) => !!f && f.shown === '' && f.drawn && f.name === word && !f.title;

const openPage = async (app, theme, room) => {
  await app.goto('/');
  await app.evalJs("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); null");
  await app.reload();
  await until(app, "typeof window.wrizoCreateJournalPage === 'function' && typeof window.wrizoCreateProject === 'function'", 'the seams');
  await app.evalJs("fetch('/api/_notes_mode', { method: 'POST', body: JSON.stringify({ reset: true }) }).then(() => null)");
  await app.emulateDpr(1, 1366, 768);
  await app.evalJs(`(() => { const p = window.wrizoCreateProject('The Mill', 'fiction');
    window.wrizoCreateJournalPage({ id: 'ic-p', text: 'The train was late and the coat stayed on the seat.', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'project', projectId: p.id, orderIndex: 0 });
    localStorage.setItem('wrizo-mode-page-ic-p', 'drafting'); window.wrizoTheme && window.wrizoTheme.set(${J(theme)}); history.replaceState(null, '', '/?reorg=1#/page/ic-p'); return null; })()`);
  await app.reload();
  await until(app, "!!document.querySelector('.wz-tutor-grip')", 'the Page and its Tutor');
  await until(app, "!document.querySelector('.wz-splash')", 'splash gone', 15000);
  if (room) await app.evalJs(`(window.arbor2Clock || window.machina2Clock) && (window.arbor2Clock || window.machina2Clock)(${J(room === 'day' ? '12:00' : '23:00')}); null`);
  await sleep(1200);
  await app.evalJs(SPY);
  if (!(await app.evalJs(`document.querySelector(${J(PANEL)})?.getAttribute('data-open') === 'true'`))) await press(app, '.wz-tutor-grip');
  if (await app.evalJs("!!document.querySelector('#wz-tutor-tab-tutor')")) await press(app, '#wz-tutor-tab-tutor');
  await openFoot(app, ['keeps']);   // (her Facts and notes stand under What the AI Keeps since the menus of Dec 25)
  await until(app, `!!document.querySelector(${J(SEND)}) && !!document.querySelector(${J(BIBLE_ADD)})`, 'Feedback');
  const worn = await app.evalJs("document.documentElement.getAttribute('data-theme')");
  const rooms = await app.roomsWorn();
  return { worn, room: room ? rooms[rooms.length - 1] : null };
};

async function send(app, tag) {
  const f = await face(app, SEND);
  ok('S1: Send shows a drawing and no word, named "Send"' + tag, isFace(f, 'Send'), f);

  await app.evalJs(`document.querySelector(${J(SEND)})?.scrollIntoView({ block: 'center' }); null`);
  await sleep(300);
  await app.mouseMove(2, 2);
  const before = await rects(app, [INPUT, SEND]);
  await hover(app, SEND);
  const off = { tip: await tip(app, SEND), off: await app.evalJs(`document.querySelector(${J(SEND)}).disabled`), before, after: await rects(app, [INPUT, SEND]) };
  ok('S2: the pointer on it while it is off: "Send" comes out above it, and nothing moves' + tag, off.off === true && named(off.tip, 'Send') && J(off.before) === J(off.after), off);
  await app.mouseMove(2, 2);
  await sleep(300);
  const left = await tip(app, SEND);

  await type(app, INPUT, 'What should I keep?');
  await sleep(300);
  await press(app, SEND);
  await sleep(600);
  const sent = { calls: await app.evalJs('window.__sent.slice()'), box: await valueOf(app, INPUT), tip: await tip(app, SEND), left };
  ok('S3: a press sends once, the pop-up gone (and gone when the pointer leaves)' + tag, J(sent.calls) === J(['chat']) && sent.box === '' && sent.tip === null && sent.left === null, sent);

  await app.mouseMove(2, 2);
  await type(app, INPUT, 'And what should I cut?');
  await sleep(300);
  await app.evalJs(`document.querySelector(${J(INPUT)}).focus(); null`);
  await app.key('Tab');
  await sleep(400);
  const kb = { on: await app.evalJs(`document.activeElement === document.querySelector(${J(SEND)})`), tip: await tip(app, SEND) };
  await app.key('Escape');
  await sleep(300);
  kb.after = await tip(app, SEND);
  ok('S4: reached by Tab, "Send" comes out; Escape takes it away' + tag, kb.on && named(kb.tip, 'Send') && kb.after === null, kb);
}

// S4's Escape is the app's own too: it shuts the drawer. Open it again, by its grip, before the next press
const reopen = async (app) => {
  if (!(await app.evalJs(`document.querySelector(${J(PANEL)})?.getAttribute('data-open') === 'true'`))) { await press(app, '.wz-tutor-grip'); await sleep(600); }
  if (await app.evalJs("!!document.querySelector('#wz-tutor-tab-tutor')")) await press(app, '#wz-tutor-tab-tutor');
  await openFoot(app, ['keeps']);   // (her Facts and notes stand under What the AI Keeps since the menus of Dec 25)
};

async function add(app, label, button, input, listed, text, tag) {
  await reopen(app);
  const f = await face(app, button);
  await hover(app, button);
  const t = await tip(app, button);
  const __side = () => app.evalJs(`(() => { const p = document.querySelector('.wz-tutor-panel'); if (!p) return null; const pr = p.getBoundingClientRect(); const lefties = [...p.querySelectorAll('*')].filter((x) => { const r = x.getBoundingClientRect(); return r.width && r.left < pr.left - 2; }).slice(0, 3).map((x) => [String(x.className).slice(0, 30), Math.round(x.getBoundingClientRect().left - pr.left), Math.round(x.getBoundingClientRect().width)]); return { dir: getComputedStyle(p).direction, sl: p.scrollLeft, sw: p.scrollWidth, cw: p.clientWidth, lefties }; })()`);
  const __before = await __side();
  await type(app, input, text);
  console.log('FAIL PROBE side ' + JSON.stringify({ tag, input: String(input).slice(-24), before: __before, after: await __side() }));
  await sleep(300);
  await press(app, button);
  await sleep(600);
  const after = { box: await valueOf(app, input), listed: await app.evalJs(listed), tip: await tip(app, button) };
  ok(label + tag, isFace(f, 'Add') && named(t, 'Add') && after.box === '' && after.listed && after.tip === null, { face: f, tip: t, after });
}

await withHarness(async (app) => {
  for (const [theme, name, room] of VARIANTS) {
    const tag = ` [${name}]`;
    unreached = [];
    let worn = null;
    for (const [part, go] of [
      ['the open page', async () => { worn = await openPage(app, theme, room); }],
      ['Send', () => send(app, tag)],
      ['the Bible', () => add(app, 'B1: the Bible\'s Add is a plus, named; a press adds her fact', BIBLE_ADD, BIBLE_INPUT, "[...document.querySelectorAll('.wz-tutor-bible-text')].some((e) => e.textContent === 'The ferry runs at six.')", 'The ferry runs at six.', tag)],
      ['the notes', () => add(app, 'N1: the notes\' Add is a plus, named; a press keeps her note', NOTES_ADD, NOTES_INPUT, `(document.querySelector(${J(NOTES)})?.textContent || '').includes('Loves short scenes.')`, 'Loves short scenes.', tag)],
    ]) {
      try { await go(); }
      catch (e) { ok(`RUN [${name}]: ${part} ran to the end`, false, String(e && e.message).slice(0, 900)); }
    }
    const roomRight = !room || (!!worn?.room && worn.room === `${theme}:${room}`);
    ok('G0: every control was reached by a real pointer, in the theme and room the check set' + tag, unreached.length === 0 && worn?.worn === theme && roomRight, { unreached, worn });
    await app.evalJs("location.hash = '#/'; null");
    await sleep(600);
  }
  return checks;
});

const pass = checks.length > 0 && checks.every((c) => c.pass);
for (const c of checks) console.log(`${c.pass ? 'ok  ' : 'FAIL'} ${c.name}${c.pass ? '' : '  ' + c.detail.slice(0, 900)}`);
console.log(pass ? `\nTUTOR-ICONS VERIFY: PASS (${checks.length} checks)` : `\nTUTOR-ICONS VERIFY: FAIL - ${checks.filter((c) => !c.pass).length}/${checks.length} failed`);
process.exitCode = pass ? 0 : 1;
