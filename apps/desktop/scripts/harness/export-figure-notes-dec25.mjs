// A FIGURE ASKED FOR FROM A NOTE GOES ABOVE HER NOTES (EXPORT, found on the student walk, Dec 25): with her caret on a footnote's line, a picture, table or chart landed under it,
// and the note then went out in Word and PDF as the words "[^1]: ..." (a note line is a note only at the end of a page, reorg/footnotes.ts). PURE, BROWSERLESS: needs no box turn.
//   FG1  from a note line, a picture lands above the notes, and they are still notes
//   FG2  so does a table's or a chart's block asked for at the very end of the page, and from words that touch their notes
//   FG3  her caret comes back above the notes, after the figure, where she goes on writing
//   FG4  from her words it lands where it did, after her line
//   FG5  a page with no notes is as it was
// Run: node scripts/harness/export-figure-notes-dec25.mjs   (from apps/desktop)
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const DESKTOP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const esbuild = createRequire(createRequire(path.join(DESKTOP, 'package.json')).resolve('vite'))('esbuild');
const J = JSON.stringify;
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${J(got).slice(0, 500)}`}`); };

try {
  const res = await esbuild.build({ stdin: { contents: "export * from './store/figurePicture'; export { readNotes } from './reorg/footnotes';", resolveDir: path.join(DESKTOP, 'src'), loader: 'ts' }, bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent' });
  const { pictureInsert, insertBlock, readNotes } = await import('data:text/javascript;base64,' + Buffer.from(res.outputFiles[0].text).toString('base64'));
  const ID = '333fea1431628498986b909becf66fb6', CHART = '```figure:chart bars Pay\n1850 | 410\n```';
  const page = 'The pay was small.\n\nThe stair was long.[^1]\n\n[^1]: Keeper logs.';
  const kept = (r) => { const n = readNotes(r.text); return n.notes.length === 1 && n.notes[0].text === 'Keeper logs.' && !/^\[\^1\]:/m.test(n.body); };

  const onNote = pictureInsert(page, page.length - 3, ID, 640, 420);
  ok('FG1 from a note line, a picture lands above the notes, and they are still notes', !!onNote && kept(onNote) && readNotes(onNote.text).body.includes(ID), onNote && onNote.text);
  const atEnd = insertBlock(page, page.length, CHART);
  const close = 'The stair was long.[^1]\n[^1]: Keeper logs.';
  const touching = insertBlock(close, close.length, CHART);
  ok('FG2 so does a chart\'s block asked for at the very end, and from words that touch their notes', kept(atEnd) && readNotes(atEnd.text).body.includes(CHART) && kept(touching) && readNotes(touching.text).body.includes(CHART), { end: atEnd.text, touching: touching.text });
  ok('FG3 her caret comes back above the notes, after the figure, where she goes on writing', !!onNote && onNote.caret > onNote.text.indexOf(ID) && onNote.caret <= onNote.text.indexOf('[^1]: ') && atEnd.caret > atEnd.text.indexOf(CHART) + CHART.length && atEnd.caret <= atEnd.text.indexOf('[^1]: '), { onNote: onNote && [onNote.caret, onNote.text.indexOf('[^1]: ')], atEnd: [atEnd.caret, atEnd.text.indexOf('[^1]: ')] });
  const body = insertBlock(page, 'The pay was small.'.length, CHART);
  ok('FG4 from her words it lands where it did, after her line', body.text === `The pay was small.\n\n${CHART}\n\nThe stair was long.[^1]\n\n[^1]: Keeper logs.` && kept(body), body.text);
  const bare = insertBlock('One.\n\nTwo.', 'One.\n\nTwo.'.length, CHART);
  ok('FG5 a page with no notes is as it was', bare.text === `One.\n\nTwo.\n\n${CHART}\n\n` && bare.caret === bare.text.length - 1, { at: bare.caret, of: bare.text.length, text: bare.text });
} catch (e) { ok('the run ended', false, String(e).slice(0, 300)); }
console.log(`EXPORT-FIGURE-NOTES-DEC25 VERIFY: ${fails ? 'FAIL' : 'PASS'} - ${count - fails} of ${count}`);
process.exitCode = fails ? 1 : 0;
