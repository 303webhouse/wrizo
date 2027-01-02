// EXPORT: IMPORT A DRAFT OPENS A SCRIVENER PROJECT, ON SCREEN (Fable's scrivener-import-brief-dec24.md). The sample project (helpers/scriv-sample.mjs) written to disk as a folder and a zip, chosen
// through the screen's own inputs; the plan read, one press makes it, one takes it back.
//   L1  the door: "Open a Scrivener Project" beside the drop line
//   L2  the plan of the folder: what the project holds, her choice for each folder outside the Draft, what stays behind, the new Doc with its Sections, a line each for Plan, World, Notes, Pages, Research; nothing written
//   L3  her choice changes what will be made; a line opens to its names
//   L4  one press makes it: the Sections, the picture in its place, the Plan's rows tied to them, the Boards, the research picture
//   L5  Undo sends all of it to the Trash and touches nothing of hers
//   L6  the zip opens the same, and Open goes into the first Section made
//   L7  a zip that is not a project, and a .scrivx alone: one line each, nothing made
//   L8  the four looks at 2560 and at 1366: the whole foot on screen, and the paste box's button still on the door
//   L9  a project of 1,500 documents and 300,000 words: read and planned in seconds
//   L10 after Make It and Undo the keys are still the window's: Escape closes it
//   L0  every page and control was reached
//   (Fable, Dec 27, 12:16 am: Import is one window, the Scrivener plan inside it; the Project is chosen in its head, and its arrow goes back to the ten ways. L1, L2, L8 and L11 have successors.)
// Run: node scripts/harness/import-scriv-live-dec24.mjs (from apps/desktop, after pnpm build:web)
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { NAME, sample, SYNOPSES, WORDS, zipOf } from './helpers/scriv-sample.mjs';

Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const J = (v) => JSON.stringify(v);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const NAMES = ['L1', 'L2', 'L3', 'L4', 'L5', 'L10', 'L6', 'L7', 'L8', 'L11', 'L9', 'L0'];
const checks = [];
const ok = (name, pass, detail = '') => { const c = { name, pass: !!pass, detail: typeof detail === 'string' ? detail : J(detail) }; checks.push(c); console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : '  :: ' + c.detail.slice(0, 900)}`); };
const FRAMES = process.env.WS_FRAMES || (process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'frames') : '');
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'wz-scriv-'));
/** Files by their paths, written under `dir`. */
const lay = (dir, files) => { for (const [p, bytes] of files) { const at = path.join(dir, p); fs.mkdirSync(path.dirname(at), { recursive: true }); fs.writeFileSync(at, bytes); } };
lay(TMP, sample(3));
const FOLDER = path.join(TMP, `${NAME}.scriv`);
const ZIP = path.join(TMP, 'Harbor backup.zip');
fs.writeFileSync(ZIP, zipOf(sample(3, `Backups/${NAME}.scriv/`)));
const PLAIN = path.join(TMP, 'photos.zip');
fs.writeFileSync(PLAIN, zipOf(new Map([['Photos/a.jpg', new Uint8Array([1, 2, 3])]])));
const ALONE = path.join(FOLDER, `${NAME}.scrivx`);
// 50 chapters of 30 scenes, 200 words a scene
const big = () => {
  const W = 'the harbor lights went out one by one and she counted them from the window while the tide came in'.split(' ');
  const words = (n, k) => Array.from({ length: n }, (_, i) => W[(i * 7 + k) % W.length]).join(' ');
  const enc = (s) => new TextEncoder().encode(s);
  const files = new Map(), folders = [];
  let k = 0;
  for (let c = 0; c < 50; c += 1) {
    const kids = [];
    for (let s = 0; s < 30; s += 1) {
      k += 1;
      const id = `00000000-0000-4000-8000-${String(k).padStart(12, '0')}`;
      kids.push(`<BinderItem UUID="${id}" Type="Text"><Title>Scene ${k}</Title><MetaData><IncludeInCompile>Yes</IncludeInCompile></MetaData></BinderItem>`);
      files.set(`Big.scriv/Files/Data/${id}/content.rtf`, enc(`{\\rtf1\\ansi\\ansicpg1252 ${words(100, k)}\\\n${words(100, k + 1)}}`));
    }
    folders.push(`<BinderItem UUID="11111111-0000-4000-8000-${String(c).padStart(12, '0')}" Type="Folder"><Title>Chapter ${c + 1}</Title><Children>${kids.join('')}</Children></BinderItem>`);
  }
  files.set('Big.scriv/Big.scrivx', enc(`<?xml version="1.0" encoding="UTF-8"?><ScrivenerProject Version="2.0"><Binder><BinderItem UUID="D" Type="DraftFolder"><Title>Draft</Title><Children>${folders.join('')}</Children></BinderItem></Binder></ScrivenerProject>`));
  return files;
};

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const until = (cond, label, timeout = 20000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
  const unreached = [];
  const at = (sel) => ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return r.width ? { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) } : null; })()`);
  const over = (sel, p) => ev(`(() => { const e = document.querySelector(${J(sel)}), h = document.elementFromPoint(${p.x}, ${p.y}); return !e || !h ? 'nothing' : h === e || e.contains(h) ? '' : h.tagName + '.' + String(h.className).slice(0, 60); })()`);
  const press = async (sel, wait = 600) => { let p = null, top = ''; for (let i = 0; i < 25; i += 1) { p = await at(sel); top = p ? await over(sel, p) : 'absent'; if (!top) break; await sleep(200); } if (!p) { unreached.push(`${sel}: absent`); return false; } if (top) unreached.push(`${sel}: under ${top}`); await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(wait); return true; };
  const frame = async (name) => { if (!FRAMES) return; const shot = await app.cdp('Page.captureScreenshot', { format: 'png' }); const data = shot.data ?? shot.result?.data; fs.mkdirSync(FRAMES, { recursive: true }); fs.writeFileSync(path.join(FRAMES, `${name}.png`), Buffer.from(data, 'base64')); };
  /** Set files on an input of the screen (a folder, for the folder chooser). */
  const give = async (selector, ...files) => {
    const doc = await app.cdp('DOM.getDocument', { depth: -1 });
    const node = await app.cdp('DOM.querySelector', { nodeId: doc.root?.nodeId ?? doc.result.root.nodeId, selector });
    const nodeId = node.nodeId ?? node.result?.nodeId;
    if (!nodeId) { unreached.push(selector); return; }
    await app.cdp('DOM.setFileInputFiles', { nodeId, files });
  };
  const store = () => ev(`(() => { window.wrizoFlushNow(); const read = (k) => { try { return JSON.parse(localStorage.getItem(k) || '[]'); } catch { return []; } }; return { entries: read('writer-studio-journal-entries'), projects: read('writer-studio-projects'), drawers: read('writer-studio-drawers') }; })()`);
  const liveOf = (s) => s.entries.filter((e) => !e.deletedAt);
  const planReady = async (label, timeout = 30000) => (await until("!!document.querySelector('[data-import-scriv] [data-file-go], [data-import-scriv] [data-file-refused]')", label, timeout)) || (unreached.push(label), false);
  const readPlan = () => ev(`(() => { const w = document.querySelector('[data-import-scriv]'); if (!w) return null; const t = (s) => [...w.querySelectorAll(s)].map((e) => e.textContent.replace(/\\s+/g, ' ').trim());
    return { yours: t('[data-scriv-yours] li'), folders: [...w.querySelectorAll('[data-scriv-folder]')].map((f) => [f.dataset.scrivFolder, f.querySelector('[aria-checked="true"]')?.dataset.choice ?? null]),
      stays: t('[data-file-behind] li'), compile: t('[data-scriv-compile]')[0] ?? null, where: t('[data-scriv-where]')[0] ?? null, page: t('[data-scriv-page]')[0] ?? null,
      sections: [...w.querySelectorAll('[data-file-sections] li')].map((l) => [l.querySelector('span').textContent, Number(l.dataset.level)]),
      lines: [...w.querySelectorAll('[data-scriv-line]')].map((d) => [d.dataset.scrivLine, d.querySelector('summary').textContent.replace(/\\s+/g, ' ').trim(), d.open]),
      comments: t('[data-scriv-comments]')[0] ?? null, says: t('[data-file-says]')[0] ?? null, go: t('[data-file-go]')[0] ?? null, off: w.querySelector('[data-file-go]')?.disabled ?? null, signin: !!w.querySelector('[data-file-signin]'),
      refused: w.querySelector('[data-file-refused]')?.dataset.fileRefused ?? null, refusedSays: t('[data-file-refused]')[0] ?? null }; })()`);
  // SUPERSEDED (Fable, Dec 27, 12:16 am: Import is one window: the head's arrow goes back to the ten ways). As it stood:
  //> const close = async () => { if (await ev("!!document.querySelector('[data-import-scriv] [data-file-close]')")) await press('[data-import-scriv] [data-file-close]', 500); };
  const close = async () => { if (await ev("!!document.querySelector('[data-import-scriv]')")) await press('[data-import-window] [data-import-back]', 500); };
  const chooseHarbor = async () => {
    if (!(await until("!!document.querySelector('[data-import-window] [data-import-open]')", 'the window', 15000))) { unreached.push('window'); return; }
    await press('[data-import-place]', 400);
    await ev("document.querySelectorAll('[data-import-places] button').forEach((b) => b.toggleAttribute('data-pick-me', b.textContent === 'Harbor Books')); null");
    await press('[data-pick-me]', 500);
  };
  const boot = async (theme = 'machina') => {
    await app.goto('/');
    await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-theme','${theme}'); ${theme === 'nomad' ? "localStorage.setItem('wrizo-nomad','1');" : ''} null`);
    await ev('window.__was = 1; null');
    await app.reload();
    await until("!window.__was && typeof window.wrizoCreateJournalPage === 'function' && !!localStorage.getItem('wz.owner')", 'a new document, signed in', 45000);
    // no file server answers here: her pictures stay on the device, as they do when she has no connection
    await ev("const real = window.fetch.bind(window); window.fetch = (u, o) => (String(u && u.url ? u.url : u).includes('/api/file') ? Promise.reject(new TypeError('offline')) : real(u, o)); null");
    // her first Project stands before the seed, so she has two and is asked which (with one there is no question: Fable, Dec 25, on the walk)
    await app.waitFor("/top-set-/.test(localStorage.getItem('writer-studio-projects') || '')", { label: 'her first Project', timeout: 30000 }).catch(() => {});
    const ids = await ev(`(() => { const W = window; const d = W.wrizoCreateDrawer('Harbor Books'); const now = '2026-05-01T00:00:00.000Z';
      W.wrizoApplyRemoteProject({ id: 'auto-set-' + d.id, title: 'Harbor Books', type: 'creative', storyPlanId: null, drawerId: d.id, createdAt: now, updatedAt: now });
      W.wrizoCreateJournalPage({ id: 'here', text: 'Salt on his coat.', createdAt: new Date().toISOString(), origin: 'loose', source: 'page', pageType: 'manuscript' }); W.wrizoFlushNow(); return { drawer: d.id, auto: 'auto-set-' + d.id }; })()`);
    await ev(`localStorage.setItem('wrizo-mode-page-here', 'drafting'); location.hash = '#/page/here'; null`);
    if (!(await until("!!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", 'the page', 45000))) unreached.push('page');
    await sleep(900);
    return ids;
  };
  const openDoor = async () => {
    if (await ev("document.documentElement.dataset.theme === 'nomad' && !!document.querySelector('.nomad-here')")) await press('.nomad-here', 900);
    // SUPERSEDED (PRESETS-B, Dec 25: Import a Draft left the Projects list for the New window (the menu review, piece F)). As it stood:
    //> await press('[data-reorg-rail] [data-category="reorg-projects"]');
    //> if (!(await until("!!document.querySelector('[data-import-draft]')", 'the row', 8000))) unreached.push('row');
    //> await press('[data-import-draft]');
    // by what stands there, not by the theme: a look whose rail holds the one list makes its imports from New; an older one from its Projects list
    await press('[data-reorg-rail] [data-category="reorg-docs"]', 900);
    if (await until("!!document.querySelector('[data-onelist] [data-new=window]')", 'the list', 5000)) {
      await press('[data-onelist] [data-new="window"]', 700);
      await press('[data-new-window] [data-new-import]', 700);
    } else {
      await press('[data-reorg-rail] [data-category="reorg-projects"]');
      if (!(await until("!!document.querySelector('[data-import-draft]')", 'the row', 8000))) unreached.push('row');
      await press('[data-import-draft]');
    }
    // SUPERSEDED (Fable, Dec 27, 12:16 am: Import is one window; the Project is chosen in its head). As it stood:
    //> if (!(await until("!!document.querySelector('.import-binder')", 'the picker', 10000))) { unreached.push('picker'); return; }
    //> await ev(`document.querySelectorAll('.import-binder').forEach((b) => b.toggleAttribute('data-pick-me', b.textContent === 'Harbor Books')); null`);
    //> await press('[data-pick-me]', 500);
    //> if (!(await until("!!document.querySelector('[data-import-open]')", 'the screen', 10000))) unreached.push('screen');
    await chooseHarbor();
  };
  const WANT = [['Chapter One', 0], ['The Letter', 1], [SYNOPSES.untitled, 1], ['Unwritten', 0], ['Typed Notes', 0]];

  await app.emulateDpr(1, 2560, 1250);
  let ids = await boot();
  await openDoor();
  const door = await ev("(() => { const b = document.querySelector('[data-import-scriv-open]'); return { words: b?.textContent.trim() ?? null, input: !!document.querySelector('[data-import-scriv-input]') }; })()");
  await frame('scriv-door-machina-2560');
  // SUPERSEDED (Fable, Dec 27, 12:16 am: Import is one window: Scrivener is one of the ten ways). As it stood:
  //> ok('L1 the door: Open a Scrivener Project beside the drop line', door.words === 'Open a Scrivener Project' && door.input, door);
  ok('L1 [one window] the door: the Scrivener Project way among the ten', /Scrivener Project/.test(door.words ?? '') && door.input, door);

  const before = await store();
  await give('[data-import-scriv-input]', FOLDER);
  await planReady('the folder plan');
  await sleep(500);
  const plan = await readPlan();
  const unchanged = await store();
  await frame('scriv-plan-machina-2560');
  ok('L2 the plan of the folder: what it holds, her choices, what stays behind, the new Doc and its Sections, a line for each other thing; nothing written',
    !!plan && plan.yours[0]?.startsWith(NAME) && /8 documents/.test(J(plan.yours)) && /3 folders/.test(J(plan.yours)) && J(plan.folders) === J([['Characters', 'people'], ['Places', 'places'], ['Research', 'pages']])
    && ['1 item in the Trash', '1 snapshot', 'the labels and statuses of 2 documents', '1 keyword', 'the word targets'].every((s) => plan.stays.includes(s)) && /^1 document you had left out of Compile/.test(plan.compile ?? '')
    // SUPERSEDED (Fable, Dec 27, 12:59 am: the app says Page). As it stood:
    //> && plan.where === 'In Harbor Books' && plan.page === `A new Doc: ${NAME}` && J(plan.sections) === J(WANT)
    && plan.where === 'In Harbor Books' && plan.page === `A new Page: ${NAME}` && J(plan.sections) === J(WANT)
    // SUCCESSOR (FIX, Jan 1: what she calls a card is a Note). The old line:
    //> && J(plan.lines.map((l) => l[0])) === J(['plan', 'world', 'notes', 'pages', 'research']) && plan.lines.every((l) => !l[2]) && /5 rows/.test(plan.lines[0][1]) && /1 Person, 1 Place/.test(plan.lines[1][1]) && /2 Cards/.test(plan.lines[2][1]) && /1 Page/.test(plan.lines[3][1]) && /1 picture/.test(plan.lines[4][1])
    && J(plan.lines.map((l) => l[0])) === J(['plan', 'world', 'notes', 'pages', 'research']) && plan.lines.every((l) => !l[2]) && /5 rows/.test(plan.lines[0][1]) && /1 Person, 1 Place/.test(plan.lines[1][1]) && /2 Notes/.test(plan.lines[2][1]) && /1 Page/.test(plan.lines[3][1]) && /1 picture/.test(plan.lines[4][1])
    && plan.comments === '2 comments, 2 footnotes' && plan.says === 'Undo takes all of it back.' && plan.go === 'Make It' && !plan.off && !plan.signin
    && liveOf(unchanged).length === liveOf(before).length && unchanged.projects.length === before.projects.length, { plan });

  await press('[data-scriv-folder="Characters"] [data-choice="leave"]', 400);
  const left = await readPlan();
  await press('[data-scriv-folder="Places"] [data-choice="pages"]', 400);
  const asPages = await readPlan();
  await press('[data-scriv-folder="Characters"] [data-choice="people"]', 300);
  await press('[data-scriv-folder="Places"] [data-choice="places"]', 300);
  await press('[data-scriv-line="plan"] summary', 400);
  const opened = await ev("[...document.querySelectorAll('[data-scriv-line=\"plan\"] li')].map((l) => l.textContent)");
  const restored = await readPlan();
  ok('L3 her choice changes what will be made, and a line opens to its names',
    /1 Place$/.test(left?.lines.find((l) => l[0] === 'world')?.[1] ?? '') && !asPages?.lines.some((l) => l[0] === 'world') && /2 Pages/.test(asPages?.lines.find((l) => l[0] === 'pages')?.[1] ?? '')
    && /1 Person, 1 Place/.test(restored?.lines.find((l) => l[0] === 'world')?.[1] ?? '') && opened.length === 5 && opened[0] === `Chapter One · ${SYNOPSES.chapter}`,
  { left: left?.lines, asPages: asPages?.lines, opened });
  await frame('scriv-plan-open-machina-2560');

  await press('[data-file-go]', 200);
  if (!(await until("!!document.querySelector('[data-file-done]')", 'made', 40000))) unreached.push('made');
  await sleep(500);
  const made = await store();
  const fresh = liveOf(made).filter((e) => !before.entries.some((b) => b.id === e.id));
  const doc = made.projects.find((p) => !p.deletedAt && p.title === NAME);
  const secs = fresh.filter((e) => e.projectId === doc?.id && e.pageType === 'manuscript').sort((a, b) => a.orderIndex - b.orderIndex);
  const boards = fresh.filter((e) => e.pageType === 'board');
  const rows = boards.find((b) => b.pageLinks?.length);
  const research = boards.find((b) => b.text === 'Research');
  const lost = await ev("!!document.querySelector('[data-file-lost]')");
  await frame('scriv-done-machina-2560');
  ok('L4 one press makes it: the Sections in order, the picture in its place, the Plan’s rows tied to them, the Boards and the research picture',
    !!doc && doc.drawerId === ids.drawer && J(secs.map((e) => [e.pageSettings?.name, e.pageSettings?.level ?? 0])) === J(WANT) && secs[0].text === WORDS.chapter
    && /!\[[^\]]*\]\(file:[a-z0-9]+\)/.test(secs[2].text) && secs[1].pageSettings?.marks?.length === 1
    && (rows?.boxes ?? []).length === 5 && J((rows?.pageLinks ?? []).map((l) => l.bEntryId)) === J(secs.map((s) => s.id))
    && J(boards.filter((b) => b !== rows).map((b) => b.text).sort()) === J(['Characters', 'Notes', 'Places', 'Research']) && !!research?.boxes?.some((b) => b.file?.startsWith('file:')) && !lost,
  { doc: doc?.title, secs: secs.map((e) => [e.pageSettings?.name, e.text.slice(0, 80)]), boards: boards.map((b) => [b.text, b.boxes?.length]), lost });

  await press('[data-file-undo]', 900);
  const undone = await store();
  ok('L5 Undo sends all of it to the Trash and touches nothing of hers',
    !!(await ev("!!document.querySelector('[data-file-undone]')")) && fresh.every((e) => !!undone.entries.find((x) => x.id === e.id)?.deletedAt) && !!undone.projects.find((p) => p.id === doc?.id)?.deletedAt
    && !undone.entries.find((e) => e.id === 'here')?.deletedAt && !undone.drawers.find((d) => d.id === ids.drawer)?.deletedAt,
    { left: liveOf(undone).map((e) => e.id) });
  await app.key('Escape');
  await sleep(500);
  ok('L10 after Make It and Undo the keys are still the window’s: Escape closes it', !(await ev("!!document.querySelector('[data-import-scriv]')")), await ev("document.activeElement?.tagName + ' ' + String(document.activeElement?.className).slice(0, 60)"));
  await close();
  // (Escape closed the whole window: opened again at its old address, over her page)
  await ev("location.hash = '#/import'; null");
  await chooseHarbor();

  await give('[data-import-file-input]', ZIP);
  await planReady('the zip plan');
  await sleep(400);
  const zipPlan = await readPlan();
  await press('[data-file-go]', 200);
  if (!(await until("!!document.querySelector('[data-file-done]')", 'zip made', 40000))) unreached.push('zip made');
  await sleep(400);
  const zipMade = await store();
  const zipDoc = zipMade.projects.find((p) => !p.deletedAt && p.title === NAME);
  const first = liveOf(zipMade).filter((e) => e.projectId === zipDoc?.id).sort((a, b) => a.orderIndex - b.orderIndex)[0];
  await press('[data-file-open-made]', 1500);
  const hash = await ev('location.hash');
  ok('L6 the zip opens the same, and Open goes into the first Section made', J(zipPlan?.sections) === J(WANT) && !!first && hash.includes(first.id) && !!(await ev("!!document.querySelector('.forward-only-editor')")), { sections: zipPlan?.sections, hash, want: first?.id });
  await frame('scriv-opened-machina-2560');

  ids = await boot();
  await openDoor();
  const clean = await store();
  const refusals = [];
  for (const [file, key] of [[PLAIN, 'importScrivNot'], [ALONE, 'importScrivAlone']]) {
    await give('[data-import-file-input]', file);
    await planReady(path.basename(file));
    const r = await readPlan();
    refusals.push({ file: path.basename(file), refused: r?.refused, says: r?.refusedSays, go: r?.go });
    await frame(`scriv-refused-${key}`);
    await close();
  }
  const after = await store();
  ok('L7 a zip that is not a project, and a .scrivx alone, say so in one line, and nothing is made',
    refusals[0]?.refused === 'importScrivNot' && refusals[1]?.refused === 'importScrivAlone' && refusals.every((r) => r.says && !r.go) && liveOf(after).length === liveOf(clean).length, refusals);

  const feet = [], doors = [], lines = [];
  for (const [w, h] of [[2560, 1250], [1366, 768]]) {
    await app.emulateDpr(1, w, h);
    for (const theme of ['machina', 'plateau', 'flux', 'nomad']) {
      ids = await boot(theme);
      await openDoor();
      await sleep(300);
      // SUPERSEDED (Fable, Dec 27, 12:16 am: Import is one window: the door is the window's first state). As it stood:
      //> doors.push({ theme, w, ...(await ev("(() => { const c = document.querySelector('.import-draft'), b = document.querySelector('.import-go'); if (!c || !b) return { button: false }; c.scrollTop = 0; const a = c.getBoundingClientRect(), r = b.getBoundingClientRect(); return { button: true, foot: Math.round(r.bottom), edge: Math.round(Math.min(a.bottom, innerHeight)) }; })()")) });
      doors.push({ theme, w, ...(await ev("(() => { const c = document.querySelector('[data-import-window] .wz-export'), b = c?.querySelector('[data-import-open]'); if (!c || !b) return { button: false }; const a = c.getBoundingClientRect(), r = b.getBoundingClientRect(); return { button: r.width > 0, foot: Math.round(r.bottom), edge: Math.round(Math.min(a.bottom, innerHeight)) }; })()")) });
      // the Scrivener door against the words above it: how far its left edge is from theirs, and whether any of them shares its line
      // SUPERSEDED (Fable, Dec 27, 12:16 am: Import is one window: the door is a way with its drawing and name). As it stood:
      //> lines.push({ theme, w, ...(await ev("(() => { const d = document.querySelector('[data-import-scriv-open]'), p = d && d.closest('p'); if (!p) return { words: 0 }; const range = document.createRange(); const rects = [...p.childNodes].filter((n) => n.nodeType === 3 && n.textContent.trim()).flatMap((n) => { range.selectNodeContents(n); return [...range.getClientRects()]; }); const b = d.getBoundingClientRect(), a = p.getBoundingClientRect(); return { words: rects.length, left: Math.round((b.left - a.left) * 10) / 10, beside: rects.some((r) => r.top < b.bottom - 2 && r.bottom > b.top + 2) }; })()")) });
      lines.push({ theme, w, ...(await ev("(() => { const c = document.querySelector('[data-import-window] .wz-export'), d = c?.querySelector('[data-import-scriv-open]'); if (!c || !d) return { there: false }; const a = c.getBoundingClientRect(), b = d.getBoundingClientRect(); return { there: true, name: d.querySelector('.wz-export-name')?.textContent.trim() ?? '', inside: b.width > 0 && b.bottom <= a.bottom + 0.5 && b.right <= a.right + 0.5 }; })()")) });
      await frame(`scriv-door-${theme}-${w}`);
      await give('[data-import-scriv-input]', FOLDER);
      await planReady(`plan ${theme} ${w}`);
      await sleep(600);
      // SUPERSEDED (Fable, Dec 27, 12:16 am: Import is one window: the window is the Import window). As it stood:
      //> const fit = await ev(`(() => { const win = document.querySelector('[data-import-scriv] .wz-folder'); if (!win) return { on: document.documentElement.dataset.theme, window: false }; const wr = win.getBoundingClientRect(); const inside = (s) => { const e = document.querySelector('[data-import-scriv] ' + s); if (!e) return false; const r = e.getBoundingClientRect(); return r.width > 0 && r.bottom <= wr.bottom + 0.5 && r.right <= wr.right + 0.5 && r.bottom <= innerHeight; }; return { on: document.documentElement.dataset.theme, go: inside('[data-file-go]'), cancel: inside('[data-file-cancel]'), says: inside('[data-file-says]'), w: [Math.round(wr.width), Math.round(wr.height)] }; })()`);
      const fit = await ev(`(() => { const win = document.querySelector('[data-import-window] .wz-export'); if (!win) return { on: document.documentElement.dataset.theme, window: false }; const wr = win.getBoundingClientRect(); const inside = (s) => { const e = document.querySelector('[data-import-scriv] ' + s); if (!e) return false; const r = e.getBoundingClientRect(); return r.width > 0 && r.bottom <= wr.bottom + 0.5 && r.right <= wr.right + 0.5 && r.bottom <= innerHeight; }; return { on: document.documentElement.dataset.theme, go: inside('[data-file-go]'), cancel: inside('[data-file-cancel]'), says: inside('[data-file-says]'), w: [Math.round(wr.width), Math.round(wr.height)] }; })()`);
      feet.push({ theme, w, ...fit });
      await frame(`scriv-plan-${theme}-${w}`);
      await close();
    }
  }
  ok('L8 the four looks at 2560 and 1366: the plan’s foot on screen, and the paste box’s button still on the door',
    feet.length === 8 && feet.every((f) => f.on === f.theme && f.go && f.cancel && f.says) && doors.every((d) => d.button && d.foot <= d.edge), { feet, doors });

  // SUPERSEDED (Fable, Dec 27, 12:16 am: Import is one window: the door is a way with its drawing and name). As it stood:
  //> ok('L11 the Scrivener door stands on its own line under the words, flush with them, in the four looks at both sizes',
  //>   lines.length === 8 && lines.every((l) => l.words > 0 && l.beside === false && Math.abs(l.left) <= 1), lines);
  ok('L11 [one window] the Scrivener way stands in the window with its name, in the four looks at both sizes',
    lines.length === 8 && lines.every((l) => l.there && /Scrivener Project/.test(l.name) && l.inside), lines);

  await app.emulateDpr(1, 2560, 1250);
  const BIG = path.join(TMP, 'big');
  lay(BIG, big());
  ids = await boot();
  await openDoor();
  const t0 = Date.now();
  await give('[data-import-scriv-input]', path.join(BIG, 'Big.scriv'));
  await planReady('the big plan', 60000);
  const readMs = Date.now() - t0;
  const bigPlan = await readPlan();
  await frame('scriv-plan-big-machina-2560');
  ok('L9 1,500 documents and 300,000 words are read and planned in seconds', readMs < 30000 && bigPlan?.sections.length === 1550 && /1,500 documents/.test(J(bigPlan.yours)), { readMs, sections: bigPlan?.sections.length, yours: bigPlan?.yours });
  await close();

  ok('L0 every page and control was reached', unreached.length === 0, unreached);
  const green = checks.every((c) => c.pass) && checks.length === NAMES.length;
  console.log(`IMPORT-SCRIV-LIVE VERIFY: ${green ? 'PASS' : 'FAIL'} (${checks.length} checks)`);
  process.exitCode = green ? 0 : 1;
});
try { fs.rmSync(TMP, { recursive: true, force: true }); } catch { /* our own scratch; leave it if the browser still holds a file */ }
