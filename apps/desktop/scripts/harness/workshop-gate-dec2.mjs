// WORKSHOP ALWAYS SHOWS (POLISH, Dec 5; Nick's ruling, 3:55 pm: "Workshop should always be showing", ordered by Fable at 4:05 pm). It replaces the gate this file was written for (below, parked).
// Read live in each theme on the redesign as it ships (?reorg=1), on a Page and on a screenplay.
//   W1  a device that never asked: the five stages stand in order, and nothing is kept for it
//   W2  a real pointer on Workshop opens its side with the one line
//   W3  at 1100 x 720 and 1366 x 768 every button on the top row is reached by a real pointer and no two overlap
//   W4  the old ?workshop=0 takes nothing away
//   W5  and with a long Project name and a long first line, at 1100: the five still stand, reached, overlapping nothing
//
// PARKED, the gate's own header as it stood, verbatim:
// // THE WORKSHOP GATE (POLISH; PANEL D12, Nick's yes Dec 1, 2:10 pm and 10:19 pm: "Workshop's 'soon' side is hidden unless this device has opened ?workshop=1 once (remembered on the device; nothing saved on the
// // account). Nick and the lanes still see it"; "hide the Workshop tab with its side"). Read live in each theme on the redesign as it ships (?reorg=1) at 1366 x 768, on a Page and on a screenplay.
// //
// //   G1  a device that never asked: no Workshop tab (the other four stand, in order), no Workshop side, nothing kept
// //   G2  opened with ?workshop=1: the tab is there, and pressing it opens the side with its one line
// //   G3  remembered on the device: a later load without the query still has the tab; the account's preferences hold nothing of it
// //   G4  ?workshop=0 (test only): gone again, and the memory with it
// //
// Run (repo root; the Actions harness, or a box turn):  node apps/desktop/scripts/harness/workshop-gate-dec2.mjs
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { withHarness } from '../runtime-verify.mjs';
const FRAMES = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'workshop-always');
fs.mkdirSync(FRAMES, { recursive: true });

const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const THEMES = [['plateau', 'Arbor'], ['flux', 'Flux'], ['machina', 'Machina']];
const FOUR = ['freewrite', 'draft', 'revise', 'publish'];
const FIVE = ['freewrite', 'draft', 'revise', 'workshop', 'publish'];
// Fable, Dec 25, from the menu review: Revise is not drawn on a script until it works there: a screenplay's row has the other four. The three lines that asked for five on both stand parked below, verbatim
// SUCCESSOR (TRUST, Dec 26: Revise is on for scripts since Marks on a screenplay, so a screenplay has the five). As it stood, verbatim:
//> const stagesOf = (kind) => (kind === 'screenplay' ? FIVE.filter((k) => k !== 'revise') : FIVE);
const stagesOf = () => FIVE;

const READ = `(() => ({ tabs: [...document.querySelectorAll('.reorg-top .desk-mode-tab[data-mode-key]')].map((b) => b.getAttribute('data-mode-key')),
  side: !!document.querySelector('[data-workshop-side]'), soon: (document.querySelector('[data-workshop-soon]')?.textContent || '').trim(),
  kept: localStorage.getItem('wrizo-workshop'),
  account: (() => { for (let i = 0; i < localStorage.length; i += 1) { const raw = localStorage.getItem(localStorage.key(i)) || ''; if (/"workshop[A-Za-z]*":\\{/.test(raw)) return localStorage.key(i); } return null; })() }))()`;

async function open(app, theme, query, id) {
  await app.waitFor("typeof window.wrizoTheme === 'object' && !!window.wrizoTheme", { label: 'the theme seam', timeout: 20000 });
  await app.evalJs(`window.wrizoTheme.set('${theme}'); history.replaceState(null, '', '/?reorg=1${query}#/page/${id}'); null`);
  await app.reload();
  await app.waitFor("!!document.querySelector('.reorg-top .desk-mode-tab[data-mode-key]')", { label: 'the top row', timeout: 20000 }).catch(() => {});
  await sleep(1100);
}
// PARKED with its checks (a scripted click): const press = (app, sel) => app.evalJs(`(() => { const b = document.querySelector(${JSON.stringify(sel)}); if (!b) return false; b.click(); return true; })()`);
// every button standing on the top row: reached at its centre, inside the window, and overlapping no other
const FIT = `(() => { const row = document.querySelector('.reorg-top'); if (!row) return null;
  const name = (b) => (b.getAttribute('data-mode-key') || b.getAttribute('aria-label') || b.textContent || b.className).toString().trim().slice(0, 30);
  const bs = [...row.querySelectorAll('button')].map((b) => ({ b, r: b.getBoundingClientRect(), cs: getComputedStyle(b) })).filter((x) => x.r.width > 2 && x.r.height > 2 && x.cs.visibility !== 'hidden' && Number(x.cs.opacity) > 0.05);
  const unreached = bs.filter(({ b, r }) => { const h = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !(h && (h === b || b.contains(h))); }).map(({ b }) => name(b));
  const outside = bs.filter(({ r }) => r.left < 0 || r.right > window.innerWidth + 0.5).map(({ b }) => name(b));
  const overlaps = []; for (let i = 0; i < bs.length; i += 1) for (let j = i + 1; j < bs.length; j += 1) { const p = bs[i].r, q = bs[j].r; if (bs[i].b.contains(bs[j].b) || bs[j].b.contains(bs[i].b)) continue; if (Math.min(p.right, q.right) - Math.max(p.left, q.left) > 1 && Math.min(p.bottom, q.bottom) - Math.max(p.top, q.top) > 1) overlaps.push(name(bs[i].b) + ' / ' + name(bs[j].b)); }
  return { stages: row.querySelectorAll('.desk-mode-tab[data-mode-key]').length, buttons: bs.length, unreached, outside, overlaps }; })()`;

await withHarness(async (app) => {
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await app.evalJs("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); null");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk' });
  await app.evalJs(`(() => {
    const W = window;
    const p = W.wrizoCreateProject('Budget');
    W.wrizoCreateJournalPage({ id: 'wg-a', text: 'A page.', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'project', projectId: p.id, orderIndex: 0 });
    const s = W.wrizoCreateProject('A film');
    W.wrizoCreateJournalPage({ id: 'wg-s', text: 'INT. MILL - DAY', pageType: 'script', createdAt: '2026-04-02T00:00:00.000Z', source: 'page', origin: 'project', projectId: s.id, orderIndex: 0 });
    W.wrizoPatchEntry('wg-s', { script: { v: 1, scenes: [{ heading: { id: 'h1', t: 'scene', text: 'INT. MILL - DAY' }, body: [] }] } });
    const l = W.wrizoCreateProject('The Extraordinarily Long Chronicle of the Salt Marsh Families');
    W.wrizoCreateJournalPage({ id: 'wg-l', text: 'In which the ferryman counts every one of the herons twice before breakfast and still comes up short.', createdAt: '2026-04-03T00:00:00.000Z', source: 'page', origin: 'project', projectId: l.id, orderIndex: 0 });
    W.wrizoFlushNow();
    return true;
  })()`);

  const press = async (sel) => {
    const p = await app.evalJs(`(() => { const b = document.querySelector(${JSON.stringify(sel)}); if (!b) return null; const r = b.getBoundingClientRect(); const x = r.left + r.width / 2, y = r.top + r.height / 2; const h = document.elementFromPoint(x, y); return h && (h === b || b.contains(h)) ? { x, y } : null; })()`);
    if (!p) return false;
    await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y);
    return true;
  };
  for (const [theme, name] of THEMES) {
    for (const [id, kind] of [['wg-a', 'Page'], ['wg-s', 'screenplay']]) {
      const tag = `[${name} ${kind}]`;
      await app.emulateDpr(1, 1366, 768);
      await open(app, theme, '', id);
      const never = await app.evalJs(READ);
      const worn = await app.evalJs("document.documentElement.getAttribute('data-theme')");
      //>ok(`W1 ${tag}: a device that never asked has the five stages in order, and keeps nothing`,
      //>worn === theme && JSON.stringify(never.tabs) === JSON.stringify(FIVE) && !never.side && never.kept === null && never.account === null, { worn, never });
      // SUCCESSOR (TRUST, Dec 26: the same: five on both). As it stood, verbatim:
      //> ok(`W1 ${tag}: a device that never asked has its stages in order (five on a Page; four on a screenplay, no Revise), and keeps nothing`,
      ok(`W1 ${tag}: a device that never asked has its stages in order (five on a Page; and on a screenplay, Revise with them), and keeps nothing`,
        worn === theme && JSON.stringify(never.tabs) === JSON.stringify(stagesOf(kind)) && !never.side && never.kept === null && never.account === null, { worn, never });

      const fit = {};
      for (const [w, h] of [[1100, 720], [1366, 768]]) {
        await app.emulateDpr(1, w, h); await sleep(900);
        fit[w] = await app.evalJs(FIT);
        if (kind === 'Page') fs.writeFileSync(path.join(FRAMES, `${theme}-${w}-top-row.png`), Buffer.from(await app.screenshot(), 'base64'));
      }
      //>ok(`W3 ${tag}: at 1100 and 1366 every top-row button is reached and no two overlap`,
      //>[1100, 1366].every((w) => !!fit[w] && fit[w].stages === 5 && fit[w].unreached.length === 0 && fit[w].overlaps.length === 0 && fit[w].outside.length === 0), fit);
      ok(`W3 ${tag}: at 1100 and 1366 every top-row button is reached and no two overlap`,
        [1100, 1366].every((w) => !!fit[w] && fit[w].stages === stagesOf(kind).length && fit[w].unreached.length === 0 && fit[w].overlaps.length === 0 && fit[w].outside.length === 0), fit);

      await app.emulateDpr(1, 1366, 768); await sleep(600);
      const pressed = await press('.reorg-top [data-mode-key="workshop"]'); await sleep(900);
      const side = await app.evalJs(READ);
      ok(`W2 ${tag}: a real pointer on Workshop opens its side with the one line`, pressed && side.side && side.soon === 'Readers open here soon', { pressed, side });

      await open(app, theme, '&workshop=0', id);
      const off = await app.evalJs(READ);
      //>ok(`W4 ${tag}: ?workshop=0 takes nothing away`, JSON.stringify(off.tabs) === JSON.stringify(FIVE), off);
      ok(`W4 ${tag}: ?workshop=0 takes nothing away`, JSON.stringify(off.tabs) === JSON.stringify(stagesOf(kind)), off);
    }
  }
  for (const [theme, name] of THEMES) {
    await app.emulateDpr(1, 1100, 720);
    await open(app, theme, '', 'wg-l');
    const long = await app.evalJs(FIT);
    fs.writeFileSync(path.join(FRAMES, `${theme}-1100-long-names.png`), Buffer.from(await app.screenshot(), 'base64'));
    ok(`W5 [${name}]: long names at 1100: the five stages stand, every top-row button is reached and no two overlap`,
      !!long && long.stages === 5 && long.unreached.length === 0 && long.overlaps.length === 0 && long.outside.length === 0, long);
  }
  // PARKED 2026-12-05 (POLISH; Nick's ruling "Workshop should always be showing", Fable 4:05 pm: the gate is out). The gate's checks as they stood, verbatim; their successors are W1 to W4 above:
  // for (const [theme, name] of THEMES) {
  //   for (const [id, kind] of [['wg-a', 'Page'], ['wg-s', 'screenplay']]) {
  //     const tag = `[${name} ${kind}]`;
  //     await open(app, theme, '&workshop=0', id);
  //     await open(app, theme, '', id);
  //     const never = await app.evalJs(READ);
  //     ok(`G1 ${tag}: a device that never asked has no Workshop tab and no side, and keeps nothing`,
  //       JSON.stringify(never.tabs) === JSON.stringify(FOUR) && !never.side && never.kept === null, never);
  // 
  //     await open(app, theme, '&workshop=1', id);
  //     const asked = await app.evalJs(READ);
  //     await press(app, '.reorg-top [data-mode-key="workshop"]'); await sleep(900);
  //     const side = await app.evalJs(READ);
  //     ok(`G2 ${tag}: opened with ?workshop=1, the tab stands after Revise and opens its side with the one line`,
  //       JSON.stringify(asked.tabs) === JSON.stringify(FIVE) && side.side && side.soon === 'Readers open here soon', { asked, side });
  // 
  //     await open(app, theme, '', id);
  //     const later = await app.evalJs(READ);
  //     ok(`G3 ${tag}: remembered on this device without the query, and the account's preferences hold nothing of it`,
  //       JSON.stringify(later.tabs) === JSON.stringify(FIVE) && later.kept === '1' && later.account === null, later);
  // 
  //     await open(app, theme, '&workshop=0', id);
  //     const off = await app.evalJs(READ);
  //     ok(`G4 ${tag}: ?workshop=0 takes it away, and the memory with it`, JSON.stringify(off.tabs) === JSON.stringify(FOUR) && !off.side && off.kept === null, off);
  //   }
  // }
});

let bad = 0;
for (const c of checks) { console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  -- ${c.detail.slice(0, 500)}`}`); if (!c.pass) bad += 1; }
console.log(bad ? `\nWORKSHOP-GATE-DEC2 VERIFY: FAIL - ${bad}/${checks.length} failed` : `\nWORKSHOP-GATE-DEC2 VERIFY: PASS (${checks.length} checks)`);
process.exit(bad || !checks.length ? 1 : 0);
