// FIND ANYTHING BY ITS NAME (Fable, Dec 26, from NOMAD's walk; reorg/find/findNames.ts). Ctrl + K, "Ideas", and a Board called Ideas was not in the list: the box read words, never a name.
//   N1  nothing typed: the few things she was last at stand first, newest first, never the one she is at, nothing that holds nothing; Enter opens the first
//   N2  a Board, a Page, a Section and a Project, each by its whole name: it stands first, says what and where it is, and Enter opens it
//   N3  the nearest name first (the name itself, one that begins so, a word in one), her Project's before another's; then her words. A title that is a Page's first line is not there twice
//   N4  a Page that begins with a sentence is found by its words and lit there, as before
//   N5  a tool that goes by what she typed stands first where nothing of hers has a word that begins so ("ink", in "think"), and Enter opens it; hers stand first where something does
//   N6  the arrows walk every row and the one she is on stays in sight, there and back
//   N7  looking writes nothing
// Red without the feature: every line but N4 and N7. Run: node scripts/harness/find-names-dec26.mjs (from apps/desktop; Actions or the box).
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_FLOURISH: '1', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), J = (v) => JSON.stringify(v), day = (n) => new Date(Date.UTC(2026, 3, n, 12)).toISOString();
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${J(got).slice(0, 900)}`}`); };
const ROWS = "[...document.querySelectorAll('[data-find-row]')].map((r) => [r.querySelector('.wz-find-label').textContent, r.querySelector('.wz-find-where').textContent])";
const HEADS = "[...document.querySelectorAll('.wz-find-head')].map((h) => h.textContent)";
const THEMES = ['machina', 'plateau', 'flux', 'nomad'], EXPECTED = THEMES.length + 7;

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js), soft = async (e, timeout = 9000) => { try { await app.waitFor(e, { label: e.slice(0, 60), timeout }); return true; } catch { return false; } };
    const card = (id, i, text) => ({ id, kind: 'text', x: .05, y: .05 + i * .14, w: .3, h: .12, z: i + 1, text, updatedAt: day(1) });
    const boot = async (theme) => {
      await app.emulateDpr(1, 1366, 768); await ev("location.hash = '#/'; null"); await sleep(200);
      await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-tutor-disclosure-seen-2', '1'); localStorage.setItem('wrizo-theme', '${theme}'); null`);
      await app.reload(); await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 20000 });
      await ev(`(() => { const W = window, page = (id, text, at, to, name) => { W.wrizoCreateJournalPage({ id, text, createdAt: at, source: 'page', origin: to ? 'project' : 'loose', ...(to ? { projectId: to } : {}), pageType: 'manuscript' }); if (name) W.wrizoPatchEntry(id, { pageSettings: { name } }); };
        const salt = W.wrizoCreateDrawer('The Salt Road'), other = W.wrizoCreateDrawer('Harbour Songs');
        const boat = W.wrizoCreateProject('The Ninth Boat', 'creative'), ideas = W.wrizoCreateProject('Loose', 'creative'), song = W.wrizoCreateProject('Low Tide', 'creative'); W.wrizoSetProjectDrawer(boat.id, salt.id); W.wrizoSetProjectDrawer(ideas.id, salt.id); W.wrizoSetProjectDrawer(song.id, other.id);
        page('st1', 'The water had been in the kitchen before it was in the street, and Maren Oake stood on the third stair to count what was floating.', ${J(day(9))}, boat.id, 'Low Water');
        page('st2', 'I think she had her mother’s hands.', ${J(day(8))}, boat.id, 'The Second Count');
        page('st3', '', ${J(day(12))}, boat.id, 'The Wall');
        page('so1', 'Low Tide\\nThe bell rang low and late.', ${J(day(7))}, song.id);
        page('loose1', 'The Lantern Room\\nNobody had lit the lantern since spring.', ${J(day(6))}, null);
        W.wrizoCreateJournalPage({ id: 'bd', text: 'Ideas', createdAt: ${J(day(4))}, source: 'page', origin: 'project', projectId: ideas.id, pageType: 'board', boxes: ${J([card('c1', 0, 'The ledger\nTwo numbers a night.')])} });
        W.wrizoCreateJournalPage({ id: 'bare', text: 'Lanterns', createdAt: ${J(day(13))}, source: 'page', origin: 'project', projectId: ideas.id, pageType: 'board', boxes: [] });
        for (const id of ['st1', 'st2', 'st3', 'so1', 'loose1']) localStorage.setItem('wrizo-mode-page-' + id, 'drafting'); return null; })()`);
      // (the store writes the time of a change itself: they are changed one after another, the last of them last)
      await ev("(async () => { for (const id of ['loose1', 'so1', 'st2', 'st1', 'bd', 'st3', 'bare']) { window.wrizoPatchEntry(id, {}); await new Promise((r) => setTimeout(r, 25)); } window.wrizoFlushNow(); return null; })()");
      await app.reload(); await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams again', timeout: 20000 });
      await ev("location.hash = '#/page/st1'; null"); await soft("!!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", 20000); await sleep(1200);
    };
    const key = async (k, o = {}) => { const code = k.length === 1 ? `Key${k.toUpperCase()}` : k, n = { ArrowDown: 40, ArrowUp: 38, Enter: 13, Escape: 27 }[k] ?? k.toUpperCase().charCodeAt(0); for (const type of ['rawKeyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type, key: k, code, windowsVirtualKeyCode: n, modifiers: o.ctrl ? 2 : 0 }); await sleep(o.wait ?? 250); };
    const box = async (word = '') => { if (await ev("!!document.querySelector('[data-find-q]')")) await key('Escape'); await key('k', { ctrl: true }); await soft("!!document.querySelector('[data-find-q]')", 4000); if (word) await app.cdp('Input.insertText', { text: word }); await sleep(350); return ev(ROWS); };
    const at = () => ev("location.hash.replace(/\\?.*/, '')");
    const back = async () => { await ev("location.hash = '#/page/st1'; null"); await soft("document.querySelector('.forward-only-editor')?.textContent.includes('third stair')"); await sleep(700); };

    for (const theme of THEMES) {
      await boot(theme);
      const rows = await box('ideas'), first = rows[0] ?? []; await key('Enter'); const went = await soft("location.hash.startsWith('#/page/bd')", 4000);
      ok(`N2 [${theme}] a Board by its name stands first, says what and where it is, and Enter opens it`, first[0] === 'Ideas' && first[1] === 'Board, The Salt Road' && went, { rows: rows.slice(0, 4), at: await at() });
    }
    await boot('machina');
    const before = await ev("(() => { window.wrizoFlushNow(); return localStorage.getItem('writer-studio-journal-entries') ?? ''; })()");

    const rest = await box(), heads = await ev(HEADS), lately = rest.slice(0, 4).map((r) => r[0]);
    await key('Enter'); const last = await soft("location.hash.startsWith('#/page/bd')", 4000);
    ok('N1 nothing typed: what she was last at stands first, newest first, never where she is nor what holds nothing, and Enter opens the first', J(lately) === J(['Ideas', 'The Second Count', 'Low Tide', 'The Lantern Room']) && heads.length === 2 && heads[0] === 'Recent' && last, { rest: rest.slice(0, 6), heads, at: await at() });
    await back();

    const got = {};
    for (const [word, name, where, hash] of [['the ninth boat', 'The Ninth Boat', 'Page, The Salt Road', '#/page/st1'], ['the wall', 'The Wall', 'The Ninth Boat', '#/page/st3'], ['the lantern room', 'The Lantern Room', 'Page', '#/page/loose1']]) { const rows = await box(word); await key('Enter'); const there = await soft(`location.hash.startsWith(${J(hash)})`, 4000); got[word] = rows[0]?.[0] === name && rows[0]?.[1].startsWith(where.split(',')[0]) && there ? true : { rows: rows.slice(0, 3), at: await at() }; await back(); }
    const proj = await box('harbour songs'); await key('Enter', { wait: 900 }); const room = await ev("[...document.querySelectorAll('[data-room], .wz-room, [class*=\"project-room\"]')].map((e) => e.textContent.slice(0, 60))");
    got.project = proj[0]?.[0] === 'Harbour Songs' && proj[0][1].startsWith('Project') && room.some((x) => /Harbour Songs/.test(x)) ? true : { proj: proj.slice(0, 2), room };
    ok('N2 a Page, a Section and a Project by their names: each stands first and Enter opens it', Object.values(got).every((v) => v === true), got);
    await key('Escape'); await back();

    const low = await box('low'), name = low.map((r) => r[0]);
    const lantern = await box('lantern');
    ok('N3 the nearest name first, her own Project before another, then her words; a title that is the first line is not there twice', name[0] === 'Low Water' && name[1] === 'Low Tide' && name.some((x) => /rang low/.test(x)) && name.filter((x) => x === 'Low Tide').length === 1 && lantern[0][0] === 'Lanterns' && lantern[1][0] === 'The Lantern Room' && lantern.some((r) => /lit the lantern/.test(r[0])), { low, lantern });

    const stair = await box('third stair'); await key('Enter', { wait: 900 });
    const lit = await ev("[...(CSS.highlights ? CSS.highlights.keys() : [])].filter((k) => k.startsWith('wz-search')).length");
    ok('N4 a Page that begins with a sentence is found by its words, and they are lit', stair.length >= 1 && /third stair/.test(stair[0][0]) && stair[0][1] === 'The Ninth Boat, Low Water' && lit > 0, { stair: stair.slice(0, 3), lit });
    await back();

    const ink = await box('hin'), exp = await box('exp'), headE = await ev(HEADS), sec = await box('second');
    await box('sections'); const secFirst = (await ev(ROWS))[0];
    ok('N5 a tool that goes by what she typed stands first where no word of hers begins so; hers stand first where one does', /think/.test(ink[0]?.[0] ?? '') && exp[0]?.[0] === 'Export' && headE[0] === 'Things to Do' && secFirst?.[0] === 'Sections' && sec[0][0] === 'The Second Count', { ink: ink.slice(0, 2), exp: exp.slice(0, 2), headE, secFirst, sec: sec.slice(0, 2) });

    const many = await box('the'), seen = [];
    const inSight = () => ev("(() => { const r = document.querySelector('[data-find-row][aria-selected=true]')?.getBoundingClientRect(), b = document.querySelector('.wz-find-body').getBoundingClientRect(); return !!r && r.top >= b.top - 1 && r.bottom <= b.bottom + 1; })()");
    for (let i = 0; i < many.length; i += 1) { seen.push(await inSight()); await key('ArrowDown', { wait: 60 }); }
    const round = await ev("document.querySelector('[data-find-row][aria-selected=true]')?.id"); await key('ArrowUp', { wait: 120 });
    ok('N6 the arrows walk every row and the one she is on stays in sight, there and back', many.length >= 8 && seen.every(Boolean) && round === 'wz-find-0' && (await inSight()), { rows: many.length, seen, round });
    await key('Escape');

    const after = await ev("(() => { window.wrizoFlushNow(); return localStorage.getItem('writer-studio-journal-entries') ?? ''; })()");
    ok('N7 looking writes nothing', after === before, { before: before.length, after: after.length });
  }, { needsMultiTouch: false });
} catch (e) { console.log(`FAIL  the run: ${String(e?.stack || e).slice(0, 400)}`); fails += 1; }
const pass = !fails && count === EXPECTED;
console.log(`\nFIND-NAMES-DEC26 VERIFY: ${pass ? `PASS (${count} checks)` : `FAIL - ${fails}/${count} failed (expected ${EXPECTED} checks)`}`);
process.exit(pass ? 0 : 1);
