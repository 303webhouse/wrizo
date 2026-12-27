// WHAT A WRITER TYPES INTO FIND OR DO, BROWSERLESS (Fable, Dec 26; reorg/find/findTools.ts nearTool). Of 149 everyday asks 66 found no tool: "help", "undo", "dark mode", "new chapter", "page break", "bold", "center", "title page", "epub", "dictation". A phrase that
// was longer than the word on the list found nothing at all.
//   E1  each ask finds the tool it means, and finds it first, where that tool stands (a Page of prose, a Board, a screenplay); five words mean more than one thing and find theirs among the first four
//   E2  a phrase finds the word in it ("how do I print this"); the longer word is the nearer ("page numbers" before "page")
//   E3  a line of hers she is looking for (more than six words) finds no tool by a word in it
//   E4  what she types that begins a tool's own name still stands first, and a phrase's finds never stand beside a real one
// Run: node scripts/harness/find-everyday-unit-dec26.mjs (from apps/desktop; needs no box turn)
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const DESKTOP = join(dirname(fileURLToPath(import.meta.url)), '..', '..'), SRC = join(DESKTOP, 'src');
const { build } = createRequire(createRequire(join(DESKTOP, 'package.json')).resolve('vite'))('esbuild');
let failed = 0, total = 0;
const EXPECTED = 6, ok = (name, pass, detail) => { total += 1; if (!pass) failed += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || detail === undefined ? '' : `  ${JSON.stringify(detail).slice(0, 1200)}`}`); };

// SUCCESSOR (Dec 26, Fable 3:11: one press from "chart" to an empty chart in her Page, so "chart" finds Chart itself, no longer the Figures tab). That line of the list as it stood, verbatim:
//> |trash:trash|restore:trash|delete:trash|shelf:shelf|duplicate:pages|move a page:pages|projects:projects|phone:phone|tablet:phone|picture:figures|table:figures|chart:figures|draw:ink|compare:gathered|sources:gathered|family tree:family|timeline:timeline|map:map|new page:page|new board:board|sound:turnsound`;
const PAGE = `help:shortcuts undo:shortcuts redo:shortcuts copy:shortcuts paste:shortcuts zoom:shortcuts bold:bold italics:italic underline:underline center:center align:center heading:heading quote:quote bullets:bullets|numbered list:numbered
|scene break:scenebreak|strikethrough:strike|em dash:symbols|footnote:footnote|endnote:endnote|cite:cite|citation:cite|bibliography:bibliography|table of contents:contents|title page:titlepage|page break:newsection|new chapter:newsection|new scene:newsection|chapter:sections
|merge:sections|reorder:sections|word count:goal|goal:goal|timer:goal|stats:goal|streak:goal|sprint:mode-freewrite|stuck:mode-freewrite|inspire:mode-freewrite|free write:mode-freewrite|draft:mode-draft|revise:mode-revise|edit:mode-revise|workshop:mode-workshop|publish:mode-publish
|export:export|download:export|word:export|pdf:export|epub:export|kindle:export|ebook:export|submission:export|backup:download|autosave:download|sync:download|import:import|scrivener:import|open a file:import|print:print
|font:typeface|font size:size|bigger:size|smaller:size|margins:margins|double space:spacing|page numbers:numbers|header:headers|footer:footers|line spacing:spacing
|dark:themes|night:themes|theme:themes|focus:minimal|distraction free:minimal|full screen:full|settings:settings|spell check:settings|grammar:settings|account:settings|password:signout|log out:signout|privacy:privacy|shortcuts:shortcuts
|character:names|location:names|cast:names|silhouette:silhouettes|name generator:forge|dice:forge|rename:rename|outline:plan|synopsis:plan|plot:plan|beat:plan|track changes:track|redline:track|comment:comment|highlight:highlight
|read aloud:listen|listen:listen|dictation:dictate|microphone:dictate|ai:feedback|feedback:feedback|critique:feedback|turn off ai:noai|no ai:noai|continuity:continuity|find:find|replace:replace|tag:tags|note:notes|idea:notes
|trash:trash|restore:trash|delete:trash|shelf:shelf|duplicate:pages|move a page:pages|projects:projects|phone:phone|tablet:phone|picture:figures|table:figures|chart:chart|draw:ink|compare:gathered|sources:gathered|family tree:family|timeline:timeline|map:map|new page:page|new board:board|sound:turnsound`;
const BOARD = 'card:board-card line:board-line arrow:board-line connect:board-line draw:board-draw picture:board-picture photo:board-picture preset:board-preset template:board-preset|bring in:board-bring|source:board-bring|cards:view-open|corkboard:view-open|storyboard:view-storyboard|outline:view-outline|walk:view-walk|slideshow:view-walk|feedback:feedback';
const SCRIPT = 'scene:scenes|new scene:newscene|slugline:el-scene|action:el-action|character:el-character|parenthetical:el-paren|dialogue:el-dialogue|cut to:el-transition|camera:el-shot|structure:structure|plan:structure|beat:structure|story bible:bible|research:bible|title page:titlepage|table read:tableread|cast:names|export:export|pdf:export|fdx:export|fountain:export|revise:mode-revise|free write:mode-freewrite';
const PHRASES = { 'how do i print this': 'print', 'dark mode': 'themes', 'change the font': 'typeface', 'start a new chapter': 'newsection', 'where is the trash': 'trash', 'make a new board': 'board', 'read it to me out loud': 'listen', 'add a footnote': 'footnote', 'turn on track changes': 'track', 'export to word': 'export', 'split screen': 'gathered', 'set a word goal': 'goal', 'my page numbers': 'numbers', 'hide the menus please': 'minimal' };
const asks = (list) => list.split('|').flatMap((part) => (/^\S+:\S+( \S+:\S+)+$/.test(part.trim()) ? part.trim().split(/\s+/) : part.trim().split(/ (?=[a-z]+:[a-z-]+$)/).length > 1 && !/^[^:]+:[a-z-]+$/.test(part.trim()) ? part.trim().split(/\s+(?=\S+:)/) : [part.trim()])).filter(Boolean).map((x) => { const i = x.lastIndexOf(':'); return [x.slice(0, i), x.slice(i + 1)]; });

try {
  const r = await build({ stdin: { contents: "export { FIND_TOOLS, nearTool } from './reorg/find/findTools'; export { CANONICAL_CHROME } from './store/lexicon/canonical/chrome'; export { CANONICAL_SETTINGS } from './store/lexicon/canonical/settings'; export { CANONICAL_DECKS } from './store/lexicon/canonical/decks'; export { ONE_WORD_ROWS } from './store/lexicon/overrides/oneWords';", resolveDir: SRC, loader: 'ts' }, bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent', loader: { '.css': 'empty' } });
  const T = await import('data:text/javascript;base64,' + Buffer.from(r.outputFiles[0].text).toString('base64'));
  const words = { ...T.CANONICAL_CHROME, ...T.CANONICAL_DECKS, ...T.CANONICAL_SETTINGS };
  for (const [k, v] of Object.entries(T.ONE_WORD_ROWS)) if (typeof v === 'string') words[k] = v;
  const on = { page: (x) => !['board', 'map', 'script'].includes(x.needs), script: (x) => !['board', 'map', 'prose'].includes(x.needs), board: (x) => !x.needs || ['board', 'menu'].includes(x.needs) };
  /** The box's own order (FindOrDo.tsx): the nearest first, a phrase's finds only where nothing is nearer. */
  const box = (ask, where) => T.FIND_TOOLS.flatMap((x) => { const n = T.nearTool(words[x.word], x.everyday, ask); return n === null ? [] : [{ id: x.id, n, x }]; }).sort((a, b) => a.n - b.n).filter(({ n }, _i, all) => n < 4 || all[0].n >= 4).filter(({ x }) => on[where](x)).slice(0, 6);
  const miss = (list, where, most = 3) => list.filter(([ask, id]) => !box(ask, where).slice(0, most).some((t) => t.id === id)).map(([ask, id]) => `${ask} -> ${id}, not ${box(ask, where).map((t) => t.id).join(' ') || 'nothing'}`);
  const page = asks(PAGE.replace(/\n/g, '')), board = asks(BOARD);
  const SHARED = new Set(['download', 'word', 'ai', 'note', 'shelf']), lostP = [...miss(page.filter(([ask]) => !SHARED.has(ask)), 'page', 1), ...miss(page.filter(([ask]) => SHARED.has(ask)), 'page', 4)], lostB = miss(board, 'board', 4);
  ok(`E1 on a Page each of ${page.length} everyday asks finds the tool it means`, page.length > 120 && lostP.length === 0, lostP);
  ok(`E1 on a Board each of ${board.length} does`, board.length > 16 && lostB.length === 0, lostB);
  const script = asks(SCRIPT), lostS = miss(script, 'script', 1);
  ok(`E1 on a screenplay each of ${script.length} does, and by its own words (Elements, Scenes, Structure, Story Bible)`, script.length > 20 && lostS.length === 0, lostS);
  const lostF = miss(Object.entries(PHRASES), 'page', 1);
  ok('E2 a phrase finds the word in it, the longer word the nearer', lostF.length === 0, lostF);
  const hers = box('the bell rang in the dark and nobody came', 'page');
  ok('E3 a line of hers finds no tool by a word in it', hers.length === 0, hers.map((x) => x.id));
  const exp = box('exp', 'page'), foot = box('foot', 'page');
  ok('E4 what begins a tool\'s own name stands first, and a phrase\'s finds never stand beside a real one', exp[0]?.id === 'export' && ['footnote', 'footers'].includes(foot[0]?.id) && [...exp, ...foot].every((x) => x.n < 4), { exp: exp.map((x) => [x.id, x.n]), foot: foot.map((x) => [x.id, x.n]) });
} catch (e) { failed += 1; console.log('HARNESS ERROR', String(e?.stack || e).slice(0, 600)); }
const pass = !failed && total === EXPECTED;
console.log(`\nFIND-EVERYDAY-UNIT-DEC26 VERIFY: ${pass ? `PASS (${total} checks)` : `FAIL - ${failed}/${total} failed (of ${EXPECTED})`}`);
process.exit(pass ? 0 : 1);
