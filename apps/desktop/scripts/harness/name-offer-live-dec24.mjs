// LINKING A NAME AS SHE TYPES, LIVE (MOBILE-B; Fable, Dec 24, links-web-index-brief-dec24.md B). Machina at 1366; real keys. Seeded through the app's own seams: a Project with one Page in Draft and a Board of
// People and Places; Jory Oake is connected to the Page already.
//   T1  a Card's whole name, a rest, and the offer stands: its name, its kind, its Board; nothing before the rest, and the Page stands where it stood
//   T2  Tab connects it, puts nothing in her words, and says so with Undo; the same name is not offered again
//   T3  Undo takes the connection back
//   T4  Escape lets it go, she stays in her words, and that name is not offered again this visit
//   T5  going on lets it go: her Enter is her Enter, and Tab afterwards indents as it always did
//   T6  a name already connected is not offered; a part of a name is not
//   T7  never in Free Write and never in Minimal
//   T8  Settings has "Offer to connect a name I type", on; off, nothing is offered
//   T9  in Revise a connected name has the steel line and no other name has; in Draft none has
//   T10 Ctrl and a press on it opens the Card beside the Page
// FRAMES: $RUNNER_TEMP/suite/mobile-b-frames (else the OS temp): MOBILE-B-name-<screen>.jpg.
// Run:  node apps/desktop/scripts/harness/name-offer-live-dec24.mjs   (on the runner; a box turn on this machine)
import { mkdirSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { withHarness } from '../runtime-verify.mjs';

Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = JSON.stringify;
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? `  [${(typeof detail === 'string' ? detail : J(detail)).slice(0, 900)}]` : ''}`); };
const WANT = 10;
const FRAMES = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'mobile-b-frames');
mkdirSync(FRAMES, { recursive: true });

const def = (id, name, fields = []) => ({ id: `kind-${id}`, kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 0, cardKindDef: { id, name, fields } });
const card = (id, text, x, y, extra) => ({ id, kind: 'text', x, y, w: 0.2, h: 0.1, z: 1, text, ...extra });
const BOXES = [
  def('person', 'Person', [{ id: 'alsocalled', name: 'Also Called', type: 'text' }]), def('studio-place', 'Place'),
  card('maren', 'Maren Oake\nKeeps the harbour.', 0.05, 0.05, { cardKind: 'person' }), card('jory', 'Jory Oake\nHer brother.', 0.3, 0.05, { cardKind: 'person' }),
  card('tern', 'Tern Light\nA lamp.', 0.3, 0.3, { cardKind: 'studio-place' }),
];
const TEXT = 'Jory Oake was late.\n\n';

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const until = (cond, label, timeout = 20000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
  const KEYS = { Tab: ['Tab', 9], Escape: ['Escape', 27], Enter: ['Enter', 13] };
  const key = async (name, modifiers = 0) => {
    const [code, vk] = KEYS[name];
    const p = { key: name, code, windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk, modifiers };
    await app.cdp('Input.dispatchKeyEvent', { type: name === 'Enter' ? 'keyDown' : 'rawKeyDown', ...p, ...(name === 'Enter' ? { text: '\r' } : {}) });
    await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', ...p });
    await sleep(120);
  };
  const type = async (words) => { for (const c of words) { await app.cdp('Input.insertText', { text: c }); await sleep(15); } };
  const press = async (sel, wait = 500, modifiers = 0) => {
    const p = await ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); if (!r.width || !r.height) return null; return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()`);
    if (!p) return false;
    for (const t of ['mousePressed', 'mouseReleased']) await app.cdp('Input.dispatchMouseEvent', { type: t, x: p.x, y: p.y, button: 'left', clickCount: 1, modifiers });
    await sleep(wait);
    return true;
  };
  const OFFER = "(() => { const o = document.querySelector('[data-name-offer]'); return o ? o.textContent : null; })()";
  const TEXTNOW = (id) => `(() => { window.wrizoFlushNow(); return JSON.parse(localStorage.getItem('writer-studio-journal-entries')).find((e) => e.id === ${J(id)}).text; })()`;
  // (Fable, Dec 24, on the L115 join: the page hands her words to the store about two seconds after her last key, so they are read once they are there, or after five)
  const textOnce = async (id, want) => { let got = ''; for (let i = 0; i < 25; i += 1) { got = await ev(TEXTNOW(id)); if (want(got)) break; await sleep(200); } return got; };
  const LINKS = (id) => `(window.wrizoFlushNow(), (JSON.parse(localStorage.getItem('writer-studio-journal-entries')).find((e) => e.id === ${J(id)}).pageLinks || []).filter((l) => !l.deletedAt).map((l) => l.bBoxId).sort())`;
  const RECT = "(() => { const r = document.querySelector('.forward-only-editor')?.getBoundingClientRect(); return r ? [Math.round(r.left), Math.round(r.top), Math.round(r.width)] : null; })()";
  const frame = async (name) => writeFileSync(path.join(FRAMES, `MOBILE-B-name-${name}.jpg`), Buffer.from((await app.cdp('Page.captureScreenshot', { format: 'jpeg', quality: 82 })).data, 'base64'));
  const fresh = async () => { await ev('window.__was = 1; null'); await app.reload(); await app.waitFor("!window.__was && document.readyState === 'complete' && typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoTheme", { label: 'a fresh app', timeout: 60000 }); };
  let n = 0;
  const open = async ({ mode = 'drafting' } = {}) => {
    const tag = `${Date.now().toString(36)}-${++n}`;
    await app.emulateDpr(1, 1366, 768);
    await ev("location.hash = '#/'; null"); await sleep(400);
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-first-run-done','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); null");
    await fresh();
    const ids = { page: `no-${tag}-p`, board: `no-${tag}-b` };
    await ev(`(() => { const W = window; const d = W.wrizoCreateDrawer('The Salt Road'); const a = W.wrizoCreateProject('Chapter Seven'); W.wrizoSetProjectDrawer(a.id, d.id);
      W.wrizoCreateJournalPage({ id: ${J(ids.page)}, text: ${J(TEXT)}, projectId: a.id, origin: 'project', source: 'page', createdAt: '2026-04-01T00:00:00.000Z' });
      W.wrizoCreateJournalPage({ id: ${J(ids.board)}, text: 'People', pageType: 'board', projectId: a.id, origin: 'project', source: 'page', createdAt: '2026-04-02T00:00:00.000Z', boxes: ${J(BOXES)} });
      W.wrizoAddPageLink(${J(ids.page)}, { bEntryId: ${J(ids.board)}, bBoxId: 'jory' });
      localStorage.setItem('wrizo-mode-page-' + ${J(ids.page)}, ${J(mode)});
      W.wrizoFlushNow(); return null; })()`);
    await ev(`window.wrizoTheme.set('machina'); history.replaceState(null, '', '/?reorg=1&plans=1#/page/${ids.page}'); null`);
    await fresh();
    await until("!!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", 'the page', 60000);
    await sleep(1200);
    // the caret at the end of her words
    await ev("(() => { const ed = document.querySelector('.forward-only-editor'); ed.focus(); const s = getSelection(); s.selectAllChildren(ed); s.collapseToEnd(); return null; })()");
    return ids;
  };
  const rest = () => sleep(800);
  const run = async (name, fn) => { try { const [pass, detail] = await fn(); ok(name, pass, detail); } catch (e) { ok(name, false, String(e && e.message || e)); } };

  await run('T1 a whole name and a rest: the offer stands, and the Page does not move', async () => {
    await open();
    const was = await ev(RECT);
    await type('Then Maren Oake');
    const early = await ev(OFFER);
    await rest();
    const offer = await ev(OFFER), now = await ev(RECT);
    await frame('offer');
    return [early === null && !!offer && offer.includes('Maren Oake') && offer.includes('Person') && offer.includes('People') && J(was) === J(now), { early, offer, was, now }];
  });
  await run('T2 Tab connects it, puts nothing in her words, says so with Undo, and offers it no more', async () => {
    const ids = await open();
    await type('Then Maren Oake'); await rest();
    await key('Tab'); await sleep(600);
    const links = await ev(LINKS(ids.page)), text = await textOnce(ids.page, (x) => x !== TEXT), said = await ev(OFFER), undo = await ev("!!document.querySelector('[data-name-offer] [data-name-undo]')");
    await frame('connected');
    await type(' and Maren Oake'); await rest();
    const again = await ev(OFFER);
    return [links.includes('maren') && text === `${TEXT}Then Maren Oake` && !!said && /connected/i.test(said) && undo && again === null, { links, text, said, undo, again }];
  });
  await run('T3 Undo takes the connection back', async () => {
    const ids = await open();
    await type('Then Maren Oake'); await rest(); await key('Tab'); await sleep(600);
    await press('[data-name-offer] [data-name-undo]', 700);
    const links = await ev(LINKS(ids.page)), text = await ev(TEXTNOW(ids.page));
    return [J(links) === J(['jory']) && text === `${TEXT}Then Maren Oake`, { links, text }];
  });
  await run('T4 Escape lets it go, she stays in her words, and it is not offered again', async () => {
    const ids = await open();
    await type('Then Tern Light'); await rest();
    const before = await ev(OFFER);
    await key('Escape'); await sleep(300);
    const gone = await ev(OFFER), inside = await ev("document.querySelector('.forward-only-editor').contains(document.activeElement)");
    await type(' and Tern Light'); await rest();
    const again = await ev(OFFER), links = await ev(LINKS(ids.page));
    return [!!before && gone === null && inside && again === null && J(links) === J(['jory']), { before, gone, inside, again, links }];
  });
  await run('T5 going on lets it go: her Enter is her Enter, and her Tab her Tab', async () => {
    const ids = await open();
    await type('Then Tern Light'); await rest();
    const before = await ev(OFFER);
    await key('Enter'); await sleep(300);
    const gone = await ev(OFFER), afterEnter = await textOnce(ids.page, (x) => x.endsWith('Light\n'));
    await key('Tab');
    const text = await textOnce(ids.page, (x) => x.length > afterEnter.length), links = await ev(LINKS(ids.page));
    return [!!before && gone === null && afterEnter === `${TEXT}Then Tern Light\n` && text.length > afterEnter.length && J(links) === J(['jory']), { before, gone, afterEnter, text, links }];
  });
  await run('T6 a connected name and a part of a name are not offered', async () => {
    await open();
    await type('Then Jory Oake'); await rest();
    const jory = await ev(OFFER);
    await type(' saw Maren'); await rest();
    const part = await ev(OFFER);
    return [jory === null && part === null, { jory, part }];
  });
  await run('T7 never in Free Write and never in Minimal', async () => {
    await open({ mode: 'journal' });
    await type(' Maren Oake'); await rest();
    const free = await ev(OFFER);
    await open();
    await ev("window.__wrizoFlourishPin = false; window.wrizoPrefs.set('distractionFree', { on: true }); null"); await sleep(400);   // (the harness pins the flourishes, and Minimal with them)
    await type('Then Maren Oake'); await rest();
    const minimal = await ev(OFFER), marked = await ev("document.documentElement.hasAttribute('data-distraction-free')");
    return [free === null && minimal === null && marked, { free, minimal, marked }];
  });
  await run('T8 the switch in Settings is on; off, nothing is offered', async () => {
    await open();
    const PANEL = '.wz-cascade-panel[data-category="settings"]';
    await ev(`document.querySelector('[data-reorg-rail] [data-category="settings"]')?.click(); null`);
    const opened = await until(`!!document.querySelector('${PANEL}')`, 'Settings', 8000);
    await sleep(600);
    const row = await ev(`(() => { const e = document.querySelector('${PANEL} [data-offer-names]'); return e ? [e.textContent, e.getAttribute('aria-checked')] : null; })()`);
    await ev(`document.querySelector('${PANEL} [data-offer-names]')?.click(); null`); await sleep(400);
    const off = await ev(`document.querySelector('${PANEL} [data-offer-names]')?.getAttribute('aria-checked') ?? null`);
    await fresh();
    await until("!!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", 'the page again', 60000);
    await sleep(1200);
    await ev("(() => { const ed = document.querySelector('.forward-only-editor'); ed.focus(); const s = getSelection(); s.selectAllChildren(ed); s.collapseToEnd(); return null; })()");
    await type('Then Maren Oake'); await rest();
    const offer = await ev(OFFER);
    // SUPERSEDED (MOBILE-B, Dec 25: piece O, the row's name in Title Case). The line as it stood, verbatim:
    //> return [opened && !!row && row[0].includes('Offer to connect a name I type') && row[1] === 'true' && off === 'false' && offer === null, { opened, row, off, offer }];
    // SUCCESSOR (Fable, Jan 1, 2027: no "a" in the app's menus; Nick, 12:05 am). The old line, verbatim:
    //> return [opened && !!row && row[0].includes('Offer to Connect a Name I Type') && row[1] === 'true' && off === 'false' && offer === null, { opened, row, off, offer }];
    return [opened && !!row && row[0].includes('Offer to Connect Names I Type') && row[1] === 'true' && off === 'false' && offer === null, { opened, row, off, offer }];
  });
  const LINES = "(() => { const h = CSS.highlights.get('wz-linked') || null, p = CSS.highlights.get('wz-linked-pale') || null; return [...(h ?? []), ...(p ?? [])].map((r) => r.toString()); })()";
  await run('T9 in Revise a connected name has the steel line; in Draft none has', async () => {
    await open({ mode: 'revise' });
    await sleep(900);
    const revise = await ev(LINES);
    await frame('revise');
    await open();
    await sleep(900);
    const draft = await ev(LINES);
    return [J(revise) === J(['Jory Oake']) && draft.length === 0, { revise, draft }];
  });
  await run('T10 Ctrl and a press opens the Card beside the Page', async () => {
    const ids = await open({ mode: 'revise' });
    await sleep(900);
    const p = await ev("(() => { const h = CSS.highlights.get('wz-linked') || CSS.highlights.get('wz-linked-pale'); const r = h && [...h][0]?.getClientRects()[0]; return r ? { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) } : null; })()");
    if (p) for (const t of ['mousePressed', 'mouseReleased']) await app.cdp('Input.dispatchMouseEvent', { type: t, x: p.x, y: p.y, button: 'left', clickCount: 1, modifiers: 2 });
    await sleep(900);
    const dock = await ev("localStorage.getItem('wrizo-link-dock')");
    await frame('beside');
    return [!!p && !!dock && JSON.parse(dock)[ids.page]?.boxId === 'jory', { p, dock }];
  });

  const failed = checks.filter((c) => !c.pass).length + (checks.length === WANT ? 0 : 1);
  console.log(`\nNAME-OFFER-LIVE-DEC24 VERIFY: ${failed ? `FAIL - ${failed}/${checks.length} failed` : `PASS (${checks.length} checks)`}`);
  if (failed) process.exitCode = 1;
});
