// A PRESET GIVES ITS PAGE A TYPE, LIVE (PRESETS-B; Fable, Dec 22, 8:10 pm: "a new Page made from a preset keeps that preset's type"; INK's table reorg/pageTypes.ts PRESET_TYPE; kept in the Doc's settings as
// menuType, or a Page's own where it has no Doc). Machina, real presses at the doors and the Sections menu; her own preset through the app's seam.
//   L1  a new Page from the Story door's Short Story is a story
//   L2  one from the Paper door's Class Essay is a paper
//   L3  a preset whose type is Blank (Personal Essay, from the Story door) leaves none
//   L4  Use Preset on a Page with words of hers and no type gives it that preset's type (Memo: work); after that neither a Blank one nor another kind's changes it (Fable, 8:58 pm: a preset never takes a type away)
//   L7  an empty Page that has a type takes a new preset's type, and a Blank one leaves it
//   L5  her own preset, saved from a work Page, gives a new Page work
//   L6  a blank new Page has none, and nothing else gained one
// Run:  node apps/desktop/scripts/harness/preset-type-live.mjs   (on the runner; a box turn on this machine)
import { withHarness } from '../runtime-verify.mjs';
const { menuAt } = await import('../menu-at.mjs');
// SUPERSEDED (FIX, Dec 25: the menu review's pieces E and F - Nick's yes): the Pages pop-out is the one list and its door cards give way to + New (the one window): Blank and each kind are tiles, a kind's presets
// under its mark, My Presets at its foot. Each old line is kept verbatim (//>) with its successor.

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = JSON.stringify;
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? `  [${(typeof detail === 'string' ? detail : J(detail)).slice(0, 900)}]` : ''}`); };
process.env.WS_REORG = '1';   // the new look, as she has it
process.env.WS_PLACE = '1';
const WANT = 7;
const AT = '2026-04-01T00:00:00.000Z';

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const soft = async (expr, timeout = 12000) => { try { await app.waitFor(expr, { label: expr.slice(0, 60), timeout }); return true; } catch { return false; } };
  // a trusted press on a control shown to be reached first; a miss says which control and what stood there
  const press = async (sel, wait = 700) => {
    const at = await ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return { why: 'absent' }; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); if (!r.width || !r.height) return { why: 'no size' }; const x = Math.round(r.left + r.width / 2), y = Math.round(r.top + r.height / 2); const hit = document.elementFromPoint(x, y); return hit && (hit === e || e.contains(hit)) ? { x, y } : { why: 'covered by ' + (hit && (hit.className.baseVal ?? hit.className)) }; })()`);
    if (at.why) { console.log(`  no press on ${sel}: ${at.why}  [${await ev("JSON.stringify({ hash: location.hash, rail: !!document.querySelector('[data-reorg-rail]'), doors: document.querySelectorAll('[data-new-doors] [data-door]').length, sliver: document.querySelector('.wz-sliver')?.getAttribute('data-open') ?? null })")}]`); await sleep(wait); return false; }
    await app.mouseMove(at.x, at.y); await app.mouseDown(at.x, at.y); await app.mouseUp(at.x, at.y); await sleep(wait);
    return true;
  };
  const boot = async (hash = '#/page/pg-a') => {
    await app.emulateDpr(1, 1366, 768);   // the desktop's window: the harness's own default is too small for the rail and the Tools menu
    await app.goto('/');
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-first-run-done','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); localStorage.setItem('wrizo-theme','machina'); null");
    await app.reload();
    await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 20000 });
    await ev(`window.wrizoCreateJournalPage({ id: 'pg-a', text: 'Her own words.', createdAt: ${J(AT)}, source: 'page', origin: 'loose' }); window.wrizoFlushNow && window.wrizoFlushNow(); null`);
    await ev(`history.replaceState(null, '', '/?reorg=1&arbor2=0&flux3=0&plans=1${hash}'); null`);
    await app.reload();
    await soft("!!document.querySelector('[data-reorg-rail]')", 20000);
    await soft("!document.querySelector('.wz-splash')", 15000);
    await sleep(900);
  };
  // the type as stored for the Page now open (or a given id): its Doc's setting, else its own
  const typeNow = (id) => ev(`(() => { window.wrizoFlushNow && window.wrizoFlushNow(); const get = (k) => JSON.parse(localStorage.getItem(k) || '[]');
    const eid = ${id ? J(id) : "(/#\\/page\\/([^/?#]+)/.exec(location.hash) || [])[1]"}; const e = get('writer-studio-journal-entries').find((x) => x.id === eid); if (!e) return { id: eid || null, missing: true };
    const set = e.projectId ? get('writer-studio-projects').find((p) => p.id === e.projectId) : null; const t = (set && set.docSettings && set.docSettings.menuType) || (e.pageSettings && e.pageSettings.menuType) || null; return { id: eid, type: t }; })()`);
  const fromDoor = async (door, preset) => {
    //> if (!(await ev("!!document.querySelector('[data-new-doors] [data-door]')"))) await press('[data-reorg-rail] [data-category="reorg-docs"]', 900);
    if (!(await ev("!!document.querySelector('[data-new-window]')"))) { if (!(await ev("!!document.querySelector('[data-onelist]')"))) await press('[data-reorg-rail] [data-category="reorg-docs"]', 900); await press('[data-onelist] [data-new="window"]', 900); }
    //> if (!(await ev(`!!document.querySelector('[data-door-preset=${J(preset)}]')`))) await press(`[data-new-doors] [data-door=${J(door)}]`, 900);
    if (!(await ev(`!!document.querySelector('[data-new-preset=${J(preset)}]')`))) await press(`[data-new-window] [data-new-more=${J(door)}]`, 900);
    const before = await ev('location.hash');
    //> const pressed = await press(`[data-door-preset=${J(preset)}]`, 2500);
    const pressed = await press(`[data-new-preset=${J(preset)}]`, 2500);
    await soft(`location.hash !== ${J(before)}`, 8000);
    await sleep(900);
    return pressed;
  };
  const usePreset = async (id) => {
    // SUPERSEDED (PRESETS-B, Dec 25: the handle is gone since the Edge (scripts/menu-at.mjs opens a menu at its tab as a hand does)). As it stood:
    //> if (!(await ev("document.querySelector('.wz-sliver')?.getAttribute('data-open') === 'true'"))) await press('.wz-sliver-grip', 700);
    //> await press('#wz-sliver-tab-parts', 700);
    await menuAt(app, 'left', 'parts', 700);
    // SUPERSEDED (PRESETS-B, Dec 25: Sections has one +; From a Preset stands behind the mark beside New Section (menu review, piece F)). As it stood:
    //> await press('.wz-sliver [data-reorg-parts] [data-doc-kind]', 500);
    await press('.wz-sliver [data-doc-menu-item="special"]', 400);
    // SUPERSEDED (PRESETS-B, Dec 25: From a Preset stands at the foot of the Sections' ▾ list, which may hang outside the menu; it opens its presets itself, there is no second item). As they stood:
    //> await press('.wz-sliver [data-doc-kind]', 500);
    //> await press('[data-doc-menu] [data-doc-menu-item="presets"]', 600);
    await press('[data-doc-menu] [data-doc-kind]', 600);
    return press(`[data-doc-menu] [data-preset-pick=${J(id)}]`, 1500);
  };

  await boot();
  const p1 = await fromDoor('story', 'short-story');
  const t1 = await typeNow();
  ok('L1: a new Page from the Story door’s Short Story is a story', p1 && t1.id !== 'pg-a' && t1.type === 'story', { p1, t1 });

  await boot();
  const p2 = await fromDoor('paper', 'class-essay');
  const t2 = await typeNow();
  ok('L2: one from the Paper door’s Class Essay is a paper', p2 && t2.id !== 'pg-a' && t2.type === 'paper', { p2, t2 });

  await boot();
  const p3 = await fromDoor('story', 'personal-essay');
  const t3 = await typeNow();
  ok('L3: a preset whose type is Blank leaves none', p3 && t3.id !== 'pg-a' && t3.type === null, { p3, t3 });

  await boot();
  const had = await typeNow('pg-a');
  const u1 = await usePreset('memo');
  const t4 = await typeNow('pg-a');
  const u2 = await usePreset('personal-essay');
  const t5 = await typeNow('pg-a');
  const u3 = await usePreset('class-essay');
  const t5b = await typeNow('pg-a');
  ok('L4: Use Preset on a Page with words of hers and no type gives it that preset’s type; after that neither a Blank one nor another kind’s changes it', had.type === null && u1 && t4.type === 'work' && u2 && t5.type === 'work' && u3 && t5b.type === 'work', { had, u1, t4, u2, t5, u3, t5b });

  await boot();
  await fromDoor('story', 'short-story');
  const fresh = await typeNow();
  const e1 = await usePreset('class-essay');
  const e2t = await typeNow(fresh.id);
  const e2 = await usePreset('personal-essay');
  const e3t = await typeNow(fresh.id);
  ok('L7: an empty Page that has a type takes a new preset’s type, and a Blank one leaves it', fresh.type === 'story' && e1 && e2t.type === 'paper' && e2 && e3t.type === 'paper', { fresh, e1, e2t, e2, e3t });

  await boot();
  await usePreset('memo');
  const made = await ev("(() => { const got = window.wrizoMyPresets.save('pg-a', 'My memo'); window.wrizoFlushNow(); return got && got.ok ? window.wrizoMyPresetMake.page(got.id) : null; })()");
  await sleep(900);
  const t6 = made ? await typeNow(made) : null;
  ok('L5: her own preset, saved from a work Page, gives a new Page work', !!t6 && t6.id !== 'pg-a' && t6.type === 'work', { made, t6 });

  await boot();
  await press('[data-reorg-rail] [data-category="reorg-docs"]', 900);
  //> await press('[data-new-doors] [data-door="blank"]', 1500);
  await press('[data-onelist] [data-new="window"]', 900); await press('[data-new-window] [data-new-tile="blank"]', 1500);
  await sleep(600);
  await app.cdp('Input.insertText', { text: 'A line.' });
  await sleep(1500);
  const t7 = await typeNow();
  const all = await ev("(() => { window.wrizoFlushNow(); const g = (k) => JSON.parse(localStorage.getItem(k) || '[]'); return g('writer-studio-journal-entries').filter((e) => e.pageSettings && e.pageSettings.menuType).length + g('writer-studio-projects').filter((p) => p.docSettings && p.docSettings.menuType).length; })()");
  ok('L6: a blank new Page has none, and nothing else gained one', (t7.type === null || t7.missing) && all === 0, { t7, all });
});

const passed = checks.filter((c) => c.pass).length;
const clean = passed === checks.length && checks.length === WANT;
console.log(clean ? `\nPRESET-TYPE-LIVE VERIFY: PASS (${checks.length} checks)` : `\nPRESET-TYPE-LIVE VERIFY: FAIL - ${checks.length - passed}/${checks.length} failed (${checks.length} of ${WANT} ran)`);
process.exit(clean ? 0 : 1);
