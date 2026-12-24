// THE SCRIPT CHANGED (VISUAL-B; next-wave-2-brief-dec24.md part 3; VISUAL 4.3). A small dot on a Sheet whose Section has been written in since she last opened that Sheet on this computer. A Sheet stands for
// the Section its Card leads back to (the Card in the Sheet's group that carries it, as Deal From Her Pages and Board This Scene make them). What is remembered is a Sheet and a time, in this browser only.
//   C1  no dot on a Sheet she has never opened, nor on one with no Section
//   C2  she opens the Sheet, then writes in its Section: the dot stands on that Sheet only, saying "The Pages Changed Since You Last Opened This."
//   C3  opening the Section without writing raises no dot
//   C4  a press on the dot opens the Sheet with that Section's words beside it; closed again, the dot is gone, and stays gone after a reload
//   C5  the memory is this browser's alone: nothing new is saved on the Board, only a Sheet and a time beside it
//   C6  a screenplay's Sheet: the same, with its lines beside it as the screenplay sets them
//   C7  in Machina, Arbor, Flux and Nomad the dot reads against its Sheet (3 to 1 with its ring or fill)
//   C0  every page and control was reached
// Run: node scripts/harness/script-changed-dec24.mjs (from apps/desktop; a box turn, or Actions)
import fs from 'node:fs';
import path from 'node:path';

Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
if (process.env.HARNESS_PARKED === '1') { console.log('SCRIPT-CHANGED-DEC24 PARKED: PASS (0 records)'); process.exit(0); }
const { withHarness } = await import('../runtime-verify.mjs');

const J = JSON.stringify, sleep = (ms) => new Promise((res) => setTimeout(res, ms)), AT = '2026-04-01T00:00:00.000Z';
const NAMES = ['C1', 'C2', 'C3', 'C4', 'C5', 'C6', 'C7', 'C0'];
const checks = [], unreached = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : J(detail) });
const FRAMES = process.env.WS_FRAMES || (process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'frames') : '');
const WORDS = 'The Pages Changed Since You Last Opened This.';
const sheet = (id, x, group) => ({ id, kind: 'ink', sheet: 'page', x, y: 0.05, w: 0.2, h: 0.3, z: 2, strokes: [], ...(group ? { groupId: group } : {}) });
const card = (id, x, group, text, from) => ({ id, kind: 'text', x, y: 0.37, w: 0.2, h: 0.08, z: 3, groupId: group, text, ...(from ? { sourceEntryId: from, portedAt: AT } : {}), updatedAt: AT });
const BOARD = [sheet('s-prose', 0.04, 'g1'), card('c-prose', 0.04, 'g1', 'Low Water', 'sc-p1'), sheet('s-script', 0.28, 'g2'), card('c-script', 0.28, 'g2', 'INT. HARBOR - NIGHT', 'sc-p2'), sheet('s-own', 0.52, 'g3'), card('c-own', 0.52, 'g3', 'A card of her own')];
const SCRIPT = { v: 1, scenes: [{ id: 'h1', heading: { id: 'h1', t: 'scene', text: 'INT. HARBOR - NIGHT' }, body: [{ id: 'a1', t: 'action', text: 'Maren counts the hulls.' }] }] };

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const soft = async (e, label, timeout = 8000) => { try { await app.waitFor(e, { label: label ?? e.slice(0, 60), timeout }); return true; } catch { unreached.push(label ?? e.slice(0, 80)); return false; } };
  const frame = async (name) => { if (!FRAMES) return; fs.mkdirSync(FRAMES, { recursive: true }); fs.writeFileSync(path.join(FRAMES, `${name}.png`), Buffer.from(await app.screenshot(), 'base64')); };
  const go = async (route) => { await ev(`location.hash = ${J(route)}; null`); await sleep(150); };
  const at = (sel) => ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; e.scrollIntoView({ block: 'nearest', inline: 'nearest' }); const b = e.getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2 }; })()`);
  const press = async (sel, label) => { const p = await at(sel); if (!p) { unreached.push(label ?? sel); return false; } await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(350); return true; };
  const dots = () => ev("[...document.querySelectorAll('[data-sheet-changed]')].map((e) => e.closest('[data-box-id]')?.getAttribute('data-box-id'))");
  const board = async () => { await go('#/'); await sleep(300); await go('#/page/sc-board'); await soft("!!document.querySelector('.board-box[data-box-id=\"s-prose\"]')", 'the Board', 15000); await sleep(900); };
  const openSheet = async (id) => { const p = await at(`.board-box[data-box-id="${id}"] canvas`); if (!p) { unreached.push(`the Sheet ${id}`); return false; } await app.doubleClick(p.x, p.y); const up = await soft("!!document.querySelector('.wz-sheet-pop')", `the Sheet ${id} opened`); await sleep(600); return up; };
  const shut = async () => { await press('.wz-sheet-pop .board-popup-done', 'close the Sheet'); await soft("!document.querySelector('.wz-sheet-pop')", 'the Sheet closed'); await sleep(400); };
  // she opens a Section and, with words given, writes at its end: in prose with the caret after the last word, in a screenplay at the end of its last line
  const write = async (id, words) => {
    await go('#/'); await sleep(300); await go(`#/page/${id}`);
    await soft("!!document.querySelector('.forward-only-editor, .script-sheet .script-el')", `the Section ${id}`, 15000); await sleep(900);
    if (words) {
      const script = await ev("!!document.querySelector('.script-sheet .script-el')");
      if (script) {
        const p = await ev("(() => { const all = [...document.querySelectorAll('.script-sheet .script-el')], e = all[all.length - 1]; e.scrollIntoView({ block: 'center' }); const b = e.getBoundingClientRect(); return { x: b.left + 12, y: b.top + b.height / 2 }; })()");
        await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(500); await app.key('End'); await sleep(200);
      } else await ev("(() => { const e = document.querySelector('.forward-only-editor'); e.focus(); const r = document.createRange(); r.selectNodeContents(e); r.collapse(false); const s = getSelection(); s.removeAllRanges(); s.addRange(r); return true; })()");
      await app.type(words); await sleep(1500);
    }
    await go('#/'); await sleep(900); await ev('window.wrizoFlushNow(); null');
  };
  // on screen, and on top: what stands at the dot's middle is the dot
  const seenDot = (id) => ev(`(() => { const d = document.querySelector('.board-box[data-box-id="${id}"] [data-sheet-changed]'); if (!d) return false; const b = d.getBoundingClientRect(), top = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2); return b.width >= 20 && !!top && d.contains(top); })()`);
  const stored = () => ev("JSON.stringify((JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]')).find((e) => e.id === 'sc-board')?.boxes ?? null)");

  await app.emulateDpr(1, 1920, 1100); await app.goto('/');
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-theme', 'machina'); history.replaceState(null, '', '/?reorg=1'); null");
  await app.reload();
  await soft("typeof window.wrizoCreateJournalPage === 'function'", 'the seams', 30000);
  await ev(`(() => { const d = window.wrizoCreateDrawer('The Salt Road'), set = window.wrizoCreateProject('Chapters', 'creative'); window.wrizoSetProjectDrawer(set.id, d.id);
    window.wrizoCreateJournalPage({ id: 'sc-p1', text: 'Low Water\\n\\nThe tide went out past the last post.', createdAt: ${J(AT)}, source: 'page', origin: 'project', projectId: set.id });
    window.wrizoCreateJournalPage({ id: 'sc-p2', text: '', pageType: 'script', script: ${J(SCRIPT)}, createdAt: ${J(AT)}, source: 'page', origin: 'project', projectId: set.id });
    window.wrizoCreateJournalPage({ id: 'sc-board', text: 'Thumbnails', pageType: 'board', boxes: ${J(BOARD)}, createdAt: ${J(AT)}, source: 'page', origin: 'project', projectId: set.id });
    window.wrizoFlushNow(); return true; })()`);
  await sleep(600);

  await board();
  const d0 = await dots();
  ok('C1 no dot before she has opened a Sheet, nor on a Sheet with no Section', J(d0) === '[]', d0);
  const before = await stored();
  await openSheet('s-prose'); await shut(); await openSheet('s-script'); await shut(); await openSheet('s-own'); await shut();
  // C3: she opens both Sections and writes nothing
  await write('sc-p1', ''); await write('sc-p2', ''); await board();
  const d3 = await dots();
  ok('C3 opening a Section without writing raises no dot', J(d3) === '[]', d3);
  await write('sc-p1', ' She waited.'); await board();
  const d2 = await dots(), title = await ev("document.querySelector('[data-sheet-changed]')?.getAttribute('title')"), label = await ev("document.querySelector('[data-sheet-changed]')?.getAttribute('aria-label')");
  const up = await seenDot('s-prose');
  ok('C2 written in since she opened it: the dot stands on that Sheet only, with its words', J(d2) === J(['s-prose']) && up && title === WORDS && label === WORDS, { d2, up, title, label });
  await frame('script-changed-dot-1920');
  await press('.board-box[data-box-id="s-prose"] [data-sheet-changed]', 'the dot');
  await soft("!!document.querySelector('.wz-sheet-pop .wz-sheet-script')", 'the Section beside'); await sleep(500);
  const beside = await ev("document.querySelector('.wz-sheet-pop .wz-sheet-script')?.textContent ?? ''");
  await frame('script-changed-beside-1920');
  await shut();
  const after = await dots();
  await app.reload(); await soft("!!document.querySelector('.board-box[data-box-id=\"s-prose\"]')", 'the Board after a reload', 20000); await sleep(900);
  const reloaded = await dots();
  ok('C4 a press on the dot opens the Sheet with the Section beside it; then the dot is gone, and stays gone', beside.includes('The tide went out past the last post. She waited.') && J(after) === '[]' && J(reloaded) === '[]', { beside: beside.slice(0, 120), after, reloaded });
  await ev('window.wrizoFlushNow(); null');
  const memory = await ev("localStorage.getItem('wrizo-sheet-seen')"), now = await stored();
  const seen = memory ? Object.entries(JSON.parse(memory)) : [];
  ok('C5 nothing new on the Board; this browser holds a Sheet and a time, and no more', now === before && seen.length === 3 && seen.every(([k, v]) => /^sc-board:s-(prose|script|own)$/.test(k) && !Number.isNaN(Date.parse(v))), { same: now === before, seen });
  // C6: a screenplay's Sheet
  await write('sc-p2', ' Twice.'); await board();
  const d6 = await dots();
  await press('.board-box[data-box-id="s-script"] [data-sheet-changed]', 'the script dot');
  await soft("!!document.querySelector('.wz-sheet-pop .wz-sheet-script .script-el')", 'the screenplay beside'); await sleep(500);
  const lines = await ev("[...document.querySelectorAll('.wz-sheet-pop .wz-sheet-script .script-el')].map((e) => e.getAttribute('data-type') + ':' + e.textContent)");
  await shut();
  ok('C6 a screenplay\'s Sheet shows its lines beside it as the screenplay sets them', J(d6) === J(['s-script']) && lines.some((l) => l.startsWith('scene:INT. HARBOR')) && lines.some((l) => l.includes('Twice.')) && J(await dots()) === '[]', { d6, lines });

  // C7: the four rooms
  await write('sc-p1', ' Again.');
  const rooms = [];
  for (const theme of ['machina', 'plateau', 'flux', 'nomad']) {
    await ev(`localStorage.setItem('wrizo-theme', ${J(theme)}); null`); await app.reload(); await board();
    const r = await ev(`(() => { const d = document.querySelector('[data-sheet-changed] > i'); if (!d) return null; const s = getComputedStyle(d), host = d.closest('.board-box');
      const lum = (c) => { const [r, g, b] = c.match(/[\\d.]+/g).slice(0, 3).map(Number).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
      const solid = (c) => c && c !== 'transparent' && !/rgba\\([^)]*,\\s*0\\)/.test(c);
      let ground = null; for (let e = host; e && !ground; e = e.parentElement) { const c = getComputedStyle(e).backgroundColor; if (solid(c)) ground = c; }
      const ratio = (a, b) => (Math.max(lum(a), lum(b)) + 0.05) / (Math.min(lum(a), lum(b)) + 0.05);
      return { theme: document.documentElement.getAttribute('data-theme'), fill: s.backgroundColor, ring: s.borderTopColor, width: s.borderTopWidth, ground, best: Math.max(ratio(s.backgroundColor, ground), parseFloat(s.borderTopWidth) > 0 ? ratio(s.borderTopColor, ground) : 0) }; })()`);
    rooms.push({ want: theme, up: await seenDot('s-prose'), ...r });
    await frame(`script-changed-${theme}`);
  }
  ok('C7 in the four rooms the dot reads against its Sheet', rooms.length === 4 && rooms.every((r) => r.theme === r.want && r.up && r.best >= 3), rooms);
  ok('C0 every page and control was reached', unreached.length === 0, unreached);
});

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  [${c.detail.slice(0, 900)}]`}`);
const passed = checks.filter((c) => c.pass).length, all = checks.length === NAMES.length;
console.log(passed === checks.length && all ? `\nSCRIPT-CHANGED-DEC24 VERIFY: PASS (${checks.length} checks)` : `\nSCRIPT-CHANGED-DEC24 VERIFY: FAIL - ${NAMES.length - passed}/${NAMES.length} failed`);
process.exit(passed === checks.length && all ? 0 : 1);
