// A PERSON'S OWN CARD (INK; Fable, Dec 27, 3:28 am, from the walk: her own Card said "Keep as a New Person" and would have made a second, nameless one). On a Person's own Card it is always Keep.
//   OW1 a kind she made and called Person, with no Portrait: her Card chosen, the press says Keep; it holds the face, the kind has its Portrait now, and no Card was made
//   OW2 Ctrl + Z takes the person out and leaves the field
//   OW3 a kind she calls Character is a Person: Keep, and the face shows on the Card on the Board
//   OW4 a House is not: its press is still Keep as a New Person
// The writes themselves: keep-writes-dec24.mjs W4, W8, W9. Run: node scripts/harness/faces-own-card-dec27.mjs (from apps/desktop, after the web build).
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
const def = (id, name, fields = []) => ({ id: `kind-${id}`, kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 0, updatedAt: T, cardKindDef: { id, name, fields } });
const card = (id, words, kind, x) => ({ id, kind: 'text', x, y: 0.2, w: 0.2, h: 0.14, z: 1, text: words, cardKind: kind, updatedAt: T });
const boxes = [def('mine', 'Person', [{ id: 'born', name: 'Born', type: 'text' }]), def('c1', 'Character'), def('house', 'House'), card('isolde', 'Isolde Wren', 'mine', 0.05), card('moss', 'Moss', 'c1', 0.4), card('hull', 'The Hull', 'house', 0.7)];

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const until = (cond, label, timeout = 20000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
  const frame = async (n) => { if (!FRAMES) return; const shot = await app.cdp('Page.captureScreenshot', { format: 'png' }); fs.mkdirSync(FRAMES, { recursive: true }); fs.writeFileSync(path.join(FRAMES, `faces-own-card-${n}.png`), Buffer.from(shot.data, 'base64')); };
  const press = async (x, y, wait = 500) => { for (const type of ['mousePressed', 'mouseReleased']) await app.cdp('Input.dispatchMouseEvent', { type, x, y, button: 'left', clickCount: 1 }); await sleep(wait); };
  const pressAt = async (sel, wait = 700) => { const at = await ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; })()`); if (at) await press(at[0], at[1], wait); return !!at; };
  const stored = () => ev("(() => { const b = (JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === 'own')?.boxes ?? []).filter((x) => !x.deletedAt); return { cards: b.filter((x) => x.kind === 'text').length, isolde: b.find((x) => x.id === 'isolde')?.fields?.portrait ?? null, moss: b.find((x) => x.id === 'moss')?.fields?.portrait ?? null, field: b.find((x) => x.cardKindDef?.id === 'mine')?.cardKindDef.fields.find((f) => f.id === 'portrait') ?? null }; })()");
  const flush = async () => { await sleep(2600); await ev('window.wrizoFlushNow?.(); null'); await sleep(300); };
  // she presses the Card once (it is chosen), then asks for Faces from Find
  let listed = null;
  const facesFor = async (id) => {
    const at = await ev(`(() => { const e = document.querySelector('[data-box-id="${id}"]'); if (!e) return null; const r = e.getBoundingClientRect(); return [r.x + r.width / 2, r.y + 8]; })()`);
    if (!at) return false;
    await press(at[0], at[1]);
    const had = await ev("({ open: !!document.querySelector('[data-find-q]'), window: !!document.querySelector('[data-faces-window]') })");
    await app.keyCombo('k'); if (!(await until("!!document.querySelector('[data-find-q]')", 'Find', 8000))) return false;
    const atOnce = await ev("document.querySelector('[data-find-q]').value"); await sleep(500);
    const settled = await ev("document.querySelector('[data-find-q]').value");
    await app.cdp('Input.insertText', { text: 'faces' }); await sleep(600);
    listed = await ev("({ rows: [...document.querySelectorAll('[data-find-row]')].slice(0, 4).map((x) => x.getAttribute('data-find-row')), q: document.querySelector('[data-find-q]')?.value ?? null, lit: document.activeElement?.tagName + ' ' + (document.activeElement?.className || '') })");
    Object.assign(listed, { had, atOnce, settled });
    await app.key('Enter');
    const up = await until("!!document.querySelector('[data-faces-window] [data-faces-person]')", 'the window', 20000);
    await sleep(900);
    await pressAt('[data-faces-person="1"]', 900);
    return up;
  };
  const says = () => ev("(() => { const b = document.querySelector('[data-faces-keep]'); return b ? { at: b.getAttribute('data-faces-keep'), words: b.textContent } : null; })()");

  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); null");
  await app.reload(); await until("typeof window.wrizoCreateJournalPage === 'function'", 'the seams', 40000);
  await ev("window.wrizoTheme.set('machina'); history.replaceState(null, '', '/?reorg=1#/'); null");
  await app.reload(); await until("typeof window.wrizoCreateJournalPage === 'function'", 'the seams again', 40000);
  await until("!document.querySelector('.wz-splash')", 'splash gone');
  await ev(`window.wrizoCreateJournalPage(${J({ id: 'own', pageType: 'board', text: 'People', boxes, createdAt: T, origin: 'loose', source: 'page' })}); window.wrizoFlushNow(); null`);
  await ev("location.hash = '#/page/own'; null");
  await until("!!document.querySelector('[data-box-id=\"isolde\"]')", 'the Board'); await sleep(1500);

  await facesFor('isolde');
  const first = await says();
  await frame('own-person-machina-1366');
  await pressAt('[data-faces-keep]', 900); await flush();
  const kept = await stored();
  ok('OW1: her own Person kind with no Portrait: the press says Keep; the Card holds the face, the kind has its Portrait now, and no Card was made', first?.at === 'here' && !!kept.isolde?.face && kept.field?.type === 'link' && kept.cards === 3, { first, kept: { cards: kept.cards, field: kept.field, face: !!kept.isolde?.face } });
  await app.keyCombo('z'); await sleep(700); await flush();
  const back = await stored();
  ok('OW2: Ctrl + Z takes the person out and leaves the field', back.isolde === null && back.field?.id === 'portrait' && back.cards === 3, back);

  await facesFor('moss');
  const second = await says();
  await pressAt('[data-faces-keep]', 900); await flush();
  const drawn = await until("!!document.querySelector('[data-box-id=\"moss\"] [data-bc-face=\"person\"]')", 'the face on the Card', 8000);
  const after = await stored();
  ok('OW3: a kind she calls Character is a Person: Keep, and the face shows on the Card on the Board', second?.at === 'here' && !!after.moss?.face && after.cards === 3 && drawn, { second, drawn, cards: after.cards });
  await frame('own-character-machina-1366');

  const up = await facesFor('hull');
  const third = await says();
  const stands = await ev("(() => { const w = document.querySelector('[data-faces-window]'); return { window: !!w, view: w?.getAttribute('data-view') ?? null, walked: document.querySelectorAll('[data-faces-person]').length, deck: document.querySelector('.wz-faces-walkbox')?.getAttribute('data-faces-deck') ?? null, find: !!document.querySelector('[data-find-q]'), card: !!document.querySelector('.board-popup-backdrop') }; })()");
  ok('OW4: a House is not a Person: its press is still Keep as a New Person', third?.at === 'new', { third, up, stands, listed });
});
const fails = checks.filter((c) => !c).length + (checks.length === EXPECTED ? 0 : 1);
console.log(fails ? `\nFACES-OWN-CARD VERIFY: FAIL - ${fails}/${EXPECTED} failed` : `\nFACES-OWN-CARD VERIFY: PASS (${checks.length} checks)`);
process.exit(fails ? 1 : 0);
