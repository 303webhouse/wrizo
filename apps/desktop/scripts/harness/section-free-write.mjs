// HER OWN MOVE BETWEEN SECTIONS KEEPS FREE WRITE (FIX; Fable's ruling on B2, Dec 3, 7:08 am: she chose Free Write, and a Section move is one document, B4).
// B2 still holds for everything else: a Page from a menu or list never starts Free Write. Real doors, ?reorg=1, 1920 x 1080, Machina and Arbor; the seeds go through the app's seams.
//
//   SF1  in Free Write, the foot's "Next" to a Section with no saved stage: it opens in Free Write, and that is then its saved stage
//   SF2  in Free Write, a row of the top rail's Parts list to a Section she left in Draft: it opens in Free Write
//   SF3  a reload there stays in Free Write
//   SF4  CONTROL: from Draft, the foot's "Next" to a Section she left in Free Write opens in Draft (a move never starts Free Write)
//   SF5  CONTROL: a Section opened by its address, not by her move, restores its own saved Draft though she was just in Free Write
//   SF6  not a word of any Section changed
//
// Run (repo root; the Actions harness, or a box turn):  node apps/desktop/scripts/harness/section-free-write.mjs
import { withHarness } from '../runtime-verify.mjs';

const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const TEXTS = ['First Part, the opening words.', 'Second Part, other words here.'];
const LIFT = ['top', 'front', 'back', 'split', 'uplink'].map((p) => `plateau.${p}`).join(',');
const CFGS = [
  { name: 'Machina', theme: 'machina', q: 'reorg=1' },
  { name: 'Arbor', theme: 'plateau', q: `reorg=1&arbor2=1&reorglift=${LIFT}` },
];
const STAGE = "[...document.querySelectorAll('.reorg-top .desk-mode-tab[aria-selected=\"true\"]')].map((b) => b.getAttribute('data-mode-key'))";
const FOOT = (id) => `(() => { const b = document.querySelector('[data-part-go="${id}"]'); if (!b) return false; b.click(); return true; })()`;
const COUNT = "(() => { const c = document.querySelector('[data-top-part-count]'); if (!c) return false; c.click(); return true; })()";
const ROW = (id) => `(() => { const r = document.querySelector('[data-top-parts-drop] [data-part-row="${id}"]'); if (!r) return false; r.click(); return true; })()`;

try { await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  await app.emulateDpr(1, 1920, 1080);
  for (const cfg of CFGS) {
    await app.goto('/');
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); null");
    await ev(`localStorage.setItem('wrizo-theme', '${cfg.theme}'); history.replaceState(null, '', '/?${cfg.q}'); null`);
    await app.reload();
    await app.waitFor("!document.querySelector('.wz-splash')", { timeout: 20000, label: 'splash gone' }).catch(() => {});
    await app.waitFor("typeof window.wrizoCreateProject === 'function' && typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 20000 });
    let n = 0;
    const all = [];
    const here = async (id) => {
      await app.waitFor(`location.hash.includes('${id}') && !!document.querySelector('.forward-only-editor') && !!document.querySelector('.reorg-top')`, { label: `the Section ${id}`, timeout: 20000 }).catch(() => {});
      await sleep(1300);
      return { stage: await ev(STAGE), saved: await ev(`localStorage.getItem('wrizo-mode-page-${id}')`) };
    };
    // a new document of two Sections with their saved stages (null: none); Section 1 opened by its address
    const doc = async (stages) => {
      const tag = `sfw-${cfg.theme}-${n += 1}`;
      await ev("location.hash = '#/'"); await sleep(300);
      const ids = TEXTS.map((_, i) => `${tag}-${i}`);
      await ev(`(() => { const W = window; const set = W.wrizoCreateProject('Doc ${n}');
        ${JSON.stringify(TEXTS)}.forEach((t, i) => W.wrizoCreateJournalPage({ id: '${tag}-' + i, text: t, createdAt: new Date(Date.now() + i).toISOString(), origin: 'project', source: 'page', projectId: set.id, orderIndex: i }));
        ${stages.map((s, i) => (s ? `localStorage.setItem('wrizo-mode-page-${ids[i]}', '${s}');` : '')).join(' ')} W.wrizoFlushNow(); return true; })()`);
      all.push(...ids);
      await ev(`location.hash = '#/page/${ids[0]}'`);
      return { ids, first: await here(ids[0]) };
    };

    {
      const { ids, first } = await doc(['journal', null]);
      const pressed = await ev(FOOT(ids[1]));
      const next = await here(ids[1]);
      ok(`SF1 [${cfg.name}] from Free Write the foot's Next opens a Section with no saved stage in Free Write, and saves that`, same(first.stage, ['freewrite']) && pressed === true && same(next.stage, ['freewrite']) && next.saved === 'journal', { first, pressed, next });
    }
    {
      const { ids, first } = await doc(['journal', 'drafting']);
      const counted = await ev(COUNT); await sleep(700);
      const pressed = await ev(ROW(ids[1]));
      const next = await here(ids[1]);
      ok(`SF2 [${cfg.name}] from Free Write a row of the Parts list opens a Section she left in Draft in Free Write`, same(first.stage, ['freewrite']) && counted === true && pressed === true && same(next.stage, ['freewrite']) && next.saved === 'journal', { first, counted, pressed, next });
      await app.reload();
      const again = await here(ids[1]);
      ok(`SF3 [${cfg.name}] a reload there stays in Free Write`, same(again.stage, ['freewrite']), { again });
    }
    {
      const { ids, first } = await doc(['drafting', 'journal']);
      const pressed = await ev(FOOT(ids[1]));
      const next = await here(ids[1]);
      ok(`SF4 [${cfg.name}] CONTROL: from Draft the foot's Next opens a Section she left in Free Write in Draft`, same(first.stage, ['draft']) && pressed === true && same(next.stage, ['draft']), { first, pressed, next });
    }
    {
      const { ids, first } = await doc(['journal', 'drafting']);
      await ev(`location.hash = '#/page/${ids[1]}'`);
      const next = await here(ids[1]);
      ok(`SF5 [${cfg.name}] CONTROL: a Section opened by its address restores its saved Draft though she was just in Free Write`, same(first.stage, ['freewrite']) && same(next.stage, ['draft']) && next.saved === 'drafting', { first, next });
    }
    await ev('window.wrizoFlushNow && window.wrizoFlushNow(); null');
    const words = await ev(`(JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]')).filter((e) => ${JSON.stringify(all)}.includes(e.id)).map((e) => [e.id, e.text])`);
    ok(`SF6 [${cfg.name}] not a word of any Section changed`, words.length === all.length && words.every(([id, text]) => text === TEXTS[Number(id.slice(-1))]), { count: words.length, of: all.length });
  }
}); } catch (e) { console.log('HARNESS ERROR', e && e.stack || e); ok('HARNESS ' + String(e && e.message || e).slice(0, 300), false); }

let bad = 0;
for (const c of checks) { console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  -- ${c.detail.slice(0, 500)}`}`); if (!c.pass) bad += 1; }
console.log(bad ? `\nSECTION-FREE-WRITE VERIFY: FAIL - ${bad}/${checks.length} failed` : `\nSECTION-FREE-WRITE VERIFY: PASS (${checks.length} checks)`);
process.exit(bad || !checks.length ? 1 : 0);
