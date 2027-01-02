// SCRIPT, A SCREENPLAY'S STRUCTURE TAB (Fable, Dec 23; the Wrizors' menus-r2 02 and 02b). A script of two Sections: Act One with two scenes, Act Two with one.
//   SS1  the tab says Structure, and every line of it: the empty state, its doors and the add row; no "Plan", no "Section"
//   SS2  its head is the Structure's name with Presets at the right, and no Board's box; Presets stands nowhere else
//   SS3  Three-Act: each act says its scenes by its name or place, "2 Scenes", "1 Scene", "No Scenes Yet"
//   SS4  the beats are numbered on through the acts, and her words stand under a beat
//   SS5  no "no Section" mark, no count at the foot, no ticks; every row still offers to be opened as an act
//   SS6  the count follows the script: a new scene in Act Two reads "2 Scenes"
//   SS7  "From My Acts" speaks of acts and makes a row for each, with its count
//   SS8  a prose Page's Plan tab is as it was
//   SS9  Arbor, Flux, Nomad and 1366×768: every act's count stands on screen
//   SS0  every page opened and every control was reached by a real pointer
// Fable's nine points of 12:12 pm (measured at 2560 in Machina unless said):
//   N1   a beat and its words are one thing: words 22 under the name, the next beat 56 on; the name's field as tall as its words
//   N2   her words at the menu's row-words size in the reading face; a preset's question the same size, quiet and italic (where a theme's quiet ink is its muted one, the italic alone tells them apart)
//   N3   one left edge for a name and its words; the number at the act's edge, the name 44 right of it (30 on a laptop), nothing cut
//   N4   the number is the name's size, on the name's line
//   N6b  no act wears a tick (N6, the mark on an act with scenes, is parked below)
//   N7   the count stands 12 after the act's name, on its line, with the fold; a narrow tab shows the number alone
//   N8   a name has no edge at rest, in Flux too
//   N9   the head is one row at 2560
//   N10  an act's fold is pressed with the pointer on its row: the row's doors stop short of it
// Run: node scripts/harness/script-structure-dec23.mjs (from apps/desktop, after pnpm build:web)
import fs from 'node:fs';
import path from 'node:path';

Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const { oldSign } = await import('../menu-at.mjs');

const J = (v) => JSON.stringify(v);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const NAMES = ['SS1', 'SS2', 'SS3', 'SS4', 'SS5', 'SS6', 'SS7', 'SS8', 'SS9', 'SS0', 'N1', 'N2', 'N3', 'N4', 'N6b', 'N7', 'N8', 'N9', 'N10'];
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : J(detail) });
const FRAMES = process.env.WS_FRAMES || (process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'frames') : '');
const S1 = [['scene', 'INT. HARBOUR OFFICE - NIGHT'], ['action', 'Mara counts the hulls.'], ['scene', 'EXT. QUAY - DAWN'], ['action', 'Jory comes along the quay.']];
const S2 = [['scene', 'INT. FERRY DECK - DAY'], ['action', 'Osse coils a line.']];
const docOf = (id, rows) => {
  const scenes = [];
  rows.forEach(([t, text], i) => { const el = { id: `${id}-${i}`, t, text }; if (t === 'scene' || !scenes.length) scenes.push({ id: el.id, heading: el, body: [] }); else scenes[scenes.length - 1].body.push(el); });
  return { v: 1, scenes };
};

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const until = (cond, label, timeout = 20000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
  const unreached = []; const shut = [];
  const at = (sel) => ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return r.width ? { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) } : null; })()`);
  const press = async (sel, wait = 600) => { { const by = await oldSign(app, sel); if (by !== null) return by; }   /* NOMAD, Dec 26: Nomad's one floating sign (scripts/menu-at.mjs) */ const p = await at(sel); if (!p) { unreached.push(sel); return false; } await app.mouseMove(p.x, p.y); await sleep(350); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(wait); return true; };
  const frame = async (name) => { if (!FRAMES) return; const shot = await app.cdp('Page.captureScreenshot', { format: 'png' }); const data = shot.data ?? shot.result?.data; fs.mkdirSync(FRAMES, { recursive: true }); fs.writeFileSync(path.join(FRAMES, `${name}.png`), Buffer.from(data, 'base64')); };
  const door = () => ev("(() => { const g = document.querySelector('.wz-tutor-grip'); const r = g && g.getBoundingClientRect(); return r && r.width > 0 && getComputedStyle(g).visibility !== 'hidden' ? '.wz-tutor-grip' : '.nomad-door[data-side=\"right\"]'; })()");
  const planTab = async () => {
    if (await ev("document.querySelector('.wz-tutor-panel')?.getAttribute('data-open') !== 'true'")) await press(await door(), 900);
    // SUPERSEDED (PRESETS-B, Dec 25: a press on the open menu's own tab shuts it (Fable, Dec 25, 5:30 am)). As it stood:
    //> await press('#wz-tutor-tab-plan', 900);
    if (await ev("document.querySelector('#wz-tutor-tab-plan')?.getAttribute('aria-selected') !== 'true'")) await press('#wz-tutor-tab-plan', 900);   // a press on the open menu's own tab shuts it
  };
  const tab = () => ev(`(() => { const p = document.querySelector('[data-back-plan]'); if (!p) return null; const seen = (e) => !!e && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden'; const txt = (s) => p.querySelector(s)?.textContent.trim() ?? null;
    return { word: document.querySelector('#wz-tutor-tab-plan')?.textContent.trim(), text: (p.innerText || '').replace(/\\s+/g, ' ').trim(), head: txt('[data-plan-empty-head]'), line: txt('[data-plan-empty-line]'), doors: [...p.querySelectorAll('[data-plan-empty-type], [data-plan-empty-preset], [data-plan-empty-sections]')].map((b) => b.textContent.replace('+', '').trim()), add: p.querySelector('[data-plan-add]')?.placeholder,
      // SUPERSEDED (PRESETS-B, Dec 25: the Plan's small tools stand in the menu's head beside the × (Fable, Dec 25, 4:19 am)). As it stood:
      //> headName: txt('[data-plan-head] [data-plan-board-name]'), headPresets: !!p.querySelector('[data-plan-head] [data-plan-presets]'), presets: p.querySelectorAll('[data-plan-presets]').length, box: !!p.querySelector('.wz-plan-board'),
      headName: txt('[data-plan-head] [data-plan-board-name]'), headPresets: !!document.querySelector('#wz-tutor-tools [data-plan-presets]'), presets: document.querySelectorAll('.wz-tutor-panel [data-plan-presets]').length, box: !!p.querySelector('.wz-plan-board'),
      rows: [...p.querySelectorAll('[data-plan-row]')].filter(seen).map((li) => ({ act: li.hasAttribute('data-act'), num: li.querySelector('.wz-back-plan-num')?.textContent ?? '', name: li.querySelector('[data-plan-name]')?.value ?? li.querySelector('[data-plan-name]')?.textContent, scenes: li.querySelector('[data-plan-scenes]')?.textContent ?? '', words: li.querySelector('[data-plan-words]')?.textContent ?? '', door: li.querySelector('[data-plan-part]')?.textContent.trim() ?? '' })),
      nosec: p.querySelectorAll('[data-plan-nosec]').length, count: txt('[data-plan-count]') }; })()`);
  // where each row's parts stand, as drawn: a name's letters and her words' letters, not their boxes
  const geo = () => ev(`(() => { const p = document.querySelector('[data-back-plan]'); if (!p) return null;
    const box = (e) => e.getBoundingClientRect(); const cs = (e) => getComputedStyle(e); const shown = (e) => !!e && e.getClientRects().length > 0 && cs(e).visibility !== 'hidden';
    const inner = (e) => box(e).left + parseFloat(cs(e).borderLeftWidth) + parseFloat(cs(e).paddingLeft);
    const rows = [...p.querySelectorAll('[data-plan-row]')].filter(shown).map((li) => {
      const name = li.querySelector('[data-plan-name]'), num = li.querySelector('.wz-back-plan-num'), words = li.querySelector('.wz-back-plan-hint'), scenes = li.querySelector('[data-plan-scenes]'), fold = li.querySelector('[data-plan-fold]'), done = li.querySelector('[data-plan-done]');
      const nb = box(name), c = cs(name);
      return { act: li.hasAttribute('data-act'), title: name.value, nameTop: nb.top, nameH: nb.height, line: parseFloat(c.lineHeight), nameLeft: inner(name), nameRight: nb.right - parseFloat(c.paddingRight) - parseFloat(c.borderRightWidth), nameSize: parseFloat(c.fontSize), edge: c.borderTopColor,
        numLeft: shown(num) ? box(num).left : null, numSize: shown(num) ? parseFloat(cs(num).fontSize) : null, numTop: shown(num) ? box(num).top : null,
        words: words ? { text: words.textContent, left: inner(words), top: box(words).top, size: parseFloat(cs(words).fontSize), face: cs(words).fontFamily, style: cs(words).fontStyle, ink: cs(words).color, hint: words.hasAttribute('data-plan-hint'), cut: words.scrollHeight > words.clientHeight + 1 } : null,
        count: scenes ? { left: inner(scenes), top: box(scenes).top, h: box(scenes).height, size: parseFloat(cs(scenes).fontSize), n: scenes.getAttribute('data-n'), after: getComputedStyle(scenes, '::after').content } : null,
        fold: shown(fold) ? { mid: box(fold).top + box(fold).height / 2 } : null, done: shown(done) };
    });
    const head = [...p.querySelectorAll('[data-plan-head] [data-plan-board-name], [data-plan-head] .wz-plan-icon, [data-plan-head] [data-plan-presets]')].map((e) => Math.round(box(e).top + box(e).height / 2));
    return { rows, head }; })()`);
  const near = (a, b, by = 1) => Math.abs(a - b) <= by;
  const acts = (t) => (t?.rows || []).filter((r) => r.act).map((r) => [r.name.split(':')[0], r.scenes]);

  const fresh = async () => {
    await ev('window.__was = 1; null');
    await app.reload();
    return until("!window.__was && document.readyState === 'complete' && typeof window.wrizoCreateJournalPage === 'function' && !!localStorage.getItem('wz.owner')", 'a new document, signed in', 45000);
  };
  let n = 0;
  const open = async ({ theme = 'machina', width = 2560, height = 1250, prose = false } = {}) => {
    const tag = `${Date.now().toString(36)}-${++n}`;
    await app.emulateDpr(1, width, height);
    await ev("location.hash = '#/'; null"); await sleep(400);
    await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); localStorage.setItem('wrizo-theme-prefs', ${J(J({ voice: 'serif', page: 'dark', fade: 'on' }))}); localStorage.setItem('wrizo-theme', ${J(theme)}); ${theme === 'nomad' ? "localStorage.setItem('wrizo-nomad', '1');" : ''} null`);
    await fresh();
    const ids = [`ss-${tag}-0`, `ss-${tag}-1`];
    await ev(`(() => { const W = window; const p = W.wrizoCreateProject('The Ninth Boat ${tag}');
      ${[S1, S2].map((r, k) => (prose
        ? `W.wrizoCreateJournalPage({ id: ${J(ids[k])}, text: ${J(r.map((x) => x[1]).join('\n\n'))}, projectId: p.id, origin: 'project', source: 'page', orderIndex: ${k} }); W.wrizoPatchEntry(${J(ids[k])}, { pageSettings: { name: ${J(['Act One', 'Act Two'][k])} } });`
        : `W.wrizoCreateJournalPage({ id: ${J(ids[k])}, text: ${J(r.map((x) => x[1]).join('\n\n'))}, pageType: 'script', projectId: p.id, origin: 'project', source: 'page', orderIndex: ${k} }); W.wrizoPatchEntry(${J(ids[k])}, { script: ${J(docOf(ids[k], r))}, pageSettings: { name: ${J(['Act One', 'Act Two'][k])} } });`)).join('\n')}
      W.wrizoFlushNow(); return null; })()`);
    await ev(`history.replaceState(null, '', '/?reorg=1${theme === 'nomad' ? '&nomad=1' : ''}#/page/${ids[0]}'); null`);
    await fresh();
    if (!(await until(`!!document.querySelector(${J(prose ? '.forward-only-editor' : '.script-sheet .script-el')}) && !!document.querySelector('.wz-tutor-grip, .nomad-door') && !document.querySelector('.wz-splash')`, 'the page', 60000))) shut.push(`${theme} ${width}`);
    await sleep(1500);
    return ids;
  };
  // SUPERSEDED (PRESETS-B, Dec 25: the Plan's small tools stand in the menu's head beside the × (Fable, Dec 25, 4:19 am)). As it stood:
  //> const threeAct = async () => { await press('[data-back-plan] [data-plan-presets]', 700); await press('[data-back-plan] [data-plan-preset="three"]', 1500); };
  // [EXPORT, Dec 25] when the list does not show, what stood there is written down, with a picture
  const diag = [];
  const threeAct = async () => {
    await press('.wz-tutor-panel [data-plan-presets]', 700);
    if (!(await at('.wz-tutor-panel [data-plan-preset="three"]'))) {
      diag.push(await ev(`(() => { const b = document.querySelector('.wz-tutor-panel [data-plan-presets]'); const r = b && b.getBoundingClientRect(); const hit = r && r.width ? document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2) : null; return { vw: innerWidth, theme: document.documentElement.dataset.theme, presets: document.querySelectorAll('[data-plan-presets]').length, list: !!document.querySelector('[data-plan-preset-list]'), expanded: b ? b.getAttribute('aria-expanded') : null, disabled: b ? b.disabled : null, at: r ? [Math.round(r.left), Math.round(r.top), Math.round(r.width)] : null, hit: hit ? (hit.getAttribute('class') || hit.tagName) : null, panel: document.querySelector('.wz-tutor-panel')?.getAttribute('data-open'), tab: document.querySelector('#wz-tutor-tab-plan')?.getAttribute('aria-selected') }; })()`));
      await frame(`structure-nolist-${diag.length}`);
    }
    await press('.wz-tutor-panel [data-plan-preset="three"]', 1500);
  };

  const ids = await open();
  await planTab();
  const e = await tab();
  // SUPERSEDED (PRESETS-B, Dec 25: an empty Plan is her sentence, one line to type in, From a Preset and From My Sections (Fable, Dec 25, 3:11 am)). As it stood:
  //> ok('SS1 the tab says Structure in every line: the empty state, its doors and the add row', !!e && e.word === 'Structure' && e.head === 'This Page has no Structure yet.' && e.line === 'A Structure is what you mean to write. Scenes are what you have written.' && J(e.doors) === J(['Type the First Row', 'From a Preset', 'From My Acts']) && e.add === 'Type a row' && !/\bplan\b|section/i.test(e.text), e);
  // SUCCESSOR (Fable, Jan 1, 2027: no "a" in the app's menus; Nick, 12:05 am). The old line, verbatim:
  //> ok('SS1 [successor] the tab says Structure in every line: the empty state, its doors and the add row', !!e && e.word === 'Structure' && !e.head && e.line === 'A Structure is what you mean to write. Scenes are what you have written.' && J(e.doors) === J(['From a Preset', 'From My Acts']) && e.add === 'Type a row' && !/\bplan\b|section/i.test(e.text), e);
  ok('SS1 [successor] the tab says Structure in every line: the empty state, its doors and the add row', !!e && e.word === 'Structure' && !e.head && e.line === 'A Structure is what you mean to write. Scenes are what you have written.' && J(e.doors) === J(['From Preset', 'From My Acts']) && e.add === 'Type a row' && !/\bplan\b|section/i.test(e.text), e);
  await threeAct();
  const t = await tab();
  await frame('structure-machina-2560');
  ok('SS2 the head is the Structure\'s name with Presets at its right, no Board\'s box, Presets nowhere else', !!t && !!t.headName && t.headPresets && t.presets === 1 && !t.box, t && { headName: t.headName, presets: t.presets, box: t.box });
  ok('SS3 each act says its scenes, by its name or place', J(acts(t)) === J([['Act One', '2 Scenes'], ['Act Two', '1 Scene'], ['Act Three', 'No Scenes Yet']]), acts(t));
  const board = await ev(`JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === ${J(ids[0])})?.planBoardId || null`);
  await ev(`(() => { const e = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === ${J(board)}); if (!e) return null; const beat = e.boxes.find((b) => b.kind === 'text' && /Inciting/.test(b.text || '')); window.wrizoPatchEntry(${J(board)}, { boxes: e.boxes.map((b) => (b === beat ? { ...b, text: b.text.split('\\n')[0] + '\\nA ninth boat with no name.' } : b)) }); window.wrizoFlushNow(); return !!beat; })()`);
  await sleep(1200);
  const w = await tab();
  const beats = (w?.rows || []).filter((r) => !r.act);
  ok('SS4 the beats are numbered on through the acts, and her words stand under a beat', beats.length > 5 && J(beats.map((r) => r.num)) === J(beats.map((_, i) => String(i + 1))) && beats.some((r) => r.words === 'A ninth boat with no name.' && /Inciting/.test(r.name)) && (w?.rows || []).filter((r) => r.act).every((r) => r.num === ''), { beats: beats.map((r) => [r.num, r.name, r.words]).slice(0, 4) });
  ok('SS5 no "no Section" mark, no count at the foot, no ticks, and every row still offers to be opened as an act', !!w && w.rows.filter((r) => r.act).length === 3 && w.rows.filter((r) => !r.act).length > 5 && w.nosec === 0 && w.count === null && w.rows.every((r) => r.door === '→ Act'), w && { nosec: w.nosec, count: w.count, doors: w.rows.map((r) => [r.act, r.door]) });
  await app.mouseMove(5, 600); await ev('document.activeElement?.blur?.(); null'); await sleep(500);
  const g = await geo();
  // [EXPORT, Dec 25] the Plan's small tools stand in the menu's head now (Fable, Dec 25, 4:19 am): read there
  const headTools = await ev("[...document.querySelectorAll('#wz-tutor-tools [data-plan-head-tools] :is(.wz-plan-icon, [data-plan-presets])')].filter((e) => e.getClientRects().length > 0).map((e) => { const r = e.getBoundingClientRect(); return Math.round(r.top + r.height / 2); })");
  const gb = (g?.rows || []).filter((r) => !r.act), ga = (g?.rows || []).filter((r) => r.act);
  const mine = gb.findIndex((r) => r.words && !r.words.hint), her = gb[mine], next = gb[mine + 1], asked = gb.find((r) => r.words?.hint);
  const n1 = her && next ? { under: Math.round(her.words.top - her.nameTop), next: Math.round(next.nameTop - her.nameTop), field: Math.round(her.nameH - her.line) } : null;
  ok('N1 a beat and its words are one thing: the words 22 under the name, the next beat 56 on, the field as tall as its words', !!n1 && n1.under >= 19 && n1.under <= 25 && n1.next >= 52 && n1.next <= 60 && n1.field <= 3, n1);
  ok('N2 her words are the row words\' size in the reading face; a preset\'s question the same size, in italic', !!her && !!asked && her.words.size >= 14.5 && /Source Sans/.test(her.words.face) && her.words.style === 'normal' && asked.words.style === 'italic' && near(asked.words.size, her.words.size, 0.1), her && asked && { her: her.words, asked: asked.words });
  ok('N3 one edge for a name and its words; the number at the act\'s edge, the name 44 right of it, nothing cut', gb.length > 5 && gb.every((r) => r.words === null || near(r.nameLeft, r.words.left, 1.5)) && gb.every((r) => near(r.numLeft, ga[0].nameLeft, 1.5) && r.nameLeft - r.numLeft >= 42 && r.nameLeft - r.numLeft <= 46) && gb.every((r) => !r.words?.cut), gb.slice(0, 3).map((r) => ({ num: r.numLeft, name: r.nameLeft, words: r.words?.left, act: ga[0]?.nameLeft, cut: r.words?.cut })));
  ok('N4 the number is the name\'s size, on the name\'s line', gb.length > 5 && gb.every((r) => near(r.numSize, r.nameSize, 0.1) && near(r.numTop, r.nameTop, 3)), gb.slice(0, 2).map((r) => [r.numSize, r.nameSize, r.numTop, r.nameTop]));
  // PARKED (Fable, Dec 23, 3:47 pm: "the ✓ on an act: take it out"; the approved pictures give Structure no ticks):
  // ok('N6 an act with scenes carries its mark, an act with none does not', J(ga.map((r) => [r.count?.n, r.done])) === J([['2', true], ['1', true], ['0', false]]), ga.map((r) => [r.title, r.count?.n, r.done]));
  ok('N6b no act wears a tick, with scenes or without', ga.length === 3 && ga.every((r) => !r.done), ga.map((r) => [r.title, r.count?.n, r.done]));
  const n7 = ga.map((r) => r.count && r.fold && { gap: Math.round(r.count.left - r.nameRight), line: r.count.top < r.nameTop + r.line && r.count.top + r.count.h > r.nameTop, fold: r.fold.mid > r.nameTop - 4 && r.fold.mid < r.nameTop + r.line + 4 });
  ok('N7 the count stands 12 after the act\'s name, on its line, with the fold', n7.length === 3 && n7.every((x) => x && x.gap >= 9 && x.gap <= 15 && x.line && x.fold), n7);
  // SUPERSEDED (EXPORT, Dec 25: the Plan's tools are in the menu's head beside the × and the word that said the head again is gone (Fable, Dec 25, 4:19 am)). As it stood:
  //> ok('N9 the head is one row at 2560: the name, the three marks, +, Presets', !!g && g.head.length === 6 && Math.max(...g.head) - Math.min(...g.head) <= 8, g?.head);
  ok('N9 [successor] the head is one row at 2560: the three marks, +, Presets, in the menu\'s head', headTools.length === 5 && Math.max(...headTools) - Math.min(...headTools) <= 8, headTools);
  // the pointer on an act's name, then on its fold: what is under the fold must be the fold
  const nameAt = await at('[data-back-plan] [data-plan-row][data-act] [data-plan-name]');
  let folded = null;
  if (nameAt) {
    await app.mouseMove(nameAt.x, nameAt.y); await sleep(500);
    const f = await at('[data-back-plan] [data-plan-row][data-act] [data-plan-fold]');
    const shownBeats = () => ev("document.querySelectorAll('[data-back-plan] [data-plan-row][data-beat]').length");
    const before = await shownBeats();
    const under = f ? await ev(`(() => { const e = document.elementFromPoint(${f.x}, ${f.y}); return !!e && e.hasAttribute('data-plan-fold'); })()`) : false;
    if (f) { await app.mouseMove(f.x, f.y); await sleep(300); await app.mouseDown(f.x, f.y); await app.mouseUp(f.x, f.y); await sleep(600); }
    const shut1 = await shownBeats();
    const g3 = await at('[data-back-plan] [data-plan-row][data-act] [data-plan-fold]');
    if (g3) { await app.mouseMove(g3.x, g3.y); await sleep(300); await app.mouseDown(g3.x, g3.y); await app.mouseUp(g3.x, g3.y); await sleep(600); }
    folded = { under, before, shut: shut1, after: await shownBeats() };
  }
  ok('N10 an act folds and opens by a press on its fold, the pointer on its row', !!folded && folded.under && folded.shut === folded.before - 3 && folded.after === folded.before, folded);
  await ev(`window.wrizoPatchEntry(${J(ids[1])}, { script: ${J(docOf(ids[1], [...S2, ['scene', 'EXT. QUAY - NIGHT'], ['action', 'The ninth boat is gone.']]))} }); window.wrizoFlushNow(); null`);
  await sleep(1200);
  ok('SS6 the count follows the script', J(acts(await tab()).slice(0, 2)) === J([['Act One', '2 Scenes'], ['Act Two', '2 Scenes']]), acts(await tab()));

  await open();
  await planTab();
  await press('[data-back-plan] [data-plan-empty-sections]', 1200);
  const dialog = await ev("(() => { const d = document.querySelector('[role=\"dialog\"]'); return d ? d.innerText.replace(/\\s+/g, ' ') : null; })()");
  const make = await ev("(() => { const b = [...document.querySelectorAll('[role=\"dialog\"] button')].find((x) => x.textContent.trim() === 'Make Structure'); if (!b) return false; b.setAttribute('data-test-make', ''); return true; })()");
  if (make) await press('[data-test-make]', 1500);
  const made = await tab();
  // SUCCESSOR (Fable, Jan 1, 2027: no "a" in the app's menus; Nick, 12:05 am). The old line, verbatim:
  //> ok('SS7 "From My Acts" speaks of acts and makes a row for each', !!dialog && /A Structure From My Acts/i.test(dialog) && /YOUR 2 ACTS/i.test(dialog) && !/section|\bplan\b/i.test(dialog) && make && !!made && made.rows.map((r) => r.name).join(',') === 'Act One,Act Two', { dialog: dialog && dialog.slice(0, 300), rows: made?.rows.map((r) => [r.name, r.scenes]) });
  ok('SS7 "From My Acts" speaks of acts and makes a row for each', !!dialog && /Structure From My Acts/i.test(dialog) && /YOUR 2 ACTS/i.test(dialog) && !/section|\bplan\b/i.test(dialog) && make && !!made && made.rows.map((r) => r.name).join(',') === 'Act One,Act Two', { dialog: dialog && dialog.slice(0, 300), rows: made?.rows.map((r) => [r.name, r.scenes]) });

  await open({ prose: true });
  await planTab();
  const p0 = await tab();
  await threeAct();
  const p1 = await tab();
  //> PARKED (SCRIPT, Dec 23; Fable 3:47 pm: a prose Page's Plan takes the drawn head and folds too):
  //> ok('SS8 a prose Page\'s Plan tab is as it was', !!p0 && p0.word === 'Plan' && p0.head === 'This Page has no Plan yet.' && p0.doors[2] === 'From My Sections' && !!p1 && p1.nosec > 0 && /rows have Sections/.test(p1.count || '') && p1.rows.every((r) => !r.act && !r.scenes) && p1.headName === null, p1 && { p0: [p0.word, p0.head, p0.doors], nosec: p1.nosec, count: p1.count });
  // SUPERSEDED (PRESETS-B, Dec 25: an empty Plan is her sentence, one line to type in, From a Preset and From My Sections (Fable, Dec 25, 3:11 am)). As it stood:
  //> ok('SS8 [successor, Fable Dec 23]: a prose Page\'s Plan: its empty words as they were; its head named "Plan", no scene counts, no "no Section", the foot\'s count as it was', !!p0 && p0.word === 'Plan' && p0.head === 'This Page has no Plan yet.' && p0.doors[2] === 'From My Sections' && !!p1 && p1.nosec === 0 && /rows have Sections/.test(p1.count || '') && p1.rows.every((r) => !r.scenes) && p1.headName === 'Plan', p1 && { p0: [p0.word, p0.head, p0.doors], nosec: p1.nosec, count: p1.count, headName: p1.headName });
  // SUPERSEDED (EXPORT, Dec 25: no zeros - the foot's count comes with the first row that has its Section (menu review, rule 3; Fable, Dec 25)). As it stood:
  //> ok('SS8 [successor, Fable Dec 25]: a prose Page\'s Plan: its empty words as they were; its head named "Plan", no scene counts, no "no Section", the foot\'s count as it was', !!p0 && p0.word === 'Plan' && !p0.head && p0.doors[1] === 'From My Sections' && !!p1 && p1.nosec === 0 && /rows have Sections/.test(p1.count || '') && p1.rows.every((r) => !r.scenes) && p1.headName === 'Plan', p1 && { p0: [p0.word, p0.head, p0.doors], nosec: p1.nosec, count: p1.count, headName: p1.headName });
  ok('SS8 [successor 2]: a prose Page\'s Plan: its empty words as they were; its head named "Plan", no scene counts, no "no Section", and no count at the foot until a row has its Section', !!p0 && p0.word === 'Plan' && !p0.head && p0.doors[1] === 'From My Sections' && !!p1 && p1.rows.length >= 3 && p1.nosec === 0 && p1.count === null && p1.rows.every((r) => !r.scenes) && p1.headName === 'Plan', p1 && { p0: [p0.word, p0.head, p0.doors], rows: p1.rows.length, nosec: p1.nosec, count: p1.count, headName: p1.headName });

  const themed = [];
  for (const [theme, width, height] of [['plateau', 2560, 1250], ['flux', 2560, 1250], ['nomad', 2560, 1250], ['machina', 1366, 768], ['nomad', 1366, 768]]) {
    await open({ theme, width, height });
    const data = await ev("document.documentElement.getAttribute('data-theme')");
    await planTab();
    await threeAct();
    await ev("document.querySelector('[data-back-plan] [data-plan-row]')?.scrollIntoView({ block: 'center' }); null"); await sleep(300);
    const t2 = await tab();
    const seen = await ev("[...document.querySelectorAll('[data-back-plan] [data-plan-scenes]')].every((s) => { s.scrollIntoView({ block: 'center' }); const r = s.getBoundingClientRect(); const hit = document.elementFromPoint(r.left + Math.min(r.width, 12) / 2, r.top + r.height / 2); return r.width > 0 && r.right <= innerWidth && s.scrollWidth <= s.clientWidth + 1 && (hit === s || s.contains(hit)); })");
    await frame(`structure-${theme}-${width}`);
    // no name is cut, act's or beat's, and the beats stand under their acts, open
    const cut = await ev("[...document.querySelectorAll('[data-back-plan] [data-plan-row] [data-plan-name]')].filter((n) => n.scrollWidth > n.clientWidth + 1 || n.scrollHeight > n.clientHeight + 2).map((n) => n.value)");
    const open9 = (t2?.rows || []).filter((r) => !r.act).length;
    const headCut = await ev("(() => { const n = document.querySelector('[data-back-plan] [data-plan-head] [data-plan-board-name]'); return !n || n.scrollWidth > n.clientWidth + 1; })()");
    await app.mouseMove(5, 600); await ev('document.activeElement?.blur?.(); null'); await sleep(400);
    const g2 = await geo();
    themed.push({ theme, width, data, acts: acts(t2), seen, cut, beats: open9, headCut, g: g2 });
  }
  const flux = themed.find((x) => x.theme === 'flux'), lap = themed.find((x) => x.theme === 'machina' && x.width === 1366), narrow = themed.find((x) => x.theme === 'nomad' && x.width === 1366);
  const fluxEdges = (flux?.g?.rows || []).map((r) => r.edge);
  ok('N8 a name has no edge at rest, in Flux too', fluxEdges.length > 5 && fluxEdges.every((c) => c === 'rgba(0, 0, 0, 0)' || /, 0\)$/.test(c)), fluxEdges.slice(0, 4));
  const lapBeats = (lap?.g?.rows || []).filter((r) => !r.act);
  checks.find((c) => c.name.startsWith('N3')).pass &&= lapBeats.length > 5 && lapBeats.every((r) => r.nameLeft - r.numLeft >= 28 && r.nameLeft - r.numLeft <= 32 && !r.words?.cut && (r.words === null || near(r.nameLeft, r.words.left, 1.5)));
  const nar = (narrow?.g?.rows || []).filter((r) => r.act);
  checks.find((c) => c.name.startsWith('N7')).pass &&= nar.length === 3 && nar.every((r) => r.count.size === 0 && r.count.after === `"${r.count.n}"` && !!r.fold && r.fold.mid < r.nameTop + r.line + 4);
  if (!checks.find((c) => c.name.startsWith('N7')).pass) checks.find((c) => c.name.startsWith('N7')).detail += J({ narrow: nar.map((r) => ({ count: r.count, fold: r.fold, nameTop: r.nameTop, line: r.line })) });
  if (!checks.find((c) => c.name.startsWith('N3')).pass) checks.find((c) => c.name.startsWith('N3')).detail += J({ lap: lapBeats.slice(0, 3).map((r) => [r.numLeft, r.nameLeft, r.words?.left, r.words?.cut]) });
  ok('SS9 Arbor, Flux, Nomad and 1366×768: every act\'s count stands on screen', themed.every((x) => x.data === x.theme && J(x.acts) === J([['Act One', '2 Scenes'], ['Act Two', '1 Scene'], ['Act Three', 'No Scenes Yet']]) && x.seen && x.cut.length === 0 && x.beats > 5 && !x.headCut), themed);

  console.log(`DIAG ${J(diag)}`);
  ok('SS0 every page opened and every control was reached by a real pointer', unreached.length === 0 && shut.length === 0, { unreached: unreached.slice(0, 8), shut });
}, { label: 'script-structure' });

let fails = 0;
for (const c of checks) { if (!c.pass) fails += 1; console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  [${c.detail.slice(0, 1200)}]`}`); }
const missing = NAMES.length - checks.length;
console.log(fails === 0 && !missing ? `\nSCRIPT-STRUCTURE VERIFY: PASS (${checks.length} checks)` : `\nSCRIPT-STRUCTURE VERIFY: FAIL - ${fails + missing}/${NAMES.length} failed`);
process.exit(fails === 0 && !missing ? 0 : 1);
