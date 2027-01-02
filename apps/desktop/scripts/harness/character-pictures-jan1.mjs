// A PICTURE OF THEM, FROM HER OWN HAND (Nick, Jan 1, 2027, 5:40 pm: "Users need to be able to upload images for their character profiles in addition to our character creation system. They should also be able to just draw a character using the Ink tools if they choose").
//   P1  Upload and Draw stand on a person's own screen in every look, under their feet and inside the sheet, beside Silhouettes and Faces; on a wide sheet each has its word (in Nomad they are signs with a name); beside her Page they are there too
//   P2  Upload: a picture of hers is theirs at once, large, in the Cast, in the World's list and in their Note; only its name is kept; what is not a picture changes nothing and is told in a line
//   P3  Undo puts back what stood there, and Clear leaves the empty place
//   P4  Draw: a page opens with the Ink tools, their name at its head and nothing to fill in under it; what she drew stands there when she closes it; opened again it is the same drawing, and she goes on with it; a page left empty leaves what stood there
//   P5  a House and a Place have both doors; a Place's page is wide
//   P6  from a Note's own window: Upload and Draw under the face; Esc closes the drawing and leaves the Note
//   P7  a stroke just drawn is in the record when the window is left at once
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { hand } from '../nomad-hand.mjs';
const J = JSON.stringify, AT = '2026-12-01T00:00:00.000Z', sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const DIR = fs.mkdtempSync(path.join(process.env.RUNNER_TEMP || os.tmpdir(), 'charpic-'));
const def = (id, name, fields = []) => ({ id: `kind-${id}`, kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 0, updatedAt: AT, cardKindDef: { id, name, fields } });
const note = (id, text, x, y, extra = {}) => ({ id, kind: 'text', x, y, w: 0.14, h: 0.06, z: 1, text, updatedAt: AT, ...extra });
const PEOPLE = [def('person', 'Person'), def('house', 'House'), note('maren', 'Maren Oake\nHarbourmaster.', .05, .05, { cardKind: 'person' }), note('tam', 'Tam Reed\nFerryman.', .05, .25, { cardKind: 'person' }), note('oake', 'House Oake\nAn old harbour family.', .4, .05, { cardKind: 'house' })];
const PLACES = [def('place', 'Place'), note('mere', 'Saltmere\nA harbour.', .3, .3, { cardKind: 'place' })];
await hand('CHARACTER-PICTURES-JAN1', 13, async (k) => {
  const { app, ev, ok } = k;
  await k.window(2046, 1003, 1);
  // no file server answers here: her picture stays on the device, as it does with no connection
  await app.cdp('Page.addScriptToEvaluateOnNewDocument', { source: "(() => { const real = window.fetch.bind(window); window.fetch = (u, o) => (String(u && u.url ? u.url : u).includes('/api/file') ? Promise.reject(new TypeError('offline')) : real(u, o)); })();" });
  await k.fresh();
  const drawer = await ev(`(() => { const d = window.wrizoCreateDrawer('The Salt Road'), set = window.wrizoCreateProject('Chapters', 'creative'), own = { createdAt: '${AT}', source: 'page', origin: 'project', projectId: set.id }; window.wrizoSetProjectDrawer(set.id, d.id);
    window.wrizoCreateJournalPage({ id: 'cp-page', text: 'The harbour book.', ...own }); window.wrizoCreateJournalPage({ id: 'cp-people', text: 'People', pageType: 'board', ...own, boxes: ${J(PEOPLE)} }); window.wrizoCreateJournalPage({ id: 'cp-places', text: 'Places', pageType: 'board', ...own, boxes: ${J(PLACES)} }); window.wrizoFlushNow(); return d.id; })()`);
  const made = await ev("(() => { const draw = (w, h, c) => { const q = document.createElement('canvas'); q.width = w; q.height = h; const g = q.getContext('2d'); g.fillStyle = c; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.fillRect(w / 4, h / 4, w / 2, h / 2); return q.toDataURL('image/png').split(',')[1]; }; return draw(600, 800, '#2a7'); })()");
  const PNG = path.join(DIR, 'maren.png'), TXT = path.join(DIR, 'words.txt'); fs.writeFileSync(PNG, Buffer.from(made, 'base64')); fs.writeFileSync(TXT, 'not a picture');
  const choose = async (file, within = '') => { const doc = await app.cdp('DOM.getDocument', { depth: 0 }), node = await app.cdp('DOM.querySelector', { nodeId: doc.root.nodeId, selector: `${within} [data-picture-file]` }); if (!node.nodeId) return false; await app.cdp('DOM.setFileInputFiles', { nodeId: node.nodeId, files: [file] }); return true; };
  const who = async (board, card, theme, tone = 'light') => { await k.go('cp-page', { theme, tone }); await ev(`location.hash = '#/who/${board}/${card}'; null`); await app.waitFor("!!document.querySelector('[data-who-doors]')", { label: 'their screen', timeout: 20000 }).catch(() => {}); await sleep(1400); };
  const slot = async (card, field, board = 'cp-people') => { await ev('window.wrizoFlushNow(); null'); return ev(`(() => { const b = JSON.parse(localStorage.getItem('writer-studio-journal-entries')).find((v) => v.id === '${board}').boxes.find((x) => x.id === '${card}'); return b.fields?.['${field}'] ?? null; })()`); };
  const big = () => ev("(() => { const i = document.querySelector('.wz-who-picture'); return { figure: document.querySelector('.wz-who-big')?.dataset.whoFigure ?? null, shown: !!i && i.naturalWidth > 0, drawn: !!i && 'drawn' in i.dataset }; })()");
  const pen = async (...lines) => { const r = await ev("(() => { const r = document.querySelector('.wz-sheet-draw').getBoundingClientRect(); return [r.left, r.top, r.width]; })()"), P = ([x, y]) => [r[0] + x * r[2], r[1] + y * r[2]]; for (const [a, b] of lines) { const [x0, y0] = P(a), [x1, y1] = P(b); await app.mouseMove(x0, y0); await app.mouseDown(x0, y0); for (let i = 1; i <= 10; i += 1) { await app.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: x0 + ((x1 - x0) * i) / 10, y: y0 + ((y1 - y0) * i) / 10, button: 'left', buttons: 1 }); await sleep(8); } await app.mouseUp(x1, y1); await sleep(120); } };
  const shut = async () => { await k.key('Escape', 'Escape', 27, 0, 700); await sleep(500); };

  const DOORS = `(() => { const f = document.querySelector('.wz-who-fig')?.getBoundingClientRect(), d = [...document.querySelectorAll('[data-who-doors] > button')].map((b) => { const r = b.getBoundingClientRect(), s = b.querySelector('span'), h = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return { name: b.getAttribute('aria-label') ?? '', word: !!s && getComputedStyle(s).display !== 'none', t: r.top, in: !!f && r.left >= f.left - .5 && r.right <= f.right + .5 && r.bottom <= f.bottom + .5, top: !!h && b.contains(h), one: r.width >= 20 && r.height >= 20 }; });
    const g = document.querySelector('.wz-who-big .wz-who-ground'), feet = g ? g.getBoundingClientRect().top : null; return { d, feet }; })()`;
  const rows = [];
  for (const [theme, tone] of [['plateau', 'light'], ['plateau', 'dark'], ['machina', 'light'], ['flux', 'light'], ['nomad', 'dark'], ['nomad', 'light']]) { await who('cp-people', 'maren', theme, tone); rows.push([`${theme} ${tone}`, await ev(DOORS)]); await k.shot(`charpic-${theme}-${tone}`); }
  const NAMES = ['Upload', 'Draw', 'Silhouettes', 'Faces'], good = (v, words) => J(v.d.map((b) => b.name)) === J(NAMES) && v.d.every((b) => b.in && b.top && b.one && Math.abs(b.t - v.d[0].t) < 1) && (words === null || v.d.every((b) => b.word === words));
  ok('P1a Upload, Draw, Silhouettes and Faces stand in one row inside the sheet in every look, each with its word, and in Nomad as signs with a name', rows.every(([n, v]) => good(v, !n.startsWith('nomad'))), rows.map(([n, v]) => [n, v.d.map((b) => `${b.name}${b.word ? '' : ' (sign)'}${b.in && b.top && b.one ? '' : ' BAD'}`).join(', ')]));
  await k.window(1366, 768, 1); const small = [];
  for (const theme of ['plateau', 'machina', 'flux', 'nomad']) { await who('cp-people', 'maren', theme); small.push([theme, await ev(DOORS)]); await k.shot(`charpic-1366-${theme}`); }
  for (const theme of ['plateau', 'flux']) { await k.go('cp-page', { theme, tone: 'light', mode: 'drafting' }); await ev("window.wrizoSplit.open('cp-page', { entryId: 'who:cp-people:maren' }); null"); await app.waitFor("!!document.querySelector('.wz-who.beside [data-who-doors]')", { label: 'beside', timeout: 15000 }).catch(() => {}); await sleep(1200); small.push([`${theme} beside`, await ev(DOORS)]); await k.shot(`charpic-beside-${theme}`); await ev("window.wrizoSplit.close?.('cp-page'); null"); }
  ok('P1b on a laptop, and beside her Page, the four stand in one row inside the sheet', small.every(([, v]) => good(v, null)) && small.slice(0, 3).every(([, v]) => v.d[0].word && v.d[1].word), small.map(([n, v]) => [n, v.d.map((b) => `${b.name}${b.word ? '' : ' (sign)'}${b.in && b.top && b.one ? '' : ' BAD'}`).join(', ')]));
  await k.window(2046, 1003, 1);

  await who('cp-people', 'maren', 'plateau');
  const none = await big(); await choose(TXT); await sleep(900);
  const line = await ev("document.querySelector('.wz-who-says')?.textContent ?? null"), after = await slot('maren', 'portrait');
  ok('P2a what is not a picture changes nothing and is told in a line', none.figure === 'initial' && !!line && /picture/i.test(line) && after === null, { none, line, after });
  await choose(PNG); await app.waitFor("(() => { const i = document.querySelector('.wz-who-picture'); return !!i && i.naturalWidth > 0; })()", { label: 'her picture', timeout: 15000 }).catch(() => {}); await sleep(500);
  const up = { big: await big(), slot: await slot('maren', 'portrait'), cast: await ev("document.querySelectorAll('[data-who-cast=\"maren\"] image').length") }; await k.shot('charpic-upload');
  await ev(`location.hash = '#/world/${drawer}'; null`); await sleep(3500);
  up.world = await ev("(() => { const i = document.querySelector('[data-world-card=\"maren\"] .wz-world-portrait img'); return !!i && i.naturalWidth > 0; })()");
  ok('P2b her picture is theirs at once: large, in the Cast, in the World; only its name is kept', up.big.figure === 'picture' && up.big.shown && !up.big.drawn && J(Object.keys(up.slot ?? {}).sort()) === J(['e', 'file']) && up.slot.e === '' && /^file:[\w-]+$/.test(up.slot.file) && up.cast === 1 && up.world, up);

  await who('cp-people', 'maren', 'plateau'); await choose(PNG); await sleep(2200); const second = await slot('maren', 'portrait');
  await k.press('[data-who-undo]', 700); const back = await slot('maren', 'portrait'); await k.press('[data-who-clear]', 700); const clear = { slot: await slot('maren', 'portrait'), fig: await big() };
  ok('P3 Undo puts back the picture that stood there, and Clear leaves the empty place', second?.file && second.file !== up.slot.file && back?.file === up.slot.file && clear.slot === null && clear.fig.figure === 'initial', { first: up.slot, second, back, clear });

  await k.press('[data-who-draw]', 900); await app.waitFor("!!document.querySelector('.wz-sheet-draw')", { label: 'the page', timeout: 15000 }).catch(() => {}); await sleep(500);
  const page = await ev("(() => { const p = document.querySelector('.wz-sheet-pop'), c = document.querySelector('.wz-sheet-draw')?.getBoundingClientRect(); return { head: p?.querySelector('[data-sheet-of]')?.textContent ?? null, notes: !!p?.querySelector('.wz-sheet-notes'), script: !!p?.querySelector('.wz-sheet-script-door'), tools: !!p?.querySelector('.wz-sheet-tools button'), tall: c ? c.height > c.width : null, whole: !!c && c.bottom <= innerHeight && c.top >= 0 }; })()");
  await k.shot('charpic-draw-empty'); await shut(); const left = await slot('maren', 'portrait');
  ok('P4a Draw opens a page with the Ink tools and their name, nothing to fill in under it; left empty, it leaves what stood there', page.head === 'Maren Oake' && !page.notes && !page.script && page.tools && page.tall && page.whole && left === null, { page, left });
  await k.press('[data-who-draw]', 1200); await pen([[.3, .3], [.7, .3]], [[.5, .3], [.5, 1.1]]); await k.shot('charpic-draw'); await shut(); await app.waitFor("(() => { const i = document.querySelector('.wz-who-picture[data-drawn]'); return !!i && i.naturalWidth > 0; })()", { label: 'the drawing', timeout: 15000 }).catch(() => {});
  const one = { slot: await slot('maren', 'portrait'), big: await big() }; await k.shot('charpic-drawn');
  await k.go('cp-page', { theme: 'plateau' }); await who('cp-people', 'maren', 'plateau'); await k.press('[data-who-draw]', 1200); await pen([[.4, .6], [.6, .7]]); await shut(); const two = await slot('maren', 'portrait'), undo = await ev("!!document.querySelector('[data-who-undo]')");
  const n1 = one.slot?.drawn?.strokes?.length, n2 = two?.drawn?.strokes?.length, same = J(two?.drawn?.strokes?.slice(0, 2)) === J(one.slot?.drawn?.strokes);
  ok('P4b what she drew stands there, as strokes and nothing else; after a new start it opens again and she goes on with it', J(Object.keys(one.slot ?? {}).sort()) === J(['drawn', 'e']) && J(Object.keys(one.slot.drawn).sort()) === J(['strokes', 'v']) && n1 === 2 && one.big.shown && one.big.drawn && n2 === 3 && same && undo, { keys: Object.keys(one.slot ?? {}), big: one.big, n1, n2, same, undo });
  // in a room whose own ink is light (Fugue by night; a phone in the dark) a drawing on its paper is still dark on light
  const darkest = async () => { await app.waitFor("(() => { const i = document.querySelector('.wz-who-picture'); return !!i && i.naturalWidth > 0; })()", { label: 'the drawing', timeout: 15000 }).catch(() => {}); return ev("(() => { const i = document.querySelector('.wz-who-picture'), c = document.createElement('canvas'); c.width = i.naturalWidth; c.height = i.naturalHeight; const g = c.getContext('2d'); g.drawImage(i, 0, 0); const d = g.getImageData(0, 0, c.width, c.height).data; let low = 255; for (let n = 0; n < d.length; n += 4) if (d[n + 3] > 200) low = Math.min(low, (d[n] + d[n + 1] + d[n + 2]) / 3); return Math.round(low); })()"); };
  await k.go('cp-page', { theme: 'nomad', tone: 'dark' }); await ev("document.documentElement.style.setProperty('--ink-walnut', '#E8E9E6'); document.documentElement.style.setProperty('--ink-stroke', '#E8E9E6'); location.hash = '#/who/cp-people/maren'; null"); await sleep(1500); const lightRoom = await darkest();
  ok('P4d in a room whose own ink is light her drawing is still dark on its paper', lightRoom < 90, lightRoom);
  const looks = []; for (const [theme, tone] of [['machina', 'light'], ['flux', 'light'], ['nomad', 'dark']]) { await who('cp-people', 'maren', theme, tone); await app.waitFor("(() => { const i = document.querySelector('.wz-who-picture'); return !!i && i.naturalWidth > 0; })()", { label: 'the drawing', timeout: 15000 }).catch(() => {}); looks.push([theme, await big()]); await k.shot(`charpic-drawn-${theme}`); }
  ok('P4c it stands on the floor itself in Machina and Flux, and on its paper in Nomad', looks.every(([n, b]) => b.figure === 'picture' && b.shown && b.drawn === (n !== 'nomad')), looks);

  await who('cp-people', 'oake', 'plateau'); const house = await ev(DOORS); await choose(PNG); await sleep(2500); const crest = { slot: await slot('oake', 'crest'), sign: await ev("(() => { const i = document.querySelector('.wz-who-sign'); return !!i && i.naturalWidth > 0; })()") };
  await who('cp-places', 'mere', 'plateau'); const spot = await ev(DOORS); await k.press('[data-who-draw]', 1200); const wide = await ev("(() => { const c = document.querySelector('.wz-sheet-draw')?.getBoundingClientRect(); return c ? c.width > c.height : null; })()"); await pen([[.1, .3], [.9, .3]]); await shut(); await sleep(900);
  const land = { slot: await slot('mere', 'picture', 'cp-places'), pic: await ev("(() => { const i = document.querySelector('.wz-who-placepic[data-drawn]'); return !!i && i.naturalWidth > 0; })()") }; await k.shot('charpic-place');
  ok('P5 a House and a Place have both doors, and no others; a picture is a House’s sign; a Place is drawn on a wide page', J(house.d.map((b) => b.name)) === J(['Upload', 'Draw']) && J(spot.d.map((b) => b.name)) === J(['Upload', 'Draw']) && !!crest.slot?.file && crest.sign && wide === true && land.slot?.drawn?.sheet === 'frame' && land.pic, { house: house.d.map((b) => b.name), crest, spot: spot.d.map((b) => b.name), wide, land: { sheet: land.slot?.drawn?.sheet, pic: land.pic } });

  await k.go('cp-people', { theme: 'plateau' }); await sleep(900);
  const at = await ev("(() => { const e = [...document.querySelectorAll('.board-box')].find((b) => b.textContent.includes('Tam Reed')), r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; })()");
  await app.mouseMove(...at); for (const n of [1, 2]) { await app.cdp('Input.dispatchMouseEvent', { type: 'mousePressed', x: at[0], y: at[1], button: 'left', clickCount: n }); await app.cdp('Input.dispatchMouseEvent', { type: 'mouseReleased', x: at[0], y: at[1], button: 'left', clickCount: n }); } await sleep(1400);
  await k.press('.board-popup .wz-cf-face-open', 700); const offers = await ev("[...document.querySelectorAll('.board-popup .wz-cf-face-pick .wz-cf-hand')].map((b) => b.textContent.trim())"); await k.shot('charpic-note');
  await k.press('.board-popup [data-card-draw]', 1300); await pen([[.3, .4], [.7, .4]]);
  await ev("(() => { Object.defineProperty(document, 'visibilityState', { value: 'hidden', configurable: true }); document.dispatchEvent(new Event('visibilitychange')); delete document.visibilityState; return null; })()"); const gone = await ev("JSON.parse(localStorage.getItem('writer-studio-journal-entries')).find((v) => v.id === 'cp-people').boxes.find((x) => x.id === 'tam').fields?.portrait?.drawn?.strokes?.length ?? 0");
  await shut(); await sleep(2300); const note1 = { note: await ev("!!document.querySelector('.board-popup')"), page: await ev("!!document.querySelector('.wz-sheet-draw')"), slot: await slot('tam', 'portrait') };
  ok('P6a in a Note: Upload and Draw under the face; Esc closes the drawing and leaves the Note, with the drawing kept', J(offers) === J(['Upload', 'Draw']) && note1.note && !note1.page && note1.slot?.drawn?.strokes?.length === 1, { offers, note: note1.note, page: note1.page, n: note1.slot?.drawn?.strokes?.length });
  ok('P7 a stroke just drawn is in the record when the window is left at once', gone === 1, gone);
  await sleep(600); await choose(PNG, '.board-popup'); for (let i = 0; i < 24 && !(await slot('tam', 'portrait'))?.file; i += 1) await sleep(400);   // (a Board saves two seconds after the last change)
  const note2 = { slot: await slot('tam', 'portrait'), face: await ev("(() => { const i = document.querySelector('.board-popup .wz-cf-face-open img'); return !!i && i.naturalWidth > 0; })()"), kind: await ev("(() => { const e = JSON.parse(localStorage.getItem('writer-studio-journal-entries')).find((v) => v.id === 'cp-people'); return e.boxes.filter((b) => b.cardKindDef).map((b) => [b.cardKindDef.name, b.cardKindDef.fields.map((f) => f.name)]); })()") };
  ok('P6b and a picture of hers chosen there is the Note’s face; each kind has one picture field more and nothing else', !!note2.slot?.file && !note2.slot.drawn && note2.face && J(note2.kind) === J([['Person', ['Portrait']], ['House', ['Crest']]]), note2);
});
fs.rmSync(DIR, { recursive: true, force: true });
