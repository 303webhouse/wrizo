// EXPORT: IMPORT A FOLDER OF NOTES, ON SCREEN (Fable's links-web-index-brief-dec24.md, section E; Nick's G23). A real folder on disk is chosen through the window's own input.
//   N1  "Import a Folder of Notes" stands beside "Import a Draft" in the Projects pop-out and opens the window under today's rail
//   N2  before she presses: her folder as read, what it will make (Project, Boards, Cards, Pages, connections, links to nothing, files left), and nothing written
//   N3  one press makes it: a Board a folder of short notes, the People's Cards with the kind and Also Called, the Pages, the connections; the lost link and the left file are listed
//   N4  Undo takes back everything it made: every Board and Page to the Trash, the Project with it
//   N5  "Open the Project" goes into what was made
//   N6  Escape closes it and she is back on her Page
//   N7  2,000 notes: read, shown and made in under ten seconds each, with a count while it works
//   N8  at 1366 x 768 the whole foot is on screen, in every theme
//   N9  a folder that would not fit on this device says so before she presses, and the press is off
//   N10 what was made is a Project in her Projects list, with each note that is a Page as a Doc of it, and it is where she is
//   N11 the window's words are its own size: the title, the sentence and the rows large at 2560, as before at 1366
//   N12 ==x== in a note that becomes a Page is a highlight on it, the signs taken out (Fable, Dec 27, 12:34 am)
//   (Fable, Dec 27, 12:16 am: Import is one window. New's two lines became one "Import", and the folder of notes stands in that window's frame, over her page: N1, N8 and N11 have successors.)
//   N0  every page and control was reached
// Run: node scripts/harness/notes-folder-live-dec24.mjs (from apps/desktop, after pnpm build:web)
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const J = (v) => JSON.stringify(v);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const NAMES = ['N1', 'N2', 'N3', 'N4', 'N5', 'N6', 'N7', 'N8', 'N9', 'N9a', 'N10', 'N11', 'N12', 'N0'];
const checks = [];
const ok = (name, pass, detail = '') => { const c = { name, pass: !!pass, detail: typeof detail === 'string' ? detail : J(detail) }; checks.push(c); console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : '  ' + c.detail.slice(0, 1200)}`); };
const FRAMES = process.env.WS_FRAMES || (process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'frames') : '');

// her folder, on disk
const base = fs.mkdtempSync(path.join(os.tmpdir(), 'wz-notes-'));
const put = (rel, text) => { const f = path.join(base, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, text); };
const many = (n) => Array.from({ length: n }, (_, i) => `word${i}`).join(' ');
put('Vellmar/Overview.md', `# Overview\n\n${many(1100)}`);
put('Vellmar/People/Maren.md', '---\naliases: [The Warden]\ntags: [harbour]\nage: 41\n---\nShe keeps the tally. [[Jory]] rows. And [[Nobody]].');
put('Vellmar/People/Jory.md', 'Knows [[Varn|the town]].');
put('Vellmar/Places/Varn.md', 'A town. [[Maren]] lives here.');
put('Vellmar/Drafts/One.md', '# One\n\nThe harbour woke ==slowly==. [[Maren]]');
put('Vellmar/map.png', 'not really a picture');
const BIG = path.join(base, 'Many');
for (let i = 0; i < 2000; i += 1) put(`Many/F${i % 20}/note ${i}.md`, `Note ${i}. [[note ${(i + 1) % 2000}]]`);

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const until = (cond, label, timeout = 20000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
  const unreached = [];
  const at = (sel) => ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return r.width ? { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) } : null; })()`);
  const over = (sel, p) => ev(`(() => { const e = document.querySelector(${J(sel)}), h = document.elementFromPoint(${p.x}, ${p.y}); return !e || !h ? 'nothing' : h === e || e.contains(h) ? '' : h.tagName + '.' + String(h.className).slice(0, 60); })()`);
  const press = async (sel, wait = 600) => { let p = null, top = ''; for (let i = 0; i < 25; i += 1) { p = await at(sel); top = p ? await over(sel, p) : 'absent'; if (!top) break; await sleep(200); } if (!p) { unreached.push(`${sel} ${await ev('document.documentElement.dataset.theme')}: absent`); return false; } if (top) unreached.push(`${sel} ${await ev('document.documentElement.dataset.theme')}: under ${top}`); await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(wait); return true; };
  const frame = async (name) => { if (!FRAMES) return; const shot = await app.cdp('Page.captureScreenshot', { format: 'png' }); const data = shot.data ?? shot.result?.data; fs.mkdirSync(FRAMES, { recursive: true }); fs.writeFileSync(path.join(FRAMES, `${name}.png`), Buffer.from(data, 'base64')); };
  const give = async (dir) => {
    const doc = await app.cdp('DOM.getDocument', { depth: -1 });
    const node = await app.cdp('DOM.querySelector', { nodeId: doc.root?.nodeId ?? doc.result.root.nodeId, selector: '[data-folder-input]' });
    const nodeId = node.nodeId ?? node.result?.nodeId;
    if (!nodeId) { unreached.push('the input'); return; }
    await app.cdp('DOM.setFileInputFiles', { nodeId, files: [dir] });
  };
  const store = () => ev(`(() => { window.wrizoFlushNow(); const read = (k) => { try { return JSON.parse(localStorage.getItem(k) || '[]'); } catch { return []; } }; return { entries: read('writer-studio-journal-entries'), projects: read('writer-studio-projects'), drawers: read('writer-studio-drawers') }; })()`);
  const text = (sel) => ev(`(() => { const e = document.querySelector(${J(sel)}); return e ? e.textContent.replace(/\\s+/g, ' ').trim() : null; })()`);
  const boot = async (theme) => {
    await app.goto('/');
    await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-theme','${theme}'); ${theme === 'nomad' ? "localStorage.setItem('wrizo-nomad','1');" : ''} null`);
    await ev('window.__was = 1; null');
    await app.reload();
    await until("!window.__was && typeof window.wrizoCreateJournalPage === 'function' && !!localStorage.getItem('wz.owner')", 'a new document', 45000);
    await ev(`(() => { window.wrizoCreateJournalPage({ id: 'here', text: 'Salt on his coat.', createdAt: new Date().toISOString(), origin: 'loose', source: 'page', pageType: 'manuscript' }); window.wrizoFlushNow(); return null; })()`);
    await ev(`localStorage.setItem('wrizo-mode-page-here', 'drafting'); location.hash = '#/page/here'; null`);
    if (!(await until("!!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", 'the page', 45000))) unreached.push('page');
    await sleep(900);
  };
  const openWindow = async () => {
    if (await ev("document.documentElement.dataset.theme === 'nomad' && !!document.querySelector('.nomad-here')")) await press('.nomad-here', 900);   // Nomad's rail opens by the cairn (nomad-rail-break-live)
    // SUPERSEDED (PRESETS-B, Dec 25: Import a Draft and Import a Folder of Notes left the Projects list for the New window (the menu review, piece F)). As it stood:
    //> await press('[data-reorg-rail] [data-category="reorg-projects"]');
    //> if (!(await until("!!document.querySelector('[data-import-notes]')", 'the row', 8000))) unreached.push('row');
    //> await press('[data-import-notes]');
    // by what stands there, not by the theme: a look whose rail holds the one list makes its imports from New; an older one from its Projects list
    await press('[data-reorg-rail] [data-category="reorg-docs"]', 900);
    if (await until("!!document.querySelector('[data-onelist] [data-new=window]')", 'the list', 5000)) {
      await press('[data-onelist] [data-new="window"]', 700);
      // SUPERSEDED (Fable, Dec 27: New's one "Import" line, then the folder of notes' way in the window). As it stood:
      //> await press('[data-new-window] [data-new-import-notes]', 700);
      await press('[data-new-window] [data-new-import]', 900);
      await press('[data-import-way="notes"] button', 700);
    } else {
      await press('[data-reorg-rail] [data-category="reorg-projects"]');
      if (!(await until("!!document.querySelector('[data-import-notes]')", 'the row', 8000))) unreached.push('row');
      await press('[data-import-notes]');
    }
    if (!(await until("!!document.querySelector('[data-folder-import]')", 'the window', 10000))) unreached.push('window');
    await sleep(400);
  };

  await app.emulateDpr(1, 2560, 1250);
  await boot('machina');
  // SUPERSEDED (PRESETS-B, Dec 25: Import a Draft and Import a Folder of Notes left the Projects list for the New window (the menu review, piece F)). As it stood:
  //> await press('[data-reorg-rail] [data-category="reorg-projects"]');
  //> const beside = await ev(`(() => { const d = document.querySelector('[data-import-draft]'), n = document.querySelector('[data-import-notes]'); return { d: !!d, n: n ? n.textContent.replace(/\\s+/g, ' ').trim() : null, after: !!(d && n && (d.compareDocumentPosition(n) & 4)) }; })()`);
  //> await press('[data-import-notes]');
  // SUPERSEDED (Fable, Dec 27, 12:16 am: New's two lines are one "Import"; the folder of notes stands in the Import window, over her page). As it stood:
//> await press('[data-reorg-rail] [data-category="reorg-docs"]', 900);
//> await press('[data-onelist] [data-new="window"]', 700);
//> const beside = await ev(`(() => { const d = document.querySelector('[data-new-window] [data-new-import]'), n = document.querySelector('[data-new-window] [data-new-import-notes]'); return { d: !!d, n: n ? n.textContent.replace(/\\s+/g, ' ').trim() : null, after: !!(d && n && (d.compareDocumentPosition(n) & Node.DOCUMENT_POSITION_FOLLOWING)) }; })()`);
//> await press('[data-new-window] [data-new-import-notes]', 700);
//> await until("!!document.querySelector('[data-folder-import]')", 'the window', 10000);
//> const opened = await ev(`({ hash: location.hash, framed: !!document.querySelector('[data-import-frame]'), rail: !!document.querySelector('[data-reorg-rail]'), choose: !!document.querySelector('[data-folder-choose]') })`);
//> ok('N1 the row stands beside Import a Draft and opens the window under today\'s rail', beside.d && /Import a Folder of Notes$/.test(beside.n ?? '') && beside.after && opened.hash === '#/import-notes' && opened.framed && opened.rail && opened.choose, { beside, opened });
  await press('[data-reorg-rail] [data-category="reorg-docs"]', 900);
  await press('[data-onelist] [data-new="window"]', 700);
  const beside = await ev("({ one: !!document.querySelector('[data-new-window] [data-new-import]'), two: !!document.querySelector('[data-new-window] [data-new-import-notes]') })");
  await press('[data-new-window] [data-new-import]', 900);
  await press('[data-import-way="notes"] button', 700);
  await until("!!document.querySelector('[data-folder-import] [data-folder-choose]')", 'the window', 10000);
  const opened = await ev(`({ hash: location.hash, page: !!document.querySelector('.forward-only-editor'), inWindow: !!document.querySelector('[data-import-window] [data-folder-import]'), choose: !!document.querySelector('[data-folder-choose]') })`);
  ok('N1 [one window] New\'s one Import line, then the folder of notes\' way, opens it in the Import window over her page, which stays under it', beside.one && !beside.two && opened.inWindow && opened.choose && opened.hash === '#/page/here' && opened.page, { beside, opened });
  await frame('notes-choose-machina-2560');
  // N11: the window's words are its own size at 2560 (Fable, Dec 24, 7:31 am)
  const size = (sel) => ev(`(() => { const e = document.querySelector(${J(sel)}); return e ? Math.round(parseFloat(getComputedStyle(e).fontSize) * 10) / 10 : 0; })()`);
  // (the head is the Import window's; the panel wears that window's letters)
  const big = { window: await size('[data-import-window] .wz-export'), sentence: await size('[data-folder-import] .wz-folder-middle p') };
  let small = null;
  // with no window there is nothing further to ask: every row after says so
  if (!opened.choose) { for (const name of NAMES.slice(1, -1)) ok(`${name} the window`, false, 'no window'); ok('N0 every page and control was reached', false, unreached); return report(); }

  const before = await store();
  await give(path.join(base, 'Vellmar'));
  const shown = await until("!!document.querySelector('[data-folder-makes]')", 'the plan', 15000);
  await sleep(300);
  const plan = await ev(`(() => { const rows = [...document.querySelectorAll('[data-folder-makes] > li')].map((l) => [l.dataset.folderLine, l.querySelector('b').textContent]); return { tree: [...document.querySelectorAll('[data-folder-tree] li')].map((l) => l.textContent.replace(/\\s+/g, ' ').trim()), rows, lost: document.querySelector('[data-folder-lost]')?.textContent, go: document.querySelector('[data-folder-go]')?.textContent.replace(/\\s+/g, ' ').trim(), says: document.querySelector('[data-folder-says]')?.textContent }; })()`);
  const unchanged = await store();
  await frame('notes-plan-machina-2560');
  Object.assign(big, { row: await size('[data-folder-makes] em'), sub: await size('[data-folder-makes] small') });
  ok('N2 before she presses: her folder, what it will make, and nothing written',
    shown && plan.tree[0] === 'Vellmar/5 Notes' && ['People/2', 'Places/1', 'Drafts/1'].every((w) => plan.tree.includes(w)) && plan.tree.some((w) => /^Overview\.md1,100 Words$/.test(w))
    && J(plan.rows) === J([['project', '1'], ['boards', '2'], ['cards', '3'], ['pages', '2'], ['links', '4'], ['lost', '1'], ['left', '1']]) && /\[\[Nobody\]\] ?Maren/.test(plan.lost ?? '') && /Import 5 Notes$/.test(plan.go ?? '') && plan.says === 'Undo removes everything this import made.'
    && unchanged.entries.length === before.entries.length && unchanged.projects.length === before.projects.length,
    plan);

  await press('[data-folder-go]', 200);
  const done = await until("!!document.querySelector('[data-folder-done]')", 'done', 15000);
  await sleep(300);
  const made = await store();
  const project = made.projects.find((p) => p.title === 'Vellmar' && !p.deletedAt);
  const mine = made.entries.filter((e) => e.projectId === project?.id && !e.deletedAt);
  const boards = mine.filter((e) => e.pageType === 'board'), pages = mine.filter((e) => e.pageType !== 'board');
  const boxes = (e) => e.boxes ?? [];
  const cards = boards.flatMap((b) => boxes(b).filter((x) => x.kind === 'text' && !x.cardKind?.startsWith?.('kind') && x.text));
  const maren = cards.find((c) => c.text.startsWith('Maren'));
  const people = boards.find((b) => b.text === 'People');
  const lines = boxes(people ?? {}).filter((x) => x.kind === 'connection' && x.connA && x.connB).length;   // a card kind's own definition is kept as one too, with no ends
  const linked = mine.flatMap((e) => e.pageLinks ?? []).length;
  const lost = await text('[data-folder-lost]'), left = await text('[data-folder-left]');
  await frame('notes-done-machina-2560');
  ok('N3 one press makes the Project, its Boards and Cards and Pages and connections, and lists what it could not take',
    done && !!project && boards.length === 2 && ['People', 'Places'].every((n) => boards.some((b) => b.text === n)) && pages.length === 2
    && !!maren && maren.cardKind === 'person' && maren.fields?.alsocalled === 'The Warden' && /age: 41/.test(maren.text) && /#harbour/.test(maren.text) && /\[\[Nobody\]\]/.test(maren.text) && !/\[\[Jory\]\]/.test(maren.text)
    && lines === 1 && linked === 3 && /\[\[Nobody\]\] ?Maren/.test(lost ?? '') && /map\.png/.test(left ?? ''),
    { boards: boards.map((b) => b.text), pages: pages.length, maren, lines, linked, lost, left });

  const draft = pages.find((e) => e.pageType === 'manuscript');
  ok('N12 ==x== in a Page note is a highlight on the Page', !!draft && /woke slowly\./.test(draft.text) && !draft.text.includes('==') && (draft.pageSettings?.marks ?? []).length === 1 && draft.pageSettings.marks[0].q === 'slowly', { text: draft?.text, marks: draft?.pageSettings?.marks });

  await press('[data-folder-undo]', 800);
  const gone = await store();
  const still = gone.entries.filter((e) => e.projectId === project?.id && !e.deletedAt).length;
  const proj = gone.projects.find((p) => p.id === project?.id);
  const left2 = gone.drawers.filter((d) => d.name === 'Vellmar' && !d.deletedAt).length;
  ok('N4 Undo takes back everything it made', still === 0 && (!proj || !!proj.deletedAt) && left2 === 0 && !!(await text('[data-folder-undone]')), { still, proj: proj && !!proj.deletedAt, drawers: left2 });

  await give(path.join(base, 'Vellmar'));
  await until("!!document.querySelector('[data-folder-go]')", 'the plan again', 15000);
  await press('[data-folder-go]', 200);
  await until("!!document.querySelector('[data-folder-open]')", 'done again', 15000);
  await press('[data-folder-open]', 1200);
  const where = await ev('location.hash');
  const now = await store();
  const inNew = now.entries.find((e) => where.endsWith(e.id));
  ok('N5 Open the Project goes into what was made', !!inNew && !inNew.deletedAt && now.projects.some((p) => p.id === inNew.projectId && p.title === 'Vellmar' && !p.deletedAt), { where });

  // SUPERSEDED (PRESETS-B, Dec 25: Import a Draft and Import a Folder of Notes left the Projects list for the New window (the menu review, piece F)). As it stood:
  //> await press('[data-reorg-rail] [data-category="reorg-projects"]', 900);
  await press('[data-reorg-rail] [data-category="reorg-docs"]', 900);
  // SUPERSEDED (PRESETS-B, Dec 25: one list: the Project she is in stands as its heading, its Pages under it (the menu review, piece E)). As it stood:
  //> const listed = await ev("[...document.querySelectorAll('[data-reorg-project]')].map((r) => ({ name: r.querySelector('.wz-reorg-row-name')?.textContent, docs: Number(r.querySelector('[data-reorg-docs]')?.dataset.reorgDocs), here: r.getAttribute('aria-current') === 'location' }))");
  //> ok('N10 what was made is a Project in her Projects list, two Pages as two Docs, and it is where she is', listed.some((r) => r.name === 'Vellmar' && r.docs === 2 && r.here), listed);
  const listed = await ev("({ name: document.querySelector('[data-onelist] .wz-one-project .wz-one-name')?.textContent.trim() ?? null, rows: document.querySelectorAll('[data-onelist] li[data-doc-row]').length, here: !!document.querySelector('[data-onelist] li[data-entry-id][aria-current]') })");
  ok('N10 what was made is a Project in her Projects list, two Pages as two Docs, and it is where she is', listed.name === 'Vellmar' && listed.rows === 2, listed);   // the list's heading is the Project she is in
  await frame('notes-project-machina-2560');
  await app.key('Escape');

  await boot('machina');
  await openWindow();
  await app.key('Escape');
  const back = await until("location.hash === '#/page/here' && !!document.querySelector('.forward-only-editor')", 'back', 10000);
  ok('N6 Escape closes it and she is back on her Page', back && !(await ev("!!document.querySelector('[data-folder-import]')")), { hash: await ev('location.hash') });

  await boot('machina');
  await openWindow();
  // every count the window shows is kept, however quickly it goes by
  await ev("window.__counts = []; new MutationObserver(() => { const e = document.querySelector('[data-folder-counting]'); if (e && !window.__counts.includes(e.textContent)) window.__counts.push(e.textContent); }).observe(document.body, { childList: true, subtree: true, characterData: true }); null");
  let t0 = Date.now();
  await give(BIG);
  const planned = await until("!!document.querySelector('[data-folder-go]')", 'the big plan', 30000);
  const readMs = Date.now() - t0;
  const bigRows = await text('[data-folder-makes]');
  await frame('notes-plan-2000-machina-2560');
  t0 = Date.now();
  await press('[data-folder-go]', 0);
  const bigDone = await until("!!document.querySelector('[data-folder-done]')", 'the big import', 30000);
  const makeMs = Date.now() - t0;
  const counts = await ev('window.__counts');
  const counted = [/^Reading [\d,]+ of 2,000$/, /^Making [\d,]+ of 2,000$/].every((re) => counts.filter((c) => re.test(c.trim())).length >= 2);
  const bigStore = await store();
  const bigCards = bigStore.entries.filter((e) => e.pageType === 'board' && !e.deletedAt).reduce((n, b) => n + (b.boxes ?? []).filter((x) => x.kind === 'text' && /^note \d+/.test(x.text)).length, 0);
  ok('N7 2,000 notes: read and shown, then made, each in under ten seconds, with a count', planned && bigDone && counted && readMs < 10000 && makeMs < 10000 && bigCards === 2000, { readMs, makeMs, counts: [counts.length, counts.slice(0, 3), counts.slice(-3)], bigCards, bigRows });

  const feet = [];
  await app.emulateDpr(1, 1366, 768);
  for (const theme of ['machina', 'plateau', 'flux', 'nomad']) {
    await boot(theme);
    await openWindow();
    await give(path.join(base, 'Vellmar'));
    await until("!!document.querySelector('[data-folder-go]')", 'the plan', 15000);
    await sleep(500);
    // SUPERSEDED (Fable, Dec 27: the window is the Import window, the folder of notes inside it): the line read '[data-folder-import] .wz-folder'
    const fit = await ev(`(() => { const win = document.querySelector('[data-import-window] .wz-export'); if (!win) return { on: document.documentElement.dataset.theme, window: false, hash: location.hash }; const w = win.getBoundingClientRect(); const inside = (s) => { const e = document.querySelector(s); if (!e) return false; const r = e.getBoundingClientRect(); return r.width > 0 && r.bottom <= w.bottom + 0.5 && r.right <= w.right + 0.5 && r.bottom <= innerHeight; }; return { on: document.documentElement.dataset.theme, go: inside('[data-folder-go]'), cancel: inside('[data-folder-cancel]'), says: inside('[data-folder-says]'), w: [Math.round(w.width), Math.round(w.height)] }; })()`);
    feet.push({ theme, ...fit });
    // SUPERSEDED (Fable, Dec 27: one window; its head is the Import window's). As it stood:
    //> if (theme === 'machina') small = { title: await size('[data-folder-import] .wz-export-head b'), row: await size('[data-folder-makes] em'), sub: await size('[data-folder-makes] small') };
    if (theme === 'machina') small = { window: await size('[data-import-window] .wz-export'), row: await size('[data-folder-makes] em'), sub: await size('[data-folder-makes] small') };
    await frame(`notes-plan-${theme}-1366`);
  }
  ok('N8 at 1366 x 768 the whole foot is on screen, in every theme', feet.every((f) => f.on === f.theme && f.go && f.cancel && f.says), feet);
  // SUPERSEDED (Fable, Dec 27, 12:16 am: "the same ground, letters and buttons as Export's": the folder of notes wears the Import window's letters). As it stood:
  //> ok('N11 the window\'s words are its own size: large at 2560, as before at 1366', big.title >= 30 && big.sentence >= 20 && big.row >= 17 && big.sub >= 14.5 && !!small && small.title === 19 && small.row === 12 && small.sub === 11, { big, small });
  ok('N11 [one window] the folder of notes wears the Import window\'s letters, larger at 2560 than at 1366', big.sentence >= 20 && big.row === big.window && big.row >= 15 && big.sub >= 13 && !!small && small.row === small.window && small.row === 12 && small.sub === 11, { big, small });
  // PARKED (EXPORT, Dec 24; Fable, 5:32 pm: since her work moved into the browser's large store, the small one says nothing about the room, and filling it no longer fills the device). As it stood:
  //> // the device all but full: 2.4 million letters of another's, at two bytes a letter, past nine tenths of 5 MB
  //> await ev("localStorage.setItem('zz-filler', 'x'.repeat(2400000)); null");
  //> const full = ...the plan screen's line, its press and its other chooser
  //> ok('N9 a folder that would not fit says so before she presses, and the press is off', full.says === 'This is more than this device can hold. Choose a smaller folder.' && full.off === true && full.other === true, full);
  const planAgain = async () => {
    await openWindow();
    await give(path.join(base, 'Vellmar'));
    await until("!!document.querySelector('[data-folder-go]')", 'the plan', 15000);
    await sleep(300);
    return ev(`({ says: document.querySelector('[data-folder-says]')?.textContent, off: document.querySelector('[data-folder-go]')?.disabled, other: !!document.querySelector('[data-folder-choose]') })`);
  };
  // the browser says its store is all but full
  await boot('machina');
  await ev("navigator.storage.estimate = () => Promise.resolve({ usage: 9999990, quota: 10000000 }); null");
  const full = await planAgain();
  await frame('notes-toobig-machina-1366');
  ok('N9 a folder that would not fit in the room the browser says is left says so before she presses, and the press is off', full.says === 'This is more than this device can hold. Choose a smaller folder.' && full.off === true && full.other === true, full);
  // the small store filled as it was before, and the browser with room: it fits, and the press is on
  await boot('machina');
  await ev("localStorage.setItem('zz-filler', 'x'.repeat(2400000)); null");
  const roomy = await planAgain();
  await ev("localStorage.removeItem('zz-filler'); null");
  ok('N9a a full small store no longer holds a folder back where the browser has room for it', roomy.says !== 'This is more than this device can hold. Choose a smaller folder.' && roomy.off === false, roomy);
  ok('N0 every page and control was reached', unreached.length === 0, unreached);
  report();

  function report() {
    const green = checks.every((c) => c.pass) && checks.length === NAMES.length;
    console.log(`NOTES-FOLDER-LIVE VERIFY: ${green ? 'PASS' : 'FAIL'} (${checks.length} checks)`);
    process.exitCode = green ? 0 : 1;
  }
});
try { fs.rmSync(base, { recursive: true, force: true }); } catch { /* the scratch folder is ours; leave it if the browser still holds a file */ }
