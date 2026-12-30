// WHAT A DISSERTATION WALK SHOWED (TUTOR-B, Dec 26; Fable's walk: "as a tired student at midnight").
//   D1  with a source's Card docked beside her Page, a press on Feedback's tab shows Feedback: the Ask box is there to type in (the tab lit and the Card stayed)
//   D2  and a press on the Sources tab shows her list
//   D3  on an empty Sources Section, "end of Section" does not stand across Import References: the offers are clear of the Section's foot
// Run (from apps/desktop; dist-web built; needs a box turn):  node scripts/harness/dissertation-walk-dec26.mjs
import { withHarness } from '../runtime-verify.mjs';

const checks = [];
const ok = (name, pass, detail) => { checks.push(!!pass); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || detail === undefined ? '' : `  ${JSON.stringify(detail).slice(0, 500)}`}`); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
Object.assign(process.env, { WS_REORG: '1' });

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const press = async (sel) => { const p = await ev(`(() => { const e = document.querySelector(${JSON.stringify(sel)}); if (!e) return null; const r = e.getBoundingClientRect(); return r.width ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : null; })()`); if (!p) return false; await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(900); return true; };
    await app.emulateDpr(1, 1366, 768);
    await app.goto('/');
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','8'); null");
    await app.reload();
    await app.waitFor("typeof window.wrizoCreateDrawer === 'function' && typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 30000 });
    const ids = await ev(`(() => { const d = window.wrizoCreateDrawer('Harbor').id; const set = window.wrizoCreateBinder('Harbor', 'book', d).id; const P = window.wrizoParts; const one = P.newPart(set); window.wrizoPatchEntry(one, { text: 'The wall was not the first thing to fail.' }); P.renamePart(one, 'Chapter 1'); const two = P.newPart(set); P.renamePart(two, 'Sources');
      window.wrizoCreateJournalPage({ id: 'dw-board', text: 'Cards', pageType: 'board', source: 'page', origin: 'loose' }); window.wrizoPatchEntry('dw-board', { boxes: [{ id: 'dw-card', kind: 'text', x: 0.1, y: 0.1, w: 0.3, h: 0.2, z: 1, text: 'A rule\\nTwo words.', cardKind: 'rule' }] });
      window.wrizoFlushNow(); return { one, two }; })()`);
    const open = async (id, theme) => {
      await ev(`window.wrizoTheme.set('${theme}'); localStorage.setItem('wrizo-nomad-tour-seen','1'); localStorage.setItem('wrizo-mode-page-${id}', 'drafting'); history.replaceState(null, '', '/?reorg=1#/page/${id}'); null`);
      await app.reload();
      await app.waitFor("!!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", { label: `${id} ${theme}`, timeout: 30000 }).catch(() => {});
      await sleep(1200);
    };
    for (const theme of ['machina', 'flux']) {
      await ev(`localStorage.setItem('wrizo-link-dock', JSON.stringify({ '${ids.one}': { entryId: 'dw-board', boxId: 'dw-card' } })); null`);
      await open(ids.one, theme);
      const docked = await ev("!!document.querySelector('.wz-link-dock')");
      await press('#wz-tutor-tab-tutor');
      const fb = await ev("(() => { const i = document.querySelector('.wz-tutor-convo-input'); if (!i) return { ask: false, dock: !!document.querySelector('.wz-link-dock') }; const r = i.getBoundingClientRect(); return { ask: document.elementFromPoint(r.left + 6, r.top + r.height / 2) === i, dock: !!document.querySelector('.wz-link-dock') }; })()");
      ok(`D1 ${theme}: a press on Feedback's tab over a docked Card shows the Ask box`, docked && fb.ask && !fb.dock, { docked, ...fb });
      await ev(`localStorage.setItem('wrizo-link-dock', JSON.stringify({ '${ids.one}': { entryId: 'dw-board', boxId: 'dw-card' } })); null`);
      await open(ids.one, theme);
      const docked2 = await ev("!!document.querySelector('.wz-link-dock')");
      await press('#wz-tutor-tab-links');
      const src = await ev("({ list: !!document.querySelector('[data-links-pane]'), dock: !!document.querySelector('.wz-link-dock') })");
      ok(`D2 ${theme}: a press on the Sources tab shows her list`, docked2 && src.list && !src.dock, { docked2, ...src });
      await ev("localStorage.removeItem('wrizo-link-dock'); null");
    }
    for (const [w, h] of [[1366, 625], [1920, 1080]]) {
      await app.emulateDpr(1, w, h);
      for (const theme of ['machina', 'nomad']) {
        await open(ids.two, theme);
        // SUCCESSOR (FIX; Fable, Dec 30: where a page ends is marked, and a Section's whole foot stands, only where she lays out: Revise and Publish), the old line verbatim:
        //> const got = await ev("(() => { const f = document.querySelector('[data-part-foot]'); const bs = [...document.querySelectorAll('.wz-templates-btn')]; if (!f || !bs.length) return { foot: !!f, offers: bs.length }; const a = f.getBoundingClientRect(); return { foot: true, offers: bs.length, footBottom: Math.round(a.bottom), top: Math.round(bs[0].getBoundingClientRect().top), seen: bs.every((b) => { const r = b.getBoundingClientRect(); return r.bottom <= innerHeight; }) }; })()");
        const got = await ev("(() => { const bs = [...document.querySelectorAll('.wz-templates-btn')]; return { foot: !!document.querySelector('[data-part-foot]'), offers: bs.length, seen: bs.length > 0 && bs.every((b) => b.getBoundingClientRect().bottom <= innerHeight) }; })()");
        // SUCCESSOR (FIX; Fable, Dec 30: where a page ends is marked, and a Section's whole foot stands, only where she lays out: Revise and Publish), the old line verbatim:
        //> ok(`D3 ${theme} ${w}: the offers stand clear of the Section's foot, and in sight`, got.foot && got.offers >= 2 && got.top >= got.footBottom && got.seen, got);
        ok(`D3 ${theme} ${w}: an empty Section ends in nothing, and the offers are in sight`, !got.foot && got.offers >= 2 && got.seen, got);
      }
    }
  }, { room: 'day' });
} catch (e) { console.log('HARNESS ERROR ' + ((e && e.stack) || e)); ok('the walk finished', false, String((e && e.message) || e)); }

const EXPECTED = 8;
const bad = checks.filter((c) => !c).length;
console.log(!bad && checks.length === EXPECTED ? `\nDISSERTATION-WALK VERIFY: PASS (${checks.length} checks)` : `\nDISSERTATION-WALK VERIFY: FAIL - ${bad}/${checks.length} failed (of ${EXPECTED})`);
process.exit(!bad && checks.length === EXPECTED ? 0 : 1);
