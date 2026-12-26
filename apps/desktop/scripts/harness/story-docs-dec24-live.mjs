// PRESETS-B: IN-WORLD DOCUMENTS, LIVE (Fable, Dec 24, 8:40 pm, in-world-documents-brief-dec24.md): the Letter and the Newspaper. Machina and Arbor; a Project seeded through the app's seams; real presses.
//   D1  Special Sections offers "In the Story": Letter and Newspaper, each with a small picture of its page
//   D2  Letter: a Section of its own after hers, opened; its empty places ask their questions; the italic hand
//   D3  her lines take their places: the date at the right, the sign-off set in; the questions go as the places fill; her words are kept as typed
//   D4  Newspaper: a large centred masthead over a double rule, the date line, the headline; one column in Draft
//   D5  Publish: the Newspaper on its own paper in columns, the Letter on its own, the same in Machina by night and in Arbor
//   D6  a Letter of 5,000 words types as fast as a plain Page of 5,000 words
//   D7  the Ship's Log takes its days into the margin; the Telegram its strips; both go out on their own paper
// Run (needs a box turn, or Actions):  node apps/desktop/scripts/harness/story-docs-dec24-live.mjs     WR_FRAMES=<dir> for pictures
import fs from 'node:fs';
import path from 'node:path';

Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const J = (v) => JSON.stringify(v);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const WANT = 7;
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass ? '' : `  [${J(detail).slice(0, 900)}]`}`); };
const FRAMES = process.env.WR_FRAMES;
const LETTER = ['Varn, the fourth of Thaw, 1861', '', 'Dear Jory,', '', 'The ice went out on Tuesday, and with it the only honest excuse I had for not writing.', 'Mother’s cough is better. She asks after you every evening.', '', 'Your sister,', 'Maren'];
const PAPER = ['The Harbor Gazette', 'Tuesday, March 3, 1861 · One Penny', '# Fire on the Quay', '## Nine boats lost before dawn', 'The blaze began in the night among the tar barrels, and by the time the watch had rung the bell it had the length of the quay.', '', 'No one saw it start. Old Varn says the wind was from the east, and that nothing from the east has ever done the town any good.', '', 'The harbor will stay closed until the wrecks are hauled out, the warden says, which may be a week or may be the spring.'];
const LOG = ['March the 3rd', 'Wind east, two points. Sail shortened.', 'The cook is sick again.', '', '4 March, noon', 'Calm. Two boats seen off the point.'];
const WIRE = ['MRS J VARN HARBOR ROW', 'COME HOME STOP', 'ICE GONE OUT STOP', 'THOMAS'];
const long = (n) => Array.from({ length: n }, (_, i) => `The tide came in at dawn and nobody on the quay saw it turn until the ninth boat was already past the point, line ${i}.`).join('\n');

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const until = (cond, label, timeout = 20000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
  const at = (sel) => ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return r.width ? { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) } : null; })()`);
  const press = async (sel, wait = 700) => { const p = await at(sel); if (!p) return false; await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(wait); return true; };
  const shot = async (name) => { if (FRAMES) fs.writeFileSync(path.join(FRAMES, `${name}.png`), Buffer.from(await app.screenshot(), 'base64')); };
  const fresh = async () => { await ev('window.__was = 1; null'); await app.reload(); return until("!window.__was && document.readyState === 'complete' && typeof window.wrizoCreateJournalPage === 'function' && !!localStorage.getItem('wz.owner')", 'a new document, signed in', 45000); };
  const goto = async (id) => {
    await ev(`localStorage.setItem('wrizo-mode-page-${id}', 'drafting'); location.hash = '#/page/${id}'; null`);
    await until(`location.hash.includes(${J('/page/' + id)}) && !!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')`, `the page ${id}`, 60000);
    await sleep(1200);
  };
  const sectionsTab = async () => {
    if (!(await ev("document.querySelector('.wz-sliver')?.getAttribute('data-open') === 'true'"))) await press('.wz-sliver-grip');
    await press('#wz-sliver-tab-parts', 600);
  };
  const editor = () => ev("(() => { const e = document.querySelector('.forward-only-editor'); if (!e) return null; const cs = getComputedStyle(e); return { template: e.dataset.template || null, ask: (e.dataset.ask || '').split('\\n').filter(Boolean), italic: cs.fontStyle, face: cs.fontFamily, rows: [...e.querySelectorAll('.wz-row')].map((r) => ({ role: r.dataset.role || null, align: getComputedStyle(r).textAlign, size: parseFloat(getComputedStyle(r).fontSize), text: r.textContent })) }; })()");
  const textOf = (id) => ev(`(() => { window.wrizoFlushNow(); return JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((e) => e.id === ${J(id)})?.text ?? null; })()`);
  const sectionIds = () => ev("[...document.querySelectorAll('.wz-sliver [data-reorg-parts] [data-part-row]')].map((r) => r.getAttribute('data-part-row'))");

  await app.emulateDpr(1, 2560, 1250);
  await ev("location.hash = '#/'; null"); await sleep(400);
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); null");
  await fresh();
  await ev(`(() => { const W = window; const p = W.wrizoCreateProject('The Ninth Boat'); const pid = p.id ?? p;
    const mk = (row, i) => W.wrizoCreateJournalPage({ createdAt: '2026-04-01T00:00:0' + i + '.000Z', origin: 'project', source: 'page', projectId: pid, ...row });
    mk({ id: 'ch-1', text: 'They left at dusk.', orderIndex: 0, pageType: 'manuscript' }, 0);
    mk({ id: 'paper', text: ${J(PAPER.join('\n'))}, orderIndex: 1, pageType: 'manuscript' }, 1);
    mk({ id: 'plain', text: ${J(long(250))}, orderIndex: 2, pageType: 'manuscript' }, 2);
    mk({ id: 'long', text: ${J(long(250))}, orderIndex: 3, pageType: 'manuscript' }, 3);
    mk({ id: 'log', text: ${J(LOG.join('\n'))}, orderIndex: 4, pageType: 'manuscript' }, 4);
    mk({ id: 'wire', text: ${J(WIRE.join('\n'))}, orderIndex: 5, pageType: 'manuscript' }, 5);
    const dress = (name, template) => ({ margins: 'normal', lineSpacing: 1.5, pageNumbers: { on: false, placement: 'bottom-center' }, headers: { on: false, text: '' }, footers: { on: false, text: '' }, name, template });
    W.wrizoPatchEntry('log', { pageSettings: dress('Log', 'log') }); W.wrizoPatchEntry('wire', { pageSettings: dress('Wire', 'telegram') });
    W.wrizoPatchEntry('paper', { pageSettings: { margins: 'normal', lineSpacing: 1.5, pageNumbers: { on: false, placement: 'bottom-center' }, headers: { on: false, text: '' }, footers: { on: false, text: '' }, name: 'Gazette', template: 'newspaper' } });
    W.wrizoPatchEntry('long', { pageSettings: { margins: 'normal', lineSpacing: 1.5, pageNumbers: { on: false, placement: 'bottom-center' }, headers: { on: false, text: '' }, footers: { on: false, text: '' }, template: 'letter' } });
    W.wrizoFlushNow(); return true; })()`);
  await ev("window.wrizoTheme.set('machina'); null");
  await fresh();
  await ev("window.machina2Clock?.('23:00'); null");

  // D1
  await goto('ch-1'); await sectionsTab();
  // SUPERSEDED (PRESETS-B, Dec 25: the + and its mark stand in the menu's head, outside [data-reorg-parts] (Fable, Dec 25, 3:47 am)). As it stood:
  //> await press('.wz-sliver [data-reorg-parts] [data-doc-menu-item="special"]', 600);
  await press('.wz-sliver [data-doc-menu-item="special"]', 600);
  const offered = await ev("({ head: document.querySelector('[data-doc-menu] [data-story-head]')?.textContent, picks: [...document.querySelectorAll('[data-doc-menu] [data-story-pick]')].map((b) => [b.textContent.trim(), !!b.querySelector('svg')]) })");
  await shot('story-menu-2560');
  ok('D1 Special Sections offers In the Story: the four, each with a picture', offered.head === 'In the Story' && J(offered.picks) === J([['Letter', true], ['Newspaper', true], ['Ship’s Log', true], ['Telegram', true]]), offered);

  // D2
  const before = await sectionIds();
  await press('[data-doc-menu] [data-story-pick="letter"]', 1800);
  await until("document.querySelector('.forward-only-editor')?.dataset.template === 'letter'", 'the letter', 20000);
  await sleep(800);
  const after = await sectionIds();
  const made = after.find((id) => !before.includes(id));
  const empty = await editor();
  await shot('letter-empty-machina-2560');
  ok('D2 Letter: a Section of its own after hers, opened; its empty places ask; the italic hand',
    made && after.indexOf(made) === after.indexOf('ch-1') + 1 && empty?.template === 'letter' && J(empty.ask) === J(['What is the date?', 'Who is it to?', 'What do you want to say?', 'How do you sign it?']) && empty.italic === 'italic' && /Garamond/.test(empty.face),
    { made, before, after, empty });

  // D3
  await ev("document.querySelector('.forward-only-editor')?.focus(); null");
  for (let i = 0; i < LETTER.length; i++) { if (LETTER[i]) await app.type(LETTER[i]); if (i < LETTER.length - 1) await app.key('Enter'); }
  await sleep(900);
  const typed = await editor();
  await ev('document.activeElement?.blur(); null'); await sleep(1200);   // her words are saved as she leaves the Page's writing
  const roles = typed.rows.filter((r) => r.text.trim()).map((r) => [r.role, r.align]);
  const kept = await textOf(made);
  await shot('letter-machina-2560');
  ok('D3 her lines take their places: the date at the right, the sign-off set in; no question is left; her words as typed',
    J(roles) === J([['date', 'right'], ['greeting', 'start'], ['body', 'start'], ['body', 'start'], ['signoff', 'right'], ['signed', 'right']]) && typed.ask.length === 0 && kept === LETTER.join('\n'),
    { roles, ask: typed.ask, kept });

  // D4
  await goto('paper');
  const np = await editor();
  const head = np.rows.find((r) => r.role === 'headline'), mast = np.rows.find((r) => r.role === 'masthead'), body = np.rows.find((r) => r.role === 'body');
  await shot('newspaper-machina-2560');
  ok('D4 Newspaper: a large centred masthead, the date line, the headline; one column in Draft',
    np.template === 'newspaper' && mast?.align === 'center' && mast.size > body.size * 2 && head?.align === 'center' && head.size > body.size * 1.5 && np.rows.some((r) => r.role === 'dateline') && np.ask.length === 0 && /Source Serif/.test(np.face),
    { mast, head, body: body?.size, ask: np.ask, face: np.face });

  // D5
  const publish = async () => {
    await press('.reorg-top .desk-mode-strip [data-mode-key="publish"]', 1500);
    return until("!!document.querySelector('[data-reorg-pub] .reorg-pub-words[data-story]')", 'Publish', 20000);
  };
  const dress = () => ev("(() => { const w = [...document.querySelectorAll('[data-reorg-pub] .reorg-pub-words[data-story]')]; return w.map((e) => { const cs = getComputedStyle(e), col = e.querySelector('.wz-story-columns'); return { story: e.dataset.story, bg: cs.backgroundColor, ink: cs.color, columns: col ? +getComputedStyle(col).columnCount : 0, justify: col ? getComputedStyle(col).textAlign : null }; }); })()");
  const up = await publish(); await sleep(1200);
  await ev("document.querySelector('[data-reorg-pub] .reorg-pub-words[data-story=\"newspaper\"]')?.scrollIntoView({ block: 'start' }); null"); await sleep(500);
  const night = await dress();
  await shot('publish-newspaper-machina-2560');
  await app.emulateDpr(1, 1366, 768); await sleep(900);
  await shot('publish-newspaper-machina-1366');
  await ev("window.wrizoTheme.set('plateau'); null"); await sleep(1200);
  await shot('publish-newspaper-arbor-1366');
  const arbor = await dress();
  await app.emulateDpr(1, 2560, 1250); await sleep(900);
  await ev(`document.querySelector('[data-reorg-pub] [data-pub-part="${made}"]')?.scrollIntoView({ block: 'start' }); null`); await sleep(500);
  await shot('publish-letter-arbor-2560');
  // as it is laid: how many columns the words really stand in, the masthead on one line, the headline in the middle of the paper
  const laid = await ev(`(() => { const e = document.querySelector('[data-reorg-pub] .reorg-pub-words[data-story="newspaper"]'); if (!e) return null; const p = e.getBoundingClientRect(), col = e.querySelector('.wz-story-columns');
    const lefts = [...col.querySelectorAll('.wz-story-line:not(.is-blank)')].flatMap((l) => [...l.getClientRects()].map((r) => Math.round(r.left / 40))); 
    const mast = e.querySelector('[data-role="masthead"]'), head = e.querySelector('[data-role="headline"]'); const range = document.createRange(); range.selectNodeContents(head);
    const words = [...range.getClientRects()].filter((r) => r.width > 4), mid = (Math.min(...words.map((r) => r.left)) + Math.max(...words.map((r) => r.right))) / 2;
    return { columns: new Set(lefts).size, wide: Math.round(col.getBoundingClientRect().width), mastLines: (() => { const r = document.createRange(); r.selectNodeContents(mast); const tops = [...r.getClientRects()].filter((x) => x.width > 4).map((x) => x.top + x.height / 2).sort((a, b) => a - b), gap = parseFloat(getComputedStyle(mast).fontSize) * 0.6; return tops.filter((t, i) => i === 0 || t - tops[i - 1] > gap).length; })(), off: Math.round(Math.abs(mid - (p.left + p.right) / 2)) }; })()`);
  console.log(`(laid: ${JSON.stringify(laid)})`);
  const gazette = night.find((d) => d.story === 'newspaper'), letter = night.find((d) => d.story === 'letter'), gazetteArbor = arbor.find((d) => d.story === 'newspaper');
  ok('D5 Publish: the Newspaper on its own paper in columns, the Letter on its own, the same in every look',
    up && gazette && letter && laid?.columns >= 2 && laid.mastLines === 1 && laid.off <= 6 && gazette.justify === 'justify' && gazette.bg === 'rgb(243, 239, 228)' && letter.bg === 'rgb(251, 247, 236)' && gazetteArbor?.bg === gazette.bg && gazetteArbor.ink === gazette.ink,
    { up, night, arbor, laid });
  await ev("window.wrizoTheme.set('machina'); null"); await sleep(600);
  await ev("window.machina2Clock?.('23:00'); null");

  // D6: thirty keys on each, the time from key to paint
  const timeKeys = async (id) => {
    await goto(id);
    await ev("(() => { const e = document.querySelector('.forward-only-editor'); e.focus(); const sel = getSelection(); sel.selectAllChildren(e); sel.collapseToEnd(); return null; })()");
    const times = [];
    for (let i = 0; i < 30; i++) {
      await ev("window.__t = performance.now(); null");
      await app.type('a');
      times.push(await ev("new Promise((done) => requestAnimationFrame(() => setTimeout(() => done(performance.now() - window.__t), 0)))"));
    }
    times.sort((a, b) => a - b);
    return Math.round(times[15] * 10) / 10;
  };
  const plainMs = await timeKeys('plain'), letterMs = await timeKeys('long');
  ok('D6 a Letter of 5,000 words types as fast as a plain Page', letterMs <= plainMs * 1.35 + 4, { plainMs, letterMs });
  console.log(`(typing, median of 30 keys: plain ${plainMs} ms, letter ${letterMs} ms)`);

  // D7: the Ship's Log and the Telegram
  await app.emulateDpr(1, 2560, 1250); await ev("window.wrizoTheme.set('machina'); null"); await sleep(500);
  await goto('log'); const lg = await editor(); await shot('log-machina-2560');
  await goto('wire'); const wr = await editor(); await shot('telegram-machina-2560');
  const places = (e) => e.rows.filter((r) => r.text.trim()).map((r) => r.role);
  await publish(); await sleep(1200);
  const papers = await ev("[...document.querySelectorAll('[data-reorg-pub] .reorg-pub-words[data-story]')].filter((e) => e.dataset.story === 'log' || e.dataset.story === 'telegram').map((e) => [e.dataset.story, getComputedStyle(e).backgroundColor, getComputedStyle(e.querySelector('[data-role]')).cssFloat])");
  for (const [story] of papers) { await ev(`document.querySelector('[data-reorg-pub] .reorg-pub-words[data-story="${story}"]')?.scrollIntoView({ block: 'center' }); null`); await sleep(500); await shot(`publish-${story}-machina-2560`); }
  ok('D7 the Ship’s Log takes its days into the margin, the Telegram its strips; both go out on their own paper',
    lg.template === 'log' && J(places(lg)) === J(['logdate', 'body', 'body', 'logdate', 'body']) && wr.template === 'telegram' && J(places(wr)) === J(['to', 'strip', 'strip', 'from'])
      && J(papers) === J([['log', 'rgb(241, 234, 216)', 'left'], ['telegram', 'rgb(233, 221, 184)', 'none']]),
    { log: places(lg), wire: places(wr), papers });
  console.log(`(log ${JSON.stringify(places(lg))}; wire ${JSON.stringify(places(wr))}; papers ${JSON.stringify(papers)})`);

  // the laptop frames of Draft, both looks
  await app.emulateDpr(1, 1366, 768);
  for (const theme of ['machina', 'plateau']) {
    await ev(`window.wrizoTheme.set(${J(theme)}); null`); await sleep(500);
    await goto(made); await shot(`letter-${theme}-1366`);
    await goto('paper'); await shot(`newspaper-${theme}-1366`);
  }

  const good = checks.filter((c) => c.pass).length;
  console.log(good === WANT && checks.length === WANT ? `\nSTORY-DOCS-DEC24-LIVE VERIFY: PASS (${good} checks)` : `\nSTORY-DOCS-DEC24-LIVE VERIFY: FAIL - ${checks.length - good}/${checks.length} failed (${checks.length} of ${WANT} ran)`);
}, process.env.WR_DIST ? { dist: path.resolve(process.env.WR_DIST) } : undefined);
