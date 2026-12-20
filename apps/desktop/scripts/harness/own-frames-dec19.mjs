// POLISH: THE `own` PICTURES (Fable, Dec 19, 7:01 pm: "frames at 2560 x 1250 then 1366, Machina, Arbor, Flux, Nomad: the Page Settings fold with Apply to All Sections unticked and ticked, and Section Settings with one key her own"). A CAMERA, never a train, never merged: it changes nothing in the app.
// Per size (2560 x 1250 first, then 1366 x 768), per theme and per room (day, night): three pictures of the whole window with the Front menu open on the Text tab: (a) Page Settings open, the box unticked; (b) the same, ticked; (c) Section Settings open on Section 2 with Margins her own (Wide).
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const q = (s) => JSON.stringify(s);
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
const OUT = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'own-frames-dec19');
const SIZES = [[2560, 1250], [1366, 768]];
const ROOMS = [['day', 'light'], ['night', 'dark']];
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${JSON.stringify(got)}`}`); };

const THEMES = [
  { id: 'plateau', name: 'arbor', attr: 'data-arbor2-room', day: 'light', first: 'Page settings', word: 'Section settings' },
  { id: 'machina', name: 'machina', attr: 'data-machina2-room', day: 'light', first: 'Page Settings', word: 'Section Settings' },
  { id: 'flux', name: 'flux', attr: 'data-page', day: 'light', first: 'Frame settings', word: 'Section settings' },
  { id: 'nomad', name: 'nomad', attr: 'data-nomad-room', day: 'light', first: 'Page Settings', word: 'Section Settings' },
];
const WORDS = 'The morning light came in low across the table, and she began to write.';
const STORE = "(() => JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]'))()";
// one entry's saved record, as the store holds it
// one entry's saved record: margins, line spacing and the two own maps
const REC = (id) => `(() => { window.wrizoFlushNow && window.wrizoFlushNow(); const e = ${STORE}.find((x) => x.id === ${q(id)}); const s = (e && e.pageSettings) || {}; return e ? { margins: s.margins || null, lineSpacing: s.lineSpacing == null ? null : s.lineSpacing, own: s.own || null, ownGone: s.ownGone || null } : null; })()`;
const ISOWN = (r, k) => !!(r && r.own && r.own[k] && (!r.ownGone || !r.ownGone[k] || Date.parse(r.own[k]) > Date.parse(r.ownGone[k])));
const BOX = "(() => { const b = document.querySelector('[data-text-fold-body=\"pagesetup\"] [data-setup-apply] input'); return b ? { on: b.checked, text: b.parentElement.textContent.trim() } : null; })()";
const SLIDE = (fold, v) => `(() => { const el = document.querySelector('[data-text-fold-body=${q(fold)}] .wz-page-setup-range'); if (!el) return false; const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; set.call(el, ${q(String(v))}); el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); el.dispatchEvent(new Event('blur')); return true; })()`;
const PAGE = "(() => { const p = document.querySelector('.mode-page'); if (!p) return null; const r = p.getBoundingClientRect(); return [r.left, r.top, r.width, r.height].map(Math.round).join(','); })()";
const FOLDS = "(() => [...document.querySelectorAll('.wz-sliver-panel [data-text-fold-wrap]')].map((e) => e.getAttribute('data-text-fold-wrap')))()";
const VISIBLE_ZONES = "(() => [...document.querySelectorAll('.wz-sliver-panel .wz-page-setup')].filter((e) => e.getClientRects().length).length)()";
// the Nth margins chip of a fold's zone (0 Normal, 1 Narrow, 2 Wide)
const CHIP = (fold, n) => `document.querySelector('[data-text-fold-body=${q(fold)}] .wz-page-setup-seg [role=radio]:nth-child(${n + 1})')`;
const CHOSEN = (fold) => `(() => { const z = document.querySelector('[data-text-fold-body=${q(fold)}] .wz-page-setup-seg'); return z ? [...z.querySelectorAll('[role=radio]')].findIndex((b) => b.getAttribute('aria-checked') === 'true') : -1; })()`;

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const click = async (sel, wait = 500) => { const hit = await ev(`(() => { const b = ${sel.startsWith('document') ? sel : `document.querySelector(${q(sel)})`}; if (!b) return false; b.click(); return true; })()`); await sleep(wait); return hit; };
    fs.mkdirSync(OUT, { recursive: true });
    const up = async (theme, size, room) => {
      await app.emulateDpr(1, size[0], size[1]);
      await app.goto('/');
      await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); null`);
      await app.reload();
      await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoTheme", { label: 'the seams', timeout: 30000 }).catch(() => {});
      await ev(`(() => { const W = window; if (${q(theme.id)} !== 'nomad') W.wrizoTheme.set(${q(theme.id)});
        const drawer = W.wrizoCreateDrawer('Fiction'); const mill = W.wrizoCreateProject('The Mill'); W.wrizoSetProjectDrawer(mill.id, drawer.id);
        for (const [i, id] of ['ps-1', 'ps-2', 'ps-3'].entries()) W.wrizoCreateJournalPage({ id, text: 'Section ' + (i + 1) + '\\n${WORDS}', createdAt: '2026-04-0' + (i + 1) + 'T00:00:00.000Z', source: 'page', origin: 'project', projectId: mill.id, orderIndex: i });
        for (const id of ['ps-1', 'ps-2', 'ps-3']) localStorage.setItem('wrizo-mode-page-' + id, 'drafting');
        W.wrizoFlushNow(); return true; })()`);
      await ev(`${theme.id === 'nomad' ? "localStorage.setItem('wrizo-theme', 'nomad'); localStorage.setItem('wrizo-nomad', '1');" : ''} history.replaceState(null, '', '/?reorg=1&plans=1&notes=1${theme.id === 'nomad' ? '&nomad=1' : ''}#/page/ps-2'); null`);
      await app.reload();
      await app.waitFor("!document.querySelector('.wz-splash') && !!document.querySelector('.forward-only-editor')", { label: 'the page', timeout: 25000 }).catch(() => {});
      await sleep(2200);
      await ev(theme.id === 'flux' ? `window.wrizoThemePrefs.set({ page: ${q(room)} }); null` : `document.documentElement.setAttribute('data-room', ${q(room)}); null`);
      await sleep(700);
      if (await ev("document.querySelector('.wz-sliver-grip')?.parentElement?.getAttribute('data-open') !== 'true'")) await click('.wz-sliver-grip', 1200);
      await click('#wz-sliver-tab-text', 400);
    };
    const shot = async (name) => { const s = await app.cdp('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(path.join(OUT, name + '.png'), Buffer.from(s.data, 'base64')); };
    for (const size of SIZES) for (const theme of THEMES) for (const [roomName, room] of ROOMS) {
      const at = `${theme.name} ${roomName} ${size[0]}x${size[1]}`;
      try {
        await up(theme, size, room);
        const rect0 = await ev(PAGE);
        await click('[data-text-fold="pagesetup"]', 800);
        await shot(`a-pagefold-unticked-${theme.name}-${roomName}-${size[0]}`);
        await click('[data-text-fold-body="pagesetup"] [data-setup-apply] input', 600);
        const tick = await ev(BOX);
        await shot(`b-pagefold-ticked-${theme.name}-${roomName}-${size[0]}`);
        await click('[data-text-fold-body="pagesetup"] [data-setup-apply] input', 300);
        await click('[data-text-fold="pagesetup"]', 600);
        await click('[data-text-fold="sectionsetup"]', 800);
        await click(CHIP('sectionsetup', 2), 800);
        await shot(`c-sectionfold-own-${theme.name}-${roomName}-${size[0]}`);
        const rect1 = await ev(PAGE);
        ok(`[${at}] three pictures; the box ticked; the page did not move`, !!tick && tick.on === true && rect0 === rect1, { tick, rect0, rect1 });
      } catch (e) { ok(`[${at}] three pictures`, false, String(e && e.message).slice(0, 200)); }
    }
  });
} catch (e) {
  fails += 1;
  console.log(`HARNESS ERROR ${e && e.stack ? e.stack : e}`);
}
const EXPECTED = 16;
const pass = count === EXPECTED && fails === 0;
console.log(pass ? `\nOWN-FRAMES-DEC19 VERIFY: PASS (${count} sets of three)` : `\nOWN-FRAMES-DEC19 VERIFY: FAIL - ${fails}/${count} failed${count === EXPECTED ? '' : ` (expected ${EXPECTED})`}`);
process.exit(pass ? 0 : 1);
