// EXPORT: IMPORT A DRAFT OPENS A SCREENPLAY, ON SCREEN (Fable's next-wave-5-brief-dec24.md). Her file goes in by the screen's own input; the window says what it will make; one press makes it, one takes it back.
//   G1  script.fountain from her Project: the file, what stays behind counted, two speaking at once said, "A new Doc", scenes, pages, who speaks most; nothing written before the press
//   G2  one press makes a screenplay Doc with its Title Page and one script Section, each line its own kind
//   G3  Open goes to the script's own editor, her lines on the sheet
//   GN  her Names tab is full the moment it opens: who speaks, from her own lines
//   G4  Undo takes all of it back
//   G5  into a screenplay she chose: "Into" it, its Title Page kept (and said so), the new Section after hers
//   G6  a Final Draft file with two acts: a row for each, "Make 2 Sections"
//   G7  a .fdx that is another XML: one plain line, nothing made
//   G8  Escape closes the window; the screen is as it was
//   G9  the four looks, night and day, at 2560, 1920 and 1366: the whole foot on screen
//   GS  in Nomad the window is as tall as what it holds, and its plates are square and of one tone
//   G0  every page and control was reached
//   (Fable, Dec 27, 12:16 am: Import is the Export window's sister, one window over her page, the size of Export's; the app says Page. G1, G5, G8, G9 and GS have successors.)
// Run: node scripts/harness/import-script-live-dec24.mjs (from apps/desktop, after pnpm build:web)
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const J = (v) => JSON.stringify(v);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const HERE = path.dirname(fileURLToPath(import.meta.url));
const fix = (name) => path.join(HERE, 'fixtures', 'import', name);
const NAMES = ['G1', 'G2', 'G3', 'GN', 'G4', 'G5', 'G6', 'G7', 'G8', 'G9', 'GS', 'G0'];
const checks = [];
const ok = (name, pass, detail = '') => { const c = { name, pass: !!pass, detail: typeof detail === 'string' ? detail : J(detail) }; checks.push(c); console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : '  :: ' + c.detail.slice(0, 900)}`); };
const FRAMES = process.env.WS_FRAMES || (process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'frames') : '');
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'wz-import-script-'));
const acts = path.join(TMP, 'two-acts.fdx');
const para = (type, text) => `<Paragraph Type="${type}"><Text>${text}</Text></Paragraph>`;
fs.writeFileSync(acts, `<?xml version="1.0" encoding="UTF-8" standalone="no" ?>\n<FinalDraft DocumentType="Script" Template="No" Version="5"><Content>${[
  para('New Act', 'ACT ONE'), para('Scene Heading', 'INT. NET LOFT - DAY'), para('Action', 'Nets hang from the beams.'), para('Character', 'JORY'), para('Dialogue', 'Every knot by hand.'),
  para('New Act', 'ACT TWO'), para('Scene Heading', 'EXT. SLIPWAY - NIGHT'), para('Action', 'The tide is in.'),
].join('')}</Content></FinalDraft>\n`);
const other = path.join(TMP, 'other.fdx');
fs.writeFileSync(other, '<?xml version="1.0"?><html><body>Not a script.</body></html>');

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const until = (cond, label, timeout = 20000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
  const unreached = [];
  const at = (sel) => ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return r.width ? { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) } : null; })()`);
  const over = (sel, p) => ev(`(() => { const e = document.querySelector(${J(sel)}), h = document.elementFromPoint(${p.x}, ${p.y}); return !e || !h ? 'nothing' : h === e || e.contains(h) ? '' : h.tagName + '.' + String(h.className).slice(0, 60); })()`);
  const press = async (sel, wait = 600) => { let p = null, top = ''; for (let i = 0; i < 25; i += 1) { p = await at(sel); top = p ? await over(sel, p) : 'absent'; if (!top) break; await sleep(200); } if (!p) { unreached.push(`${sel}: absent`); return false; } if (top) unreached.push(`${sel}: under ${top}`); await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(wait); return true; };
  const frame = async (name) => { if (!FRAMES) return; const shot = await app.cdp('Page.captureScreenshot', { format: 'png' }); const data = shot.data ?? shot.result?.data; fs.mkdirSync(FRAMES, { recursive: true }); fs.writeFileSync(path.join(FRAMES, `${name}.png`), Buffer.from(data, 'base64')); };
  const give = async (file) => {
    const doc = await app.cdp('DOM.getDocument', { depth: -1 });
    const node = await app.cdp('DOM.querySelector', { nodeId: doc.root?.nodeId ?? doc.result.root.nodeId, selector: '[data-import-file-input]' });
    const nodeId = node.nodeId ?? node.result?.nodeId;
    if (!nodeId) { unreached.push('the input'); return; }
    await app.cdp('DOM.setFileInputFiles', { nodeId, files: [file] });
  };
  const store = () => ev(`(() => { window.wrizoFlushNow(); const read = (k) => { try { return JSON.parse(localStorage.getItem(k) || '[]'); } catch { return []; } }; return { entries: read('writer-studio-journal-entries'), projects: read('writer-studio-projects') }; })()`);
  const liveRows = (s) => s.entries.filter((e) => !e.deletedAt);
  const livingProjects = (s) => s.projects.filter((p) => !p.deletedAt);
  const inProject = (s, id) => liveRows(s).filter((e) => e.projectId === id).sort((a, b) => (a.orderIndex ?? 1e9) - (b.orderIndex ?? 1e9) || a.createdAt.localeCompare(b.createdAt));
  const scriptLines = (e) => (e?.script?.scenes ?? []).flatMap((s) => [s.heading, ...s.body]).map((l) => [l.t, l.text]);
  const planReady = async (label) => (await until("!!document.querySelector('[data-file-go], [data-file-refused]')", label, 30000)) || (unreached.push(label), false);
  // SUPERSEDED (EXPORT, Dec 27; Fable, 2:50: the new Page's name is a field, so the line is read with what stands in it). The reader, as it stood in the line below:
  //>   where: t('[data-file-where]')[0] ?? null,
  const readPlan = () => ev(`(() => { const w = document.querySelector('[data-import-file]'); if (!w) return null; const t = (s) => [...w.querySelectorAll(s)].map((e) => e.textContent.replace(/\\s+/g, ' ').trim());
    const rows = (s) => [...w.querySelectorAll(s)].map((l) => [l.querySelector('span')?.textContent, l.querySelector('i')?.textContent]);
    return { yours: t('[data-file-yours] li'), behind: t('[data-file-behind] li'), where: (() => { const e = w.querySelector('[data-file-where]'); return e ? (e.textContent + (e.querySelector('[data-import-name]')?.value ?? '')).replace(/\\s+/g, ' ').trim() : null; })(), counts: t('[data-script-counts] li'), sections: rows('[data-file-sections] li'), speaks: rows('[data-script-speakers] li'),
      dual: t('[data-file-dual]')[0] ?? null, go: t('[data-file-go]')[0] ?? null, refused: w.querySelector('[data-file-refused]')?.dataset.fileRefused ?? null, refusedSays: t('[data-file-refused]')[0] ?? null }; })()`);
  // SUPERSEDED (Fable, Dec 27: the Import window has no foot of its own; the dark button stands under her page). As it stood:
  //> const feet = () => ev("(() => { const w = document.querySelector('[data-import-file] .wz-export'), f = w?.querySelector('.wz-folder-foot'), go = w?.querySelector('[data-file-go]'); if (!w || !f || !go) return null; const a = w.getBoundingClientRect(), b = f.getBoundingClientRect(), g = go.getBoundingClientRect(); return { on: b.bottom <= innerHeight + 1 && b.bottom <= a.bottom + 1 && g.right <= innerWidth + 1 && g.width > 0 && a.top >= -1, window: [Math.round(a.top), Math.round(a.bottom)], foot: Math.round(b.bottom) }; })()");
  const feet = () => ev("(() => { const w = document.querySelector('[data-import-window] .wz-export'), go = w?.querySelector('[data-file-go]'); if (!w || !go) return null; const a = w.getBoundingClientRect(), g = go.getBoundingClientRect(); return { on: g.bottom <= innerHeight + 1 && g.bottom <= a.bottom + 1 && g.right <= a.right + 1 && g.width > 0 && a.top >= -1, window: [Math.round(a.top), Math.round(a.bottom)], foot: Math.round(g.bottom) }; })()");
  const close = async () => { if (await ev("!!document.querySelector('[data-file-close]')")) await press('[data-file-close]', 500); };
  // her two Projects: the one the app keeps single pages in (a new Doc goes there), and a screenplay of hers with its Title Page and a Section
  const boot = async (theme = 'machina') => {
    await app.goto('/');
    await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-theme','${theme}'); ${theme === 'nomad' ? "localStorage.setItem('wrizo-nomad','1');" : ''} null`);
    await ev('window.__was = 1; null');
    await app.reload();
    await until("!window.__was && typeof window.wrizoCreateJournalPage === 'function' && !!localStorage.getItem('wz.owner')", 'a new document, signed in', 45000);
    const ids = await ev(`(() => { const W = window; const d = W.wrizoCreateDrawer('Harbor Plays'); const now = '2026-05-01T00:00:00.000Z';
      W.wrizoApplyRemoteProject({ id: 'auto-set-' + d.id, title: 'Harbor Plays', type: 'creative', storyPlanId: null, drawerId: d.id, createdAt: now, updatedAt: now });
      const p = W.wrizoCreateBinder('Tide Play', 'screenplay', d.id);
      W.wrizoCreateJournalPage({ id: 'tp-title', text: 'Her own title page.', projectId: p.id, origin: 'project', source: 'page', pageType: 'manuscript', orderIndex: 0, createdAt: now });
      W.wrizoPatchEntry('tp-title', { pageSettings: { template: 'title', name: 'Title Page', margins: 'normal', lineSpacing: 1.5, pageNumbers: false, headers: '', footers: '' } });
      W.wrizoCreateJournalPage({ id: 'tp-one', text: 'INT. OLD ROOM - DAY', script: { v: 1, scenes: [{ id: 'o1', heading: { id: 'o1', t: 'scene', text: 'INT. OLD ROOM - DAY' }, body: [] }] }, projectId: p.id, origin: 'project', source: 'page', pageType: 'script', orderIndex: 1, createdAt: now });
      W.wrizoCreateJournalPage({ id: 'here', text: 'Salt on his coat.', createdAt: new Date().toISOString(), origin: 'loose', source: 'page', pageType: 'manuscript' }); W.wrizoFlushNow(); return { drawer: d.id, auto: 'auto-set-' + d.id, play: p.id }; })()`);
    await ev("location.hash = '#/'; null");
    await sleep(600);
    return ids;
  };
  // SUPERSEDED (Fable, Dec 27: the old address opens the window over where she is). As it stood:
  //> const screen = async (projectId) => { await ev("location.hash = '#/'; null"); await sleep(300); await ev(`location.hash = '#/project/${projectId}/import'; null`); if (!(await until("!!document.querySelector('[data-import-open]')", 'the screen', 10000))) unreached.push('screen'); await sleep(300); };
  const screen = async (projectId) => { await close(); await ev("location.hash = '#/'; null"); await sleep(300); await ev(`location.hash = '#/project/${projectId}/import'; null`); if (!(await until("!!document.querySelector('[data-import-window] [data-import-open]')", 'the window', 10000))) unreached.push('window'); await sleep(300); };
  const makeNow = async (label) => { await press('[data-file-go]', 200); if (!(await until("!!document.querySelector('[data-file-done]')", label, 40000))) unreached.push(label); await sleep(400); };
  const newProjects = (after, before) => livingProjects(after).filter((p) => !before.projects.some((b) => b.id === p.id));

  await app.emulateDpr(1, 2560, 1250);
  let ids = await boot();
  await ev("window.machina2Clock?.('23:00'); null");
  await screen(ids.auto);

  // G1
  const before = await store();
  await give(fix('script.fountain'));
  await planReady('fountain plan');
  await sleep(500);
  const plan = await readPlan();
  const unchanged = await store();
  await frame('script-plan-fountain-machina-night-2560');
  const yours = (plan?.yours ?? []).join(' | ');
  ok('G1 her file, what stays behind counted, two at once said, where, the counts and who speaks most; nothing written',
    !!plan && /script\.fountain/.test(yours) && /a title page/.test(yours) && J(plan.behind) === J(['1 note in the margins', '3 scene numbers', 'the italics of 1 line of song', 'the centering of 1 line'])
    // SUPERSEDED (Fable, Dec 27, 12:59 am: the app says Page). As it stood:
    //> && plan.where === 'A new Doc: The Quay' && J(plan.counts) === J(['3 scenes', '1 page']) && J(plan.speaks) === J([['MAREN', '3'], ['JORY', '3']]) && /^One place where two speak at once/.test(plan.dual ?? '')
    && plan.where === 'A new Page: The Quay' && J(plan.counts) === J(['3 scenes', '1 page']) && J(plan.speaks) === J([['MAREN', '3'], ['JORY', '3']]) && /^One place where two speak at once/.test(plan.dual ?? '')
    && /Make the Script$/.test(plan.go ?? '') && liveRows(unchanged).length === liveRows(before).length && livingProjects(unchanged).length === livingProjects(before).length, plan);

  // G2
  await makeNow('fountain made');
  const made = await store();
  const doc = newProjects(made, before)[0];
  const pages = doc ? inProject(made, doc.id) : [];
  const scripts = pages.filter((e) => e.pageType === 'script');
  const title = pages.find((e) => e.pageSettings?.template === 'title');
  const lines = scriptLines(scripts[0]);
  ok('G2 one press: a screenplay Doc, its Title Page, one script Section, each line its own kind',
    !!doc && doc.title === 'The Quay' && doc.kind === 'screenplay' && doc.drawerId === ids.drawer && pages.length === 2 && scripts.length === 1 && !!title && /The Quay/.test(title.text)
    && J(lines.slice(0, 3)) === J([['transition', 'FADE IN:'], ['scene', 'EXT. QUAY - DUSK'], ['action', 'The boats come in one by one. MAREN (40s) counts them.']]) && lines.some(([t, x]) => t === 'paren' && x === '(under her breath)'), { doc, lines: lines.slice(0, 6), pages: pages.map((e) => [e.pageType, e.pageSettings?.name ?? null]) });
  await frame('script-done-machina-night-2560');

  // G3
  await press('[data-file-open-made]', 900);
  const onSheet = await until("!!document.querySelector('.script-sheet .script-el') && !document.querySelector('[data-import-file]')", 'the script', 30000);
  const shown = await ev("[...document.querySelectorAll('.script-sheet .script-el')].slice(0, 3).map((e) => e.textContent)");
  await sleep(900);
  await frame('script-opened-machina-night-2560');
  ok('G3 Open goes to the script’s own editor, her lines on the sheet', onSheet && J(shown.map((x) => x.trim().toUpperCase())) === J(['FADE IN:', 'EXT. QUAY - DUSK', 'THE BOATS COME IN ONE BY ONE. MAREN (40S) COUNTS THEM.']), { shown, hash: await ev('location.hash') });

  // GN (the brief: "Her Names tab is full the moment it opens")
  const door = await ev("(() => { const g = document.querySelector('.wz-sliver-grip'); const r = g && g.getBoundingClientRect(); return r && r.width > 0 && getComputedStyle(g).visibility !== 'hidden' ? '.wz-sliver-grip' : '.nomad-door[data-side=\"left\"]'; })()");
  if (await ev("document.querySelector('.wz-sliver')?.getAttribute('data-open') !== 'true'")) await press(door, 900);
  await press('#wz-sliver-tab-names', 900);
  await until("!!document.querySelector('[data-names-head=\"characters\"] [data-name-row]')", 'the names', 8000);
  const names = await ev("[...document.querySelectorAll('[data-names-head=\"characters\"] [data-name-row]')].map((e) => e.getAttribute('data-name-row')).sort()");
  await frame('script-names-machina-night-2560');
  ok('GN her Names tab is full the moment it opens', J(names) === J(['JORY', 'MAREN']), { names });

  // G4: again, and Undo
  ids = await boot();
  await ev("window.machina2Clock?.('23:00'); null");
  await screen(ids.auto);
  const was = await store();
  await give(fix('script.fountain'));
  await planReady('undo plan');
  await makeNow('undo made');
  await press('[data-file-undo]', 900);
  const after = await store();
  ok('G4 Undo takes the Doc and both its pages back', (await ev("!!document.querySelector('[data-file-undone]')")) && livingProjects(after).length === livingProjects(was).length && liveRows(after).length === liveRows(was).length, { projects: [livingProjects(was).length, livingProjects(after).length], rows: [liveRows(was).length, liveRows(after).length] });
  await close();

  // G5: into the screenplay she chose
  ids = await boot();
  await ev("window.machina2Clock?.('23:00'); null");
  await screen(ids.play);
  const hers = await store();
  await give(fix('script.fdx'));
  await planReady('into plan');
  await sleep(400);
  const intoPlan = await readPlan();
  await frame('script-into-machina-night-2560');
  await makeNow('into made');
  const intoMade = await store();
  const now = inProject(intoMade, ids.play);
  ok('G5 into her screenplay: "Into" it, its Title Page kept and said so, the new Section after hers',
    // SUPERSEDED (Fable, Dec 27, 12:59 am: the app says Page). As it stood:
    //> intoPlan?.where === 'Into Tide Play' && (intoPlan.behind ?? []).includes('the title page: this Doc keeps its own') && livingProjects(intoMade).length === livingProjects(hers).length
    intoPlan?.where === 'Into Tide Play' && (intoPlan.behind ?? []).includes('the title page: this Page keeps its own') && livingProjects(intoMade).length === livingProjects(hers).length
    && now.length === 3 && now[0].id === 'tp-title' && now[0].text === 'Her own title page.' && now[1].id === 'tp-one' && now[2].pageType === 'script' && now.filter((e) => e.pageSettings?.template === 'title').length === 1,
    { intoPlan, pages: now.map((e) => [e.id, e.pageType, e.orderIndex]) });
  await close();

  // G6: two acts
  ids = await boot();
  await ev("window.machina2Clock?.('23:00'); null");
  await screen(ids.auto);
  await give(acts);
  await planReady('acts plan');
  await sleep(400);
  const two = await readPlan();
  await frame('script-acts-machina-night-2560');
  ok('G6 two acts: a row for each with its scenes, and "Make 2 Sections"', J(two?.sections) === J([['ACT ONE', '1 scene'], ['ACT TWO', '1 scene']]) && /Make 2 Sections$/.test(two?.go ?? ''), two);
  await close();

  // G7: another XML
  await screen(ids.auto);
  const clean = await store();
  await give(other);
  await planReady('refused');
  const no = await readPlan();
  await frame('script-refused-machina-night-2560');
  const still = await store();
  ok('G7 an .fdx that is another file: one plain line, nothing made', no?.refused === 'importNotScript' && /This does not read as a screenplay\./.test(no.refusedSays ?? '') && liveRows(still).length === liveRows(clean).length, no);
  await close();

  // G8: Escape
  await screen(ids.auto);
  await give(fix('script.fountain'));
  await planReady('escape plan');
  await app.key('Escape');
  await sleep(500);
  // SUPERSEDED (Fable, Dec 27: Import is one window; there is no screen under it). As it stood:
  //> const gone = await ev("({ window: !!document.querySelector('[data-import-file]'), box: !!document.querySelector('.import-textarea'), hash: location.hash })");
  //> ok('G8 Escape closes the window and the screen is as it was', !gone.window && gone.box && gone.hash === `#/project/${ids.auto}/import`, gone);
  const gone = await ev("({ window: !!document.querySelector('[data-import-window]'), hash: location.hash })");
  ok('G8 [one window] Escape closes the window and she is where she was', !gone.window && gone.hash === '#/', gone);

  // G9: the four looks, night and day
  const shots = [];
  // the room left empty under what the window holds, and each plate's corner and tone
  // SUPERSEDED (Fable, Dec 27: the window is Export's size, whatever it holds). As it stood:
  //> const shape = () => ev(`(() => { const w = document.querySelector('[data-import-file] .wz-export'), b = w?.querySelector('.wz-folder-body'), c = b?.firstElementChild; if (!b || !c) return null; const s = getComputedStyle(b);
  //>   return { spare: Math.round(b.clientHeight - c.getBoundingClientRect().height - parseFloat(s.paddingTop) - parseFloat(s.paddingBottom)),
  //>     plates: [...w.querySelectorAll('.wz-folder-tree, .wz-file-sections')].map((p) => { const q = getComputedStyle(p); return [q.borderTopLeftRadius, q.backgroundColor]; }) }; })()`);
  const shape = () => ev(`(() => { const w = document.querySelector('[data-import-window] .wz-export'); if (!w) return null;
    return { plates: [...w.querySelectorAll('.wz-folder-tree, .wz-file-sections')].map((p) => { const q = getComputedStyle(p); return [q.borderTopLeftRadius, q.backgroundColor]; }) }; })()`);
  for (const [w, h] of [[2560, 1250], [1920, 970], [1366, 768]]) {
    await app.emulateDpr(1, w, h);
    for (const theme of ['machina', 'plateau', 'flux', 'nomad']) {
      ids = await boot(theme);
      for (const tone of ['dark', 'light']) {
        await ev(`window.machina2Clock?.(${J(tone === 'dark' ? '23:00' : '12:00')}); document.documentElement.setAttribute('data-room', ${J(tone)}); null`);
        await screen(ids.auto);
        await give(fix('script.fountain'));
        await planReady(`${theme} ${tone} ${w}`);
        await sleep(700);
        const f = await feet();
        shots.push({ theme, tone, w, ...(f ?? { on: false }), shape: theme === 'nomad' ? await shape() : null });
        await frame(`script-plan-${theme}-${tone === 'dark' ? 'night' : 'day'}-${w}`);
        await close();
      }
    }
  }
  ok('G9 the four looks, night and day, at 2560, 1920 and 1366: the whole foot on screen', shots.length === 24 && shots.every((s) => s.on), shots.filter((s) => !s.on));
  const nomad = shots.filter((s) => s.theme === 'nomad');
  // SUPERSEDED (Fable, Dec 27, 12:16 am: "the same size" as Export's). As it stood:
  //> ok('GS in Nomad the window is as tall as what it holds, and its plates are square and of one tone',
  //>   nomad.length === 6 && nomad.every((s) => s.shape && s.shape.spare <= 2 && s.shape.plates.length === 3 && s.shape.plates.every(([r, tone]) => r === '0px' && tone === s.shape.plates[0][1])), nomad.map((s) => [s.tone, s.w, s.shape]));
  ok('GS [one window] in Nomad the plates are square and of one tone',
    nomad.length === 6 && nomad.every((s) => s.shape && s.shape.plates.length === 3 && s.shape.plates.every(([r, tone]) => r === '0px' && tone === s.shape.plates[0][1])), nomad.map((s) => [s.tone, s.w, s.shape]));
  ok('G0 every page and control was reached', unreached.length === 0, unreached);

  const green = checks.every((c) => c.pass) && checks.length === NAMES.length;
  console.log(`IMPORT-SCRIPT-LIVE VERIFY: ${green ? 'PASS' : 'FAIL'} (${checks.length} checks)`);
  process.exitCode = green ? 0 : 1;
});
