// A COMIC'S WORDS FIND ITS BOARD, BROWSERLESS (PRESETS-B; Fable, Dec 26, 6:28 am, VISUAL-B's line 7: "what does New, and Find, give for "comic", "manga", "graphic novel" and "panels"?").
//   C1  New's list: "comic", "comics", "comic book", "manga", "graphic novel" and "panels" each find Comic Pages; a name still stands first ("comic" Comic Pages, "manga" Manga Five)
//   C2  every search word written for a Visual preset finds that preset in New, as it does in a Board's own presets window
//   C3  Find or Do answers the comic's four words ("comics", "comic book", "graphic novel", "webcomic") (Fable, 7:13 am); a name still stands before a word (every preset answers its own words since 7:54)
// Run: node scripts/harness/comic-words-dec26-unit.mjs (from apps/desktop; needs no box turn)
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const DESKTOP = join(here, '..', '..');
const SRC = join(DESKTOP, 'src');
const { build } = createRequire(createRequire(join(DESKTOP, 'package.json')).resolve('vite'))('esbuild');
let failed = 0, total = 0;
// SUPERSEDED (PRESETS-B, Dec 26: C3 added). As it stood:
//> const EXPECTED = 2;
const EXPECTED = 3;
const ok = (name, pass, detail) => { total += 1; if (!pass) failed += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || detail === undefined ? '' : `  ${JSON.stringify(detail).slice(0, 700)}`}`); };

const load = async (entry) => {
  const r = await build({ stdin: { contents: entry, resolveDir: SRC, loader: 'ts' }, bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent', loader: { '.css': 'empty' } });
  return import('data:text/javascript;base64,' + Buffer.from(r.outputFiles[0].text).toString('base64'));
};

try {
  const M = await load("export { newList } from './reorg/newWindow/newList'; export { searchLibrary } from './reorg/doors/doorData'; export { presetFinds } from './reorg/find/findPresets'; export { VISUAL_SEARCH } from './reorg/searchWords'; export { VISUAL_PRESETS } from './decks/visual'; export { CANONICAL_CHROME } from './store/lexicon/canonical/chrome'; export { CANONICAL_DECKS } from './store/lexicon/canonical/decks';");
  const words = { ...M.CANONICAL_CHROME, ...M.CANONICAL_DECKS };
  const items = M.newList((k) => words[k] ?? k);
  const found = (q) => M.searchLibrary(items, q).map((x) => x.name);

  const asked = ['comic', 'comics', 'comic book', 'manga', 'graphic novel', 'panels'];
  const missed = asked.filter((q) => !found(q).includes('Comic Pages'));
  ok('C1 "comic", "comics", "comic book", "manga", "graphic novel" and "panels" each find Comic Pages in New; a name stands first', missed.length === 0 && found('comic')[0] === 'Comic Pages' && found('manga')[0] === 'Manga Five', { missed, comic: found('comic'), manga: found('manga') });

  const unread = M.VISUAL_PRESETS.flatMap((v) => (M.VISUAL_SEARCH[v.id] ?? []).filter((w) => !M.searchLibrary(items, w).some((x) => x.id === v.id)).map((w) => `${v.id}: ${w}`));
  ok('C2 every search word written for a Visual preset finds that preset in New', unread.length === 0 && M.VISUAL_PRESETS.every((v) => (M.VISUAL_SEARCH[v.id] ?? []).length > 0), unread);

  const find = (q) => M.presetFinds(items, q).map((x) => x.name);
  const want = { comics: 'Comic Pages', 'comic book': 'Comic Pages', 'comic books': 'Comic Pages', 'graphic novel': 'Comic Pages', 'graphic n': 'Comic Pages', 'new graphic novel': 'Comic Pages', webcomic: 'Scroll Strip' };
  const lost = Object.keys(want).filter((q) => !find(q).includes(want[q]));
  // SUPERSEDED (PRESETS-B, Dec 26, 7:54 am: "My old rule (by name only) falls with this one": every preset now answers its own search words). As they stood:
  //> const not = ['raphic novel', 'ebcomic', 'webtoon', 'storyboards', 'turnaround', 'co'].filter((q) => find(q).length > 0);
  //> ok('C3 Find or Do answers the comic\'s four words from the start of a word, after a name, and no other search word', lost.length === 0 && not.length === 0 && find('graphic')[0] === 'Graphic Layout' && find('graphic').includes('Comic Pages') && JSON.stringify(find('manga')) === JSON.stringify(['Manga Five']), { lost, not, graphic: find('graphic'), manga: find('manga') });
  const not = ['raphic novel', 'ebcomic', 'co'].filter((q) => find(q).length > 0);
  ok('C3 Find or Do answers the comic\'s four words, and a name still stands before a word', lost.length === 0 && not.length === 0 && find('graphic')[0] === 'Graphic Layout' && find('graphic').includes('Comic Pages') && find('manga')[0] === 'Manga Five', { lost, not, graphic: find('graphic'), manga: find('manga') });
} catch (e) {
  failed += 1;
  console.log(`FAIL  the check itself stopped  ${String(e && e.stack || e).slice(0, 700)}`);
}

const all = failed === 0 && total === EXPECTED;
console.log(all ? `COMIC-WORDS-DEC26 VERIFY: PASS (${total} checks)` : `COMIC-WORDS-DEC26 VERIFY: FAIL - ${failed} failed, ${total}/${EXPECTED} ran`);
process.exit(all ? 0 : 1);
