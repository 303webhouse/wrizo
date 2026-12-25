// MACHINA'S FOOT NAMES CAN BE READ (POLISH; found in D8's frames; Fable, Dec 2, 5:21 pm: "Machina's foot names at about 7 px: yes, mend them to the rail's own label size").
// Read live on the redesign as it ships (?reorg=1) at 1366 x 768 and 1536 x 706, with three pins standing (the rail at its fullest):
//   F1  in Machina, Themes and Settings are drawn at the size of the places' names, and whole
//   F2  the rail still fits: the foot is on the screen, and the rail does not scroll
//   F3  CONTROL: Arbor and Flux, which already drew their foot names at their places' size, still do
//
// Run (repo root; the Actions harness, or a box turn):  node apps/desktop/scripts/harness/machina-foot-names-dec2.mjs
// READS BOTH ROOMS (Fable, Dec 4: the harness pins Arbor's and Machina's room to night; this file runs whole by night, then whole by day, each read back).
import { bothRooms } from './helpers/both-rooms.mjs';
await bothRooms(import.meta.url);
import { withHarness } from '../runtime-verify.mjs';
// SUPERSEDED (FIX, Dec 25: the menu review's piece E, one list - Nick's yes; the brief: "The ⋯ on every row"): a row's icons (pin, File, Trash) are lines of its ⋯ and right-click in the list. Each old
// line is kept verbatim (//>) with its successor.
import { pinARow } from './one-list/doors.mjs';

const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const READ = `(() => { const rail = document.querySelector('[data-reorg-rail]'); if (!rail) return null;
  const size = (l) => Math.round(parseFloat(getComputedStyle(l).fontSize) * 100) / 100;
  const doors = [...rail.querySelectorAll('.wz-reorg-doors [data-category] .wz-strip-label')];
  const foot = [...rail.querySelectorAll('.wz-strip-foot [data-category]')];
  const sr = rail.getBoundingClientRect();
  return { doors: [...new Set(doors.map(size))], pins: rail.querySelectorAll('[data-reorg-pin]').length,
    foot: foot.map((b) => { const l = b.querySelector('.wz-strip-label'); const r = l.getBoundingClientRect(); const br = b.getBoundingClientRect();
      const h = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
      return { id: b.getAttribute('data-category'), size: size(l), whole: l.scrollWidth <= l.clientWidth + 1 && r.left >= sr.left - 1 && r.right <= sr.right + 1, seen: r.width > 4 && l.scrollWidth <= l.clientWidth + 1 && r.left >= 0 && r.right <= innerWidth && r.bottom <= innerHeight && !!h && (b === h || b.contains(h)), bottom: Math.round(br.bottom) }; }),
    wood: rail.hasAttribute('data-pergola'),
    // can anything be moved up or down: the rail, what holds it, or the window
    moved: (() => { const chain = [document.scrollingElement]; for (let n = rail; n && n !== document.documentElement; n = n.parentElement) chain.push(n); return chain.filter((n) => { const was = n.scrollTop; n.scrollTop = was + 60; const did = n.scrollTop !== was; n.scrollTop = was; return did; }).length; })(),
    over: rail.scrollHeight - rail.clientHeight, inner: innerHeight }; })()`;

await withHarness(async (app) => {
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await app.evalJs("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); null");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk' });
  await app.evalJs(`(() => {
    const W = window;
    const d = W.wrizoCreateDrawer('Grants');
    const p = W.wrizoCreateProject('Budget'); W.wrizoSetProjectDrawer(p.id, d.id);
    ['fn-a', 'fn-b', 'fn-c'].forEach((id, i) => W.wrizoCreateJournalPage({ id, text: 'Page ' + id, createdAt: '2026-04-0' + (i + 1) + 'T00:00:00.000Z', source: 'page', origin: 'project', projectId: p.id, orderIndex: i }));
    W.wrizoFlushNow();
    return true;
  })()`);

  for (const [w, h] of [[1366, 768], [1536, 706]]) {
    await app.emulateDpr(1, w, h);
    for (const [theme, name] of [['machina', 'Machina'], ['plateau', 'Arbor'], ['flux', 'Flux']]) {
      await app.waitFor("typeof window.wrizoTheme === 'object' && !!window.wrizoTheme", { label: 'the theme seam', timeout: 20000 });
      await app.evalJs(`window.wrizoTheme.set('${theme}'); history.replaceState(null, '', '/?reorg=1#/page/fn-a'); null`);
      await app.reload();
      await app.waitFor("!!document.querySelector('[data-reorg-rail]')", { label: 'the rail', timeout: 20000 }).catch(() => {});
      await app.waitFor("typeof window.wrizoRail === 'object' || !!document.querySelector('[data-reorg-rail] [data-category]')", { label: 'the rail ready', timeout: 20000 }).catch(() => {});
      await sleep(900);
      // Dec 13 (Nick, 2:58 am; Fable, 2:59 am): an untouched rail shows icons alone, its words on hover. These checks read the foot's DRAWN names, so she is given the names on, by the app's own preference seam
      // (the choice the Rail names switch saves); the switch itself is read by rail-hover-dec13.mjs and rail-names-d8.mjs.
      await app.evalJs("window.wrizoPrefs.set('railNames', { on: true }); null"); await sleep(700);
      // pin the Project's pages from the Pages pop-out, once, up to three pins
      for (let i = 0; i < 3; i += 1) {
        const have = await app.evalJs("document.querySelectorAll('[data-reorg-rail] [data-reorg-pin]').length");
        if (have >= 3) break;
        await app.evalJs("document.querySelector('[data-reorg-rail] [data-category=\"reorg-docs\"]')?.click(); null"); await sleep(700);
        //> await app.evalJs("document.querySelector('.wz-cascade-panel .wz-reorg-row-pin[aria-pressed=\"false\"]')?.click(); null"); await sleep(500);
        await pinARow(app); await sleep(500);
        await app.evalJs("document.querySelector('[data-reorg-rail] [data-category=\"reorg-docs\"]')?.click(); null"); await sleep(500);
      }
      await sleep(400);
      const s = await app.evalJs(READ);
      const tag = `[${name} ${w}x${h}]`;
      // PARKED Dec 15 (Nick, 1:40 pm: "Put trash as a lone icon a space above the other three", in every theme). Was, verbatim:
      //> const same = !!s && s.doors.length === 1 && s.foot.length === 2 && s.foot.every((f) => Math.abs(f.size - s.doors[0]) <= 0.05 && f.whole);
      const same = !!s && s.doors.length === 1 && s.foot.length === 3 && s.foot.every((f) => Math.abs(f.size - s.doors[0]) <= 0.05 && f.whole);
      // PARKED (Nick approved the diamond rail, Nov 30; Fable, Dec 3, 9:25 pm; Nick's yes to the parking, Dec 3). The line, verbatim:
      //  ok(`${theme === 'machina' ? 'F1' : 'F3'} ${tag}: Themes and Settings are drawn at the size of the places' names, and whole`, same, s);
      // Arbor's diamonds: three at the foot (Trash with Themes and Settings), their names beside them
      const named = theme === 'plateau' ? !!s && s.wood && s.doors.length === 1 && s.foot.length === 3 && s.foot.every((f) => Math.abs(f.size - s.doors[0]) <= 0.05 && f.seen) : same;
      ok(`${theme === 'machina' ? 'F1' : 'F3'} [successor] ${tag}: Themes and Settings are drawn at the size of the places' names, and whole (Arbor: beside the diamonds)`, named, s);
      // PARKED (Nick approved the diamond rail, Nov 30; Fable, Dec 3, 9:25 pm; Nick's yes to the parking, Dec 3). The line, verbatim:
      //  ok(`F2 ${tag}: the rail still fits, with pins: the foot is on the screen and the rail does not scroll`, !!s && s.pins >= 2 && s.foot.every((f) => f.bottom <= s.inner) && s.over <= 1, s);
      const still = !!s && (theme === 'plateau' ? s.wood && s.moved === 0 : s.over <= 1);
      ok(`F2 [successor] ${tag}: the rail still fits, with pins: the foot is on the screen and the rail does not scroll (Arbor: nothing can be moved)`, !!s && s.pins >= 2 && s.foot.every((f) => f.bottom <= s.inner) && still, s);
    }
  }
});

let bad = 0;
for (const c of checks) { console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  -- ${c.detail.slice(0, 500)}`}`); if (!c.pass) bad += 1; }
console.log(bad ? `\nMACHINA-FOOT-NAMES-DEC2 VERIFY: FAIL - ${bad}/${checks.length} failed` : `\nMACHINA-FOOT-NAMES-DEC2 VERIFY: PASS (${checks.length} checks)`);
process.exit(bad || !checks.length ? 1 : 0);
