// THE PEOPLES OF THE ROAD, AND TODAY'S LONG LIST (INK; Fable, Dec 27, 5:05 am; the kit's PAGE-CHANGES.txt and the trial page).
//   PP1 in The Road, People is the first word; for somebody of Today it is the last
//   PP2 she chooses Wolf: the words are theirs (Fur Color, Fur), and what a wolf has not is not offered
//   PP3 Human gives the same person back
//   PP4 Today's clothes go on under From Everywhere and On the Day, right after Today
//   PP5 a wolf is kept: the Card holds the people's name, and their face shows
//   PP6 the words stand in four groups; Horns, Tusks, Fins and Fur are not in the row for somebody of Today (5:30 am)
// Run: node scripts/harness/faces-peoples-dec27.mjs (from apps/desktop, after the web build). WS_FRAMES=<dir> writes its pictures.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const FRAMES = process.env.WS_FRAMES || (process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'frames') : '');
const J = JSON.stringify, sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const checks = [], EXPECTED = 6;
const ok = (name, pass, got) => { checks.push(pass); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass ? '' : `  -- ${J(got).slice(0, 900)}`}`); };
const T = '2026-04-01T00:00:00.000Z';
const boxes = [{ id: 'kind-person', kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 0, updatedAt: T, cardKindDef: { id: 'person', name: 'Person', fields: [{ id: 'portrait', name: 'Portrait', type: 'link' }] } },
  { id: 'fen', kind: 'text', x: 0.1, y: 0.2, w: 0.3, h: 0.2, z: 1, text: 'Fen', cardKind: 'person', updatedAt: T }];

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const until = (cond, label, timeout = 20000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
  const frame = async (n) => { if (!FRAMES) return; const shot = await app.cdp('Page.captureScreenshot', { format: 'png' }); fs.mkdirSync(FRAMES, { recursive: true }); fs.writeFileSync(path.join(FRAMES, `faces-peoples-${n}.png`), Buffer.from(shot.data, 'base64')); };
  const press = async (x, y, wait = 400) => { for (const type of ['mousePressed', 'mouseReleased']) await app.cdp('Input.dispatchMouseEvent', { type, x, y, button: 'left', clickCount: 1 }); await sleep(wait); };
  const pressAt = async (sel, wait = 900) => { const at = await ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; e.scrollIntoView({ block: 'nearest', inline: 'nearest' }); const r = e.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; })()`); if (at) await press(at[0], at[1], wait); return !!at; };
  const parts = () => ev("[...document.querySelectorAll('[data-faces-part]')].map((b) => [b.getAttribute('data-faces-part'), b.textContent])");
  const look = () => ev("document.querySelector('[data-faces-big]')?.getAttribute('aria-label') ?? null");

  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); null");
  await app.reload(); await until("typeof window.wrizoCreateJournalPage === 'function'", 'the seams', 40000);
  await ev("window.wrizoTheme.set('machina'); history.replaceState(null, '', '/?reorg=1#/'); null");
  await app.reload(); await until("typeof window.wrizoCreateJournalPage === 'function'", 'the seams again', 40000);
  await until("!document.querySelector('.wz-splash')", 'splash gone');
  await ev(`window.wrizoCreateJournalPage(${J({ id: 'pp', pageType: 'board', text: 'People', boxes, createdAt: T, origin: 'loose', source: 'page' })}); window.wrizoFlushNow(); null`);
  await ev("location.hash = '#/page/pp'; null");
  await until("!!document.querySelector('[data-box-id=\"fen\"]')", 'the Board'); await sleep(1500);
  await ev("Math.random = () => 0.4321; null");
  const at = await ev("(() => { const r = document.querySelector('[data-box-id=\"fen\"]').getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; })()");
  await press(at[0], at[1], 500);
  await app.keyCombo('k'); await until("!!document.querySelector('[data-find-q]')", 'Find', 8000);
  await app.cdp('Input.insertText', { text: 'faces' }); await sleep(900); await app.key('Enter');
  await until("!!document.querySelector('[data-faces-window] [data-faces-person]')", 'the window', 30000); await sleep(1200);

  await pressAt('[data-faces-world="today"]', 1500);
  await pressAt('[data-faces-person="1"]');
  const today = await parts();
  const gaps = await ev("[...document.querySelectorAll('[data-faces-part][data-gap]')].map((b) => b.getAttribute('data-faces-part'))");
  await pressAt('[data-faces-part="top"]', 1500);
  const headings = await ev("[...document.querySelectorAll('[data-faces-sort]')].map((b) => b.textContent)");
  const t = headings.indexOf('Today'), lands = headings.indexOf('From Everywhere'), day = headings.indexOf('On the Day');
  await frame('today-clothes-1366');
  await pressAt('[data-faces-roll]', 800);
  await pressAt('[data-faces-world="road"]', 1500);
  await pressAt('[data-faces-person="1"]');
  const road = await parts();
  ok('PP1: in The Road, People is the first word; for somebody of Today it is the last', road[0]?.[0] === 'people' && today.at(-1)?.[0] === 'people' && today[0]?.[0] !== 'people', { today: today.map((p) => p[0]), road: road.map((p) => p[0]) });

  await pressAt('[data-faces-part="people"]', 1200);
  // start from a human: whoever they are now, Human first
  await pressAt('[data-faces-pick="null"]', 900);
  const before = await look();
  await frame('people-machina-1366');
  await pressAt('[data-faces-pick="wolf"]', 1200);
  const wolf = await parts(), names = Object.fromEntries(wolf);
  // SUPERSEDED (Fable, Dec 27, 5:43 am: a beast's fur color is a field of its own, and it has no Hair Color). The former line, verbatim:
  //> ok('PP2: Wolf: the words are theirs (Fur Color, Fur), and what a wolf has not is not offered', names.hairInk === 'Fur Color' && names.fur === 'Fur' && !['hair', 'nose', 'mouth', 'ear', 'brows', 'beard'].some((p) => p in names), names);
  ok('PP2: Wolf: the words are theirs (Fur Color, Fur), and what a wolf has not is not offered', names.furInk === 'Fur Color' && names.fur === 'Fur' && !['hairInk', 'hair', 'nose', 'mouth', 'ear', 'brows', 'beard'].some((p) => p in names), names);
  await frame('wolf-machina-1366');
  await pressAt('[data-faces-part="people"]', 900);
  await pressAt('[data-faces-pick="null"]', 1200);
  const after = await look();
  ok('PP3: Human gives the same person back', !!before && before === after, { before, after });
  ok('PP4: Today\'s clothes go on under From Everywhere and On the Day, right after Today', t >= 0 && lands > t && day > lands && lands - t <= 2, headings);

  await pressAt('[data-faces-part="people"]', 900);
  await pressAt('[data-faces-pick="wolf"]', 1200);
  await pressAt('[data-faces-keep]', 900);
  await sleep(2600); await ev('window.wrizoFlushNow?.(); null'); await sleep(300);
  const kept = await ev("JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === 'pp')?.boxes.find((b) => b.id === 'fen')?.fields?.portrait?.face ?? null");
  const drawn = await until("!!document.querySelector('[data-box-id=\"fen\"] [data-bc-face=\"person\"] svg[data-face] image')", 'the face on the Card', 15000);
  ok('PP5: a wolf is kept: the Card holds the people\'s name, and their face shows', kept?.people === 'wolf' && drawn, { kept: kept && { people: kept.people, fur: kept.fur }, drawn });
  await frame('kept-wolf-1366');
  const theirs = ['horns', 'tusks', 'fins', 'fur'], ids = today.map((p) => p[0]);
  ok('PP6: four groups, the face, the body and what they wear each begun by a hair of room; no Horns, Tusks, Fins or Fur for somebody of Today', J(gaps) === J(['eyes', 'weight', 'hats', 'people']) && !theirs.some((t) => ids.includes(t)), { gaps, today: ids });
});
const fails = checks.filter((c) => !c).length + (checks.length === EXPECTED ? 0 : 1);
console.log(fails ? `\nFACES-PEOPLES VERIFY: FAIL - ${fails}/${EXPECTED} failed` : `\nFACES-PEOPLES VERIFY: PASS (${checks.length} checks)`);
process.exit(fails ? 1 : 0);
