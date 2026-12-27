// YESTERDAY, 1950 TO 1999, THE LINE OF WORDS, AND A BEAST'S OWN FUR COLOR (INK; Fable, Dec 27, 5:43 am; the kit's PAGE-CHANGES.txt and the trial page).
//   Y1 Yesterday chosen: five decades stand under the worlds, one marked; she presses The Seventies and it is the marked one
//   Y2 in Whole everybody has a line of words under their feet, and the one being changed at the picture's foot; it goes when she changes their clothes
//   Y3 Yesterday's clothes stand under their decades, All Fifty Years last, with the years small under a name
//   Y4 a wolf has a Fur Color of its own and no Hair Color; kept, the Card holds it
//   Y6 the line stands on the picture's own ground: no plate (6:45 am)
//   Y5 Keep is a filled press, Roll plain beside it, and a chosen heading keeps its line (6:26 am)
// Run: node scripts/harness/faces-yesterday-dec27.mjs (from apps/desktop, after the web build). WS_FRAMES=<dir> writes its pictures.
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
  const frame = async (n) => { if (!FRAMES) return; const shot = await app.cdp('Page.captureScreenshot', { format: 'png' }); fs.mkdirSync(FRAMES, { recursive: true }); fs.writeFileSync(path.join(FRAMES, `faces-yesterday-${n}.png`), Buffer.from(shot.data, 'base64')); };
  const press = async (x, y, wait = 400) => { for (const type of ['mousePressed', 'mouseReleased']) await app.cdp('Input.dispatchMouseEvent', { type, x, y, button: 'left', clickCount: 1 }); await sleep(wait); };
  const pressAt = async (sel, wait = 900) => { const at = await ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; e.scrollIntoView({ block: 'nearest', inline: 'nearest' }); const r = e.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; })()`); if (at) await press(at[0], at[1], wait); return !!at; };

  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); null");
  await app.reload(); await until("typeof window.wrizoCreateJournalPage === 'function'", 'the seams', 40000);
  await ev("window.wrizoTheme.set('machina'); history.replaceState(null, '', '/?reorg=1#/'); null");
  await app.reload(); await until("typeof window.wrizoCreateJournalPage === 'function'", 'the seams again', 40000);
  await until("!document.querySelector('.wz-splash')", 'splash gone');
  await ev(`window.wrizoCreateJournalPage(${J({ id: 'yy', pageType: 'board', text: 'People', boxes, createdAt: T, origin: 'loose', source: 'page' })}); window.wrizoFlushNow(); null`);
  await ev("location.hash = '#/page/yy'; null");
  await until("!!document.querySelector('[data-box-id=\"fen\"]')", 'the Board'); await sleep(1500);
  await ev("Math.random = () => 0.4321; null");
  const at = await ev("(() => { const r = document.querySelector('[data-box-id=\"fen\"]').getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; })()");
  await press(at[0], at[1], 500);
  await app.keyCombo('k'); await until("!!document.querySelector('[data-find-q]')", 'Find', 8000);
  await app.cdp('Input.insertText', { text: 'faces' }); await sleep(900); await app.key('Enter');
  await until("!!document.querySelector('[data-faces-window] [data-faces-person]')", 'the window', 30000); await sleep(2500);

  await pressAt('[data-faces-world="yesterday"]', 2500);
  const tens = () => ev("[...document.querySelectorAll('[data-faces-decade]')].map((b) => [b.textContent, b.getAttribute('aria-pressed')])");
  const first = await tens();
  await pressAt('[data-faces-decade="1970"]', 1500);
  const after = await tens();
  const under = await ev("(() => { const w = document.querySelector('[data-faces-world]').getBoundingClientRect(), all = [...document.querySelectorAll('[data-faces-world]')].map((b) => b.getBoundingClientRect().bottom), d = document.querySelector('[data-faces-decade]').getBoundingClientRect(); return d.top >= Math.max(...all) - 1; })()");
  ok('Y1: Yesterday: five decades under the worlds, one marked; The Seventies pressed is the marked one', first.length === 5 && first.filter(([, p]) => p === 'true').length === 1 && J(after.filter(([, p]) => p === 'true')) === J([['The Seventies', 'true']]) && under, { first, after, under });
  await frame('walk-1366');

  await pressAt('[data-faces-look="whole"]', 1800);
  const walk = await ev("({ n: document.querySelectorAll('[data-faces-person]').length, lines: [...document.querySelectorAll('[data-faces-person] .wz-faces-line')].map((x) => x.textContent) })");
  await frame('whole-walk-1366');
  await pressAt('[data-faces-person="1"]', 1500);
  const big = await ev("document.querySelector('[data-faces-line]')?.textContent ?? null");
  await frame('one-line-1366');
  const plate = await ev("(() => { const s = getComputedStyle(document.querySelector('[data-faces-line]')); return { fill: s.backgroundColor, ink: s.color }; })()");
  ok('Y6: the line stands on the picture\'s own ground, no plate', plate.fill === 'rgba(0, 0, 0, 0)' && plate.ink !== plate.fill, plate);
  const clear = await ev("(() => { const l = document.querySelector('[data-faces-line]')?.getBoundingClientRect(), s = document.querySelector('[data-faces-big]').getBoundingClientRect(); return !!l && l.bottom <= s.top + s.height * 0.3; })()");
  await pressAt('[data-faces-part="top"]', 2000);
  const lists = await ev("({ kinds: [...document.querySelectorAll('[data-faces-sort]')].map((b) => b.textContent), years: [...document.querySelectorAll('[data-faces-pick] .wz-faces-years')].map((x) => x.textContent).slice(0, 4) })");
  await frame('clothes-1366');
  const next = await ev("[...document.querySelectorAll('[data-faces-pick]')].find((x) => x.getAttribute('aria-pressed') !== 'true')?.getAttribute('data-faces-pick') ?? null");
  await pressAt(`[data-faces-pick="${next}"]`, 900);
  const gone = await ev("!document.querySelector('[data-faces-line]')");
  ok('Y2: a line of words under everybody, and at the picture\'s foot for the one being changed; it goes when she changes their clothes', walk.n >= 8 && walk.lines.length === walk.n && walk.lines.some((l) => /197\d/.test(l)) && !!big && clear && gone, { walk, big, clear, gone });
  const tensAt = lists.kinds.indexOf('The Fifties');
  ok('Y3: Yesterday\'s clothes stand under their decades, All Fifty Years after them, with the years small under a name', tensAt === 0 && lists.kinds.indexOf('The Nineties') === 4 && lists.kinds.indexOf('All Fifty Years') === 5 && lists.kinds.at(-1) === 'Other Worlds' && !lists.kinds.includes('Today') && lists.years.length > 0 && lists.years.every((y) => /^19\d\d(–\d\d)?$/.test(y)), lists);

  await pressAt('[data-faces-roll]', 900);
  await pressAt('[data-faces-look="face"]', 600);
  await pressAt('[data-faces-world="road"]', 2000);
  await pressAt('[data-faces-person="1"]', 1500);
  await pressAt('[data-faces-part="people"]', 1200);
  await pressAt('[data-faces-pick="wolf"]', 1500);
  const names = Object.fromEntries(await ev("[...document.querySelectorAll('[data-faces-part]')].map((b) => [b.getAttribute('data-faces-part'), b.textContent])"));
  await pressAt('[data-faces-part="furInk"]', 1500);
  const color = await ev("[...document.querySelectorAll('[data-faces-pick]')].find((x) => x.getAttribute('aria-pressed') !== 'true')?.getAttribute('data-faces-pick') ?? null");
  await pressAt(`[data-faces-pick="${color}"]`, 900);
  await frame('wolf-fur-color-1366');
  const presses = await ev("(() => { const look = (s) => { const e = document.querySelector(s); if (!e) return null; const c = getComputedStyle(e); return { fill: c.backgroundColor, ink: c.color }; }; return { keep: look('[data-faces-keep]'), roll: look('[data-faces-roll]'), heading: look('[data-faces-part][aria-pressed=\"true\"]') }; })()");
  ok('Y5: Keep is a filled press, Roll plain beside it, and the chosen heading is not filled', !!presses.keep && presses.keep.fill !== presses.roll.fill && presses.heading.fill === presses.roll.fill && presses.keep.fill !== presses.keep.ink, presses);
  await pressAt('[data-faces-keep]', 900);
  await sleep(2600); await ev('window.wrizoFlushNow?.(); null'); await sleep(300);
  const kept = await ev("JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === 'yy')?.boxes.find((b) => b.id === 'fen')?.fields?.portrait?.face ?? null");
  ok('Y4: a wolf has a Fur Color of its own and no Hair Color; kept, the Card holds it', names.furInk === 'Fur Color' && !('hairInk' in names) && kept?.people === 'wolf' && kept?.furInk === color && !('line' in kept) && !('decade' in kept), { names, color, kept: kept && { people: kept.people, furInk: kept.furInk, hairInk: kept.hairInk } });
});
const fails = checks.filter((c) => !c).length + (checks.length === EXPECTED ? 0 : 1);
console.log(fails ? `\nFACES-YESTERDAY VERIFY: FAIL - ${fails}/${EXPECTED} failed` : `\nFACES-YESTERDAY VERIFY: PASS (${checks.length} checks)`);
process.exit(fails ? 1 : 0);
