// A LONG CARD KEEPS ITS LAST PRESSES IN SIGHT (INK; NOMAD's walk of the small windows; Fable, Dec 27, 6:50 am): Silhouettes and Faces stand at the foot while the rest scrolls.
//   CF1 in a short window a Person's Card with many fields: the two presses are seen whole, and are what a press there would hit
//   CF2 scrolled to the end they are back in their own place
//   CF3 in a tall window they stand in their place from the first
//   CF4 the held Faces press opens Faces
// Run: node scripts/harness/faces-card-foot-dec27.mjs (from apps/desktop, after the web build). WS_FRAMES=<dir> writes its pictures.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const FRAMES = process.env.WS_FRAMES || (process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'frames') : '');
const J = JSON.stringify, sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const checks = [], EXPECTED = 4;
const ok = (name, pass, got) => { checks.push(pass); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass ? '' : `  -- ${J(got).slice(0, 900)}`}`); };
const T = '2026-04-01T00:00:00.000Z';
const F_ = ['born', 'alsocalled', 'role', 'manner', 'want', 'fear', 'secret', 'home', 'work', 'voice'];
const boxes = [{ id: 'kind-person', kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 0, updatedAt: T, cardKindDef: { id: 'person', name: 'Person', fields: [{ id: 'portrait', name: 'Portrait', type: 'link' }, ...F_.map((id) => ({ id, name: id, type: 'text' }))] } },
  { id: 'jory', kind: 'text', x: 0.1, y: 0.2, w: 0.3, h: 0.2, z: 1, text: 'Jory Oake\nSails the salt barges and is never where he said.', cardKind: 'person', updatedAt: T, fields: Object.fromEntries(F_.map((id) => [id, `${id} of Jory`])) }];

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const until = (cond, label, timeout = 20000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
  const frame = async (n) => { if (!FRAMES) return; const shot = await app.cdp('Page.captureScreenshot', { format: 'png' }); fs.mkdirSync(FRAMES, { recursive: true }); fs.writeFileSync(path.join(FRAMES, `faces-card-foot-${n}.png`), Buffer.from(shot.data, 'base64')); };
  const seen = () => ev("(() => { const b = document.querySelector('.board-popup-backdrop [data-faces-row]'); if (!b) return null; const r = b.getBoundingClientRect(), hit = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return { top: Math.round(r.top), bottom: Math.round(r.bottom), win: window.innerHeight, hit: !!hit && (hit === b || b.contains(hit)), held: !!b.closest('[data-kept-in-sight]') }; })()");
  const run = async (theme, width, height) => {
    await app.emulateDpr(1, width, height);
    await app.goto('/');
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); null");
    await app.reload(); await until("typeof window.wrizoCreateJournalPage === 'function'", 'the seams', 40000);
    await ev(`window.wrizoTheme.set(${J(theme)}); history.replaceState(null, '', '/?reorg=1&plans=1#/'); null`);
    await app.reload(); await until("typeof window.wrizoCreateJournalPage === 'function'", 'the seams again', 40000);
    await until("!document.querySelector('.wz-splash')", 'splash gone');
    await ev(`window.wrizoCreateJournalPage(${J({ id: 'cf', pageType: 'board', text: 'People', boxes, createdAt: T, origin: 'loose', source: 'page' })}); window.wrizoFlushNow(); null`);
    await ev("location.hash = '#/page/cf'; null");
    await until("!!document.querySelector('[data-box-id=\"jory\"]')", 'the Board'); await sleep(1500);
    const at = await ev("(() => { const r = document.querySelector('[data-box-id=\"jory\"]').getBoundingClientRect(); return [r.x + r.width / 2, r.y + 14]; })()");
    await app.doubleClick(Math.round(at[0]), Math.round(at[1]));
    await until("!!document.querySelector('.board-popup-backdrop [data-faces-row]')", 'the Card'); await sleep(1500);
  };

  await run('nomad', 1280, 590);
  const short = await seen();
  await frame('short-nomad-1280');
  ok('CF1: a short window, a Card with many fields: the two presses are seen whole, and are what a press there hits', !!short && short.bottom <= short.win && short.top > 0 && short.hit, short);
  await ev("(() => { for (const el of document.querySelectorAll('.board-popup-backdrop, .board-popup-backdrop *')) if (/auto|scroll/.test(getComputedStyle(el).overflowY) && el.scrollHeight > el.clientHeight) el.scrollTop = el.scrollHeight; return null; })()");
  await sleep(700);
  const end = await seen();
  ok('CF2: scrolled to the end they are back in their own place', !!end && !end.held && end.bottom <= end.win && end.hit, end);
  await run('machina', 1366, 1100);
  const tall = await seen();
  ok('CF3: in a tall window they stand in their place from the first', !!tall && !tall.held && tall.bottom <= tall.win && tall.hit, tall);
  await run('machina', 1366, 590);
  const b = await ev("(() => { const r = document.querySelector('.board-popup-backdrop [data-faces-row]').getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; })()");
  for (const type of ['mousePressed', 'mouseReleased']) await app.cdp('Input.dispatchMouseEvent', { type, x: b[0], y: b[1], button: 'left', clickCount: 1 });
  const up = await until("!!document.querySelector('[data-faces-window] [data-faces-person]')", 'Faces', 20000);
  ok('CF4: the held Faces press opens Faces', up, { up, at: b });
});
const fails = checks.filter((c) => !c).length + (checks.length === EXPECTED ? 0 : 1);
console.log(fails ? `\nFACES-CARD-FOOT VERIFY: FAIL - ${fails}/${EXPECTED} failed` : `\nFACES-CARD-FOOT VERIFY: PASS (${checks.length} checks)`);
process.exit(fails ? 1 : 0);
