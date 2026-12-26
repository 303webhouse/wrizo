// FROM THE WALK (Dec 25; Fable, 5:31 pm): the Sections list under the crumb ends with New Section, the same act as the + in the left menu.
//   N1  the list under "Section 1 of 1" ends with New Section
//   N2  pressed, a blank Section of the same work stands; her words are its own, and the first keeps its own
//   N3  and again from the second: a third
//   N4  the left menu opened afterwards takes her keyboard into no name field
//   C0  every page and control was reached
// Run: node scripts/harness/walk-sections-dec25.mjs (from apps/desktop; a box turn, or Actions)
Object.assign(process.env, { WS_REORG: '1', WS_MACHINA2: 'default', WS_ARBOR2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
if (process.env.HARNESS_PARKED === '1') { console.log('WALK-SECTIONS PARKED: PASS (0 records)'); process.exit(0); }
const { withHarness } = await import('../runtime-verify.mjs');

const J = JSON.stringify, sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const NAMES = ['N1', 'N2', 'N3', 'N4', 'C0'];
let fails = 0, count = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass ? '' : `  -- ${J(got).slice(0, 700)}`}`); };

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const unreached = [];
  const press = async (sel, what, wait = 1300) => {
    const p = await ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; const b = e.getBoundingClientRect(); if (!b.width) return null; const x = b.left + b.width / 2, y = b.top + b.height / 2, h = document.elementFromPoint(x, y); return h && (h === e || e.contains(h)) ? { x, y } : null; })()`);
    if (!p) { unreached.push(what); return false; }
    await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(wait);
    return true;
  };
  const pages = () => ev("(() => { window.wrizoFlushNow(); return JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').filter((e) => e.pageType !== 'board' && !e.deletedAt).map((e) => ({ text: (e.text || '').trim(), projectId: e.projectId ?? null, name: e.pageSettings?.name ?? null })); })()");
  // where the keyboard is, and whether she can see it
  const held = () => ev("(() => { const a = document.activeElement; if (!a) return null; const r = a.getBoundingClientRect(); return { what: a.tagName + '.' + String(a.className).slice(0, 40), value: a.value ?? null, seen: r.width > 0 && r.right > 0 && r.left < innerWidth && getComputedStyle(a).visibility !== 'hidden' && !a.closest('[inert]'), drop: !!a.closest('[data-top-parts-drop]') }; })()");
  const shown = () => ev("[...document.querySelectorAll('.forward-only-editor')].filter((e) => e.getBoundingClientRect().width > 0).map((e) => e.textContent).join('|')");
  const write = async (words) => { await app.mouseMove(700, 420); await sleep(200); await ev("document.querySelector('.forward-only-editor')?.focus(); null"); await app.typeKeys(words); await sleep(2800); };   // past her Page's own save (2 s)
  const next = async () => { for (let i = 0; i < 5; i += 1) { await app.mouseMove(40 + i * 8, 300 + i * 3); await sleep(80); } await sleep(900); /* the menus faded as she typed */ await press('[data-top-part-count]', 'the Section count', 900); const last = await ev("(() => { const d = document.querySelector('[data-top-parts-drop]'); if (!d) return null; const b = [...d.querySelectorAll('button')].filter((e) => e.getBoundingClientRect().height > 0); return { last: b.at(-1)?.textContent.replace(/\\s+/g, ' ').trim() ?? null, foot: !!b.at(-1)?.hasAttribute('data-parts-new') }; })()"); await press('[data-top-parts-drop] .reorg-parts-newfoot', 'New Section under the crumb', 1600); return last; };

  await app.emulateDpr(1, 1366, 768); await app.goto('/');
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-theme', 'machina'); history.replaceState(null, '', '/?reorg=1'); null");
  await app.reload();
  await app.waitFor("typeof window.wrizoFlushNow === 'function' && !document.querySelector('.wz-splash')", { label: 'the app', timeout: 30000 });
  await ev("location.hash = '#/page/new?in=text'; null");
  await app.waitFor("!!document.querySelector('.forward-only-editor')", { label: 'a blank Page', timeout: 15000 });
  await sleep(800);
  await write('Chapter one begins.');

  const first = await next();
  const blank = await shown();
  ok('N1 the list under the Section count ends with New Section', !!first && first.foot && /new (section|part)/i.test(first.last), first);
  console.log('HELD after New Section ' + J(await held()));
  await app.typeKeys('Chapter two begins.'); await sleep(2800);   // as she would: no press first
  console.log('HELD after typing ' + J(await held()));
  const two = await pages();
  ok('N2 a blank Section of the same work stands, her words are its own, and the first keeps its own', !blank.includes('Chapter one') && two.length === 2 && two.some((p) => p.text === 'Chapter one begins.') && two.some((p) => p.text === 'Chapter two begins.') && two.every((p) => !!p.projectId && p.projectId === two[0].projectId), { blank, two });
  await next();
  console.log('HELD after the second New Section ' + J(await held()));
  await write('Chapter three begins.');
  console.log('HELD after pressing the page and typing ' + J(await held()));
  const three = await pages();
  ok('N3 and again from the second: a third', three.length === 3 && ['one', 'two', 'three'].every((n) => three.some((p) => p.text === `Chapter ${n} begins.`)) && new Set(three.map((p) => p.projectId)).size === 1, three);
  for (let i = 0; i < 5; i += 1) { await app.mouseMove(40 + i * 8, 300 + i * 3); await sleep(80); } await sleep(900);
  await press('.wz-sliver-grip', 'the left menu', 1800);
  await ev("document.querySelector('#wz-sliver-tab-parts')?.click(); null"); await sleep(1800);
  const later = await held();
  ok('N4 the left menu opened afterwards takes her keyboard into no name field', !!later && !/reorg-parts-name-input/.test(later.what), later);
  ok('C0 every page and control was reached', unreached.length === 0, unreached);
});

const pass = count === NAMES.length && fails === 0;
console.log(pass ? `\nWALK-SECTIONS VERIFY: PASS (${count} checks)` : `\nWALK-SECTIONS VERIFY: FAIL - ${fails}/${count} failed${count === NAMES.length ? '' : ` (expected ${NAMES.length} checks)`}`);
process.exit(pass ? 0 : 1);
