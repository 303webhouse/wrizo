// A NEW SOURCE IS FILLED WHERE IT LANDS (TRUST; Fable, Dec 25, 4:13 pm, EXPORT's find 3: "A writer of a paper presses \"+\" in Sources and gets a Card that says \"Nothing here now\". What she needs is the
// boxes: author, title, year, and the rest as the Style Guide asks, her caret in the first, beside her Paper; and there it is to Cite."). Read live on a Paper set to APA, in Machina and Arbor.
//
//   S1  "+" stands the new source's boxes beside her Paper, her caret in the first; no "Nothing here now"; the Page has not moved
//   S2  what she writes in the boxes is on the Card
//   S3  closed, the list names it (Alder (2019)) and Cite puts it at her caret
//   S4  a source she filled, opened from the list, shows its boxes and leaves her caret in her Page
//   S5  a Card that is no source stays a reader: no boxes
//   S6  the card closed, her list stands where it stood when she first opened it, its tab beside it and not on it, the Page clear (found while proving S3: the menu grew over the Page and its own tabs
//       lay across the source's name, on the tree without this work too)
//
// Run (from apps/desktop, a box turn, or Actions): node scripts/harness/source-boxes-dec25.mjs
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const FRAMES = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'source-boxes-dec25');
fs.mkdirSync(FRAMES, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
const THEMES = ['machina', 'plateau'];
const EXPECTED = THEMES.length * 6;
const checks = [];
const ok = (name, pass, detail) => { checks.push(!!pass); console.log((pass ? 'PASS ' : 'FAIL ') + name + (pass || detail === undefined ? '' : ' | ' + J(detail).slice(0, 600))); };
const LIVE = "[...document.querySelectorAll('.forward-only-editor')].find((e) => !e.closest('.wz-letter-measure'))";
const PAGE = "(() => { const p = document.querySelector('.mode-pagecol'); if (!p) return '-'; const r = p.getBoundingClientRect(); return [r.left, r.top, r.width].map(Math.round).join(); })()";
const DOCK = "(() => { const d = document.querySelector('.wz-link-dock'); if (!d) return null; const boxes = [...d.querySelectorAll('[data-card-field] input')]; const r = d.getBoundingClientRect(); return { says: d.innerText.replace(/\\s+/g, ' ').slice(0, 300), boxes: boxes.length, caret: boxes.indexOf(document.activeElement), seen: boxes.filter((b) => b.getClientRects().length && getComputedStyle(b).visibility !== 'hidden').length, kind: !!d.querySelector('[data-kind-row]')?.getClientRects().length, width: Math.round(r.width) }; })()";
const CARDS = "(() => { window.wrizoFlushNow(); return JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').filter((e) => e.pageType === 'board').flatMap((e) => e.boxes || []).filter((b) => b.cardKind === 'source' && !b.deletedAt).map((b) => ({ id: b.id, text: b.text || '', f: b.fields || {} })); })()";
const PLACES = "(() => { const q = (s) => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.right)]; }; return { panel: q('.wz-tutor-panel'), tabs: q('#wz-tutor-tab-links'), page: q('.mode-page'), docked: document.querySelector('.wz-tutor-panel')?.dataset.docked ?? null }; })()";
const IN_PAGE = `(() => { const ed = ${LIVE}; return !!ed && !!document.activeElement && ed.contains(document.activeElement); })()`;

for (const theme of THEMES) {
  const tag = `[${theme}]`;
  try {
    await withHarness(async (app) => {
      const js = (e) => app.evalJs(e);
      const shot = async (n) => fs.writeFileSync(path.join(FRAMES, `${theme}-${n}.png`), Buffer.from(await app.screenshot(), 'base64'));
      const press = async (sel) => {
        const row = await js(`(() => { const b = document.querySelector(${J(sel)}); const r0 = b && b.closest('.wz-cite-row'); if (!r0) return null; r0.scrollIntoView({ block: 'nearest' }); const r = r0.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; })()`);
        if (row) { await app.mouseMove(row[0], row[1]); await sleep(300); }
        const at = await js(`(() => { const b = document.querySelector(${J(sel)}); if (!b) return null; b.scrollIntoView({ block: 'nearest' }); const r = b.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; })()`);
        if (!at) return false;
        await app.mouseMove(at[0], at[1]); await sleep(300); await app.mouseDown(at[0], at[1]); await app.mouseUp(at[0], at[1]); await sleep(900);
        return true;
      };
      const caretEnd = () => js(`(() => { const ed = ${LIVE}; ed.focus(); const r = document.createRange(); r.selectNodeContents(ed); r.collapse(false); const s = getSelection(); s.removeAllRanges(); s.addRange(r); return true; })()`);
      const sources = async () => {
        if (!(await js("document.querySelector('.wz-tutor-panel')?.getAttribute('data-open') === 'true'"))) { await js("document.querySelector('.wz-tutor-grip')?.click(); null"); await sleep(700); }
        await js("document.getElementById('wz-tutor-tab-links')?.click(); null"); await sleep(700);
      };
      const open = async (id) => {
        await js(`localStorage.setItem('wrizo-mode-page-${id}', 'drafting'); location.hash = '#/page/${id}'; null`); await app.reload();
        await app.waitFor("!!document.querySelector('.forward-only-editor') && !!document.querySelector('.wz-tutor-grip') && !document.querySelector('.wz-splash')", { label: `the page ${id}`, timeout: 25000 }).catch(() => {});
        await sleep(700); await caretEnd(); await sources();
      };
      await app.emulateDpr(1, 1366, 768);
      await app.goto('/');
      await js(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); localStorage.setItem('wrizo-theme', ${J(theme)}); null`);
      await app.reload();
      await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoDocSettings", { label: 'the seams', timeout: 30000 });
      await js(`window.wrizoTheme && window.wrizoTheme.set(${J(theme)}); window.wrizoCreateJournalPage({ id: 'sb', source: 'page', origin: 'loose', createdAt: '2026-04-01T00:00:00.000Z', text: 'Keepers stayed for the light.' }); window.wrizoDocSettings.set('sb', { menuType: 'paper', styleGuide: 'apa' }); window.wrizoFlushNow(); null`);
      await open('sb');
      const fresh = await js(PLACES);
      console.log(`PLACES ${tag} list, fresh ` + J(fresh));
      const before = await js(PAGE);
      await press('[data-cite-new]'); await sleep(900);
      const d = await js(DOCK);
      console.log(`PLACES ${tag} docked ` + J(await js(PLACES)));
      await shot('1-new-source');
      // SUPERSEDED (Fable, Dec 31: walked as somebody who has never cited anything. What the source is comes first, in four words, and only the boxes such a source has: reorg/backMenu/SourcePane.tsx). As it stood, verbatim:
      //> ok(`S1 ${tag} "+" stands the new source's boxes beside her Paper, her caret in the first; no "Nothing here now"; the Page has not moved`, !!d && d.boxes >= 10 && d.seen === d.boxes && d.caret === 0 && !d.kind && !d.says.includes('Nothing here now') && (await js(PAGE)) === before, { d, before, after: await js(PAGE) });
      ok(`S1 ${tag} "+" stands the new source's boxes beside her Paper, her caret in the first; no "Nothing here now"; the Page has not moved`, !!d && d.boxes === 3 && d.seen === 3 && d.caret === 0 && !d.kind && !d.says.includes('Nothing here now') && (await js(PAGE)) === before, { d, before, after: await js(PAGE) });
      // SUPERSEDED with S1 (Dec 31): what it is is pressed, and a book's boxes are Authors, Year, Title, Publisher and its address. As it stood, verbatim:
      //> // the boxes in the Card's own order: Type, Authors, Editors, Year, Date, Title
      //> for (const [i, words] of [[0, 'Book'], [1, 'Alder, R.'], [3, '2019'], [5, 'Tide and Ledger']]) {
      await press('[data-src-type="Book"]');
      for (const [i, words] of [[0, 'Alder, R.'], [1, '2019'], [2, 'Tide and Ledger']]) {
        await js(`(() => { const b = document.querySelectorAll('.wz-link-dock [data-card-field] input')[${i}]; if (b) { b.focus(); } return !!b; })()`);
        await app.type(words); await sleep(200);
      }
      await sleep(900);
      const cards = await js(CARDS);
      await shot('2-filled');
      const c = cards[0];
      ok(`S2 ${tag} what she writes in the boxes is on the Card`, cards.length === 1 && c.f['src-type'] === 'Book' && c.f['src-authors'] === 'Alder, R.' && c.f['src-year'] === '2019' && c.f['src-title'] === 'Tide and Ledger', cards);
      await js("document.querySelector('.wz-link-dock-close')?.click(); null"); await sleep(700);
      await caretEnd(); await sources();
      const head = await js("document.querySelector('[data-cite-list=\"not\"] [data-cite-who]')?.textContent ?? null");
      const closed = await js(PLACES);
      console.log(`PLACES ${tag} list, after Undock ` + J(closed));
      ok(`S6 ${tag} the card closed, her list stands where it first stood, its tab beside it, the Page clear`, !!fresh.panel && !!closed.panel && !!closed.tabs && !!closed.page && Math.abs(closed.panel[0] - fresh.panel[0]) <= 1 && Math.abs(closed.panel[1] - fresh.panel[1]) <= 1 && closed.tabs[1] <= closed.panel[0] + 1 && closed.page[1] <= closed.panel[0] + 1, { fresh, closed });
      await press('[data-cite-list="not"] [data-cite-do]'); await sleep(900);
      const words = await js(`(() => { window.wrizoFlushNow(); return (JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((e) => e.id === 'sb') || {}).text ?? null; })()`);
      await shot('3-cited');
      ok(`S3 ${tag} closed, the list names it and Cite puts it at her caret`, head === 'Alder (2019)' && !!c && !!words && words.includes(`[@${c.id}]`), { head, words });
      await caretEnd(); await sources();
      await press('[data-cite-open]'); await sleep(600);
      const d2 = await js(DOCK);
      const stays = await js(IN_PAGE);
      // SUPERSEDED with S1 (Dec 31). As it stood, verbatim:
      //> ok(`S4 ${tag} a source she filled, opened from the list, shows its boxes and leaves her caret in her Page`, !!d2 && d2.boxes >= 10 && d2.caret === -1 && stays, { d2, stays });
      ok(`S4 ${tag} a source she filled, opened from the list, shows its boxes and leaves her caret in her Page`, !!d2 && d2.boxes === 5 && d2.caret === -1 && stays, { d2, stays });
      // a Card of hers that is no source, docked as her Boards' list docks one
      await js(`(() => { window.wrizoCreateJournalPage({ id: 'sb-b', pageType: 'board', origin: 'loose', text: 'Ideas', boxes: [{ id: 'plain-card', kind: 'text', x: 40, y: 40, w: 260, h: 120, z: 1, text: 'A lamp is a promise.' }] }); window.wrizoFlushNow(); localStorage.setItem('wrizo-link-dock', JSON.stringify({ sb: { entryId: 'sb-b', boxId: 'plain-card' } })); return true; })()`);
      // SUPERSEDED (TUTOR-B, Dec 26, the dissertation walk: a press on a tab leaves a docked Card for that tab, and `open` presses Sources. The Card is read as the Page brings it back, with no press). As it stood:
      //> await open('sb');
      await js(`localStorage.setItem('wrizo-mode-page-sb', 'drafting'); location.hash = '#/page/sb'; null`); await app.reload();
      await app.waitFor("!!document.querySelector('.wz-link-dock') && !document.querySelector('.wz-splash')", { label: 'the Card as the page sb brings it back', timeout: 25000 }).catch(() => {});
      await sleep(900);
      const d3 = await js(DOCK);
      ok(`S5 ${tag} a Card that is no source stays a reader: no boxes`, !!d3 && d3.boxes === 0 && d3.says.includes('A lamp is a promise.'), d3);
    }, {});
  } catch (e) { ok(`RUN ${tag}`, false, String((e && e.message) || e).slice(0, 300)); }
}
const passed = checks.filter(Boolean).length;
console.log(passed === checks.length && checks.length === EXPECTED ? `SOURCE-BOXES-DEC25 VERIFY: PASS (${EXPECTED} checks)` : `SOURCE-BOXES-DEC25 VERIFY: FAIL - ${checks.length - passed}/${checks.length} failed (of ${EXPECTED})`);
process.exit(passed === checks.length && checks.length === EXPECTED ? 0 : 1);
