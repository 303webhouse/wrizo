// TWO SMALL THINGS IN THE FRONT MENU'S SECTIONS TAB (Fable, Dec 3, 7:12 pm, from POLISH's frames): Arbor and Flux read "+ New section" where Machina reads "+ New Section" (a button is in Title Case in
// every theme); and in Machina at 1366 a Section's count reads "10 …" (the name gives way first, so the count stays whole).
//
//   T1  the new-Section button reads "+ New Section" in each theme
//   C1  Machina: every count that is drawn is whole, and inside its row
//   C2  Machina: where a row is short of room it is the name that is cut
//
// Run (repo root; the Actions harness, or a box turn):  node apps/desktop/scripts/harness/section-button-dec3.mjs
// READS BOTH ROOMS (Fable, Dec 4: the harness pins Arbor's and Machina's room to night; this file runs whole by night, then whole by day, each read back).
import { bothRooms } from './helpers/both-rooms.mjs';
await bothRooms(import.meta.url);
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default' });
const { withHarness } = await import('../runtime-verify.mjs');

const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const THEMES = [['plateau', 'Arbor'], ['flux', 'Flux'], ['machina', 'Machina']];
const SIZES = [[1366, 768], [1920, 1080]];

// a real pointer press, only on what a pointer would meet there
const press = async (app, sel) => {
  const at = await app.evalJs(`(() => { const e = [...document.querySelectorAll(${JSON.stringify(sel)})].find((n) => n.getBoundingClientRect().width > 1); if (!e) return null; const r = e.getBoundingClientRect(); const x = r.left + r.width / 2, y = r.top + r.height / 2; const h = document.elementFromPoint(x, y); return { x, y, reached: !!h && (h === e || e.contains(h)) }; })()`);
  if (!at || !at.reached) return false;
  await app.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: at.x, y: at.y, button: 'none', pointerType: 'mouse' });
  for (const type of ['mousePressed', 'mouseReleased']) await app.cdp('Input.dispatchMouseEvent', { type, x: at.x, y: at.y, button: 'left', clickCount: 1, pointerType: 'mouse' });
  return true;
};

const SEEN = `(() => { const p = document.querySelector('.wz-sliver-panel'); if (!p) return null;
  const fresh = p.querySelector('[data-parts-new]'); const f = fresh && fresh.getBoundingClientRect();
  const rows = [...p.querySelectorAll('[data-part-row]')].map((row) => { const n = row.querySelector('.reorg-parts-name'), c = row.querySelector('.reorg-parts-words'); const r = row.getBoundingClientRect();
    if (!n || !c) return null; const cr = c.getBoundingClientRect(); const drawn = cr.width > 2 && getComputedStyle(c).position !== 'absolute';
    return { row: Math.round(r.width), drawn, count: c.textContent.trim(), cut: c.scrollWidth - c.clientWidth, inside: !drawn || cr.right <= r.right + 0.5, nameCut: n.scrollWidth - n.clientWidth, name: Math.round(n.getBoundingClientRect().width) }; }).filter(Boolean);
  return { worn: document.documentElement.getAttribute('data-theme'), button: fresh ? fresh.textContent.replace(/\\s+/g, ' ').trim() : null, shown: !!f && f.width > 20, rows }; })()`;

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); null");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk', timeout: 20000 });
  await ev(`(() => { const W = window; const p = W.wrizoCreateProject('The Mill');
    for (let i = 0; i < 6; i += 1) W.wrizoCreateJournalPage({ id: 'sb-' + i, text: 'The ferry crossed the wide grey water slowly while ' + 'every passenger waited '.repeat(i + 2), createdAt: new Date(Date.now() + i).toISOString(), source: 'page', origin: 'project', projectId: p.id, orderIndex: i });
    W.wrizoFlushNow(); return true; })()`);

  for (const [w, h] of SIZES) {
    await app.emulateDpr(1, w, h);
    for (const [theme, name] of THEMES) {
      const tag = `[${name} ${w}]`;
      await app.waitFor("typeof window.wrizoTheme === 'object' && !!window.wrizoTheme", { label: 'the theme seam', timeout: 20000 });
      await ev(`window.wrizoTheme.set('${theme}'); localStorage.setItem('wrizo-mode-page-sb-0', 'drafting'); history.replaceState(null, '', '/?reorg=1#/page/sb-0'); null`);
      await app.reload();
      await app.waitFor("!!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", { label: 'the page', timeout: 20000 }).catch(() => {});
      await sleep(1500);
      const grip = await press(app, '.wz-sliver-grip'); await sleep(1100);
      const tab = await press(app, '#wz-sliver-tab-parts'); await sleep(1400);
      const s = await ev(SEEN);
      ok(`T1 ${tag}: the new-Section button reads "+ New Section"`, grip && tab && !!s && s.worn === theme && s.shown && s.button === '+ New Section', { grip, tab, button: s && s.button, worn: s && s.worn });
      console.log(`MEASURE ${tag}: ${JSON.stringify(s)}`);
      if (theme === 'machina') {
        const drawn = (s?.rows ?? []).filter((r) => r.drawn);
        ok(`C1 ${tag}: every drawn count is whole and inside its row`, s?.worn === theme && s.rows.length === 6 && s.rows.every((r) => r.inside) && drawn.every((r) => r.cut <= 0 && /^\d+ words?$/.test(r.count)), s?.rows);
        ok(`C2 ${tag}: where a row is short of room it is the name that is cut`, s?.worn === theme && drawn.every((r) => r.cut <= 0) && s.rows.every((r) => r.name > 0), s?.rows);
      }
      await press(app, '.wz-sliver-grip'); await sleep(700);
    }
  }
});

let bad = 0;
for (const c of checks) { console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  -- ${c.detail.slice(0, 700)}`}`); if (!c.pass) bad += 1; }
if (process.env.HARNESS_PARKED === '1') console.log('SECTION-BUTTON-DEC3 PARKED: PASS (0 records) - a new file; it parks nothing of its own');
console.log(bad ? `\nSECTION-BUTTON-DEC3 VERIFY: FAIL - ${bad}/${checks.length} failed` : `\nSECTION-BUTTON-DEC3 VERIFY: PASS (${checks.length} checks)`);
process.exit(bad || !checks.length ? 1 : 0);
