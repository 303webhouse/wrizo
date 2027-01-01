// PRESETS-B, THE SECOND WAVE, the 6 decks, BROWSERLESS (Fable, Dec 1, 8:52 pm: "build the second wave"; the load sheet F:\wrizo-work\fable-orders\load-sheet-wave-2.md, sections 3 and 4.2, copied word for word by script, never retyped).
// Source Map and Fact-Check Ledger (The Newsroom), Collection Order and Image Bank (The Fiction Room), Comparable Books and Stakeholder Map (The Business Desk), loaded the way the live decks are. No browser, no box: the real decks/library,
// decks/content.ts, decks/formCounts.ts, reorg/searchWords.ts and the lexicon are bundled with esbuild against a fake browser (reorg-presets-b-decks-unit.mjs's own way); each law is given a mutant (a text rewrite of a source file) that must LAND
// and turn its own check red.
//   REG      28 decks are registered (the 22 + the 6); each is in the room the sheet names (W5), under the sheet's name; Collection Order is a deck of its own, with its own id, name and "?" (W3: the library can give a deck a second name)
//   DEAL     each counting deck's question and answers, and every answer's cards in the sheet's order and titles ("Source (1)", "Source (2)"); Collection Order deals one card for each page she picks, in her order, on the same places as From My Pages
//   WORDS    every card's question, "?" sentence and example, read back through the deck's content table AND the dealt card's prompt, equal to the sheet; a dealt card has an empty body (the question is the placeholder); Collection Order's cards carry no question
//   PAGE     no two cards of any deal overlap, every card sits inside the page's width
//   FORMS    each deck is listed in the Forms panel exactly once, in its room's group; its cover line is the deck's own "In a line"; its "?" note (a line and what it does) is in the lexicon; Collection Order's note holds its question
//   SEARCH   each deck's search words equal the sheet's, lower case, none repeated, none the deck's own name
//   FAMILY   each deck sits in a door-card family (More lists it)
//   NEVER    Collection Order never changes the order of her pages: its deal carries no write of any kind (a card is only grafted to its page)
// VERIFY: the verdict line at the foot (REORG-WAVE2-DECKS-UNIT VERIFY).
// Run: node scripts/harness/reorg-wave2-decks-unit.mjs   (from apps/desktop; browserless: needs no box turn)
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { srcText, bundleText } from '../global-css.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const DESKTOP = path.resolve(here, '..', '..');
const SRC = path.join(DESKTOP, 'src');
const require = createRequire(path.join(DESKTOP, 'package.json'));
const { build } = createRequire(require.resolve('vite'))('esbuild');
const noCR = (t) => t.replace(/\r\n?/g, '\n');
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

// THE SHEET, as data (generated from the load sheet by _out/w2parse.py)
// SUCCESSOR (POLISH, Dec 24; Fable, 1:29 pm: American spelling in every word she reads). As it stood, verbatim:
//> const SHEET = [{"id": "source-map", "name": "Source Map", "room": "newsroom", "roomLine": "The Newsroom", "num": 1, "deal": {"q": "How many sources to start with?", "opts": ["Three", "Four", "Five"], "card": "Source"}, "line": "Who told you what, and who can back it up.", "does": "One card for each source. It shows where every claim comes from and which sources stand alone. A claim with one source and nobody to confirm it is easy to spot.", "noteQuestion": null, "card": {"per": "per source", "title": "Source", "q": "How do they know what they know, and who can confirm it?", "e": "A source card records how one person or document knows what it tells you, and who else can back it up.", "x": "The deputy clerk typed the minutes herself. The mayor's diary can confirm the meeting took place."}, "step": "source"}, {"id": "fact-check-ledger", "name": "Fact-Check Ledger", "room": "newsroom", "roomLine": "The Newsroom", "num": 2, "deal": {"q": "How many claims to start with?", "opts": ["Three", "Five", "Seven"], "card": "Claim"}, "line": "Every claim in the piece, and what proves it.", "does": "One card for each thing the piece says is true. You go through them one at a time before it runs, and mark each finished when its proof is in hand.", "noteQuestion": null, "card": {"per": "per claim", "title": "Claim", "q": "What is the claim, and what proves it?", "e": "A claim card holds one statement from the piece beside the evidence that stands behind it.", "x": "The land sold for a third of its valuation. Proof: the 2019 valuation, page 4, and the signed deed."}, "step": "claim"}, {"id": "collection-order", "name": "Collection Order", "room": "fiction", "roomLine": "The Fiction Room", "num": 3, "deal": null, "dealRaw": "From My Pages' own. Nothing new.", "line": "Your poems laid out, so you can try a different order.", "does": "One card for each poem. Move them around to see how the book reads another way. Your Page keeps its own order until you change it there.", "noteQuestion": "Which poem opens, and which one closes?"}, {"id": "image-bank", "name": "Image Bank", "room": "fiction", "roomLine": "The Fiction Room", "num": 4, "deal": {"q": "How many to start with?", "opts": ["Three", "Five", "Seven"], "card": "Image"}, "line": "Things you noticed, kept until a poem wants them.", "does": "One card for each image, phrase or object you are collecting. Nothing here has to become a poem. It is where you look when you sit down with nothing.", "noteQuestion": null, "card": {"per": "per image", "title": "Image", "q": "What did you see, hear or touch?", "e": "An image card keeps one thing you noticed, in plain words, before it means anything.", "x": "A blue tarp over a woodpile, snapping in the wind."}, "step": "image"}, {"id": "comparable-books", "name": "Comparable Books", "room": "business", "roomLine": "The Business Desk", "num": 5, "deal": {"q": "How many books to start with?", "opts": ["Three", "Four", "Five"], "card": "Book"}, "line": "The books that sit beside yours on the shelf.", "does": "One card for each published book a reader of yours might also buy. Each says what that book does and what yours does differently. An agent or editor will ask.", "noteQuestion": null, "card": {"per": "per book", "title": "Book", "q": "What does it do, and what does yours do differently?", "e": "A book card sets one published book beside yours and names the difference.", "x": "Low Tide Towns tells one coast's history through its harbour masters. Yours follows the people who mended the nets."}, "step": "book"}, {"id": "stakeholder-map", "name": "Stakeholder Map", "room": "business", "roomLine": "The Business Desk", "num": 6, "deal": {"q": "How many people decide or influence this?", "opts": ["Three", "Four", "Five"], "card": "Stakeholder"}, "line": "Who decides, who influences, and what each needs to hear.", "does": "One card for each person whose yes you need or whose opinion carries. It makes you work out what each one needs to hear, and who they would believe it from.", "noteQuestion": null, "card": {"per": "per person", "title": "Stakeholder", "q": "What do they need to hear, and from whom?", "e": "A stakeholder card names what one person needs to hear before they say yes, and who should say it.", "x": "The head nurse needs to hear that weekend cover is funded. She needs to hear it from the finance lead, not from you."}, "step": "stakeholder"}];
// SUCCESSOR (FIX, Jan 1: L137 calls a Card a Note, and a lane a row). The old line:
//> const SHEET = [{"id": "source-map", "name": "Source Map", "room": "newsroom", "roomLine": "The Newsroom", "num": 1, "deal": {"q": "How many sources to start with?", "opts": ["Three", "Four", "Five"], "card": "Source"}, "line": "Who told you what, and who can back it up.", "does": "One card for each source. It shows where every claim comes from and which sources stand alone. A claim with one source and nobody to confirm it is easy to spot.", "noteQuestion": null, "card": {"per": "per source", "title": "Source", "q": "How do they know what they know, and who can confirm it?", "e": "A source card records how one person or document knows what it tells you, and who else can back it up.", "x": "The deputy clerk typed the minutes herself. The mayor’s diary can confirm the meeting took place."}, "step": "source"}, {"id": "fact-check-ledger", "name": "Fact-Check Ledger", "room": "newsroom", "roomLine": "The Newsroom", "num": 2, "deal": {"q": "How many claims to start with?", "opts": ["Three", "Five", "Seven"], "card": "Claim"}, "line": "Every claim in the piece, and what proves it.", "does": "One card for each thing the piece says is true. You go through them one at a time before it runs, and mark each finished when its proof is in hand.", "noteQuestion": null, "card": {"per": "per claim", "title": "Claim", "q": "What is the claim, and what proves it?", "e": "A claim card holds one statement from the piece beside the evidence that stands behind it.", "x": "The land sold for a third of its valuation. Proof: the 2019 valuation, page 4, and the signed deed."}, "step": "claim"}, {"id": "collection-order", "name": "Collection Order", "room": "fiction", "roomLine": "The Fiction Room", "num": 3, "deal": null, "dealRaw": "From My Pages' own. Nothing new.", "line": "Your poems laid out, so you can try a different order.", "does": "One card for each poem. Move them around to see how the book reads another way. Your Page keeps its own order until you change it there.", "noteQuestion": "Which poem opens, and which one closes?"}, {"id": "image-bank", "name": "Image Bank", "room": "fiction", "roomLine": "The Fiction Room", "num": 4, "deal": {"q": "How many to start with?", "opts": ["Three", "Five", "Seven"], "card": "Image"}, "line": "Things you noticed, kept until a poem wants them.", "does": "One card for each image, phrase or object you are collecting. Nothing here has to become a poem. It is where you look when you sit down with nothing.", "noteQuestion": null, "card": {"per": "per image", "title": "Image", "q": "What did you see, hear or touch?", "e": "An image card keeps one thing you noticed, in plain words, before it means anything.", "x": "A blue tarp over a woodpile, snapping in the wind."}, "step": "image"}, {"id": "comparable-books", "name": "Comparable Books", "room": "business", "roomLine": "The Business Desk", "num": 5, "deal": {"q": "How many books to start with?", "opts": ["Three", "Four", "Five"], "card": "Book"}, "line": "The books that sit beside yours on the shelf.", "does": "One card for each published book a reader of yours might also buy. Each says what that book does and what yours does differently. An agent or editor will ask.", "noteQuestion": null, "card": {"per": "per book", "title": "Book", "q": "What does it do, and what does yours do differently?", "e": "A book card sets one published book beside yours and names the difference.", "x": "Low Tide Towns tells one coast’s history through its harbor masters. Yours follows the people who mended the nets."}, "step": "book"}, {"id": "stakeholder-map", "name": "Stakeholder Map", "room": "business", "roomLine": "The Business Desk", "num": 6, "deal": {"q": "How many people decide or influence this?", "opts": ["Three", "Four", "Five"], "card": "Stakeholder"}, "line": "Who decides, who influences, and what each needs to hear.", "does": "One card for each person whose yes you need or whose opinion carries. It makes you work out what each one needs to hear, and who they would believe it from.", "noteQuestion": null, "card": {"per": "per person", "title": "Stakeholder", "q": "What do they need to hear, and from whom?", "e": "A stakeholder card names what one person needs to hear before they say yes, and who should say it.", "x": "The head nurse needs to hear that weekend cover is funded. She needs to hear it from the finance lead, not from you."}, "step": "stakeholder"}];
const SHEET = [{"id": "source-map", "name": "Source Map", "room": "newsroom", "roomLine": "The Newsroom", "num": 1, "deal": {"q": "How many sources to start with?", "opts": ["Three", "Four", "Five"], "card": "Source"}, "line": "Who told you what, and who can back it up.", "does": "One note for each source. It shows where every claim comes from and which sources stand alone. A claim with one source and nobody to confirm it is easy to spot.", "noteQuestion": null, "card": {"per": "per source", "title": "Source", "q": "How do they know what they know, and who can confirm it?", "e": "A source card records how one person or document knows what it tells you, and who else can back it up.", "x": "The deputy clerk typed the minutes herself. The mayor’s diary can confirm the meeting took place."}, "step": "source"}, {"id": "fact-check-ledger", "name": "Fact-Check Ledger", "room": "newsroom", "roomLine": "The Newsroom", "num": 2, "deal": {"q": "How many claims to start with?", "opts": ["Three", "Five", "Seven"], "card": "Claim"}, "line": "Every claim in the piece, and what proves it.", "does": "One note for each thing the piece says is true. You go through them one at a time before it runs, and mark each finished when its proof is in hand.", "noteQuestion": null, "card": {"per": "per claim", "title": "Claim", "q": "What is the claim, and what proves it?", "e": "A claim card holds one statement from the piece beside the evidence that stands behind it.", "x": "The land sold for a third of its valuation. Proof: the 2019 valuation, page 4, and the signed deed."}, "step": "claim"}, {"id": "collection-order", "name": "Collection Order", "room": "fiction", "roomLine": "The Fiction Room", "num": 3, "deal": null, "dealRaw": "From My Pages' own. Nothing new.", "line": "Your poems laid out, so you can try a different order.", "does": "One note for each poem. Move them around to see how the book reads another way. Your Page keeps its own order until you change it there.", "noteQuestion": "Which poem opens, and which one closes?"}, {"id": "image-bank", "name": "Image Bank", "room": "fiction", "roomLine": "The Fiction Room", "num": 4, "deal": {"q": "How many to start with?", "opts": ["Three", "Five", "Seven"], "card": "Image"}, "line": "Things you noticed, kept until a poem wants them.", "does": "One note for each image, phrase or object you are collecting. Nothing here has to become a poem. It is where you look when you sit down with nothing.", "noteQuestion": null, "card": {"per": "per image", "title": "Image", "q": "What did you see, hear or touch?", "e": "An image card keeps one thing you noticed, in plain words, before it means anything.", "x": "A blue tarp over a woodpile, snapping in the wind."}, "step": "image"}, {"id": "comparable-books", "name": "Comparable Books", "room": "business", "roomLine": "The Business Desk", "num": 5, "deal": {"q": "How many books to start with?", "opts": ["Three", "Four", "Five"], "card": "Book"}, "line": "The books that sit beside yours on the shelf.", "does": "One note for each published book a reader of yours might also buy. Each says what that book does and what yours does differently. An agent or editor will ask.", "noteQuestion": null, "card": {"per": "per book", "title": "Book", "q": "What does it do, and what does yours do differently?", "e": "A book card sets one published book beside yours and names the difference.", "x": "Low Tide Towns tells one coast’s history through its harbor masters. Yours follows the people who mended the nets."}, "step": "book"}, {"id": "stakeholder-map", "name": "Stakeholder Map", "room": "business", "roomLine": "The Business Desk", "num": 6, "deal": {"q": "How many people decide or influence this?", "opts": ["Three", "Four", "Five"], "card": "Stakeholder"}, "line": "Who decides, who influences, and what each needs to hear.", "does": "One note for each person whose yes you need or whose opinion carries. It makes you work out what each one needs to hear, and who they would believe it from.", "noteQuestion": null, "card": {"per": "per person", "title": "Stakeholder", "q": "What do they need to hear, and from whom?", "e": "A stakeholder card names what one person needs to hear before they say yes, and who should say it.", "x": "The head nurse needs to hear that weekend cover is funded. She needs to hear it from the finance lead, not from you."}, "step": "stakeholder"}];
// SUPERSEDED (PRESETS-B, Dec 26: Fable, 4:40 pm: the words outside the lexicon are curly too). As it stood:
//> const SHEET = [{"id": "source-map", "name": "Source Map", "room": "newsroom", "roomLine": "The Newsroom", "num": 1, "deal": {"q": "How many sources to start with?", "opts": ["Three", "Four", "Five"], "card": "Source"}, "line": "Who told you what, and who can back it up.", "does": "One card for each source. It shows where every claim comes from and which sources stand alone. A claim with one source and nobody to confirm it is easy to spot.", "noteQuestion": null, "card": {"per": "per source", "title": "Source", "q": "How do they know what they know, and who can confirm it?", "e": "A source card records how one person or document knows what it tells you, and who else can back it up.", "x": "The deputy clerk typed the minutes herself. The mayor's diary can confirm the meeting took place."}, "step": "source"}, {"id": "fact-check-ledger", "name": "Fact-Check Ledger", "room": "newsroom", "roomLine": "The Newsroom", "num": 2, "deal": {"q": "How many claims to start with?", "opts": ["Three", "Five", "Seven"], "card": "Claim"}, "line": "Every claim in the piece, and what proves it.", "does": "One card for each thing the piece says is true. You go through them one at a time before it runs, and mark each finished when its proof is in hand.", "noteQuestion": null, "card": {"per": "per claim", "title": "Claim", "q": "What is the claim, and what proves it?", "e": "A claim card holds one statement from the piece beside the evidence that stands behind it.", "x": "The land sold for a third of its valuation. Proof: the 2019 valuation, page 4, and the signed deed."}, "step": "claim"}, {"id": "collection-order", "name": "Collection Order", "room": "fiction", "roomLine": "The Fiction Room", "num": 3, "deal": null, "dealRaw": "From My Pages' own. Nothing new.", "line": "Your poems laid out, so you can try a different order.", "does": "One card for each poem. Move them around to see how the book reads another way. Your Page keeps its own order until you change it there.", "noteQuestion": "Which poem opens, and which one closes?"}, {"id": "image-bank", "name": "Image Bank", "room": "fiction", "roomLine": "The Fiction Room", "num": 4, "deal": {"q": "How many to start with?", "opts": ["Three", "Five", "Seven"], "card": "Image"}, "line": "Things you noticed, kept until a poem wants them.", "does": "One card for each image, phrase or object you are collecting. Nothing here has to become a poem. It is where you look when you sit down with nothing.", "noteQuestion": null, "card": {"per": "per image", "title": "Image", "q": "What did you see, hear or touch?", "e": "An image card keeps one thing you noticed, in plain words, before it means anything.", "x": "A blue tarp over a woodpile, snapping in the wind."}, "step": "image"}, {"id": "comparable-books", "name": "Comparable Books", "room": "business", "roomLine": "The Business Desk", "num": 5, "deal": {"q": "How many books to start with?", "opts": ["Three", "Four", "Five"], "card": "Book"}, "line": "The books that sit beside yours on the shelf.", "does": "One card for each published book a reader of yours might also buy. Each says what that book does and what yours does differently. An agent or editor will ask.", "noteQuestion": null, "card": {"per": "per book", "title": "Book", "q": "What does it do, and what does yours do differently?", "e": "A book card sets one published book beside yours and names the difference.", "x": "Low Tide Towns tells one coast's history through its harbor masters. Yours follows the people who mended the nets."}, "step": "book"}, {"id": "stakeholder-map", "name": "Stakeholder Map", "room": "business", "roomLine": "The Business Desk", "num": 6, "deal": {"q": "How many people decide or influence this?", "opts": ["Three", "Four", "Five"], "card": "Stakeholder"}, "line": "Who decides, who influences, and what each needs to hear.", "does": "One card for each person whose yes you need or whose opinion carries. It makes you work out what each one needs to hear, and who they would believe it from.", "noteQuestion": null, "card": {"per": "per person", "title": "Stakeholder", "q": "What do they need to hear, and from whom?", "e": "A stakeholder card names what one person needs to hear before they say yes, and who should say it.", "x": "The head nurse needs to hear that weekend cover is funded. She needs to hear it from the finance lead, not from you."}, "step": "stakeholder"}];
const SEARCH = {"source-map": ["sources", "sourcing", "who knows what", "contacts"], "fact-check-ledger": ["fact check", "claims", "verification", "checking"], "collection-order": ["order of poems", "running order", "arranging", "sequence"], "image-bank": ["images", "observations", "noticing", "collecting"], "comparable-books": ["comps", "comp titles", "similar books", "competing titles"], "stakeholder-map": ["stakeholders", "decision makers", "who decides", "influence"]};
const FAMILY_OF = {"source-map": "journalism", "fact-check-ledger": "journalism", "collection-order": "poetry", "image-bank": "poetry", "comparable-books": "nonfiction", "stakeholder-map": "business"};
const FIRST22 = ["three-act", "worldbuilding", "feature-screenplay", "thesis", "grant", "feature-story", "character-study", "hero-journey", "story-circle", "scene-sequel", "argument-essay", "research-paper", "business-proposal", "from-my-pages", "relationship-map", "timeline", "literature-map", "narrow-my-question", "pitch-story", "logic-model", "interview-notes", "memory-map"];
const GROUP_OF_ROOM = { fiction: 'FICTION', business: 'BUSINESS', newsroom: 'NEWSROOM' };
const COUNT_WORD = { Three: 3, Four: 4, Five: 5, Seven: 7 };
const pascal = (id) => id.split('-').map((w) => w[0].toUpperCase() + w.slice(1)).join('');

let nonce = 0;
async function load(over = {}) {
  nonce += 1;
  const lines = [
    `export const __n = ${nonce};`,
    "export { deskTerm } from './store/deskLexicon';",
    "export { DECKS } from './decks/library';",
    "export { materializeDeck } from './decks/engine';",
    "export { DECK_CONTENT } from './decks/content';",
    "export { FORMS_GROUPS, coverTermKey } from './decks/formCounts';",
    "export { DECK_SEARCH } from './reorg/searchWords';",
    "export { familyOf } from './reorg/doors/doorData';",
  ];
  const res = await build({
    stdin: { contents: lines.join('\n'), resolveDir: SRC, loader: 'ts' },
    bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent', nodePaths: [path.join(DESKTOP, 'node_modules')],
    external: ['@fontsource/*', '@fontsource-variable/*'],
    plugins: [{ name: 'ov', setup(b) { b.onLoad({ filter: /\.ts$/ }, (args) => {
      const rel = path.relative(SRC, args.path).split('\\').join('/');
      const text = noCR(bundleText(SRC, rel));
      return { contents: over[rel] ? over[rel](text) : text, loader: 'ts' };
    }); } }],
  });
  const map = new Map();
  globalThis.CustomEvent = class { constructor(type, init) { this.type = type; this.detail = init && init.detail; } };
  globalThis.window = { addEventListener() {}, removeEventListener() {}, dispatchEvent() { return true; }, matchMedia: () => ({ matches: false }) };
  globalThis.document = { visibilityState: 'visible', addEventListener() {}, removeEventListener() {}, querySelectorAll: () => [], documentElement: { getAttribute: () => null } };
  globalThis.location = { protocol: 'https:', origin: 'https://app.test', href: 'https://app.test/#/' };
  Object.defineProperty(globalThis, 'navigator', { value: { userAgent: 'Mozilla/5.0 Chrome/128' }, configurable: true, writable: true });
  globalThis.localStorage = { getItem: (k) => (map.has(k) ? map.get(k) : null), setItem: (k, v) => { map.set(k, String(v)); }, removeItem: (k) => { map.delete(k); }, clear: () => map.clear() };
  return await import('data:text/javascript;base64,' + Buffer.from(res.outputFiles[0].text).toString('base64'));
}
async function tryLoad(over) { try { return { M: await load(over) }; } catch (e) { return { err: String((e && e.message) || e).split('\n')[0].slice(0, 220) }; } }

const combos = (deck) => deck.questions.reduce((acc, q) => acc.flatMap((a) => q.options.map((o) => ({ ...a, [q.id]: o.id }))), [{}]);
const rectsOverlap = (a, b) => a.x < b.x + b.w - 1e-9 && b.x < a.x + a.w - 1e-9 && a.y < b.y + b.h - 1e-9 && b.y < a.y + a.h - 1e-9;
const PAGES = ['pg-a', 'pg-b', 'pg-c', 'pg-d', 'pg-e'];

function suite(M) {
  const r = {};
  const keep = (k, pass, detail = '') => { r[k] = { pass: !!pass, detail: String(detail).slice(0, 300) }; };
  const decks = M.DECKS;
  const byId = Object.fromEntries(decks.map((d) => [d.id, d]));
  const T = (k) => M.deskTerm(k);
  const dealt = (id, answers) => M.materializeDeck(byId[id], answers, []);
  const cards = (id, answers) => dealt(id, answers).boxes.filter((b) => b.kind === 'text');
  const counting = SHEET.filter((d) => d.deal);

  // REG
  {
    const missing = SHEET.filter((d) => !byId[d.id]).map((d) => d.id);
    const wrongRoom = SHEET.filter((d) => byId[d.id] && byId[d.id].room !== d.room).map((d) => d.id);
    const names = SHEET.filter((d) => byId[d.id] && T(byId[d.id].nameTerm) !== d.name).map((d) => d.id);
    const first = same(decks.slice(0, 22).map((d) => d.id), FIRST22);
    keep('REG', decks.length === 28 && first && missing.length === 0 && wrongRoom.length === 0 && names.length === 0 && new Set(decks.map((d) => d.id)).size === 28, JSON.stringify({ n: decks.length, first, missing, wrongRoom, names }));
  }

  // DEAL
  const dealBad = [];
  for (const d of counting) {
    const deck = byId[d.id]; if (!deck) { dealBad.push(d.id + ' missing'); continue; }
    const q = deck.questions[0];
    if (deck.questions.length !== 1 || T(q.promptTerm) !== d.deal.q || !same(q.options.map((o) => T(o.labelTerm)), d.deal.opts)) dealBad.push(d.id + ' question');
    for (const a of combos(deck)) {
      const n = COUNT_WORD[T(q.options.find((o) => o.id === a[q.id]).labelTerm)];
      const got = cards(d.id, a).map((b) => [b.deckStep && b.deckStep.step, b.text.split('\n')[0]]);
      const want = Array.from({ length: n }, (_, i) => [d.step, `${d.card.title} (${i + 1})`]);
      if (!same(got, want)) dealBad.push(`${d.id} ${JSON.stringify(a)}: ${JSON.stringify(got).slice(0, 120)}`);
    }
  }
  {
    const co = byId['collection-order'], fm = byId['from-my-pages'];
    if (!co || !fm) dealBad.push('collection-order missing');
    else {
      const qs = co.questions;
      if (qs.length !== 1 || qs[0].kind !== 'pages' || qs[0].promptTerm !== fm.questions[0].promptTerm) dealBad.push('collection-order question is not From My Pages\' own');
      for (const pick of [[], PAGES.slice(0, 1), PAGES.slice(0, 3), [PAGES[3], PAGES[1], PAGES[4]]]) {
        const a = { pages: pick.join(',') };
        const mine = dealt('collection-order', a).boxes.filter((b) => b.kind === 'text'), theirs = dealt('from-my-pages', a).boxes.filter((b) => b.kind === 'text');
        const placed = (b) => [b.x, b.y, b.w, b.h];
        if (mine.length !== pick.length || !same(mine.map(placed), theirs.map(placed)) || mine.some((b) => b.deckStep || b.prompt)) dealBad.push('collection-order ' + JSON.stringify(pick) + ' ' + mine.length);
      }
    }
  }
  keep('DEAL', dealBad.length === 0, dealBad.slice(0, 3).join(' | '));

  // WORDS
  {
    const bad = [];
    for (const d of counting) {
      if (!byId[d.id]) { bad.push(d.id + ' missing'); continue; }
      const c = M.DECK_CONTENT[d.id] && M.DECK_CONTENT[d.id][d.step];
      if (!c || c.q !== d.card.q || c.e !== d.card.e || c.x !== d.card.x) bad.push(`${d.id}.${d.step}`);
      for (const a of combos(byId[d.id])) for (const b of cards(d.id, a)) {
        const nl = b.text.indexOf('\n'); const body = nl < 0 ? '' : b.text.slice(nl + 1);
        if (body !== '' || b.prompt !== d.card.q || b.deckStep.deck !== d.id) bad.push(`${d.id} dealt ${b.text.split('\n')[0]}`);
      }
    }
    // Collection Order: the poet's rule, no question on a poem's card
    for (const b of byId['collection-order'] ? cards('collection-order', { pages: PAGES.slice(0, 3).join(',') }) : []) if (b.prompt || (b.text.indexOf('\n') >= 0 && b.text.slice(b.text.indexOf('\n') + 1) !== '')) bad.push('collection-order card carries words ' + JSON.stringify(b.prompt));
    const co = M.DECK_CONTENT['collection-order'];
    if (co && Object.values(co).some((s) => s.q)) bad.push('collection-order content holds a question');
    keep('WORDS', bad.length === 0 && !!byId['collection-order'], bad.slice(0, 4).join(' | '));
  }

  // PAGE
  {
    const bad = [];
    for (const d of SHEET) if (byId[d.id]) for (const a of d.deal ? combos(byId[d.id]) : [{ pages: PAGES.join(',') }]) {
      const cs = cards(d.id, a);
      for (let i = 0; i < cs.length; i++) {
        if (cs[i].x < 0 || cs[i].x + cs[i].w > 1 + 1e-9 || cs[i].w <= 0) bad.push(`${d.id} ${JSON.stringify(a)} #${i} outside the page`);
        for (let j = i + 1; j < cs.length; j++) if (rectsOverlap(cs[i], cs[j])) bad.push(`${d.id} ${JSON.stringify(a)} #${i}/#${j} overlap`);
      }
    }
    keep('PAGE', bad.length === 0 && SHEET.every((d) => byId[d.id]), bad.slice(0, 3).join(' | '));
  }

  // FORMS
  {
    const g = M.FORMS_GROUPS || [];
    const all = g.flatMap((x) => x.decks);
    const bad = [];
    for (const d of SHEET) {
      const grp = g.find((x) => x.decks.includes(d.id));
      if (all.filter((id) => id === d.id).length !== 1 || !grp || grp.group !== GROUP_OF_ROOM[d.room] || grp.room !== d.room) bad.push(d.id + ' not listed once in its room');
      if (T(M.coverTermKey(d.id)) !== d.line) bad.push(d.id + ' cover');
      const nk = 'deckNote' + pascal(d.id);
      if (T(nk + 'Line') !== d.line || T(nk + 'Does') !== d.does) bad.push(d.id + ' note');
      if (d.noteQuestion && T(nk + 'Question') !== d.noteQuestion) bad.push(d.id + ' note question');
    }
    keep('FORMS', bad.length === 0 && new Set(all).size === all.length && all.length === decks.length, bad.slice(0, 4).join(' | ') + ' ' + all.length);
  }

  // SEARCH
  {
    const bad = [];
    for (const d of SHEET) {
      const got = M.DECK_SEARCH[d.id], want = SEARCH[d.id];
      if (!same(got, want)) bad.push({ id: d.id, got, want });
      else if (got.some((w) => w !== w.toLowerCase() || !w.trim() || w === d.name.toLowerCase()) || new Set(got).size !== got.length) bad.push({ id: d.id, rule: got });
    }
    keep('SEARCH', bad.length === 0, JSON.stringify(bad.slice(0, 2)));
  }

  // FAMILY
  {
    const bad = SHEET.filter((d) => M.familyOf('deck', d.id) !== FAMILY_OF[d.id]).map((d) => [d.id, M.familyOf('deck', d.id)]);
    keep('FAMILY', bad.length === 0, JSON.stringify(bad.slice(0, 4)));
  }

  // NEVER
  {
    const co = byId['collection-order'];
    const bad = [];
    if (!co) bad.push('missing');
    else for (const pick of [PAGES.slice(0, 3), [PAGES[3], PAGES[1], PAGES[4], PAGES[0]]]) {
      const deal = dealt('collection-order', { pages: pick.join(',') });
      const kinds = [...new Set(deal.boxes.map((b) => b.kind))];
      const grafted = deal.grafts.map((g) => g.entryId);
      const ids = deal.boxes.filter((b) => b.kind === 'text').map((b) => b.id);
      if (!same(kinds, ['text']) || !same(grafted, pick) || !same(deal.grafts.map((g) => g.boxId), ids)) bad.push(JSON.stringify({ pick, kinds, grafted }));
      if (!same(Object.keys(deal).sort(), Object.keys(dealt('from-my-pages', { pages: pick.join(',') })).sort())) bad.push("the deal carries something From My Pages' does not: " + Object.keys(deal).join());
    }
    keep('NEVER', bad.length === 0, bad.slice(0, 2).join(' | '));
  }
  return r;
}

const MUTANTS = [
  ['a deck is left out of the registry', 'REG', 'decks/library/index.ts', (t) => t.replace('  sourceMapDeck,\n', () => '')],
  ['the Image Bank sits in The Academy', 'REG', 'decks/library/imageBank.ts', (t) => t.replace("room: 'fiction'", () => "room: 'academy'")],
  ['a dealt Claim is not numbered', 'DEAL', 'decks/library/factCheckLedger.ts', (t) => t.replace('`${TITLE} (${i + 1})`', () => '`${TITLE}`')],
  ['the Stakeholder Map deals one too many', 'DEAL', 'decks/library/stakeholderMap.ts', (t) => t.replace("if (answers.count === 'five') return 5;", () => "if (answers.count === 'five') return 6;")],
  ['Collection Order deals its cards in a different order', 'NEVER', 'decks/library/collectionOrder.ts', (t) => t.replace('ids.map((id, i)', () => 'ids.slice().reverse().map((id, i)')],
  ['a deal question is reworded', 'DEAL', 'store/deskLexicon.ts', (t) => t.replace('How many sources to start with?', () => 'How many?')],
  ['a deck\'s question is reworded', 'WORDS', 'decks/content.ts', (t) => t.replace('What is the claim, and what proves it?', () => 'What is the claim?')],
  ['a deck\'s example is cut', 'WORDS', 'decks/content.ts', (t) => t.replace(' Proof: the 2019 valuation, page 4, and the signed deed.', () => '')],
  ['a poem\'s card is given a question', 'WORDS', 'decks/library/collectionOrder.ts', (t) => t.replace("title: titleOf(id), body: '',", () => "...guidedStep('fact-check-ledger', 'claim', titleOf(id)),").replace("import { titleOf }", () => "import { guidedStep } from '../guided';\nimport { titleOf }")],
  ['the cards of a row all sit in the first column', 'PAGE', 'decks/library/rowSlots.ts', (t) => t.replace('x: colX(i, n, marginX, gap)', () => 'x: colX(0, n, marginX, gap)')],
  ['the Source Map is missing from the Forms list', 'FORMS', 'decks/formCounts.ts', (t) => t.replace("'source-map'", () => "'xsource-map'")],
  ['a cover line is not the deck\'s own line', 'FORMS', 'store/deskLexicon.ts', (t) => t.replace('helpCoverImageBank: ', () => "helpCoverImageBank: 'x' + ")],
  ['the Collection Order note loses its question', 'FORMS', 'store/deskLexicon.ts', (t) => t.replace('Which poem opens, and which one closes?', () => 'Which poem opens?')],
  ['a search word is changed', 'SEARCH', 'reorg/searchWords.ts', (t) => t.replace('"who knows what"', () => '"who knows"')],
  ['a deck is left out of the families', 'FAMILY', 'reorg/doors/doorData.ts', (t) => t.replace("'stakeholder-map': 'business'", () => '')],
  ['Collection Order grafts a card to another page than the one it shows', 'NEVER', 'decks/library/collectionOrder.ts', (t) => t.replace('graftTo: id,', () => 'graftTo: ids[0],')],
];

const results = [];
const ok = (name, pass, detail = '') => results.push({ name, pass: !!pass, detail });
const base = await tryLoad({});
if (base.err) { ok('(premise) the real decks bundle', false, base.err); }
else {
  const S = suite(base.M);
  for (const k of ['REG', 'DEAL', 'WORDS', 'PAGE', 'FORMS', 'SEARCH', 'FAMILY', 'NEVER']) ok(`${k} on the real deck library / content table / Forms list / search words / lexicon`, S[k].pass, S[k].detail);
  for (const [name, key, file, fn] of MUTANTS) {
    let orig = ''; try { orig = noCR(bundleText(SRC, file)); } catch { /* the file is not there yet */ }
    const text = orig ? fn(orig) : orig;
    const landed = text !== orig;
    const m = landed ? await tryLoad({ [file]: fn }) : { err: 'did not land' };
    const red = !m.err && !suite(m.M)[key].pass;
    ok(`MUT ${name}: it LANDED and ${key} goes RED`, landed && (red || !!m.err), JSON.stringify({ landed, err: m.err || null }));
  }
}
let failed = 0;
for (const x of results) { if (!x.pass) failed += 1; console.log(`${x.pass ? 'PASS' : 'FAIL'}  ${x.name}${x.pass ? '' : '  -- ' + x.detail}`); }
console.log(`REORG-WAVE2-DECKS-UNIT VERIFY: ${failed ? `FAIL - ${failed}/${results.length} failed` : `PASS (${results.length} checks)`}`);
process.exit(failed ? 1 : 0);
