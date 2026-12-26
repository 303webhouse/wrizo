// A SECTION WITH NOTHING IN IT STAYS HOME UNLESS SHE TICKS IT (EXPORT; Fable, Dec 26, 10:28 am, number 1): "In What Goes Out it stands unticked when the window opens, gray, with "No Words" at its end; she may
// tick it and then its name goes out alone, as today. Nothing in it means: no words, no drawing, no figure, and nothing that builds itself. The counts at the head, the picture, Copy Text, This Project and
// Publish go by the same list. "7 Sections With No Words" stays under Before You Export and still opens them."
//   EH1  the window opens with the Sections that have nothing unticked, gray, each saying No Words; written, drawn, a picture, a heading over written ones, a Contents that fills and a named Doc's Title Page (it
//        prints that name) stay ticked; the count says 7 of 9
//   EH2  Before You Export says how many Sections have no words, ticked or not, and pressing it opens What Goes Out at the first of them
//   EH3  Copy Text holds what is ticked and no name of what stays home; the Contents lists only what goes
//   EH4  she ticks one: it is no longer gray and its name goes out; the window opens afresh with it at home again
//   EH5  Publish opens with the same ticks, and its Sections tab says No Words on the same ones
//   EH6  This Project: a Page with nothing stands unticked and says so; inside a Page, its Sections with nothing stay home; ticked, the Page's name goes
//   EH7  one Section alone goes as it did: no ticks, and its file is made
//   EH9  in a Doc with no name the empty Title Page has nothing to print: it stays home
//   EH10 the count at her page's foot is the files' (Fable, Dec 26, 12:17 pm): as many pages as Export says as it opens, and one more while she stands in an empty Section
//   EH11 her Contents on its own page in Draft (NOMAD's list) says what Publish says: no Section with nothing in it
//   EH12 her first words under an empty heading give the heading its page at once, before the store has them (it saves two seconds after her pause)
//   EH0  every page opened and every control was reached
// Run: node scripts/harness/export-empty-home-live-dec26.mjs (from apps/desktop, after pnpm build:web)
import fs from 'node:fs';
import path from 'node:path';

Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const { menuAt } = await import('../menu-at.mjs');

const J = (v) => JSON.stringify(v);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const NAMES = ['EH1', 'EH8', 'EH2', 'EH3', 'EH4', 'EH5', 'EH6', 'EH7', 'EH9', 'EH10', 'EH11', 'EH12', 'EH0'];
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : J(detail) });
const FRAMES = process.env.WS_FRAMES || (process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'frames') : '');

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const until = (cond, label, timeout = 20000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
  const unreached = []; const shut = [];
  const at = (sel) => ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return r.width ? { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) } : null; })()`);
  const press = async (sel, wait = 500) => { const p = await at(sel); if (!p) { unreached.push(sel); return false; } await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(wait); return true; };
  const escape = async () => { for (const type of ['keyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type, key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 }); await sleep(600); };
  const frame = async (name) => { if (!FRAMES) return; const shot = await app.cdp('Page.captureScreenshot', { format: 'png' }); const data = shot.data ?? shot.result?.data; fs.mkdirSync(FRAMES, { recursive: true }); fs.writeFileSync(path.join(FRAMES, `${name}.png`), Buffer.from(data, 'base64')); };
  const textOf = (sel) => ev(`document.querySelector(${J(sel)})?.textContent.replace(/\\s+/g, ' ').trim() ?? null`);
  const fresh = async () => {
    await ev('window.__was = 1; null');
    await app.reload();
    return until("!window.__was && document.readyState === 'complete' && typeof window.wrizoCreateJournalPage === 'function' && !!localStorage.getItem('wz.owner')", 'a new document, signed in', 45000);
  };

  // HER PROJECT: a report of nine Sections, a second document, a loose Page with nothing in it, and a Page on its own that belongs to no Project
  let n = 0;
  const open = async (page = 'summary', { theme = 'machina', width = 2560, height = 1250 } = {}) => {
    const tag = `${Date.now().toString(36)}${++n}`;
    await app.emulateDpr(1, width, height);
    await ev("location.hash = '#/'; null"); await sleep(400);
    await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); localStorage.setItem('wrizo-theme', ${J(theme)}); null`);
    await fresh();
    const keys = ['title', 'toc', 'summary', 'findings', 'part', 'chapter', 'sketch', 'picture', 'cited', 'tide', 'ideas', 'solo', 'untTitle', 'untWords'];
    const ids = Object.fromEntries(keys.map((k) => [k, `eh-${tag}-${k}`]));
    await ev(`(() => { const W = window, ids = ${J(ids)};
      const born = (id, text, extra, k) => W.wrizoCreateJournalPage({ id, text, source: 'page', createdAt: '2026-04-01T00:00:' + String(k).padStart(2, '0') + '.000Z', ...extra });
      const drawer = W.wrizoCreateDrawer('The Harbour Wall');
      const loose = W.wrizoParts.autoSet(drawer.id);
      const report = W.wrizoCreateProject('Tide Report'); W.wrizoSetProjectDrawer(report.id, drawer.id);
      const other = W.wrizoCreateProject('Low Tide'); W.wrizoSetProjectDrawer(other.id, drawer.id);
      const section = (id, p, name, order, text, level, more, k) => { born(id, text, { origin: 'project', projectId: p.id, orderIndex: order }, k); W.wrizoPatchEntry(id, { pageSettings: { name, level, ...((more && more.settings) || {}) }, ...((more && more.patch) || {}) }); };
      section(ids.title, report, 'Title Page', 0, '', 0, { settings: { template: 'title' } }, 1);
      section(ids.toc, report, 'Table of Contents', 1, '', 0, null, 2);
      section(ids.summary, report, 'Summary', 2, 'The wall held until the ninth boat came home.', 0, null, 3);
      section(ids.findings, report, 'Findings', 3, '', 0, null, 4);
      section(ids.part, report, 'Part Two', 4, '', 0, null, 5);
      section(ids.chapter, report, 'Chapter One', 5, 'By noon the harbour master had a different number.', 1, null, 6);
      section(ids.sketch, report, 'Sketches', 6, '', 0, { patch: { strokes: [{ points: [{ x: 0.1, y: 0.2, p: 0.5 }, { x: 0.6, y: 0.3, p: 0.5 }] }] } }, 7);
      section(ids.picture, report, 'Plates', 7, '![](file:ehplate00001){w=400 h=300}', 0, null, 8);
      section(ids.cited, report, 'Works Cited', 8, '', 0, null, 9);
      section(ids.tide, other, 'Low Tide', 1, 'The flats went out to the edge of sight.', 0, null, 10);
      born(ids.ideas, '', { origin: 'project', projectId: loose.id, orderIndex: 1 }, 11); W.wrizoPatchEntry(ids.ideas, { pageSettings: { name: 'Ideas' } });
      born(ids.solo, '', { origin: 'loose' }, 12); W.wrizoPatchEntry(ids.solo, { pageSettings: { name: 'A Bare Page' } });
      const spare = W.wrizoCreateDrawer('Spare'), unnamed = W.wrizoCreateProject('Untitled'); W.wrizoSetProjectDrawer(unnamed.id, spare.id);
      section(ids.untTitle, unnamed, 'Title Page', 0, '', 0, { settings: { template: 'title' } }, 13);
      section(ids.untWords, unnamed, 'Summary', 1, 'Nobody has named this one yet.', 0, null, 14);
      W.wrizoFlushNow();
      return null; })()`);
    await ev(`Object.values(${J(ids)}).forEach((id) => localStorage.setItem('wrizo-mode-page-' + id, 'drafting')); history.replaceState(null, '', '/?reorg=1#/page/${ids[page]}'); null`);
    await fresh();
    if (!(await until("!!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", 'the page', 60000))) shut.push(page);
    if (theme === 'machina') await ev("window.machina2Clock?.('23:00'); document.documentElement.setAttribute('data-room', 'dark'); null");
    await sleep(1200);
    return ids;
  };

  const W = '[data-export-window]';
  const openWindow = async () => { if (!(await ev(`!!document.querySelector('${W}')`))) { await app.keyCombo('e', { shift: true }); await sleep(900); } return until(`!!document.querySelector('${W} [data-export-part], ${W} [data-export-way]')`, 'the Export window', 15000); };
  const closeWindow = async () => { for (let k = 0; k < 3 && (await ev(`!!document.querySelector('${W}')`)); k += 1) await escape(); };
  // each row of What Goes Out: its tick, what stands at its end, and the color of its name
  const rows = () => ev(`(() => { const m = document.createElement('i'); m.style.color = 'var(--text-mid)'; document.querySelector('${W}')?.appendChild(m); const mid = getComputedStyle(m).color; m.remove();
    return { mid, rows: [...document.querySelectorAll('${W} [data-export-part]')].map((l) => ({ id: l.getAttribute('data-export-part'), on: l.querySelector('input').checked, end: l.parentElement.querySelector('[data-export-nothing]')?.textContent.trim() ?? null, color: getComputedStyle(l.querySelector('input + span')).color })) }; })()`);
  const copyText = async () => { await ev('window.__wzLastCopy = ""; null'); await press(`${W} [data-export-copy="text"]`, 900); return ev('window.__wzLastCopy || ""'); };
  const line = (text, name) => text.split('\n').some((l) => l.trim() === name);
  const short = (ids) => (list) => (list || []).map((id) => Object.keys(ids).find((k) => ids[k] === id) ?? id);

  // ---- EH1, the window opens ----
  let ids = await open('summary'), name = short(ids);
  await openWindow();
  await until(`document.querySelectorAll('${W} [data-export-part]').length === 9`, 'nine rows', 10000);
  await sleep(700);
  const r1 = await rows();
  const c1 = await textOf(`${W} [data-export-count]`);
  await frame('EH-1-window-machina-2560');
  const home = ['findings', 'cited'], stays = r1.rows.filter((r) => !r.on).map((r) => r.id), tagged = r1.rows.filter((r) => r.end !== null);
  const grayed = r1.rows.filter((r) => r.color === r1.mid).map((r) => r.id);
  ok('EH1 the Sections with nothing in them stand unticked, gray, each saying No Words; the rest ticked, the Title Page with them; 7 of 9 Sections',
    J(name(stays)) === J(home) && J(name(tagged.map((r) => r.id))) === J(home) && tagged.every((r) => r.end === 'No Words') && J(name(grayed)) === J(home) && c1 === '7 of 9 Sections',
    { stays: name(stays), tagged: name(tagged.map((r) => r.id)), ends: tagged.map((r) => r.end), grayed: name(grayed), c1, rows: r1.rows.length });

  // ---- EH8, her file: the head counts Word's pages of what goes out, and only her own untick is in the file's name ----
  await press(`${W} [data-export-way="docx"]`, 700);
  const paged = await until(`/Pages?\\b/.test(document.querySelector('${W} [data-export-sum]')?.textContent || '')`, 'Word pages in the head', 15000);
  const sum8 = await textOf(`${W} [data-export-sum]`);
  const download = async () => { await ev('window.__dl = []; HTMLAnchorElement.prototype.click = function () { window.__dl.push(this.download); }; null'); await press(`${W} [data-export-go]`, 2500); return ev('window.__dl.splice(0)'); };
  const whole = await download();
  await openWindow(); await sleep(500);
  await press(`${W} [data-export-part="${ids.summary}"] input`, 900);
  const mine = await download();
  await closeWindow(); await openWindow(); await sleep(500);
  ok('EH8 the head counts the Word pages of what goes out; her file is named plainly, and says how many Sections only when she left one out',
    paged && /^\d+ Pages? · [\d,]+ Words$/.test(sum8 || '') && J(whole) === J(['Tide Report.docx']) && J(mine) === J(['Tide Report (6 of 9 Sections).docx']), { sum8, whole, mine });

  // ---- EH2, Before You Export ----
  const said = await textOf(`${W} [data-bx-line="emptyParts"]`);
  await press(`${W} [data-bx-line="emptyParts"]`, 900);
  const focus = await ev("document.activeElement?.closest('[data-export-part]')?.getAttribute('data-export-part') ?? null");
  ok('EH2 Before You Export says how many Sections have no words, ticked or not, and pressing it opens What Goes Out at the first of them',
    !!said && /^4\s*Sections With No Words/.test(said) && focus === ids.title, { said, focus: name([focus]) });

  // ---- EH3, Copy Text ----
  const t1 = await copyText();
  ok('EH3 Copy Text holds what is ticked and no name of what stays home, and the Contents lists only what goes',
    ['Summary', 'Part Two', 'Chapter One', 'Sketches', 'Plates'].every((x) => line(t1, x)) && !/Findings|Works Cited|Title Page/.test(t1), { t1: t1.slice(0, 700) });

  // ---- EH4, she ticks one ----
  await press(`${W} [data-export-part="${ids.findings}"] input`, 600);
  const r4 = await rows(), c4 = await textOf(`${W} [data-export-count]`), t4 = await copyText();
  await closeWindow();
  await openWindow();
  await sleep(700);
  const r4b = await rows();
  const f4 = r4.rows.find((r) => r.id === ids.findings), f4b = r4b.rows.find((r) => r.id === ids.findings);
  ok('EH4 she ticks one: it is no longer gray and its name goes out; the window opens afresh with it at home again',
    !!f4 && f4.on && f4.color !== r4.mid && c4 === '8 of 9 Sections' && line(t4, 'Findings') && !!f4b && !f4b.on, { f4, c4, t4: t4.slice(0, 400), f4b });
  await closeWindow();

  // ---- EH5, Publish ----
  await press('.reorg-top .desk-mode-strip [data-mode-key="publish"]', 900);
  await until("!!document.querySelector('[data-reorg-pub] [data-pub-part]')", 'the Publish view', 15000);
  await sleep(900);
  const pub = await ev("[...document.querySelectorAll('[data-reorg-pub] [data-pub-part]')].filter((s) => s.getAttribute('data-pub-in') === 'false').map((s) => s.getAttribute('data-pub-part'))");
  await menuAt(app, 'left', 'parts');
  await sleep(700);
  const tab = await ev("[...document.querySelectorAll('[data-reorg-pubparts] [data-pubparts-row]')].map((r) => ({ id: r.getAttribute('data-pubparts-row'), in: r.getAttribute('data-in'), end: r.querySelector('[data-pubparts-nothing]')?.textContent.trim() ?? null }))");
  await frame('EH-5-publish-sections-machina-2560');
  ok('EH5 Publish opens with the same ticks, and its Sections tab says No Words on the same ones',
    J(name(pub)) === J(home) && tab.length === 9 && J(name(tab.filter((r) => r.in === 'false').map((r) => r.id))) === J(home) && J(name(tab.filter((r) => r.end === 'No Words').map((r) => r.id))) === J(home),
    { pub: name(pub), tab: tab.map((r) => `${name([r.id])[0]}:${r.in}:${r.end}`) });

  // ---- EH6, This Project ----
  ids = await open('summary'); name = short(ids);
  await openWindow();
  await press(`${W} [data-export-scope-pick="project"]`, 900);
  await until("!!document.querySelector('[data-export-project] [data-export-page]')", 'her Pages', 10000);
  await sleep(900);
  const pagesNow = () => ev("[...document.querySelectorAll('[data-export-project] [data-export-page]')].map((li) => ({ name: li.querySelector('.wz-export-rowname')?.textContent.trim(), on: li.querySelector('input').checked, shut: li.querySelector('input').disabled, end: li.querySelector('.wz-export-left')?.textContent.trim() ?? null, count: li.querySelector('.wz-export-board-count')?.textContent.trim() ?? null }))");
  const p6 = await pagesNow(), h6 = await textOf(`${W} [data-export-sum]`), t6 = await copyText();
  await frame('EH-6-this-project-machina-2560');
  const ideas = await ev(`(() => { const li = [...document.querySelectorAll('[data-export-project] [data-export-page]')].find((x) => x.querySelector('.wz-export-rowname')?.textContent.trim() === 'Ideas'); return li?.getAttribute('data-export-page') ?? null; })()`);
  if (ideas) await press(`[data-export-page="${ideas}"] input`, 700);
  const p6b = await pagesNow(), t6b = await copyText();
  const pg = (list, x) => list.find((p) => p.name === x);
  ok('EH6 This Project: a Page with nothing stands unticked and says so, a Page\'s Sections with nothing stay home, and ticked the Page\'s name goes',
    p6.length === 3 && !!pg(p6, 'Ideas') && !pg(p6, 'Ideas').on && !pg(p6, 'Ideas').shut && pg(p6, 'Ideas').end === 'No Words' && !!pg(p6, 'Tide Report')?.on && !!pg(p6, 'Low Tide')?.on && pg(p6, 'Tide Report').count === '7 Sections'
    && /^2 Pages · [\d,]+ Words$/.test(h6 || '') && line(t6, 'Chapter One') && line(t6, 'Low Tide') && !/Findings|Works Cited|Title Page|Ideas/.test(t6) && !!pg(p6b, 'Ideas')?.on && line(t6b, 'Ideas') && !/Findings|Works Cited/.test(t6b),
    { p6, h6, t6: t6.slice(0, 600), t6b: t6b.slice(-300) });
  await closeWindow();

  // ---- EH7, one Section alone ----
  ids = await open('solo'); name = short(ids);
  await openWindow();
  await sleep(700);
  const solo = await ev(`({ rows: document.querySelectorAll('${W} [data-export-part]').length, go: document.querySelector('${W} [data-export-go]')?.disabled ?? null, sum: document.querySelector('${W} [data-export-sum]')?.textContent.trim() ?? null })`);
  ok('EH7 one Section alone goes as it did: no ticks, and its file is made', solo.rows === 0 && solo.go === false, solo);
  await closeWindow();

  // ---- EH9, a Doc with no name ----
  ids = await open('untWords'); name = short(ids);
  await openWindow();
  await sleep(700);
  const r9 = await rows(), c9 = await textOf(`${W} [data-export-count]`);
  ok('EH9 in a Doc with no name the empty Title Page has nothing to print: it stays home',
    J(name(r9.rows.filter((r) => !r.on).map((r) => r.id))) === J(['untTitle']) && r9.rows.find((r) => r.id === ids.untTitle)?.end === 'No Words' && c9 === '1 of 2 Sections', { rows: r9.rows.map((r) => `${name([r.id])[0]}:${r.on}:${r.end}`), c9 });
  await closeWindow();

  // ---- EH10, the count at her page's foot is the files' ----
  const foot = () => ev("(() => { const e = document.querySelector('.wz-pagecount'); return e && [+e.dataset.pageN, +e.dataset.pageM]; })()");
  const standing = async (page) => { ids = await open(page); await until("!!document.querySelector('.wz-pagecount')", 'the count', 15000); await sleep(1500); return foot(); };
  const f1 = await standing('summary');
  await frame('EH-10-foot-machina-2560');
  await openWindow(); await press(`${W} [data-export-way="docx"]`, 700);
  await until(`/Pages?\\b/.test(document.querySelector('${W} [data-export-sum]')?.textContent || '')`, 'Word pages in the head', 15000);
  const inWindow = +(/(\d+) Pages?/.exec((await textOf(`${W} [data-export-sum]`)) ?? '')?.[1] ?? 0);
  await closeWindow();
  const f2 = await standing('findings');
  ok("EH10 the count at her page's foot is as many pages as Export says, and one more while she stands in an empty Section", !!f1 && !!f2 && inWindow > 1 && f1[1] === inWindow && f2[1] === inWindow + 1, { f1, inWindow, f2 });

  // ---- EH11, her list on the Contents page in Draft ----
  ids = await open('toc'); await until("!!document.querySelector('.wz-pagecount')", 'the count', 15000);
  await press('.desk-mode-tab[data-mode-key="draft"]', 2500);
  await until("!!document.querySelector('[data-built-contents] .wz-toc-line')", 'her list on the page', 15000); await sleep(2000);
  const listed = await ev("[...document.querySelectorAll('[data-built-contents] .wz-toc-line')].map((e) => [e.textContent.trim(), +(e.dataset.p ?? 0)])");
  await frame('EH-11-contents-draft-machina-2560');
  await press('.desk-mode-tab[data-mode-key="publish"]', 3500); await until("!!document.querySelector('.reorg-pub-scroll .wz-toc-row')", 'the Contents in Publish', 15000); await sleep(1500);
  const published = await ev("[...document.querySelectorAll('.reorg-pub-scroll .wz-toc-row')].filter((e) => !e.hasAttribute('data-off')).map((e) => [e.textContent.trim(), +(e.getAttribute('data-p') ?? 0)])");
  ok('EH11 her Contents on its page in Draft lists what Publish lists, names and pages, and no Section with nothing in it', listed.length >= 3 && J(listed) === J(published) && !listed.some(([name]) => name === 'Findings'), { listed, published });

  // ---- EH12, her first words under an empty heading ----
  ids = await open('summary'); await ev(`window.wrizoPatchEntry(${J(ids.chapter)}, { text: '' }); location.hash = '#/page/${ids.chapter}'; null`);
  await until("!!document.querySelector('.forward-only-editor') && !!document.querySelector('.wz-pagecount')", 'her empty chapter', 15000); await sleep(2500);
  const was = await foot();
  await ev("document.querySelector('.forward-only-editor').focus(); null"); await app.typeKeys('By noon the count was different.'); await sleep(1200);
  const now = await foot();
  ok('EH12 her first words under an empty heading give the heading its page at once', !!was && !!now && now[0] === was[0] + 1 && now[1] === was[1] + 1, { was, now });

  // ---- the other rooms and the small screen, to be looked at ----
  for (const [look, theme, width, height] of [['machina-1366', 'machina', 1366, 768], ['arbor-2560', 'plateau', 2560, 1250], ['flux-2560', 'flux', 2560, 1250], ['nomad-1366', 'nomad', 1366, 768]]) {
    await open('summary', { theme, width, height });
    await openWindow();
    await until(`!!document.querySelector('${W} [data-export-part]')`, 'its rows', 10000);
    await sleep(900);
    await frame(`EH-1-window-${look}`);
    await closeWindow();
  }

  ok('EH0 every page opened and every control was reached', unreached.length === 0 && shut.length === 0, { unreached, shut });
});

const missing = NAMES.filter((x) => !checks.some((c) => c.name.startsWith(`${x} `)));
for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  -- ${c.detail.slice(0, 1400)}`}`);
const bad = checks.filter((c) => !c.pass).length + missing.length;
console.log(bad ? `\nEXPORT-EMPTY-HOME-LIVE VERIFY: FAIL - ${bad}/${checks.length + missing.length} failed${missing.length ? ` (never ran: ${missing.join(' ')})` : ''}` : `\nEXPORT-EMPTY-HOME-LIVE VERIFY: PASS (${checks.length} checks)`);
process.exit(bad ? 1 : 0);
