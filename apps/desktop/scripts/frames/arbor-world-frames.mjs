// arbor-world-frames.mjs - the World room in Arbor beside the Wrizors' final Arbor pictures (wrizors-dec23-maps/7-arbor-final). The world is PRESETS-B's (people.mjs's words and Boards), worn in Arbor with its
// own room switched on. Screens: aw-room, aw-card (a person opened), aw-first (an empty world), aw-beside (the whole World beside her Page). Run with themes=plateau, tones=dark,light.
import { AT, def, PERSON, HOUSE, press, settle } from './people.mjs';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), J = JSON.stringify;
const card = (id, text, x, y, extra = {}) => ({ id, kind: 'text', x, y, w: 0.18, h: 0.16, z: 1, text, updatedAt: AT, ...extra });

async function world(app, ctx, empty) {
  process.env.WS_REORG = '1'; process.env.WS_PLACE = '1';
  await app.emulateDpr(1, ctx.width, ctx.width >= 2560 ? 1250 : 768);
  await app.evalJs("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version', '5'); localStorage.setItem('wrizo-theme', 'plateau'); null");
  await app.reload();
  await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 20000 });
  await sleep(800);
  const who = (id, text, seq) => card(id, text, 0.04, 0.05 + seq * 0.14, { cardKind: 'person', seq });
  const when = (id, text, seq, w) => card(id, text, 0.04, 0.05 + seq * 0.14, { cardKind: 'event', seq, ...(w ? { fields: { when: w } } : {}) });
  const cast = [who('maren', 'Maren Oake\nHarbourmaster. Counts every hull twice. #varn', 0), who('jory', 'Jory Oake\nMaren’s brother. Sails the salt barges and is never where he said. #varn', 1),
    who('dob', 'Dob\nFerryman at Orrin’s Ford. Owes Maren money. #ford', 2), who('hull', 'The Hull-Counter\nA boy Maren pays in bread. #varn', 3), PERSON, HOUSE];
  const time = [when('abbey', 'The Glass Abbey is founded\nThe first ledger is begun. #abbey', 0, 'Ledger 371'), when('flood', 'The flood\nLow Hallow goes under. Varn takes its people in. #varn', 1, 'Ledger 398'),
    when('sluice', 'Hesper shuts the sluice\nNine minutes late, by her own count.', 2, 'Ledger 398'), when('home', 'Jory comes home\nOn a salt barge, in the wrong season.', 3), def('event', 'Event', [{ id: 'when', name: 'When', type: 'text' }])];
  const map = [{ id: 'meta-map', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, boardKind: 'map', updatedAt: AT }, card('varn', 'Varn', 0.42, 0.18, { w: 0.16, h: 0.08 }), card('ford', 'Orrin’s Ford', 0.18, 0.42, { w: 0.2, h: 0.08 }), card('light', 'Tern Light', 0.7, 0.35, { w: 0.18, h: 0.08 })];
  const boards = empty ? [['w-map', 'Map', [map[0]]]] : [['w-cast', 'People', cast], ['w-time', 'Timeline', time], ['w-map', 'Map', map]];
  await app.evalJs(`(() => { const d = window.wrizoCreateDrawer('The Salt Road'); const set = window.wrizoCreateProject('Chapters', 'creative'); window.wrizoSetProjectDrawer(set.id, d.id);
    window.wrizoCreateJournalPage({ id: 'w-page', text: 'The harbour book, counted twice.', createdAt: ${J(AT)}, source: 'page', origin: 'project', projectId: set.id });
    for (const [id, text, boxes] of ${J(boards)}) window.wrizoCreateJournalPage({ id, text, pageType: 'board', createdAt: ${J(AT)}, source: 'page', origin: 'project', projectId: set.id, boxes });
    window.wrizoFlushNow(); return true; })()`);
  await app.evalJs("history.replaceState(null, '', '/?reorg=1&plans=1#/page/w-page'); null");
  await app.reload();
  await app.waitFor("!!document.querySelector('[data-world-door]')", { label: 'the door', timeout: 20000 });
  await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 }).catch(() => {});
  await app.evalJs(`document.documentElement.setAttribute('data-room', ${J(ctx.tone === 'dark' ? 'dark' : 'light')}); null`);
  await sleep(900);
  await press(app, '[data-world-door]', 3200);
}
const shoot = (empty, then) => async (app, ctx) => {
  await world(app, ctx, empty);
  if (then) await press(app, then, 2600);
  await settle(app);
  console.log('AWORLD', ctx.width, ctx.tone, await app.evalJs("JSON.stringify([document.documentElement.dataset.theme, document.documentElement.dataset.arbor2Room, document.documentElement.hasAttribute('data-arbor2'), location.hash.slice(0, 9), document.querySelector('.wz-world')?.dataset.tier])"));
};

export default {
  'aw-room': shoot(false), 'aw-card': shoot(false, '[data-world-card="maren"]'), 'aw-first': shoot(true), 'aw-beside': shoot(false, '[data-world-split="all"]'),
};
