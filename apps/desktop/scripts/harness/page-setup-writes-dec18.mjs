// POLISH: PAGE SETUP AND SECTION SETUP, what a Page-wide write does (Fable, Dec 18, 7:03 pm: "NOT YET CLEARED: three things"). A Page of 12 Sections, read in all four themes:
//   PW1  (a) the line-spacing slider dragged five steps: no other Section is saved while the drag goes on, and at most once when she lets go; every Section ends on the value
//   PW2  (a) ten letters typed in Header: no other Section is saved while she types, at most once when she leaves the field; every Section ends with the text
//   PW3  (b) after a Page-wide write the Section she is on is the newest of all (the resume pointer and the Docs row's way in read the newest Section)
//   PW4  (c) the Page's value is the one most Sections hold: Section 1 Wide among eleven Normal reads Normal on the Page fold, Section Setup on Section 1 offers "back to the Page's",
//        and changing Section 1 there writes Section 1 only
// Run (repo root; a box turn, or the Actions harness):  node apps/desktop/scripts/harness/page-setup-writes-dec18.mjs
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const q = (s) => JSON.stringify(s);
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${JSON.stringify(got)}`}`); };

const IDS = Array.from({ length: 12 }, (_, n) => 'ps-' + (n + 1));
const WORDS = 'The morning light came in low across the table, and she began to write.';
const STORE = "(() => JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]'))()";
// every Section's saved stamp and settings, as the store holds them now
const ALL = `(() => { window.wrizoFlushNow && window.wrizoFlushNow(); const out = {}; for (const e of ${STORE}) if (${q(IDS)}.includes(e.id)) out[e.id] = { u: e.updatedAt, s: e.pageSettings || null }; return out; })()`;
// SUCCESSOR (Dec 26, Fable 8:45: a Blank Page's Middle Tab row stands first in the fold). As the two stood, verbatim:
//> const CHIP = (fold, n) => `document.querySelector('[data-text-fold-body=${q(fold)}] .wz-page-setup-seg [role=radio]:nth-child(${n + 1})')`;
const CHIP = (fold, n) => `document.querySelector('[data-text-fold-body=${q(fold)}] .wz-page-setup-seg:not(:has([data-middle-tab])) [role=radio]:nth-child(${n + 1})')`;
//> const CHOSEN = (fold) => `(() => { const z = document.querySelector('[data-text-fold-body=${q(fold)}] .wz-page-setup-seg'); return z ? [...z.querySelectorAll('[role=radio]')].findIndex((b) => b.getAttribute('aria-checked') === 'true') : -1; })()`;
const CHOSEN = (fold) => `(() => { const z = document.querySelector('[data-text-fold-body=${q(fold)}] .wz-page-setup-seg:not(:has([data-middle-tab]))'); return z ? [...z.querySelectorAll('[role=radio]')].findIndex((b) => b.getAttribute('aria-checked') === 'true') : -1; })()`;
const SLIDER = "document.querySelector('[data-text-fold-body=\"pagesetup\"] .wz-page-setup-range')";
const HEADER = "document.querySelector('[data-text-fold-body=\"pagesetup\"] .wz-page-setup-text')";
const SET_VALUE = (el, v) => `(() => { const el = ${el}; if (!el) return false; Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(el, ${q(String(v))}); el.dispatchEvent(new Event('input', { bubbles: true })); return true; })()`;
const THEMES = [
  { id: 'plateau', name: 'arbor', day: 'light' },
  { id: 'machina', name: 'machina', day: 'light' },
  { id: 'flux', name: 'flux', day: 'light' },
  { id: 'nomad', name: 'nomad', day: 'light' },
];
// how many times each OTHER Section's stamp moved between these samples
const moves = (samples, open) => { const out = {}; for (const id of IDS) if (id !== open) { let n = 0; for (let i = 1; i < samples.length; i++) if (samples[i][id].u !== samples[i - 1][id].u) n += 1; out[id] = n; } return out; };
const most = (o) => Math.max(...Object.values(o));

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const click = async (sel, wait = 500) => { const hit = await ev(`(() => { const b = ${sel.startsWith('document') ? sel : `document.querySelector(${q(sel)})`}; if (!b) return false; b.click(); return true; })()`); await sleep(wait); return hit; };
    await app.emulateDpr(1, 1366, 768);
    // her Page: a Doc of three Sections (the first is the Page's own reading), and a loose Page of one; seeded through the seams, then the page is opened
    const up = async (theme, pageId, firstWide = false) => {
      await app.goto('/');
      await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); null`);
      await app.reload();
      await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoTheme", { label: 'the seams', timeout: 30000 }).catch(() => {});
      await ev(`(() => { const W = window; if (${q(theme.id)} !== 'nomad') W.wrizoTheme.set(${q(theme.id)});
        const drawer = W.wrizoCreateDrawer('Fiction'); const mill = W.wrizoCreateProject('The Mill'); W.wrizoSetProjectDrawer(mill.id, drawer.id);
        for (const [i, id] of Array.from({ length: 12 }, (_, n) => 'ps-' + (n + 1)).entries()) W.wrizoCreateJournalPage({ id, text: 'Section ' + (i + 1) + '\\n${WORDS}', createdAt: '2026-04-' + String(i + 1).padStart(2, '0') + 'T00:00:00.000Z', source: 'page', origin: 'project', projectId: mill.id, orderIndex: i });
        W.wrizoCreateJournalPage({ id: 'ps-loose', text: 'A loose Page\\n${WORDS}', createdAt: '2026-04-05T00:00:00.000Z', source: 'page', origin: 'loose' });
        for (const id of [...Array.from({ length: 12 }, (_, n) => 'ps-' + (n + 1)), 'ps-loose']) localStorage.setItem('wrizo-mode-page-' + id, 'drafting');
        ${firstWide ? "W.wrizoPatchEntry('ps-1', { pageSettings: { margins: 'wide' } });" : ''} W.wrizoFlushNow(); return true; })()`);
      await ev(`${theme.id === 'nomad' ? "localStorage.setItem('wrizo-theme', 'nomad'); localStorage.setItem('wrizo-nomad', '1');" : ''} history.replaceState(null, '', '/?reorg=1&plans=1&notes=1${theme.id === 'nomad' ? '&nomad=1' : ''}#/page/${pageId}'); null`);
      await app.reload();
      await app.waitFor("!document.querySelector('.wz-splash') && !!document.querySelector('.forward-only-editor')", { label: 'the page', timeout: 25000 }).catch(() => {});
      await sleep(2200);
      await ev(theme.id === 'flux' ? `window.wrizoThemePrefs.set({ page: ${q(theme.day)} }); null` : `document.documentElement.setAttribute('data-room', ${q(theme.day)}); null`);
      await sleep(700);
      if (await ev("document.querySelector('.wz-sliver-grip')?.parentElement?.getAttribute('data-open') !== 'true'")) await click('.wz-sliver-grip', 1200);
      await click('#wz-sliver-tab-text', 400);
    };

    for (const theme of THEMES) {
      const T = `[${theme.name}]`;
      await up(theme, 'ps-6');
      await click('[data-text-fold="pagesetup"]', 700);
      const sample = async () => { const s = await ev(ALL); await sleep(70); return s; };

      // PW1 (a): the slider, five steps, then she lets go
      const s0 = await sample();
      const run = [s0];
      for (const v of [1.3, 1.4, 1.5, 1.7, 1.9]) { await ev(SET_VALUE(SLIDER, v)); run.push(await sample()); }
      const midMoves = moves(run, 'ps-6');
      await ev(`(() => { const el = ${SLIDER}; el.dispatchEvent(new PointerEvent('pointerup', { bubbles: true })); el.dispatchEvent(new Event('blur')); el.blur(); return true; })()`);
      await sleep(900);
      run.push(await sample());
      const allMoves = moves(run, 'ps-6');
      const endLead = IDS.map((id) => run[run.length - 1][id].s && run[run.length - 1][id].s.lineSpacing);
      ok(`PW1 ${T} the slider dragged five steps: no other Section is saved while the drag goes on, at most once when she lets go, and every Section ends on 1.9`,
        most(midMoves) === 0 && most(allMoves) <= 1 && endLead.every((v) => v === 1.9), { midMoves, allMoves, endLead });

      // PW2 (a): Header on, then ten letters
      await click('[data-text-fold-body="pagesetup"] [data-switch="headers"]', 900);
      await ev(`(() => { const el = ${HEADER}; if (el) el.focus(); return !!el; })()`);
      const h0 = await sample();
      const typed = [h0];
      const LETTERS = 'ABCDEFGHIJ';
      for (let n = 1; n <= LETTERS.length; n++) { await ev(SET_VALUE(HEADER, LETTERS.slice(0, n))); typed.push(await sample()); }
      const typeMid = moves(typed, 'ps-6');
      await ev(`(() => { const el = ${HEADER}; if (el) el.blur(); return true; })()`);
      await sleep(900);
      typed.push(await sample());
      const typeAll = moves(typed, 'ps-6');
      const endHead = IDS.map((id) => typed[typed.length - 1][id].s && typed[typed.length - 1][id].s.headers && typed[typed.length - 1][id].s.headers.text);
      ok(`PW2 ${T} ten letters typed in Header: no other Section is saved while she types, at most once when she leaves the field, and every Section ends with the text`,
        most(typeMid) === 0 && most(typeAll) <= 1 && endHead.every((v) => v === LETTERS), { typeMid, typeAll, endHead });

      // PW3 (b): after the write the Section she is on is the newest of all
      const last = typed[typed.length - 1];
      const mine = last['ps-6'].u;
      const newer = IDS.filter((id) => id !== 'ps-6' && last[id].u > mine);
      ok(`PW3 ${T} after a Page-wide write the Section she is on carries the newest stamp, so resume and the Docs row's way in stay on it`, newer.length === 0, { mine, newer });

      // PW4 (c): the Page's value is the one most Sections hold
      await up(theme, 'ps-1', true);
      await click('[data-text-fold="pagesetup"]', 600);
      await click('[data-text-fold="sectionsetup"]', 700);
      const pageReads = await ev(CHOSEN('pagesetup'));
      const sectionReads = await ev(CHOSEN('sectionsetup'));
      const backOffered = await ev("document.querySelectorAll('[data-text-fold-body=\"sectionsetup\"] [data-setup-back=\"margins\"]').length");
      const before = await ev(ALL);
      await click(CHIP('sectionsetup', 1), 700);
      const after = await ev(ALL);
      const touched = IDS.filter((id) => after[id].u !== before[id].u);
      ok(`PW4 ${T} Section 1 Wide among eleven Normal: the Page fold reads Normal, Section Setup on Section 1 offers "back to the Page's", and changing it there writes Section 1 only`,
        pageReads === 0 && sectionReads === 2 && backOffered === 1 && touched.length === 1 && touched[0] === 'ps-1' && after['ps-1'].s.margins === 'narrow', { pageReads, sectionReads, backOffered, touched });
    }
  });
} catch (e) {
  fails += 1;
  console.log(`HARNESS ERROR ${e && e.stack ? e.stack : e}`);
}
const EXPECTED = 16;
const pass = count === EXPECTED && fails === 0;
console.log(pass ? `\nPAGE-SETUP-WRITES-DEC18 VERIFY: PASS (${count} checks)` : `\nPAGE-SETUP-WRITES-DEC18 VERIFY: FAIL - ${fails}/${count} failed${count === EXPECTED ? '' : ` (expected ${EXPECTED} checks)`}`);
process.exit(pass ? 0 : 1);
