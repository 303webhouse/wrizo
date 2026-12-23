// SCRIPT, A SCREENPLAY'S STRUCTURE TAB (Fable, Dec 23; the Wrizors' menus-r2 02 and 02b). A script of two Sections: Act One with two scenes, Act Two with one.
//   SS1  the tab says Structure, and every line of it: the empty state, its doors and the add row; no "Plan", no "Section"
//   SS2  its head is the Structure's name with Presets at the right, and no Board's box; Presets stands nowhere else
//   SS3  Three-Act: each act says its scenes by its name or place, "2 Scenes", "1 Scene", "No Scenes Yet"
//   SS4  the beats are numbered on through the acts, and her words stand under a beat
//   SS5  no "no Section" mark, no count at the foot, and only an act offers to be opened as an act
//   SS6  the count follows the script: a new scene in Act Two reads "2 Scenes"
//   SS7  "From My Acts" speaks of acts and makes a row for each, with its count
//   SS8  a prose Page's Plan tab is as it was
//   SS9  Arbor, Flux, Nomad and 1366×768: every act's count stands on screen
//   SS0  every page opened and every control was reached by a real pointer
// Run: node scripts/harness/script-structure-dec23.mjs (from apps/desktop, after pnpm build:web)
import fs from 'node:fs';
import path from 'node:path';

Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const J = (v) => JSON.stringify(v);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const NAMES = ['SS1', 'SS2', 'SS3', 'SS4', 'SS5', 'SS6', 'SS7', 'SS8', 'SS9', 'SS0'];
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
  const press = async (sel, wait = 600) => { const p = await at(sel); if (!p) { unreached.push(sel); return false; } await app.mouseMove(p.x, p.y); await sleep(350); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(wait); return true; };
  const frame = async (name) => { if (!FRAMES) return; const shot = await app.cdp('Page.captureScreenshot', { format: 'png' }); const data = shot.data ?? shot.result?.data; fs.mkdirSync(FRAMES, { recursive: true }); fs.writeFileSync(path.join(FRAMES, `${name}.png`), Buffer.from(data, 'base64')); };
  const door = () => ev("(() => { const g = document.querySelector('.wz-tutor-grip'); const r = g && g.getBoundingClientRect(); return r && r.width > 0 && getComputedStyle(g).visibility !== 'hidden' ? '.wz-tutor-grip' : '.nomad-door[data-side=\"right\"]'; })()");
  const planTab = async () => {
    if (await ev("document.querySelector('.wz-tutor-panel')?.getAttribute('data-open') !== 'true'")) await press(await door(), 900);
    await press('#wz-tutor-tab-plan', 900);
  };
  const tab = () => ev(`(() => { const p = document.querySelector('[data-back-plan]'); if (!p) return null; const seen = (e) => !!e && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden'; const txt = (s) => p.querySelector(s)?.textContent.trim() ?? null;
    return { word: document.querySelector('#wz-tutor-tab-plan')?.textContent.trim(), text: (p.innerText || '').replace(/\\s+/g, ' ').trim(), head: txt('[data-plan-empty-head]'), line: txt('[data-plan-empty-line]'), doors: [...p.querySelectorAll('[data-plan-empty-type], [data-plan-empty-preset], [data-plan-empty-sections]')].map((b) => b.textContent.replace('+', '').trim()), add: p.querySelector('[data-plan-add]')?.placeholder,
      headName: txt('[data-plan-head] [data-plan-board-name]'), headPresets: !!p.querySelector('[data-plan-head] [data-plan-presets]'), presets: p.querySelectorAll('[data-plan-presets]').length, box: !!p.querySelector('.wz-plan-board'),
      rows: [...p.querySelectorAll('[data-plan-row]')].filter(seen).map((li) => ({ act: li.hasAttribute('data-act'), num: li.querySelector('.wz-back-plan-num')?.textContent ?? '', name: li.querySelector('[data-plan-name]')?.value ?? li.querySelector('[data-plan-name]')?.textContent, scenes: li.querySelector('[data-plan-scenes]')?.textContent ?? '', words: li.querySelector('[data-plan-words]')?.textContent ?? '', door: li.querySelector('[data-plan-part]')?.textContent.trim() ?? '' })),
      nosec: p.querySelectorAll('[data-plan-nosec]').length, count: txt('[data-plan-count]') }; })()`);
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
  const threeAct = async () => { await press('[data-back-plan] [data-plan-presets]', 700); await press('[data-back-plan] [data-plan-preset="three"]', 1500); };

  const ids = await open();
  await planTab();
  const e = await tab();
  ok('SS1 the tab says Structure in every line: the empty state, its doors and the add row', !!e && e.word === 'Structure' && e.head === 'This Page has no Structure yet.' && e.line === 'A Structure is what you mean to write. Scenes are what you have written.' && J(e.doors) === J(['Type the First Row', 'From a Preset', 'From My Acts']) && e.add === 'Type a row' && !/\bplan\b|section/i.test(e.text), e);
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
  ok('SS5 no "no Section" mark, no count at the foot, and only an act offers to be opened', !!w && w.rows.filter((r) => r.act).length === 3 && w.rows.filter((r) => !r.act).length > 5 && w.nosec === 0 && w.count === null && w.rows.filter((r) => r.act).every((r) => r.door === '→ Act') && w.rows.filter((r) => !r.act).every((r) => r.door === ''), w && { nosec: w.nosec, count: w.count, doors: w.rows.map((r) => [r.act, r.door]) });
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
  ok('SS7 "From My Acts" speaks of acts and makes a row for each', !!dialog && /A Structure From My Acts/i.test(dialog) && /YOUR 2 ACTS/i.test(dialog) && !/section|\bplan\b/i.test(dialog) && make && !!made && made.rows.map((r) => r.name).join(',') === 'Act One,Act Two', { dialog: dialog && dialog.slice(0, 300), rows: made?.rows.map((r) => [r.name, r.scenes]) });

  await open({ prose: true });
  await planTab();
  const p0 = await tab();
  await threeAct();
  const p1 = await tab();
  ok('SS8 a prose Page\'s Plan tab is as it was', !!p0 && p0.word === 'Plan' && p0.head === 'This Page has no Plan yet.' && p0.doors[2] === 'From My Sections' && !!p1 && p1.nosec > 0 && /rows have Sections/.test(p1.count || '') && p1.rows.every((r) => !r.act && !r.scenes) && p1.headName === null, p1 && { p0: [p0.word, p0.head, p0.doors], nosec: p1.nosec, count: p1.count });

  const themed = [];
  for (const [theme, width, height] of [['plateau', 2560, 1250], ['flux', 2560, 1250], ['nomad', 2560, 1250], ['machina', 1366, 768]]) {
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
    themed.push({ theme, width, data, acts: acts(t2), seen, cut, beats: open9, headCut });
  }
  ok('SS9 Arbor, Flux, Nomad and 1366×768: every act\'s count stands on screen', themed.every((x) => x.data === x.theme && J(x.acts) === J([['Act One', '2 Scenes'], ['Act Two', '1 Scene'], ['Act Three', 'No Scenes Yet']]) && x.seen && x.cut.length === 0 && x.beats > 5 && !x.headCut), themed);

  ok('SS0 every page opened and every control was reached by a real pointer', unreached.length === 0 && shut.length === 0, { unreached: unreached.slice(0, 8), shut });
}, { label: 'script-structure' });

let fails = 0;
for (const c of checks) { if (!c.pass) fails += 1; console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  [${c.detail.slice(0, 1200)}]`}`); }
const missing = NAMES.length - checks.length;
console.log(fails === 0 && !missing ? `\nSCRIPT-STRUCTURE VERIFY: PASS (${checks.length} checks)` : `\nSCRIPT-STRUCTURE VERIFY: FAIL - ${fails + missing}/${NAMES.length} failed`);
process.exit(fails === 0 && !missing ? 0 : 1);
