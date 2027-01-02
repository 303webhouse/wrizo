// EXPORT: IMPORT A DRAFT OPENS A FILE, ON SCREEN (Fable's import-file-brief-dec24.md). Her file is chosen through the screen's own input or dropped on it, the plan is read, one press makes it and one takes it back.
//   F1  from the Projects pop-out: Import a Draft, pick a Project, "Open a File" with its kinds and the drop line; the paste box as before
//   F2  story.docx: what it holds, what stays behind, its Sections with names and words; nothing written before the press
//   F3  one press makes a new Doc with a Section for each chapter, in order, with its notes, table and picture
//   F4  Undo: every Section and the Doc to the Trash, the picture taken back
//   F5  into a Doc she chose, the new Sections stand after the ones there
//   F6  Open goes into the first Section made
//   F7  the round trip in the app: a Doc out by the Export window's Word file and dropped back: the same Sections, the same words
//   F8  story.md with its picture beside it, and story.txt
//   F9  a locked, a 97-2003, a broken, a wrong, a wordless and a trap file: one plain line each, nothing made
//   F10 a file dragged over the screen says so, and dropped it opens; the app never leaves
//   F11 nothing is sent anywhere else, and no address inside a file is asked for
//   F12 a 150,000-word novel: read and made quickly, with a line showing how far
//   F13 Escape closes the window and the screen is as it was; Back returns her to her Page
//   F14 the four looks at 2560 and at 1366: the whole foot on screen
//   F15 story.html, read by the browser's own page reader: the chapters as the Word file's, its table and picture, and what stays behind
//   F16 story.rtf: its chapters, the tracked change taken, and what stays behind
//   F17 story.odt: the Word file's Sections word for word, the tracked change taken
//   F18 the door at 2560 and at 1366: the paste box's button is on the screen without scrolling, in the four looks
//   F19 after the press and Undo the keys are still the window's: Escape closes it
//   F0  every page and control was reached
//   (Fable, Dec 27, 12:16 am: Import is the Export window's sister, one window over her page. The Project is chosen in its head, nothing asks how it lands, and closing it closes the whole window. F1, F2,
//   F10, F13, F14 and F18 have successors; the later checks open the window again where it last stood.)
// Run: node scripts/harness/import-file-live-dec24.mjs (from apps/desktop, after pnpm build:web)
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const J = (v) => JSON.stringify(v);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const HERE = path.dirname(fileURLToPath(import.meta.url));
const fix = (name) => path.join(HERE, 'fixtures', 'import', name);
const EXPECTED = JSON.parse(fs.readFileSync(fix('expected.json'), 'utf8'));
// SUCCESSOR (Fable, Dec 27, 12:16 am: what stands centred before her first chapter is her Title Page). In these files that front, expected above as a first Section with no name, is one:
for (const f of ['story.docx', 'story.odt', 'story.rtf', 'story.html', 'google-docs.docx', 'scrivener.docx']) EXPECTED[f].sections[0] = { ...EXPECTED[f].sections[0], name: 'Title Page' };
const NAMES = ['F1', 'F2', 'F3', 'F4', 'F5', 'F6', 'F7', 'F8', 'F9', 'F10', 'F11', 'F12', 'F13', 'F14', 'F15', 'F16', 'F17', 'F18', 'F19', 'F0'];
const checks = [];
const ok = (name, pass, detail = '') => { const c = { name, pass: !!pass, detail: typeof detail === 'string' ? detail : J(detail) }; checks.push(c); console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : '  :: ' + c.detail.slice(0, 900)}`); };
const FRAMES = process.env.WS_FRAMES || (process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'frames') : '');
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'wz-import-'));

// a 600 MB file packed small, made here and never kept: it must be turned away, not unpacked
async function trap() {
  const deflate = zlib.createDeflateRaw({ level: 9 }), out = [];
  deflate.on('data', (d) => out.push(d));
  const done = new Promise((r) => deflate.on('end', r));
  const head = Buffer.from('<?xml version="1.0"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body><w:p><w:r><w:t xml:space="preserve">'), piece = Buffer.alloc(1 << 20, 32);
  let size = head.length;
  deflate.write(head);
  for (let i = 0; i < 600; i += 1) { if (!deflate.write(piece)) await new Promise((r) => deflate.once('drain', r)); size += piece.length; }
  const tail = Buffer.from('</w:t></w:r></w:p></w:body></w:document>');
  size += tail.length; deflate.end(tail); await done;
  const data = Buffer.concat(out), name = Buffer.from('word/document.xml');
  const local = Buffer.alloc(30); local.writeUInt32LE(0x04034b50, 0); local.writeUInt16LE(20, 4); local.writeUInt16LE(8, 8); local.writeUInt32LE(data.length, 18); local.writeUInt32LE(size, 22); local.writeUInt16LE(name.length, 26);
  const cen = Buffer.alloc(46); cen.writeUInt32LE(0x02014b50, 0); cen.writeUInt16LE(20, 4); cen.writeUInt16LE(20, 6); cen.writeUInt16LE(8, 10); cen.writeUInt32LE(data.length, 20); cen.writeUInt32LE(size, 24); cen.writeUInt16LE(name.length, 28);
  const end = Buffer.alloc(22); end.writeUInt32LE(0x06054b50, 0); end.writeUInt16LE(1, 8); end.writeUInt16LE(1, 10); end.writeUInt32LE(46 + name.length, 12); end.writeUInt32LE(30 + name.length + data.length, 16);
  const file = path.join(TMP, 'trap.docx');
  fs.writeFileSync(file, Buffer.concat([local, name, data, cen, name, end]));
  return file;
}

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const until = (cond, label, timeout = 20000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
  const unreached = [];
  const at = (sel) => ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return r.width ? { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) } : null; })()`);
  const over = (sel, p) => ev(`(() => { const e = document.querySelector(${J(sel)}), h = document.elementFromPoint(${p.x}, ${p.y}); return !e || !h ? 'nothing' : h === e || e.contains(h) ? '' : h.tagName + '.' + String(h.className).slice(0, 60); })()`);
  const press = async (sel, wait = 600) => { let p = null, top = ''; for (let i = 0; i < 25; i += 1) { p = await at(sel); top = p ? await over(sel, p) : 'absent'; if (!top) break; await sleep(200); } if (!p) { unreached.push(`${sel}: absent`); return false; } if (top) unreached.push(`${sel}: under ${top}`); await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(wait); return true; };
  const frame = async (name) => { if (!FRAMES) return; const shot = await app.cdp('Page.captureScreenshot', { format: 'png' }); const data = shot.data ?? shot.result?.data; fs.mkdirSync(FRAMES, { recursive: true }); fs.writeFileSync(path.join(FRAMES, `${name}.png`), Buffer.from(data, 'base64')); };
  // SUPERSEDED (Fable, Dec 27, 12:16 am: Import is one window: closing it closes the whole window, so it is opened again where it last stood). As it stood:
  //> const give = async (...files) => {
  //>   const doc = await app.cdp('DOM.getDocument', { depth: -1 });
  let lastAt = null;   // the Project's address the window last stood at
  const give = async (...files) => {
    if (lastAt && !(await ev("!!document.querySelector('[data-import-window]')"))) await scoped(lastAt);
    const doc = await app.cdp('DOM.getDocument', { depth: -1 });
    const node = await app.cdp('DOM.querySelector', { nodeId: doc.root?.nodeId ?? doc.result.root.nodeId, selector: '[data-import-file-input]' });
    const nodeId = node.nodeId ?? node.result?.nodeId;
    if (!nodeId) { unreached.push('the input'); return; }
    await app.cdp('DOM.setFileInputFiles', { nodeId, files });
  };
  const store = () => ev(`(() => { window.wrizoFlushNow(); const read = (k) => { try { return JSON.parse(localStorage.getItem(k) || '[]'); } catch { return []; } }; return { entries: read('writer-studio-journal-entries'), projects: read('writer-studio-projects'), drawers: read('writer-studio-drawers') }; })()`);
  const live = (s) => s.entries.filter((e) => !e.deletedAt).length;
  const planReady = async (label) => (await until("!!document.querySelector('[data-file-go], [data-file-refused]')", label, 30000)) || (unreached.push(label), false);
  // SUPERSEDED (EXPORT, Dec 27; Fable, 2:50: the new Page's name is a field, so the line is read with what stands in it). The reader, as it stood in the line below:
  //>   where: t('[data-file-where]')[0] ?? null,
  const readPlan = () => ev(`(() => { const w = document.querySelector('[data-import-file]'); if (!w) return null; const t = (s) => [...w.querySelectorAll(s)].map((e) => e.textContent.replace(/\\s+/g, ' ').trim());
    return { yours: t('[data-file-yours] li'), behind: t('[data-file-behind] li'), where: (() => { const e = w.querySelector('[data-file-where]'); return e ? (e.textContent + (e.querySelector('[data-import-name]')?.value ?? '')).replace(/\\s+/g, ' ').trim() : null; })(), sections: [...w.querySelectorAll('[data-file-sections] li')].map((l) => [l.querySelector('span').textContent, Number(l.querySelector('i').textContent.replace(/[^0-9]/g, '')), Number(l.dataset.level)]),
      go: t('[data-file-go]')[0] ?? null, off: w.querySelector('[data-file-go]')?.disabled ?? null, says: t('[data-file-says]')[0] ?? null, signin: !!w.querySelector('[data-file-signin]'), refused: w.querySelector('[data-file-refused]')?.dataset.fileRefused ?? null, refusedSays: t('[data-file-refused]')[0] ?? null,
      kinds: [...w.querySelectorAll('[role=radio]')].map((b) => [b.dataset.kind, b.getAttribute('aria-checked')]) }; })()`);
  const close = async () => { if (await ev("!!document.querySelector('[data-file-close]')")) await press('[data-file-close]', 500); };
  // her two Projects: one the app keeps single pages in (a new Doc goes there), and one Doc of hers with a page in it
  const boot = async (theme = 'machina') => {
    await app.goto('/');
    await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-theme','${theme}'); ${theme === 'nomad' ? "localStorage.setItem('wrizo-nomad','1');" : ''} null`);
    await ev('window.__was = 1; null');
    await app.reload();
    await until("!window.__was && typeof window.wrizoCreateJournalPage === 'function' && !!localStorage.getItem('wz.owner')", 'a new document, signed in', 45000);
    // no file server answers here: her picture stays on the device, as it does when she has no connection
    await ev("const real = window.fetch.bind(window); window.fetch = (u, o) => (String(u && u.url ? u.url : u).includes('/api/file') ? Promise.reject(new TypeError('offline')) : real(u, o)); null");
    const ids = await ev(`(() => { const W = window; const d = W.wrizoCreateDrawer('Harbor Books'); const now = '2026-05-01T00:00:00.000Z';
      W.wrizoApplyRemoteProject({ id: 'auto-set-' + d.id, title: 'Harbor Books', type: 'creative', storyPlanId: null, drawerId: d.id, createdAt: now, updatedAt: now });
      const p = W.wrizoCreateProject('Salt Road'); W.wrizoSetProjectDrawer(p.id, d.id);
      W.wrizoCreateJournalPage({ id: 'old1', text: 'An older page.', projectId: p.id, origin: 'project', source: 'page', pageType: 'manuscript', createdAt: now });
      W.wrizoCreateJournalPage({ id: 'here', text: 'Salt on his coat.', createdAt: new Date().toISOString(), origin: 'loose', source: 'page', pageType: 'manuscript' }); W.wrizoFlushNow(); return { drawer: d.id, auto: 'auto-set-' + d.id, doc: p.id }; })()`);
    await ev(`localStorage.setItem('wrizo-mode-page-here', 'drafting'); location.hash = '#/page/here'; null`);
    if (!(await until("!!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", 'the page', 45000))) unreached.push('page');
    await sleep(900);
    return ids;
  };
  // SUPERSEDED (Fable, Dec 27, 12:16 am: Import is one window; the Project is chosen in its head). As it stood:
  //> const pick = async (title) => {
  //>   if (!(await until("!!document.querySelector('.import-binder')", 'the picker', 10000))) { unreached.push('picker'); return; }
  //>   await ev(`document.querySelectorAll('.import-binder').forEach((b) => b.toggleAttribute('data-pick-me', b.textContent === ${J(title)})); null`);
  //>   await press('[data-pick-me]', 500);
  //>   if (!(await until("!!document.querySelector('[data-import-open]')", 'the screen', 10000))) unreached.push('screen');
  //> };
  const pick = async (title) => {
    if (!(await until("!!document.querySelector('[data-import-window] [data-import-open]')", 'the window', 15000))) { unreached.push('window'); return; }
    await press('[data-import-place]', 400);
    await ev(`document.querySelectorAll('[data-import-places] button').forEach((b) => b.toggleAttribute('data-pick-me', b.textContent === ${J(title)})); null`);
    await press('[data-pick-me]', 500);
  };
  const openDoor = async (title = 'Harbor Books') => {
    if (await ev("document.documentElement.dataset.theme === 'nomad' && !!document.querySelector('.nomad-here')")) await press('.nomad-here', 900);
    // SUPERSEDED (PRESETS-B, Dec 25: Import a Draft and Import a Folder of Notes left the Projects list for the New window (the menu review, piece F)). As it stood:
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
    await pick(title);
  };
  // (by way of Home: the screen keeps the Project chosen on it for as long as it stays up)
  // SUPERSEDED (Fable, Dec 27, 12:16 am: Import is one window: the old address opens the window over where she is). As it stood:
  //> const scoped = async (projectId) => { await ev("location.hash = '#/'; null"); await sleep(300); await ev(`location.hash = '#/project/${projectId}/import'; null`); if (!(await until("!!document.querySelector('[data-import-open]')", 'the screen', 10000))) unreached.push('scoped screen'); await sleep(300); };
  const scoped = async (projectId) => { await close(); lastAt = projectId; await ev("location.hash = '#/'; null"); await sleep(300); await ev(`location.hash = '#/project/${projectId}/import'; null`); if (!(await until("!!document.querySelector('[data-import-window] [data-import-open]')", 'the window', 10000))) unreached.push('scoped window'); await sleep(300); };
  const makeNow = async (label = 'made') => { await press('[data-file-go]', 200); if (!(await until("!!document.querySelector('[data-file-done]')", label, 40000))) unreached.push(label); await sleep(400); };
  const inProject = (s, id) => s.entries.filter((e) => e.projectId === id && !e.deletedAt).sort((a, b) => (a.orderIndex ?? 1e9) - (b.orderIndex ?? 1e9) || a.createdAt.localeCompare(b.createdAt));
  const plainPics = (t) => t.replace(/!\[([^\]]*)\]\(file:[^)]*\)\{[^}]*\}/g, '![$1](PICTURE)');
  const names = (want) => want.sections.map((s) => s.name ?? 'Before the first chapter');
  // the Doc this run's press made: the one that was not there before it (the app keeps Projects of its own)
  const madeSince = (after, before) => after.projects.find((p) => !p.deletedAt && !before.projects.some((b) => b.id === p.id));
  const livingProjects = (s) => s.projects.filter((p) => !p.deletedAt).length;
  // what stays behind of the sample story, in every kind of file that keeps them: the comments, the text box, the header and footer, and its own fonts
  const BEHIND = ['2 comments', '1 text box', 'the header and footer', 'the file’s own fonts'];

  await app.emulateDpr(1, 2560, 1250);
  let ids = await boot();
  // F1: the door
  await openDoor();
  // SUPERSEDED (Fable, Dec 27, 12:16 am: Import is one window). As it stood:
  //> const screen = await ev(`({ open: document.querySelector('[data-import-open]')?.textContent.trim(), types: document.querySelector('[data-import-types]')?.textContent, drop: document.querySelector('.wz-import-file')?.textContent, input: !!document.querySelector('[data-import-file-input]'), box: !!document.querySelector('.import-textarea'), go: document.querySelector('.import-go')?.disabled, framed: !!document.querySelector('[data-import-frame]') })`);
  const screen = await ev(`({ open: document.querySelector('[data-import-window] [data-import-open]')?.textContent.trim(), ways: [...document.querySelectorAll('[data-import-window] [data-import-way]')].map((w) => w.querySelector('.wz-export-name')?.textContent.trim()), drop: document.querySelector('[data-import-zone] p')?.textContent, input: !!document.querySelector('[data-import-file-input]'), box: !!document.querySelector('[data-import-window] .import-textarea'), go: !!document.querySelector('[data-import-paste-go]') })`);
  await ev("(() => { const a = document.querySelector('.import-textarea'); Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set.call(a, 'Pasted words.'); a.dispatchEvent(new Event('input', { bubbles: true })); })(); null");
  await sleep(200);
  // SUPERSEDED (Fable, Dec 27, 12:59 am: with the field empty its button is left out; with something pasted it is the dark one). As it stood:
  //> const pasteOn = await ev("document.querySelector('.import-go')?.disabled === false");
  const pasteOn = await ev("!!document.querySelector('[data-import-paste-go]')");
  await frame('import-door-machina-2560');
  // SUPERSEDED (EXPORT, Dec 24: the door opens a screenplay file too). The original's kinds, verbatim:
  //>  screen.types === 'Word, OpenDocument, Markdown, Plain Text, Web Page, Rich Text' &&
  // SUPERSEDED (EXPORT, Dec 26: an e-book of hers opens too, Fable's "moving house"). The successor before it, verbatim:
  //>  screen.types === 'Word, OpenDocument, Markdown, Plain Text, Web Page, Rich Text, Final Draft, Fountain, Highland, Fade In' &&
  // SUCCESSOR:
  // SUPERSEDED (Fable, Dec 27, 12:16 am: the kinds stand as the Export window draws its ways, and the paste field is in the same window). The successor before it, verbatim:
  //> ok('F1 the door: Open a File with its kinds and the drop line, and the paste box as before', screen.open === 'Open a File' && screen.types === 'Word, OpenDocument, Markdown, Plain Text, Web Page, Rich Text, E-book, Final Draft, Fountain, Highland, Fade In' && /Or drop it anywhere on this screen\./.test(screen.drop ?? '') && screen.input && screen.box && screen.go === true && screen.framed && pasteOn, { screen, pasteOn });
  // SUCCESSOR (Fable, Jan 1, 2027: no "a" in the app's menus; Nick, 12:05 am). The old line, verbatim:
  //> ok('F1 [one window] the window: Open a File, the ten kinds by name, the drop place, and a paste field whose button appears with the first word', screen.open === 'Open a File' && J(screen.ways) === J(['Word', 'E-Book', 'Web Page', 'Markdown', 'Plain Text', 'Rich Text', 'OpenDocument', 'Screenplay', 'Scrivener Project', 'A Folder of Notes']) && screen.drop === 'Drop a file here' && screen.input && screen.box && screen.go === false && pasteOn, { screen, pasteOn });
  ok('F1 [one window] the window: Open a File, the ten kinds by name, the drop place, and a paste field whose button appears with the first word', screen.open === 'Open File' && J(screen.ways) === J(['Word', 'E-Book', 'Web Page', 'Markdown', 'Plain Text', 'Rich Text', 'OpenDocument', 'Screenplay', 'Scrivener Project', 'Folder of Notes']) && screen.drop === 'Drop file here' && screen.input && screen.box && screen.go === false && pasteOn, { screen, pasteOn });

  // F2, F3, F4: story.docx into her Project: a new Doc, then taken back
  const want = EXPECTED['story.docx'];
  const before = await store();
  await give(fix('story.docx'));
  await planReady('story plan');
  await sleep(400);
  const plan = await readPlan();
  const unchanged = await store();
  await frame('import-plan-docx-machina-2560');
  const yours = (plan?.yours ?? []).join(' | ');
  ok('F2 before she presses: her file, what stays behind, its Sections with names and words, nothing written',
    !!plan && /story\.docx/.test(plan.yours[0] ?? '') && /3 notes/.test(yours) && /1 table/.test(yours) && /1 picture/.test(yours)
    && J(plan.behind) === J(BEHIND) && J(plan.sections.map((s) => s[0])) === J(names(want)) && plan.sections.every((s) => s[1] > 0)
    // SUPERSEDED (Fable, Dec 27: the app says Page, and nothing asks how it lands). As it stood:
    //> && /^A new Doc: /.test(plan.where ?? '') && /Make 4 Sections$/.test(plan.go ?? '') && plan.says === 'Undo takes all of it back.' && !plan.signin && J(plan.kinds) === J([['manuscript', 'true'], ['research', 'false'], ['note', 'false']])
    && /^A new Page: /.test(plan.where ?? '') && /Make 4 Sections$/.test(plan.go ?? '') && plan.says === 'Undo takes all of it back.' && !plan.signin && J(plan.kinds) === J([])
    && live(unchanged) === live(before) && unchanged.projects.length === before.projects.length, { plan, before: live(before), after: live(unchanged) });

  await makeNow('story made');
  const made = await store();
  const fresh = made.projects.filter((p) => !p.deletedAt && !before.projects.some((b) => b.id === p.id));
  const doc = fresh[0];
  const secs = doc ? inProject(made, doc.id) : [];
  const words = ['A story in three chapters', 'boats came in under the quay', 'Low water came at four', 'The bell rang'];
  const refs = secs.flatMap((e) => [...e.text.matchAll(/\((file:[a-z0-9]+)\)/g)].map((m) => m[1]));
  const held = refs.length ? await ev(`window.wrizoFiles.fileUrl(${J(refs[0])})`) : null;
  await frame('import-done-machina-2560');
  ok('F3 one press makes a new Doc in her Project with a Section for each chapter, in order, with notes, table and picture',
    fresh.length === 1 && doc?.drawerId === ids.drawer && !String(doc.id).startsWith('auto-set-') && secs.length === 4 && J(secs.map((e) => e.pageSettings?.name ?? null)) === J(want.sections.map((s) => s.name))
    && secs.every((e, i) => e.text.includes(words[i]) && e.pageType === 'manuscript' && e.source === 'page' && !!e.importedAt) && secs.some((e) => e.text.includes('| Monday |')) && secs.some((e) => /\[\^/.test(e.text)) && refs.length === 1 && String(held).startsWith('blob:'),
    { fresh: fresh.map((p) => p.title), drawer: doc?.drawerId === ids.drawer, names: secs.map((e) => e.pageSettings?.name), starts: secs.map((e) => e.text.slice(0, 60)), refs, held });
  const first = secs.map((e) => ({ name: e.pageSettings?.name ?? null, level: e.pageSettings?.level ?? 0, text: plainPics(e.text) }));

  await press('[data-file-undo]', 900);
  const undone = await store();
  const stillHeld = refs.length ? await ev(`window.wrizoFiles.fileUrl(${J(refs[0])})`) : null;
  ok('F4 Undo takes back all of it: the Sections and the Doc to the Trash, the picture too',
    !!(await ev("!!document.querySelector('[data-file-undone]')")) && secs.every((e) => !!undone.entries.find((x) => x.id === e.id)?.deletedAt) && !!undone.projects.find((p) => p.id === doc?.id)?.deletedAt && !String(stillHeld).startsWith('blob:'),
    { stillHeld, live: live(undone), was: live(before) });
  await app.key('Escape');
  await sleep(500);
  ok('F19 after the press and Undo the keys are still the window’s: Escape closes it', !(await ev("!!document.querySelector('[data-import-file]')")), await ev("document.activeElement?.tagName + ' ' + String(document.activeElement?.className).slice(0, 60)"));
  await close();

  // F5, F6: into a Doc of hers, after what is there; Open goes into it
  await scoped(ids.doc);
  await give(fix('story.txt'));
  await planReady('txt plan');
  const txtPlan = await readPlan();
  await makeNow('txt made');
  const into = await store();
  const inDoc = inProject(into, ids.doc);
  ok('F5 into a Doc she chose, the new Sections stand after the one there', /^Into Salt Road$/.test(txtPlan?.where ?? '') && inDoc.length === 5 && inDoc[0].id === 'old1'
    && J(inDoc.slice(1).map((e) => e.pageSettings?.name ?? null)) === J([null, ...EXPECTED['story.txt'].sections.slice(1)]) && livingProjects(into) === livingProjects(before), { where: txtPlan?.where, names: inDoc.map((e) => e.pageSettings?.name ?? e.id) });
  await press('[data-file-open-made]', 1500);
  const at6 = await ev('location.hash');
  ok('F6 Open goes into the first Section made', !!inDoc[1] && at6.includes(inDoc[1].id) && !!(await ev("!!document.querySelector('.forward-only-editor')")), { at6, want: inDoc[1]?.id });

  // F8: Markdown with its picture beside it
  ids = await boot();
  await scoped(ids.auto);
  await give(fix('story.md'), fix('harbor.png'));
  await planReady('md plan');
  const mdPlan = await readPlan();
  await frame('import-plan-md-machina-2560');
  await close();
  await give(fix('story.txt'));
  await planReady('txt plan 2');
  const txt2 = await readPlan();
  await close();
  // two drafts at once: the first opens, and the screen says the other was not
  await give(fix('story.md'), fix('harbor.png'), fix('story.txt'));
  await planReady('two drafts');
  const two = await readPlan();
  await close();
  ok('F8 story.md with its picture beside it, and story.txt: their chapters; two drafts at once, and the other is counted',
    J(mdPlan?.sections.map((s) => s[0])) === J(names(EXPECTED['story.md'])) && /1 picture/.test((mdPlan?.yours ?? []).join(' ')) && /1 table/.test((mdPlan?.yours ?? []).join(' ')) && (mdPlan?.behind ?? []).length === 0
    && J(txt2?.sections.map((s) => s[0])) === J(['Before the first chapter', ...EXPECTED['story.txt'].sections.slice(1)])
    && /story\.md/.test(two?.yours[0] ?? '') && J(two?.behind) === J(['1 other file: open it on its own']), { md: mdPlan, txt: txt2, two });

  // F15: a web page, read by the browser's own page reader (the box's check uses a stand-in)
  ids = await boot();
  const beforeWeb = await store();
  await scoped(ids.auto);
  await give(fix('story.html'));
  await planReady('html plan');
  const webPlan = await readPlan();
  await frame('import-plan-html-machina-2560');
  await makeNow('html made');
  const web = await store();
  const webDoc = web.projects.find((p) => !p.deletedAt && !beforeWeb.projects.some((b) => b.id === p.id));
  const webSecs = webDoc ? inProject(web, webDoc.id) : [];
  const wordsOf = (p) => (p?.sections ?? []).map((s) => s[1]);
  const [wordFile, webFile] = [wordsOf(plan), wordsOf(webPlan)];
  ok('F15 story.html: the chapters as the Word file has them, its table and picture, and what stays behind',
    J(webPlan?.sections.map((s) => s[0])) === J(names(EXPECTED['story.html'])) && J(webPlan?.behind) === J(BEHIND)
    && webFile[1] === wordFile[1] && webFile[2] === wordFile[2] && webFile[3] === wordFile[3] + 1 && webSecs.length === 4
    && webSecs.some((e) => e.text.includes('| Monday |')) && webSecs.filter((e) => /\(file:[a-z0-9]+\)/.test(e.text)).length === 1 && webSecs.some((e) => e.text.includes('[^e1]'))
    && webSecs.some((e) => e.text.includes('What She Kept') && !e.text.includes('**What She Kept**')), { plan: webPlan, word: wordFile, made: webSecs.map((e) => e.text.slice(0, 80)) });
  await press('[data-file-undo]', 600);
  await close();
  // F16: Rich Text
  await scoped(ids.auto);
  await give(fix('story.rtf'));
  await planReady('rtf plan');
  const rtfPlan = await readPlan();
  ok('F16 story.rtf: its chapters, the tracked change taken, and what stays behind',
    J(rtfPlan?.sections.map((s) => s[0])) === J(names(EXPECTED['story.rtf'])) && J(rtfPlan?.behind) === J(BEHIND) && J(wordsOf(rtfPlan).slice(1)) === J(wordsOf(plan).slice(1))
    && !!(await ev("!!document.querySelector('[data-file-tracked]')")), { rtf: rtfPlan, word: wordsOf(plan) });
  await close();

  // F17: OpenDocument
  await scoped(ids.auto);
  await give(fix('story.odt'));
  await planReady('odt plan');
  const odtPlan = await readPlan();
  ok('F17 story.odt: the Word file’s Sections word for word, the tracked change taken, and what stays behind',
    J(odtPlan?.sections) === J(plan.sections) && J(odtPlan?.behind) === J(BEHIND) && !!(await ev("!!document.querySelector('[data-file-tracked]')")), { odt: odtPlan, word: plan.sections });
  await close();

  // F9: files that cannot come in
  const trapFile = await trap();
  const clean = await store();
  const refusals = [];
  for (const [file, key, says] of [[fix('locked.docx'), 'importLocked', 'This file is locked with a password.'], [fix('old-word-97.doc'), 'importOldWord', 'This is an old kind of Word file. Open it in Word and save it as .docx.'], [fix('cut-short.docx'), 'importNotWhole', 'This file is not whole.'],
    [fix('not-a-word-file.docx'), 'importNotWord', 'This is not a Word file.'], [fix('no-words.docx'), 'importNoWords', 'There are no words in this file.'], [trapFile, 'importTooBig', 'This file is too big.']]) {
    await give(file);
    await planReady(path.basename(file));
    const r = await readPlan();
    refusals.push({ file: path.basename(file), key: r?.refused, says: r?.refusedSays, go: r?.go, ok: r?.refused === key && r?.refusedSays === says && !r?.go });
    if (file.endsWith('locked.docx')) await frame('import-refused-machina-2560');
    await close();
  }
  const after = await store();
  ok('F9 each file that cannot come in says so in one line, and nothing is made', refusals.every((r) => r.ok) && live(after) === live(clean) && after.projects.length === clean.projects.length, refusals);

  // F10: dragged and dropped
  await scoped(ids.auto);
  await ev(`(() => { const dt = new DataTransfer(); dt.items.add(new File([${J(fs.readFileSync(fix('story.md'), 'utf8'))}], 'dropped.md', { type: 'text/markdown' })); window.__dt = dt; document.querySelector('.import-textarea').dispatchEvent(new DragEvent('dragenter', { bubbles: true, cancelable: true, dataTransfer: dt })); })(); null`);
  await sleep(300);
  const marked = await ev("document.querySelector('[data-import-drop]')?.textContent ?? null");
  await frame('import-dragging-machina-2560');
  const took = await ev(`(() => { const area = document.querySelector('.import-textarea'); const o = new DragEvent('dragover', { bubbles: true, cancelable: true, dataTransfer: window.__dt }); area.dispatchEvent(o); const d = new DragEvent('drop', { bubbles: true, cancelable: true, dataTransfer: window.__dt }); area.dispatchEvent(d); return [o.defaultPrevented, d.defaultPrevented]; })()`);
  await planReady('dropped plan');
  const dropped = await readPlan();
  const where10 = await ev('location.hash');
  await close();
  // SUPERSEDED (Fable, Dec 27, 12:16 am: Import is one window: the old address opens the window over where she is, and the hash goes back there). As it stood:
  //> ok('F10 a file dragged over the screen says so, and dropped it opens; the app never leaves', marked === 'Drop it here' && J(took) === J([true, true]) && /dropped\.md/.test(dropped?.yours[0] ?? '') && where10 === `#/project/${ids.auto}/import` && !(await ev("!!document.querySelector('[data-import-drop]')")), { marked, took, where10, yours: dropped?.yours });
  ok('F10 [one window] a file dragged over the window says so, and dropped it opens; the app never leaves', marked === 'Drop it here' && J(took) === J([true, true]) && /dropped\.md/.test(dropped?.yours[0] ?? '') && where10 === '#/' && !(await ev("!!document.querySelector('[data-import-drop]')")), { marked, took, where10, yours: dropped?.yours });

  // F11: nothing goes anywhere else
  await ev('performance.clearResourceTimings(); null');
  await give(fix('linked-picture.docx'));
  await planReady('linked plan');
  const linkedPlan = await readPlan();
  await makeNow('linked made');
  await press('[data-file-undo]', 600);
  await close();
  await give(fix('story.docx'));
  await planReady('story again');
  await makeNow('story made again');
  await press('[data-file-undo]', 600);
  await close();
  const sent = await ev("performance.getEntriesByType('resource').map((e) => e.name)");
  const origin = await ev('location.origin');
  ok('F11 nothing goes anywhere else, and the address in a file is never asked for', /1 linked picture/.test((linkedPlan?.behind ?? []).join(' ')) && sent.every((u) => u.startsWith(origin) || u.startsWith('blob:') || u.startsWith('data:')) && !sent.some((u) => u.includes('example.com')), { sent: sent.filter((u) => !u.startsWith(origin)), linked: linkedPlan?.behind });

  // F12: a novel
  ids = await boot();
  await scoped(ids.auto);
  const beforeBig = await store();
  await ev("window.__seen = []; new MutationObserver(() => { for (const s of ['[data-file-reading]', '.wz-folder-middle .wz-folder-said']) { const e = document.querySelector(s); if (e && !window.__seen.includes(e.textContent)) window.__seen.push(e.textContent); } }).observe(document.body, { childList: true, subtree: true, characterData: true }); null");
  let t0 = Date.now();
  await give(fix('novel-150000-words.docx'));
  await planReady('novel plan');
  const readMs = Date.now() - t0;
  const novel = await readPlan();
  await frame('import-plan-novel-machina-2560');
  t0 = Date.now();
  await makeNow('novel made');
  const makeMs = Date.now() - t0;
  const seen = await ev('window.__seen');
  const big = await store();
  const bigDoc = madeSince(big, beforeBig);
  const bigSecs = bigDoc ? inProject(big, bigDoc.id) : [];
  ok('F12 a 150,000-word novel: read and made quickly, saying how far', novel?.sections.length === 40 && readMs < 15000 && makeMs < 15000 && seen.some((s) => /Reading novel-150000-words\.docx/.test(s)) && seen.some((s) => /Making \d+ of 40/.test(s)) && bigSecs.length === 40,
    { readMs, makeMs, sections: novel?.sections.length, seen: [seen.length, seen.slice(0, 3)], made: bigSecs.length });
  await close();

  // F7: the round trip in the app: the Doc of story.docx out by the Export window, and dropped back
  ids = await boot();
  await scoped(ids.auto);
  const r0 = await store();
  await give(fix('story.docx'));
  await planReady('round plan');
  await makeNow('round made');
  const r1 = await store();
  const d1 = madeSince(r1, r0);
  const s1 = d1 ? inProject(r1, d1.id) : [];
  await close();
  await ev(`localStorage.setItem('wrizo-mode-page-' + ${J(s1[0]?.id ?? '')}, 'drafting'); location.hash = '#/page/${s1[0]?.id}'; null`);
  if (!(await until("!!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", 'the first Section', 30000))) unreached.push('first Section');
  await sleep(1200);
  await ev(`window.__blobs = []; HTMLAnchorElement.prototype.click = function () {}; { const keep = URL.createObjectURL.bind(URL); URL.createObjectURL = (b) => { const u = keep(b); if (b instanceof Blob) window.__blobs.push(b); return u; }; } null`);
  if (!(await ev("!!document.querySelector('[data-export-window]')"))) { await app.keyCombo('e', { shift: true }); await sleep(900); }
  if (!(await until("!!document.querySelector('[data-export-window] [data-export-before]')", 'the Export window', 15000))) unreached.push('export window');
  await press('[data-export-quick="docx"]', 600);
  if (!(await until("window.__blobs.some((b) => b.type.startsWith('application/vnd'))", 'the Word file', 40000))) unreached.push('the Word file');
  const b64 = await ev(`(async () => { const b = window.__blobs.filter((x) => x.type.startsWith('application/vnd')).pop(); if (!b) return ''; const a = new Uint8Array(await b.arrayBuffer()); let s = ''; for (let i = 0; i < a.length; i += 0x8000) s += String.fromCharCode(...a.subarray(i, i + 0x8000)); return btoa(s); })()`);
  const round = path.join(TMP, 'round.docx');
  fs.writeFileSync(round, Buffer.from(b64, 'base64'));
  await app.key('Escape');
  await sleep(500);
  await scoped(ids.auto);
  await give(round);
  await planReady('round back');
  const back = await readPlan();
  await makeNow('round made again');
  const r2 = await store();
  const d2 = madeSince(r2, r1);
  const s2 = d2 ? inProject(r2, d2.id) : [];
  const second = s2.map((e) => ({ name: e.pageSettings?.name ?? null, level: e.pageSettings?.level ?? 0, text: plainPics(e.text) }));
  const before7 = s1.map((e) => ({ name: e.pageSettings?.name ?? null, level: e.pageSettings?.level ?? 0, text: plainPics(e.text) }));
  // both sides and the file itself go with the run's pictures, to be read when they differ; the printed line says where they first part
  if (FRAMES) { fs.mkdirSync(FRAMES, { recursive: true }); fs.writeFileSync(path.join(FRAMES, 'round.json'), J({ before: before7, after: second })); if (fs.existsSync(round)) fs.copyFileSync(round, path.join(FRAMES, 'round.docx')); }
  const parted = () => { for (let i = 0; i < Math.max(before7.length, second.length); i += 1) { const a = before7[i] ?? {}, b = second[i] ?? {}; if (J(a) === J(b)) continue; let k = 0; while (k < (a.text ?? '').length && a.text[k] === b.text?.[k]) k += 1; return { at: i, name: [a.name, b.name], level: [a.level, b.level], was: (a.text ?? '').slice(Math.max(0, k - 40), k + 80), now: (b.text ?? '').slice(Math.max(0, k - 40), k + 80) }; } return null; };
  ok('F7 the round trip: out by the Export window as Word and dropped back: the same Sections, the same words', before7.length === 4 && J(second) === J(before7), { count: [before7.length, second.length], parted: parted(), behind: back?.behind });
  await close();

  // F13: Escape, then Back
  ids = await boot();
  await openDoor();
  await give(fix('story.md'));
  await planReady('escape plan');
  await app.key('Escape');
  await sleep(500);
  // SUPERSEDED (Fable, Dec 27, 12:16 am: Import is one window: Escape closes it and she is on her Page; there is no screen under it to go back from). As it stood:
  //> const gone = await ev("({ window: !!document.querySelector('[data-import-file]'), box: !!document.querySelector('.import-textarea') })");
  //> await press('[data-import-back]', 1200);
  //> ok('F13 Escape closes the window and the screen is as it was; Back returns her to her Page', !gone.window && gone.box && (await ev('location.hash')) === '#/page/here', { gone, hash: await ev('location.hash') });
  const gone = await ev("({ window: !!document.querySelector('[data-import-window]'), page: !!document.querySelector('.forward-only-editor') })");
  ok('F13 [one window] Escape closes it and she is on her Page', !gone.window && gone.page && (await ev('location.hash')) === '#/page/here', { gone, hash: await ev('location.hash') });
  lastAt = null;

  // F14: the four looks
  const feet = [], doors = [];
  for (const [w, h] of [[2560, 1250], [1366, 768]]) {
    await app.emulateDpr(1, w, h);
    for (const theme of ['machina', 'plateau', 'flux', 'nomad']) {
      ids = await boot(theme);
      await openDoor();
      await sleep(300);
      // SUPERSEDED (Fable, Dec 27, 12:16 am: Import is one window: the paste button appears with the first word, inside the window). As it stood:
      //> doors.push({ theme, w, ...(await ev("(() => { const c = document.querySelector('.import-draft'), b = document.querySelector('.import-go'); if (!c || !b) return { button: false }; c.scrollTop = 0; const a = c.getBoundingClientRect(), r = b.getBoundingClientRect(); return { button: true, foot: Math.round(r.bottom), edge: Math.round(Math.min(a.bottom, innerHeight)) }; })()")) });
      await ev("(() => { const a = document.querySelector('[data-import-window] .import-textarea'); Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set.call(a, 'Pasted words.'); a.dispatchEvent(new Event('input', { bubbles: true })); })(); null");
      await sleep(250);
      doors.push({ theme, w, ...(await ev("(() => { const c = document.querySelector('[data-import-window] .wz-export'), b = c?.querySelector('[data-import-paste-go]'); if (!c || !b) return { button: false }; const a = c.getBoundingClientRect(), r = b.getBoundingClientRect(); return { button: r.width > 0, foot: Math.round(r.bottom), edge: Math.round(Math.min(a.bottom, innerHeight)) }; })()")) });
      if (w === 1366) await frame(`import-door-${theme}-${w}`);
      await give(fix('story.docx'));
      await planReady(`plan ${theme} ${w}`);
      await sleep(600);
      // SUPERSEDED (Fable, Dec 27, 12:16 am: Import is one window: the window is the Import window). As it stood:
      //> const fit = await ev(`(() => { const win = document.querySelector('[data-import-file] .wz-folder'); if (!win) return { on: document.documentElement.dataset.theme, window: false }; const wr = win.getBoundingClientRect(); const inside = (s) => { const e = document.querySelector(s); if (!e) return false; const r = e.getBoundingClientRect(); return r.width > 0 && r.bottom <= wr.bottom + 0.5 && r.right <= wr.right + 0.5 && r.bottom <= innerHeight; }; return { on: document.documentElement.dataset.theme, go: inside('[data-file-go]'), cancel: inside('[data-file-cancel]'), says: inside('[data-file-says]'), w: [Math.round(wr.width), Math.round(wr.height)] }; })()`);
      const fit = await ev(`(() => { const win = document.querySelector('[data-import-window] .wz-export'); if (!win) return { on: document.documentElement.dataset.theme, window: false }; const wr = win.getBoundingClientRect(); const inside = (s) => { const e = document.querySelector(s); if (!e) return false; const r = e.getBoundingClientRect(); return r.width > 0 && r.bottom <= wr.bottom + 0.5 && r.right <= wr.right + 0.5 && r.bottom <= innerHeight; }; return { on: document.documentElement.dataset.theme, go: inside('[data-file-go]'), cancel: inside('[data-file-cancel]'), says: inside('[data-file-says]'), w: [Math.round(wr.width), Math.round(wr.height)] }; })()`);
      feet.push({ theme, w, ...fit });
      await frame(`import-plan-${theme}-${w}`);
      await close();
    }
  }
  ok('F18 the door at 2560 and at 1366: the paste box’s button is on the screen without scrolling', doors.length === 8 && doors.every((d) => d.button && d.foot <= d.edge), doors);
  ok('F14 the four looks at 2560 and 1366: the whole foot on screen', feet.length === 8 && feet.every((f) => f.on === f.theme && f.go && f.cancel && f.says), feet);
  ok('F0 every page and control was reached', unreached.length === 0, unreached);

  const green = checks.every((c) => c.pass) && checks.length === NAMES.length;
  console.log(`IMPORT-FILE-LIVE VERIFY: ${green ? 'PASS' : 'FAIL'} (${checks.length} checks)`);
  process.exitCode = green ? 0 : 1;
});
try { fs.rmSync(TMP, { recursive: true, force: true }); } catch { /* our own scratch; leave it if the browser still holds a file */ }
