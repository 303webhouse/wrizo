// SCRIPT, RENAME EVERYWHERE IN THE NAMES TAB (Fable, Dec 23; the Wrizors' menus-r2 06 and menus-2 11). Three script Sections of one Project, driven with a real pointer and keyboard.
//   RN1  a row under the pointer has the Rename Everywhere mark, a character's and a location's
//   RN2  it opens the panel: the old name, an empty new name with the caret, "7 Places · 7 Ticked", every place with its scene; no Rename button yet; nothing written
//   RN3  typed, each ticked line strikes the old word and underlines the new, "Rename 7" and "Nothing changes until you press Rename."; nothing written
//   RN4  the open page's places are underlined, its words and boxes untouched
//   RN4b closing the menu takes the underlines off the page; opening it brings them back
//   RN4c the underline has a second name for a dark page, each rule bare in the sheet, and it changes name when her page turns (Fable, Dec 23, 11:46 pm: the last light with something in front of it)
//   RN5  an unticked place leaves the count, the button and the page's underline
//   RN6  Escape closes the panel only; nothing written, no underline left
//   RN7  Rename writes every ticked place in all three Sections, the page shows them, and the tab says what changed
//   RN8  one Undo puts every place back, byte for byte
//   RN9  a location renames in its headings, and goes back
//   RN10 with a long list at 1366×768, Rename and Cancel stand on screen and can be pressed
//   RN12 scene numbers in one column, ticks 18 px, a long line two lines at most with the name in view (Fable, Dec 23)
//   RN11 Arbor, Flux and Nomad the same; in Nomad no ring on the field, and the foot's words above the menu's fade
//   RN0  every page opened and every control was reached by a real pointer
// Frames go to WS_FRAMES when it is set. Run: node scripts/harness/script-rename-dec23.mjs (from apps/desktop, after pnpm build:web)
import fs from 'node:fs';
import path from 'node:path';

Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const J = (v) => JSON.stringify(v);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const NAMES = ['RN1', 'RN2', 'RN3', 'RN4', 'RN4b', 'RN4c', 'RN5', 'RN6', 'RN7', 'RN8', 'RN9', 'RN10', 'RN12', 'RN11', 'RN0'];
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : J(detail) });
// on Actions they go beside the results, so the run keeps them
const FRAMES = process.env.WS_FRAMES || (process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'frames') : '');

const S1 = [['scene', "INT. JORY'S BOAT - DAY"], ['action', 'Jory counts the hulls twice.'], ['character', 'JORY'], ['dialogue', 'Nine in. I was told eight.'], ['character', 'MARA'], ['dialogue', 'Count again, Jory.']];
const S2 = [['scene', 'EXT. QUAY - NIGHT'], ['action', 'Jorys nets lie where JORY left them.'], ['character', 'JORY (V.O.)'], ['dialogue', 'Eight.']];
const S3 = [['scene', 'INT. FERRY DECK - DAY'], ['character', 'MARA'], ['dialogue', "That is Jory's coat."]];
const AFTER = [["INT. JONAH'S BOAT - DAY", 'Jonah counts the hulls twice.', 'JONAH', 'Nine in. I was told eight.', 'MARA', 'Count again, Jory.'],
  ['EXT. QUAY - NIGHT', 'Jorys nets lie where JONAH left them.', 'JONAH (V.O.)', 'Eight.'], ['INT. FERRY DECK - DAY', 'MARA', "That is Jonah's coat."]];
const LONG = [['scene', 'INT. HARBOUR OFFICE - NIGHT'], ...Array.from({ length: 14 }, (_, i) => [['character', 'JORY'], ['dialogue', `Jory counts hull number ${i + 1} for the harbour.`]]).flat()];
// the flat text as the app writes it (store/scriptText.ts): one line break between a cue and its speech, a blank line elsewhere. Seeded so, a write and its Undo can be compared byte for byte.
const textOf = (rows) => rows.reduce((out, [t, x], i) => out + (i === 0 ? '' : ['character', 'paren', 'dialogue'].includes(rows[i - 1][0]) && ['paren', 'dialogue'].includes(t) ? '\n' : '\n\n') + (['scene', 'character', 'transition'].includes(t) ? x.toUpperCase() : x), '');
// twelve scenes (so the numbers reach two figures) and one long paragraph with the name far into it
const MANY = [...Array.from({ length: 10 }, (_, i) => [['scene', `INT. ROOM ${i + 1} - DAY`], ['action', 'Jory waits.']]).flat(), ['scene', 'INT. ROOM 11 - DAY'], ['character', 'JORY'], ['dialogue', 'Eight.'], ['scene', 'EXT. QUAY - NIGHT'],
  ['action', 'The harbour lights go out one by one along the whole length of the mole, and the gulls settle on the bollards, and nobody at all is left to count the boats except Jory, who counts them twice and then a third time because the number will not come right however the tally is kept on the glass.']];
const docOf = (id, rows) => {
  const scenes = [];
  rows.forEach(([t, text], i) => { const el = { id: `${id}-${i}`, t, text }; if (t === 'scene' || !scenes.length) scenes.push({ id: el.id, heading: el, body: [] }); else scenes[scenes.length - 1].body.push(el); });
  return { v: 1, scenes };
};

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const until = (cond, label, timeout = 20000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
  const unreached = []; const shut = [];
  const mouse = async (x, y) => { await app.mouseMove(x, y); await app.mouseDown(x, y); await app.mouseUp(x, y); };
  const at = (sel) => ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return r.width ? { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) } : null; })()`);
  const press = async (sel, wait = 400) => { const p = await at(sel); if (!p) { unreached.push(sel); return false; } await mouse(p.x, p.y); await sleep(wait); return true; };
  const hover = async (sel) => { const p = await at(sel); if (!p) { unreached.push(sel); return false; } await app.mouseMove(p.x, p.y); await sleep(300); return true; };
  const type = async (text) => { await app.cdp('Input.insertText', { text }); await sleep(350); };
  const escape = async () => { for (const t of ['keyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type: t, key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 }); await sleep(500); };
  const frame = async (name) => { if (!FRAMES) return; const shot = await app.cdp('Page.captureScreenshot', { format: 'png' }); const data = shot.data ?? shot.result?.data; fs.mkdirSync(FRAMES, { recursive: true }); fs.writeFileSync(path.join(FRAMES, `${name}.png`), Buffer.from(data, 'base64')); };

  const stored = (id) => ev(`(() => { const e = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === ${J(id)}); return e && e.script ? { lines: e.script.scenes.flatMap((s) => [s.heading, ...s.body]).map((x) => x.text), text: e.text, script: JSON.stringify(e.script) } : null; })()`);
  const all = async (ids) => { const out = []; for (const id of ids) out.push(await stored(id)); return out; };
  const linesOf = (v) => v.map((x) => x && x.lines);
  const sheetWords = () => ev("[...document.querySelectorAll('.script-sheet .script-el')].map((e) => e.textContent)");
  const boxes = () => ev("[...document.querySelectorAll('.script-sheet .script-el')].map((e) => { const r = e.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)]; })");
  // the underlines, whichever of the two names holds them (a dark page's are the pale ones, Dec 24). The reader this succeeds, verbatim:
  //   const lit = () => ev("[...((window.CSS && CSS.highlights && CSS.highlights.get('wz-rename')) || [])].map((r) => r.toString())");
  const lit = () => ev("['wz-rename', 'wz-rename-pale'].flatMap((n) => [...((window.CSS && CSS.highlights && CSS.highlights.get(n)) || [])].map((r) => r.toString()))");
  const panel = () => ev(`(() => { const p = document.querySelector('[data-rename]'); if (!p) return null; const q = (s) => p.querySelector(s); const txt = (s) => (q(s) ? q(s).textContent.trim() : null);
    return { old: q('[data-rename-old]')?.value, next: q('[data-rename-new]')?.value, focused: document.activeElement === q('[data-rename-new]'), count: txt('[data-rename-count]'), go: txt('[data-rename-go]'), note: txt('.wz-rn-note'),
      rows: [...p.querySelectorAll('[data-rename-place]')].map((r) => ({ scene: r.querySelector('.wz-rn-scene').textContent, line: r.querySelector('.wz-rn-line').textContent, on: r.querySelector('input').checked, was: [...r.querySelectorAll('.wz-rn-was')].map((e) => e.textContent), now: [...r.querySelectorAll('.wz-rn-now')].map((e) => e.textContent) })) }; })()`);
  const onScreen = (sel) => ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return false; const r = e.getBoundingClientRect(); if (!(r.width > 0 && r.left >= 0 && r.top >= 0 && r.right <= innerWidth && r.bottom <= innerHeight)) return [Math.round(r.left), Math.round(r.top), Math.round(r.right), Math.round(r.bottom), innerWidth, innerHeight]; const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !!hit && (hit === e || e.contains(hit)); })()`);
  const said = () => ev("(() => { const d = document.querySelector('[data-renamed]'); return { done: d ? [d.querySelector('b').textContent, d.querySelector('span').textContent] : null, said: document.querySelector('[data-rename-said]')?.textContent || null, characters: [...document.querySelectorAll('[data-names-head=\"characters\"] [data-name-row]')].map((r) => r.getAttribute('data-name-row')), made: [...document.querySelectorAll('[data-name-row][data-made]')].map((r) => r.getAttribute('data-name-row')) }; })()");
  const door = () => ev("(() => { const g = document.querySelector('.wz-sliver-grip'); const r = g && g.getBoundingClientRect(); return r && r.width > 0 && getComputedStyle(g).visibility !== 'hidden' ? '.wz-sliver-grip' : '.nomad-door[data-side=\"left\"]'; })()");
  const namesTab = async () => { if (await ev("document.querySelector('.wz-sliver')?.getAttribute('data-open') !== 'true'")) await press(await door(), 900); await press('#wz-sliver-tab-names', 800); };
  const openRename = async (name) => { await hover(`[data-name-row="${name}"] .wz-name`); return press(`[data-name-row="${name}"] [data-mark="rename"]`, 600); };
  const untick = async (words) => { const i = await ev(`[...document.querySelectorAll('.wz-rn-list li')].findIndex((li) => li.textContent.includes(${J(words)}))`); return press(`.wz-rn-list li:nth-child(${i + 1}) input`); };

  const fresh = async () => {
    await ev('window.__was = 1; null');
    await app.reload();
    return until("!window.__was && document.readyState === 'complete' && typeof window.wrizoCreateJournalPage === 'function' && !!localStorage.getItem('wz.owner')", 'a new document, signed in', 45000);
  };
  let n = 0;
  const open = async ({ theme = 'machina', width = 2560, height = 1250, secs = [S1, S2, S3] } = {}) => {
    const tag = `${Date.now().toString(36)}-${++n}`;
    await app.emulateDpr(1, width, height);
    await ev("location.hash = '#/'; null"); await sleep(400);
    await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); localStorage.setItem('wrizo-theme-prefs', ${J(J({ voice: 'serif', page: 'dark', fade: 'on' }))}); localStorage.setItem('wrizo-theme', ${J(theme)}); ${theme === 'nomad' ? "localStorage.setItem('wrizo-nomad', '1');" : ''} null`);
    await fresh();
    const ids = secs.map((_, k) => `rn-${tag}-${k}`);
    await ev(`(() => { const W = window; const p = W.wrizoCreateProject('The Ninth Boat ${tag}');
      ${secs.map((r, k) => `W.wrizoCreateJournalPage({ id: ${J(ids[k])}, text: ${J(textOf(r))}, pageType: 'script', projectId: p.id, origin: 'project', source: 'page', orderIndex: ${k}, createdAt: '2026-04-01T00:00:0${k}.000Z' }); W.wrizoPatchEntry(${J(ids[k])}, { script: ${J(docOf(ids[k], r))} });`).join('\n')}
      W.wrizoFlushNow(); return null; })()`);
    await ev(`history.replaceState(null, '', '/?reorg=1${theme === 'nomad' ? '&nomad=1' : ''}#/page/${ids[0]}'); null`);
    await fresh();
    if (!(await until("!!document.querySelector('.script-sheet .script-el') && !!document.querySelector('.wz-sliver-grip, .nomad-door') && !document.querySelector('.wz-splash')", 'the script page', 60000))) shut.push(`${theme} ${width}`);
    await sleep(1500);
    return ids;
  };

  // ---- RN1 to RN8, Machina ----
  const ids = await open();
  const before = await all(ids);
  const words0 = await sheetWords();
  await namesTab();
  await hover('[data-name-row="JORY"] .wz-name');
  const m1 = await ev("[...document.querySelectorAll('[data-name-row=\"JORY\"] [data-mark]')].filter((m) => getComputedStyle(m).visibility !== 'hidden' && m.getClientRects().length).map((m) => [m.dataset.mark, m.getAttribute('aria-label')])");
  const m2 = await ev("!!document.querySelector('[data-name-row=\"QUAY\"] [data-mark=\"rename\"]')");
  ok('RN1 a row under the pointer has the Rename Everywhere mark, a character\'s and a location\'s', m1.some((m) => m[0] === 'rename' && m[1] === 'Rename Everywhere') && m2, { m1, m2 });
  const boxes0 = await boxes();
  await openRename('JORY');
  const p0 = await panel();
  ok('RN2 the panel: the old name, an empty new name with the caret, "7 Places · 7 Ticked", every place with its scene, no Rename button yet, nothing written',
    before.every(Boolean) && !!p0 && p0.old === 'JORY' && p0.next === '' && p0.focused && p0.count === '7 Places · 7 Ticked' && p0.go === null && J(p0.rows.map((r) => r.scene)) === J(['SC 1', 'SC 1', 'SC 1', 'SC 1', 'SC 2', 'SC 2', 'SC 3']) && p0.rows.every((r) => r.on && !r.was.length) && J(await all(ids)) === J(before), p0);
  await type('Jonah');
  const p1 = await panel();
  ok('RN3 typed: each line strikes the old word and underlines the new, "Rename 7" and the note; nothing written',
    !!p1 && p1.go === 'Rename 7' && p1.note === 'Nothing changes until you press Rename.' && J(p1.rows[0].was) === J(['JORY']) && J(p1.rows[0].now) === J(['JONAH']) && J(p1.rows[1].now) === J(['Jonah']) && p1.rows.every((r) => r.was.length === 1 && r.now.length === 1) && J(await all(ids)) === J(before), p1);
  const l1 = await lit();
  ok('RN4 the open page\'s places are underlined, its words and boxes untouched', J(l1) === J(['JORY', 'Jory', 'JORY', 'Jory']) && J(await sheetWords()) === J(words0) && J(await boxes()) === J(boxes0), { l1 });
  await frame('rename-machina-2560');
  // the menu closed over an open panel leaves no line on her page, and opened again the panel and its lines are as she left them
  const shutMenu = async () => { await press(await door(), 900); return ev("document.querySelector('.wz-sliver')?.getAttribute('data-open') !== 'true'"); };
  const closed = await shutMenu(); const litClosed = await lit();
  await press(await door(), 900);
  const litAgain = await lit(); const still = await panel();
  ok('RN4b closed, the menu takes the underlines with it; opened again, the panel and its lines are back', closed && litClosed.length === 0 && litAgain.length === 4 && !!still && still.next === 'Jonah', { closed, litClosed, litAgain, still: still && still.next });
  const rules = await ev("[...document.styleSheets].flatMap((s) => { try { return [...s.cssRules]; } catch { return []; } }).map((r) => r.selectorText || '').filter((s) => s.includes('wz-rename'))");
  const under = (n) => ev(`[...((window.CSS && CSS.highlights && CSS.highlights.get(${J(n)})) || [])].map((r) => r.toString())`);
  const tone0 = await ev("document.documentElement.getAttribute('data-page')");
  const turn = async (tone) => { await ev(`document.documentElement.setAttribute('data-page', ${J(tone)}); null`); await sleep(300); return { deep: await under('wz-rename'), pale: await under('wz-rename-pale') }; };
  const dark = await turn('dark'); const light = await turn('light');
  await ev(`document.documentElement.${tone0 === null ? "removeAttribute('data-page')" : `setAttribute('data-page', ${J(tone0)})`}; null`); await sleep(300);
  ok('RN4c two names, each bare; her page turned dark, the underlines go under the pale one, and back', J([...rules].sort()) === J(['::highlight(wz-rename)', '::highlight(wz-rename-pale)']) && dark.deep.length === 0 && J(dark.pale) === J(l1) && J(light.deep) === J(l1) && light.pale.length === 0, { rules, tone0, dark, light });
  await untick('Count again');
  const p2 = await panel();
  const l2 = await lit();
  ok('RN5 an unticked place leaves the count, the button and the page\'s underline', !!p2 && p2.count === '7 Places · 6 Ticked' && p2.go === 'Rename 6' && l2.length === 3 && p2.rows[3].on === false && !p2.rows[3].was.length, { p2: p2 && [p2.count, p2.go, p2.rows[3]], l2 });
  await escape();
  const menuOpen = await ev("document.querySelector('.wz-sliver')?.getAttribute('data-open') === 'true' && !!document.querySelector('[data-name-row]')");
  ok('RN6 Escape closes the panel only; nothing written, no underline left', (await panel()) === null && menuOpen && J(await all(ids)) === J(before) && (await lit()).length === 0, { menuOpen, lit: await lit() });
  await openRename('JORY');
  await type('Jonah');
  await untick('Count again');
  await press('[data-rename-go]', 1200);
  const after = await all(ids);
  const s1 = await said();
  const words1 = await sheetWords();
  ok('RN7 Rename writes every ticked place in all three Sections, the page shows them, and the tab says what changed',
    J(linesOf(after)) === J(AFTER) && J(words1) === J(AFTER[0]) && J(s1.done) === J(['JORY is now JONAH', '6 places in this script. 1 left as it was.']) && s1.characters.includes('JONAH') && !s1.characters.includes('JORY') && J(s1.made) === J(['JONAH']) && (await lit()).length === 0 && (await panel()) === null,
    { got: linesOf(after), words1, s1 });
  await frame('renamed-machina-2560');
  await press('[data-rename-undo]', 1200);
  const back = await all(ids);
  const s2 = await said();
  ok('RN8 one Undo puts every place back, byte for byte', J(back) === J(before) && J(await sheetWords()) === J(words0) && s2.said === 'Put back.' && s2.done === null && s2.characters.includes('JORY'), { got: linesOf(back), s2, same: before.map((b, i) => [b.text === back[i]?.text, b.script === back[i]?.script]) });

  // ---- RN9, a location ----
  await openRename('QUAY');
  await type('Pier');
  const p3 = await panel();
  await press('[data-rename-go]', 1200);
  const moved = await stored(ids[1]);
  await press('[data-rename-undo]', 1200);
  ok('RN9 a location renames in its headings, and goes back', !!p3 && p3.count === '1 Place · 1 Ticked' && !!moved && moved.lines[0] === 'EXT. PIER - NIGHT' && J(await all(ids)) === J(before), { p3: p3 && p3.count, moved: moved && moved.lines });

  // ---- RN10, a long list on a small window ----
  const longIds = await open({ width: 1366, height: 768, secs: [LONG] });
  await namesTab();
  await openRename('JORY');
  await type('Jonah');
  const p4 = await panel();
  const g1 = await onScreen('[data-rename-go]');
  const c1 = await onScreen('[data-rename-cancel]');
  await frame('rename-machina-1366');
  await press('[data-rename-go]', 1200);
  const long1 = await stored(longIds[0]);
  ok('RN10 with a long list at 1366×768, Rename and Cancel stand on screen and can be pressed', !!p4 && p4.rows.length === 28 && g1 === true && c1 === true && !!long1 && long1.lines.filter((l) => /jory/i.test(l)).length === 0, { rows: p4 && p4.rows.length, g1, c1 });
  await frame('renamed-machina-1366');

  // ---- RN12, the list's look (Fable, Dec 23) ----
  const look = () => ev(`(() => { const rows = [...document.querySelectorAll('[data-rename-place]')]; if (!rows.length) return null; const lines = rows.map((r) => r.querySelector('.wz-rn-line')); const last = lines[lines.length - 1]; const word = last.querySelector('b, u, s'); const box = last.getBoundingClientRect(); const w = word && word.getBoundingClientRect(); const tick = rows[0].querySelector('input').getBoundingClientRect();
    return { rows: rows.length, lefts: [...new Set(lines.map((l) => Math.round(l.getBoundingClientRect().left)))], scenes: [rows[0].querySelector('.wz-rn-scene').textContent, rows[rows.length - 1].querySelector('.wz-rn-scene').textContent], tall: Math.max(...lines.map((l) => Math.round(l.getBoundingClientRect().height / parseFloat(getComputedStyle(l).lineHeight)))), starts: last.textContent.slice(0, 1), inView: !!w && w.top >= box.top - 1 && w.bottom <= box.bottom + 1, tick: [Math.round(tick.width), Math.round(tick.height)] }; })()`);
  await open({ secs: [MANY] });
  await namesTab();
  await openRename('JORY');
  const k1 = await look();
  await type('Jonah');
  const k2 = await look();
  await frame('rename-long-machina-2560');
  ok('RN12 the scene numbers in one column to "SC 12", ticks 18 px square, a long line two lines at most with the name in view', !!k1 && !!k2 && [k1, k2].every((k) => k.rows === 12 && k.lefts.length === 1 && J(k.scenes) === J(['SC 1', 'SC 12']) && k.tall <= 2 && k.starts === '…' && k.inView && J(k.tick) === J([18, 18])), { k1, k2 });

  // ---- RN11, the other three themes ----
  const themed = [];
  for (const theme of ['plateau', 'flux', 'nomad']) {
    const t = await open({ theme });
    const data = await ev("document.documentElement.getAttribute('data-theme')");
    const was = await all(t);
    await namesTab();
    await openRename('JORY');
    await type('Jonah');
    const p = await panel();
    const go = await onScreen('[data-rename-go]');
    const field = theme === 'nomad' ? await ev("(() => { const f = document.querySelector('[data-rename-new]'); f.focus(); const note = document.querySelector('.wz-rn-note').getBoundingClientRect(); const foot = document.querySelector('.wz-rn-foot').getBoundingClientRect(); return { ring: getComputedStyle(f).outlineStyle, under: Math.round(foot.bottom - note.bottom), words: parseFloat(getComputedStyle(document.querySelector('.wz-rn-line')).fontSize), field: parseFloat(getComputedStyle(f).fontSize) }; })()") : null;
    await frame(`rename-${theme}-2560`);
    await press('[data-rename-go]', 1200);
    const done = (await said()).done;
    const changed = J(linesOf(await all(t))) !== J(linesOf(was));
    await frame(`renamed-${theme}-2560`);
    await press('[data-rename-undo]', 1200);
    const restored = J(await all(t)) === J(was);
    themed.push({ theme, data, count: p && p.count, go, done: done && done[1], changed, restored, field });
  }
  ok('RN11 Arbor, Flux and Nomad the same', themed.every((t) => t.data === t.theme && t.count === '7 Places · 7 Ticked' && t.go === true && t.done === '7 places in this script.' && t.changed && t.restored && (t.theme !== 'nomad' || (t.field.ring === 'none' && t.field.under >= 26 && t.field.words >= 15 && t.field.field >= 15))), themed);

  ok('RN0 every page opened and every control was reached by a real pointer', unreached.length === 0 && shut.length === 0, { unreached: unreached.slice(0, 8), shut });
}, { label: 'script-rename' });

let fails = 0;
for (const c of checks) { if (!c.pass) fails += 1; console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  [${c.detail.slice(0, 1800)}]`}`); }
const missing = NAMES.length - checks.length;
console.log(fails === 0 && !missing ? `\nSCRIPT-RENAME VERIFY: PASS (${checks.length} checks)` : `\nSCRIPT-RENAME VERIFY: FAIL - ${fails + missing}/${NAMES.length} failed`);
process.exit(fails === 0 && !missing ? 0 : 1);
