// A KIND'S SET-UP STANDS BEHIND A PRESS (Fable, Dec 26, 5:41 pm). "Fields for Person" is a thing a writer does once: a small line under the last field, "Fields", with the sliders sign; pressed, the right
// half opens as before; shut, the Card is one column, as wide as a Card with no kind. Nothing kept but whether it stands open, in this window only. All four looks at 1366.
//   S1  a Person's Card opens shut: no list at the right, as wide as a Card with no kind, "Fields" under the last field
//   S2  pressed, the list opens at the right with its fields, and the press says it is open
//   S3  pressed again, it shuts
//   S4  left open, the next Card of a kind opens with it; after a reload it is shut again
//   S5  a Card with no kind has no "Fields" line
//   S6  a kind she has just made opens its list, to give it fields
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { writeFileSync, mkdirSync } = await import('node:fs');
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), J = JSON.stringify, AT = '2026-12-26T00:00:01.000Z';
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass ? '' : `  ${J(got).slice(0, 600)}`}`); };
const card = (id, text, x, more = {}) => ({ id, kind: 'text', text, x, y: 0.05, w: 0.2, h: 0.14, z: 1, updatedAt: AT, ...more });
const def = (id, name, fields) => ({ id: `kind-${id}`, kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 0, updatedAt: AT, cardKindDef: { id, name, fields } });
const BOXES = [card('plain', 'The harbor', 0.04), card('who', 'Mara Quill', 0.28, { cardKind: 'person' }), card('ev', 'The flood', 0.52, { cardKind: 'event' }),
  def('person', 'Person', [{ id: 'role', name: 'Role', type: 'text' }, { id: 'age', name: 'Age', type: 'text' }]), def('event', 'Event', [{ id: 'when', name: 'When', type: 'text' }])];
const READ = `(() => { const d = document.querySelector('.board-popup'); if (!d) return null; const r = (e) => { if (!e) return null; const b = e.getBoundingClientRect(); return b.width || b.height ? { l: Math.round(b.left), t: Math.round(b.top), r: Math.round(b.right), b: Math.round(b.bottom), w: Math.round(b.width) } : null; };
  const press = d.querySelector('[data-kind-setup] button'), panel = d.querySelector('[data-card-kind-panel]'), rows = [...d.querySelectorAll('.wz-cf-row[data-card-field]')];
  return { box: r(d), press: r(press), said: press ? press.textContent.trim() : null, expanded: press ? press.getAttribute('aria-expanded') : null, sign: !!press?.querySelector('svg'), panel: r(panel), names: panel ? [...panel.querySelectorAll('[data-kind-field] input')].map((i) => i.value) : [], last: r(rows.at(-1)) }; })()`;
try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const shot = async (name) => { const dir = process.env.WS_FRAMES; if (!dir) return; mkdirSync(dir, { recursive: true }); writeFileSync(`${dir}/${name}.png`, Buffer.from(await app.screenshot(), 'base64')); };
    const openCard = async (id) => {
      const at = await ev(`(() => { const e = document.querySelector('.board-canvas [data-box-id="${id}"]'); if (!e) return null; const b = e.getBoundingClientRect(); return { x: Math.round(b.left + b.width / 2), y: Math.round(b.top + b.height / 2) }; })()`);
      if (at) { await app.doubleClick(at.x, at.y); await sleep(1100); }
      return ev(READ);
    };
    const shut = async () => { await app.key('Escape'); await sleep(900); };
    const pressFields = async () => { const at = await ev("(() => { const e = document.querySelector('.board-popup [data-kind-setup] button'); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const b = e.getBoundingClientRect(); const x = Math.round(b.left + b.width / 2), y = Math.round(b.top + b.height / 2); return document.elementFromPoint(x, y)?.closest('[data-kind-setup]') ? { x, y } : null; })()"); if (at) { await app.mouseMove(at.x, at.y); await app.mouseDown(at.x, at.y); await app.mouseUp(at.x, at.y); await sleep(700); } return ev(READ); };
    for (const theme of ['nomad', 'machina', 'flux', 'plateau']) {
      const tag = `[${theme}]`;
      await app.emulateDpr(1, 1366, 768); await app.goto('/');
      await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-first-run-done','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-nomad','1'); localStorage.setItem('wrizo-nomad-tour','done'); localStorage.setItem('wrizo-theme','${theme}'); null`);
      await app.reload(); await app.waitFor("!document.querySelector('.wz-splash') && typeof window.wrizoCreateJournalPage === 'function'", { label: 'app', timeout: 25000 });
      await ev(`window.wrizoCreateJournalPage({ id: 'ff', text: 'Ideas', pageType: 'board', source: 'page', origin: 'loose', createdAt: '${AT}', boxes: ${J(BOXES)} }); window.wrizoFlushNow(); true`);
      const board = async () => { await ev("history.replaceState(null, '', '/?reorg=1&plans=1#/page/ff'); null"); await app.reload(); await app.waitFor("!document.querySelector('.wz-splash') && !!document.querySelector('.board-box[data-box-id=\"plain\"]')", { label: 'board', timeout: 25000 }).catch(() => {}); await sleep(2200); };
      await board();
      const plain = await openCard('plain');
      ok(`${tag} S5 a Card with no kind has no "Fields" line`, !!plain && !plain.press && !plain.panel, plain);
      await shut();
      const who = await openCard('who'); await shot(`${theme}-shut`);
      ok(`${tag} S1 a Person's Card opens shut, as wide as a Card with no kind, "Fields" under the last field`, !!who && !who.panel && !!who.box && !!plain?.box && Math.abs(who.box.w - plain.box.w) <= 2 && who.said === 'Fields' && who.sign && who.expanded === 'false' && !!who.press && !!who.last && who.press.t >= who.last.b - 1, { who, plain: plain && plain.box });
      const open = await pressFields(); await shot(`${theme}-open`);
      // SUCCESSOR (FIX, Jan 1: in the note's own window the list opens under its button, inside the window (L137; Nick, Dec 31)). The old line:
      //> ok(`${tag} S2 pressed, the list opens at the right with its fields`, !!open && !!open.panel && open.expanded === 'true' && !!who?.box && open.box.w > who.box.w + 200 && open.panel.l >= open.press.r && J(open.names) === J(['Role', 'Age']), open);
      ok(`${tag} S2 pressed, the list opens under its button, inside the window, with its fields`, !!open && !!open.panel && open.expanded === 'true' && !!who?.box && open.panel.t >= open.press.b - 1 && open.panel.l >= open.box.l - 1 && open.panel.r <= open.box.r + 1 && J(open.names) === J(['Role', 'Age']), open);
      const again = await pressFields();
      ok(`${tag} S3 pressed again, it shuts`, !!again && !again.panel && again.expanded === 'false' && !!who?.box && Math.abs(again.box.w - who.box.w) <= 2, again);
      await pressFields(); await shut();
      const next = await openCard('ev'); await shut();
      await board();
      const after = await openCard('who');
      ok(`${tag} S4 left open, the next Card of a kind opens with it; after a reload it is shut again`, !!next && !!next.panel && next.expanded === 'true' && !!after && !after.panel && after.expanded === 'false', { next, after });
      await shut();
      await openCard('plain');
      // SUCCESSOR (FIX, Jan 1: what a note is, is chosen in the window's third tab now (L137)). The old line:
      //> await ev("(() => { const s = document.querySelector('.board-popup [data-card-kind]'); if (!s) return; s.value = ' new'; s.dispatchEvent(new Event('change', { bubbles: true })); })(); null"); await sleep(600);
      await ev("document.querySelector('.board-popup [data-note-tab=\"settings\"]')?.click(); null"); await sleep(500);
      await ev("document.querySelector('[data-note-is-new]')?.click(); null"); await sleep(400);
      // SUCCESSOR (FIX, Jan 1: the name is typed in the field that press shows). The old line:
      //> await ev("document.querySelector('.board-popup [data-card-kind-name]')?.focus(); null"); await app.typeKeys('Ship'); await sleep(300); await app.key('Enter'); await sleep(900);
      await ev("document.querySelector('[data-note-is-name]')?.focus(); null"); await app.typeKeys('Ship'); await sleep(300); await app.key('Enter'); await sleep(900);
      const made = await ev(READ);
      ok(`${tag} S6 a kind she has just made opens its list`, !!made && !!made.panel && made.expanded === 'true', made);
      await shut();
    }
  });
} catch (e) { ok('the run ended', false, String(e && e.stack || e).slice(0, 500)); }
console.log(`CARD-FIELDS-FOLD-DEC26 VERIFY: ${fails ? 'FAIL' : 'PASS'} - ${count - fails} of ${count}`);
process.exitCode = fails ? 1 : 0;
