// NOMAD'S LETTERS ON HER MAP (Fable, Jan 1, 2027; styles/nomad-letters.css; the rest of the app: nomad-letters-dec31.mjs, which has no map in it). Nick, Dec 31, 11:42 pm: "leave the User's naming in whatever capitalization they use. Just lowercase all the app-specific titles/headings".
//   M1  the names she gave on her map keep her capitals, in the face: a place, a name on the sea or the land, the map's own name, and the sentence of How Long that says two of them; what she wrote in a text box is as she typed it, in her own letters
//   M2  the tools, the views and the legend's kinds are in small letters, in the face
//   M3  in Arbor her map is as it was
// RED on L138's first head: M1. Run (from apps/desktop; dist-web built; a browser that can draw the map): node scripts/harness/nomad-letters-map-jan1.mjs.
import { seat, sleep, AT, J } from './more-land/land.mjs';
const { hand } = await import('../nomad-hand.mjs');
const c = (id, text, x, y, more = {}) => ({ id, kind: 'text', x, y, w: 0.14, h: 0.06, z: 5, seq: 5, text, updatedAt: AT, ...more });
await hand('NOMAD-LETTERS-MAP-JAN1', 3, async (k) => { const { ev, ok } = k, h = await seat(k, [], { title: 'The QZ Coast', names: ['Saltmere QZ', 'Cold QZ Ford'], also: [c('ml-sea', 'The QZ Deep #scale', 0.72, 0.1), c('ml-box', 'Here be QZ', 0.34, 0.12)] });
  const READ = "(() => { const out = []; for (const e of document.querySelectorAll('.wz-atlas .atlas-word, .wz-atlas .atlas-box text, .wz-atlas-key input, [data-howlong-said], .wz-atlas-dock span, .wz-atlas-row span, [data-map-look], [data-atlas-off-card]')) { const said = (e.value ?? e.textContent).replace(/\\s+/g, ' ').trim(); if (!said || !e.getClientRects().length) continue; const s = getComputedStyle(e); out.push([said, s.textTransform === 'lowercase', /Nomad Letters/.test(s.fontFamily)]); } return out; })()";
  await k.window(2046, 1003); await h.open('nomad', 'dark'); await h.tool('hand'); await sleep(600);
  await ev("document.querySelector('[data-board-ruler] button')?.click(); null"); await h.there("!!document.querySelector('[data-ruler-sheet]')", 'the ruler', 15000); await sleep(1200); await k.press(await h.on(...(await h.at('ml-one'))), 500); await k.press(await h.on(...(await h.at('ml-two'))), 700); await h.there("!!document.querySelector('[data-howlong-said]')?.textContent.trim()", 'the way', 20000);
  const words = await ev(READ), hers = words.filter(([w]) => /QZ/.test(w)), apps = words.filter(([w]) => !/QZ/.test(w)); await k.shot('nomad-map');
  ok('M1 every name she gave keeps her capitals, in the face', ['Saltmere QZ', 'Cold QZ Ford', 'The QZ Deep', 'Here be QZ', 'The QZ Coast'].every((n) => hers.some(([w]) => w.includes(n))) && hers.every(([, small]) => !small) && hers.every(([w, , face]) => w === 'The QZ Coast' || face !== (w === 'Here be QZ')), hers);
  ok('M2 the app\u2019s words on the map are in small letters, in the face', apps.length > 12 && apps.every(([, small, face]) => small && face), apps.filter(([, small, face]) => !small || !face).slice(0, 12));
  await h.open('plateau'); const arbor = await ev(READ); await k.shot('arbor-map'); ok('M3 in Arbor her map is as it was', arbor.length > 8 && arbor.every(([, small, face]) => !small && !face), arbor.filter(([, small, face]) => small || face).slice(0, 8)); void J;
});
