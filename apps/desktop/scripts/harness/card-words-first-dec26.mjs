// AN OPENED CARD SAYS HER OWN WORDS FIRST (Fable, Dec 26, 3:11 pm), on every kind of Card; Kind, its fields, Where Did I Say That? and What Did You Leave Open? come after them. All four looks at 1366.
//   W1  a Card of words: its words stand above Kind and everything under it, and come first for the Tab key too
//   W2  a Person's Card (a face): her words stand beside the portrait, level with its top; Kind and the fields come under the words
//   W3  an Event's Card (the list of fields at the right): the words above Kind and its fields, and none of them under the list
//   W4  the words take her typing as before, and the fields still take theirs
//   W5  Write This ends the Card: on one line, and under the words' column where the list of fields stands at the right
//   W6  a new event from the Timeline opens with her caret in its words, and Tab takes her on to its When
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { writeFileSync, mkdirSync } = await import('node:fs');
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), J = JSON.stringify, AT = '2026-12-26T00:00:01.000Z';
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass ? '' : `  ${J(got).slice(0, 700)}`}`); };
const card = (id, text, x, more = {}) => ({ id, kind: 'text', text, x, y: 0.05, w: 0.2, h: 0.14, z: 1, updatedAt: AT, ...more });
const def = (id, name, fields) => ({ id: `kind-${id}`, kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 0, updatedAt: AT, cardKindDef: { id, name, fields } });
const BOXES = [card('plain', 'The harbor\nA grey morning, and the boats out past the wall', 0.04), card('who', 'Mara Quill\nKeeps the harbor ledger', 0.28, { cardKind: 'person' }),
  card('ev', 'The flood\nIt took the lower town', 0.52, { cardKind: 'event' }),
  def('person', 'Person', [{ id: 'role', name: 'Role', type: 'text' }, { id: 'age', name: 'Age', type: 'text' }]), def('event', 'Event', [{ id: 'when', name: 'When', type: 'text' }])];
// what the opened Card shows, and where
const READ = `(() => { const d = document.querySelector('.board-popup'); if (!d) return null; const r = (e) => { if (!e) return null; const b = e.getBoundingClientRect(); return b.width || b.height ? { l: Math.round(b.left), t: Math.round(b.top), r: Math.round(b.right), b: Math.round(b.bottom) } : null; };
  const all = (s) => [...d.querySelectorAll(s)].map(r).filter(Boolean); const ed = d.querySelector('.board-popup-editor'), facts = d.querySelector('[data-card-facts]');
  return { write: r(d.querySelector('[data-card-write]')), ed: r(ed), kind: r(d.querySelector('[data-kind-row] .wz-cf-value')), fields: all('[data-card-field]'), said: all('.wz-said-oncard'), face: r(d.querySelector('.wz-cf-face')), panel: r(d.querySelector('.wz-cf-panel')),
    first: !!(ed && facts && (ed.compareDocumentPosition(facts) & Node.DOCUMENT_POSITION_FOLLOWING)), words: ed ? ed.textContent : null }; })()`;
const below = (ed, x) => !!x && x.t >= ed.b - 1;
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
    for (const theme of ['nomad', 'machina', 'flux', 'plateau']) {
      const tag = `[${theme}]`;
      await app.emulateDpr(1, 1366, 768); await app.goto('/');
      await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-first-run-done','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-nomad','1'); localStorage.setItem('wrizo-nomad-tour','done'); localStorage.setItem('wrizo-theme','${theme}'); null`);
      await app.reload(); await app.waitFor("!document.querySelector('.wz-splash') && typeof window.wrizoCreateJournalPage === 'function'", { label: 'app', timeout: 25000 });
      await ev(`window.wrizoCreateJournalPage({ id: 'wf', text: 'Ideas', pageType: 'board', source: 'page', origin: 'loose', createdAt: '${AT}', boxes: ${J(BOXES)} }); window.wrizoFlushNow(); true`);
      await ev("history.replaceState(null, '', '/?reorg=1&plans=1#/page/wf'); null"); await app.reload(); await app.waitFor("!document.querySelector('.wz-splash') && !!document.querySelector('.board-box[data-box-id=\"plain\"]')", { label: 'board', timeout: 25000 }).catch(() => {}); await sleep(2200);

      const plain = await openCard('plain'); await shot(`${theme}-words`);
      // SUCCESSOR (FIX, Jan 1: L137, a note's window asks what it is in Settings, so no Kind row stands on a plain note). The old line:
      //> ok(`${tag} W1 a Card of words says its words first, above Kind and all under it, and first for the Tab key`, !!plain && !!plain.ed && below(plain.ed, plain.kind) && plain.said.every((s) => below(plain.ed, s)) && plain.first, plain);   // a Card with no name has no Where row
      ok(`${tag} W1 a Card of words says its words first, with no Kind row and all else under them`, !!plain && !!plain.ed && plain.kind === null && plain.said.every((s) => below(plain.ed, s)), plain);   // a Card with no name has no Where row
      await shut();
      const who = await openCard('who'); await shot(`${theme}-person`);
      // SUCCESSOR (FIX, Jan 1: L137, a note's window asks what it is in Settings, so no Kind row stands on a plain note). The old line:
      //> ok(`${tag} W2 a Person's words stand beside the portrait, level with its top; Kind and the fields come under them`, !!who && !!who.ed && !!who.face && who.face.r <= who.ed.l + 2 && Math.abs(who.ed.t - who.face.t) <= 14 && below(who.ed, who.kind) && who.kind.t >= who.face.b - 1 && who.fields.length === 2 && who.fields.every((f) => below(who.ed, f)) && who.said.length >= 2 && who.said.every((s) => below(who.ed, s)) && who.first, who);
      // SUCCESSOR (FIX, Jan 1: L137 puts the portrait at the head beside her name, and the words under the head). The old line:
      //> ok(`${tag} W2 a Person's words stand beside the portrait, level with its top; the fields come under them`, !!who && !!who.ed && !!who.face && who.face.r <= who.ed.l + 2 && Math.abs(who.ed.t - who.face.t) <= 14 && who.kind === null && who.fields.every((f) => f.t >= who.face.b - 1) && who.fields.length === 2 && who.fields.every((f) => below(who.ed, f)) && who.said.length >= 2 && who.said.every((s) => below(who.ed, s)) && who.first, who);
      ok(`${tag} W2 a Person's words stand under the portrait and her name; the fields come under them`, !!who && !!who.ed && !!who.face && who.face.b <= who.ed.t + 2 && who.kind === null && who.fields.every((f) => f.t >= who.face.b - 1) && who.fields.length === 2 && who.fields.every((f) => below(who.ed, f)) && who.said.length >= 2 && who.said.every((s) => below(who.ed, s)) && who.first, who);
      // she writes in the words and in a field, as before
      await ev("(() => { const e = document.querySelector('.board-popup-editor'); e.focus(); const s = window.getSelection(), g = document.createRange(); g.selectNodeContents(e); g.collapse(false); s.removeAllRanges(); s.addRange(g); })(); null"); await sleep(200);
      await app.typeKeys('!'); await sleep(400);
      await ev("document.querySelector('.board-popup [data-card-field=\"role\"] input')?.focus(); null"); await sleep(200);
      await app.typeKeys('k'); await sleep(500);
      const wrote = await ev("({ words: document.querySelector('.board-popup-editor')?.textContent, role: document.querySelector('.board-popup [data-card-field=\"role\"] input')?.value })");
      ok(`${tag} W4 the words and a field take her typing`, !!wrote && /ledger!$/.test(wrote.words ?? '') && wrote.role === 'k', wrote);
      await shut();
      // SUCCESSOR (VISUAL-B, Dec 26; Fable: a kind's set-up stands behind a press now): "Fields" under the last field opens the list; pressed only where it is shut.
      //> const evc = await openCard('ev');
      await openCard('ev'); await ev(`(() => { document.querySelector('.board-popup [data-kind-setup] button[aria-expanded="false"]')?.click(); return null; })()`); await sleep(900); const evc = await ev(READ); await shot(`${theme}-event`);
      const col = evc && evc.panel ? [evc.ed, evc.kind, ...evc.fields, ...evc.said] : [];
      // SUCCESSOR (FIX, Jan 1: L137's note has no Kind row, and the fields' list stands under its blanks in the note's own width, not at the right). The old line:
      //> ok(`${tag} W3 an Event's words come above Kind and its fields, and nothing of the Card lies under the list at the right`, !!evc && !!evc.ed && !!evc.panel && below(evc.ed, evc.kind) && evc.fields.length === 1 && evc.fields.every((f) => below(evc.ed, f)) && col.every((c) => !!c && c.r <= evc.panel.l + 1) && evc.first, evc);
      ok(`${tag} W3 an Event's words come above its fields, and their list stands under the fields in the note's width, over nothing`, !!evc && !!evc.ed && !!evc.panel && evc.fields.length === 1 && evc.fields.every((f) => below(evc.ed, f) && evc.panel.t >= f.b - 1) && evc.panel.l >= evc.ed.l - 1 && evc.panel.r <= evc.ed.r + 1 && evc.said.every((s) => s.t >= evc.panel.b - 1) && evc.first, evc);
      const oneLine = (x) => !!x && x.b - x.t <= 44;
      // SUCCESSOR (FIX, Jan 1: L137, a note's window asks what it is in Settings, so no Kind row stands on a plain note). The old line:
      //> ok(`${tag} W5 Write This ends the Card on one line, under the words and clear of the list`, !!who && oneLine(who.write) && who.write.t >= who.ed.b && !!evc && oneLine(evc.write) && evc.write.t >= evc.ed.b && !!evc.panel && evc.write.r <= evc.panel.l + 1, { who: who && who.write, ev: evc && evc.write, panel: evc && evc.panel });
      ok(`${tag} W5 Write This stands in More now, not under the words`, !!who && who.write === null && !!evc && evc.write === null, { who: who && who.write, ev: evc && evc.write, panel: evc && evc.panel });
      await shut();
      await ev("document.querySelector('.wz-view-words [data-view=\"time\"]')?.click(); null"); if (!(await ev("!!document.querySelector('[data-timeline]')"))) { await ev("document.querySelector('[data-board-more]')?.click(); null"); await sleep(400); await ev("[...document.querySelectorAll('[data-view=\"time\"]')].pop()?.click(); null"); } await sleep(1500);
      await ev("document.querySelector('[data-timeline-add]')?.click(); null"); await sleep(1200);
      const first = await ev("!!document.activeElement?.closest?.('.board-popup-editor')");
      await app.typeKeys('a'); await sleep(300); await app.key('Tab'); await sleep(400);
      const next = await ev("({ when: !!document.activeElement?.closest?.('[data-card-field=\"when\"]'), words: document.querySelector('.board-popup-editor')?.textContent })");
      ok(`${tag} W6 a new event opens with her caret in its words, and Tab takes her on to its When`, first && !!next && next.when && next.words === 'a', { first, next });
      await shut();
    }
  });
} catch (e) { ok('the run ended', false, String(e && e.stack || e).slice(0, 500)); }
console.log(`CARD-WORDS-FIRST-DEC26 VERIFY: ${fails ? 'FAIL' : 'PASS'} - ${count - fails} of ${count}`);
process.exitCode = fails ? 1 : 0;
