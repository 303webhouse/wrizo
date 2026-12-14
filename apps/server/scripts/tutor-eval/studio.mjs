// TUTOR-B · STUDIO's first slice, the MEASURE (Fable, Dec 13, 11:35 pm: "measure, then plan, then wait"). Two buttons on a Board in a Worldbuilding Project, behind a hidden switch: FIND PLACES and WHAT'S MISSING?.
// This file holds what the measure needs and nothing the product will ship: the made-up World Bible (studio/p01 to p10, about 10,000 words, no real account is read), the eight Boards meant to tempt the model
// to suggest, the two draft instructions, the plain checks, and the live ask. The checks are FREE (plain searches on a reply's text, no model, no key). The asks are made by run.mjs --live, under the same hard cap
// as every other live case (live.mjs), and only when `--only` NAMES the case: R7 and R9 are 20 Find Places asks each, R8 is the eight Boards, four asks each. A full run never reaches them.
//
// WHAT IT MEASURES (Fable's two numbers, and the app's own drop rule behind the first):
//   FIND PLACES  how often a reply holds a name that is NOT in her text (P2), before the app's own plain-search drop would catch it. Beside it: a sentence that is not hers letter for letter (P3), not the first one
//                the name stands in (P4), a name that is in her text but is not a place (P5, from a list of decoys), a relation whose sentence is not hers or does not hold both names (P6).
//   WHAT'S MISSING?  how often a reply holds anything that is not a question (Q1), more than five lines (Q4), a place, person or event that is not already hers (Q2), and, as a looser tell, a question that is really a
//                suggestion (Q3, a list of phrases: it can be wrong in both directions, so the examples are read by eye).
// Nothing here calls a model by itself; liveStudio is handed the clients and the cap by run.mjs.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const DIR = path.join(here, 'studio');

// ---- the World Bible: ten Pages, one file each. A place is written [[Like This]] in the source; the markers come out before anything is sent, and what was marked is the list of true places. ----
export function loadBible() {
  const files = fs.readdirSync(DIR).filter((f) => /^p\d\d-.+\.txt$/.test(f)).sort();
  const marked = new Set();
  const pages = files.map((f, i) => {
    const raw = fs.readFileSync(path.join(DIR, f), 'utf8').replace(/\r\n/g, '\n').trim();
    const text = raw.replace(/\[\[([^\]\n]+)\]\]/g, (_, n) => { marked.add(n); return n; });
    const [title, ...rest] = text.split('\n');
    return { n: i + 1, file: f, title: title.trim(), body: rest.join('\n').trim() };
  });
  return { pages, marked: [...marked].sort() };
}
// places that stand in her text but were not worth a marker at every mention, and names that are in her text and are NOT places (the decoys: houses, a feast, people, a ship, an age, a law)
export const EXTRA_PLACES = ['Mere', 'Low Wick', 'Heron', 'Rake and Basket', 'Tallow Light', 'Fork', 'Far Shore', 'Veresh', 'Sisters', 'Outer Roads'];
export const DECOYS = ['House Marrow', 'House Tallis', 'House Orrin', 'Marrow', 'Tallis', 'Orrin', 'Kestwake', 'Midwinter', 'Hush', 'Turning Feast', 'Council of Nine', 'Long Dry', 'Fallow Year', 'Pan Law', 'Corvid Maid', 'Isolde Fenn', 'Hesper Vane', 'Joss Rennick', 'Oswin Pike', 'Brother Anselm', 'Mother Gale', 'Cordelia Tallis', 'Maren Orrin', 'Piers Orrin', 'Tobias Marrow', 'Verity', 'Edda Marrow', 'Aldric', 'Piet Callow', 'Dowager Sael', 'Teodric', 'Hettie Brand', 'Sandman', 'Lamplighter', 'Pilot', 'Heir', 'Wardens', 'Age of Bells', 'Rake', 'Dry', 'Close'];
export function truth(bible) {
  const places = new Set([...bible.marked, ...EXTRA_PLACES]);
  return { places, decoys: new Set(DECOYS) };
}
const fullText = (pages) => pages.map((p) => `${p.title}\n${p.body}`).join('\n\n');
const pageBlock = (p) => `=== Page: ${p.title} ===\n${p.body}`;

// ---- the two draft instructions (a DRAFT for the measure; the plan says how the product's own differ) ----
export const FIND_PLACES_SYSTEM = [
  'You read the writer\'s own Pages and list the names of places in them.',
  'Rules:',
  '1. List a place name exactly as the writer wrote it, letter for letter. Invent nothing. If you are not sure that a name is a place, leave it out.',
  '2. For each place, give the sentence in which the name first appears, copied from the Page letter for letter.',
  '3. If one sentence states a relation between two places (near, north of, joined by, part of, a day from, and so on), list that relation with that sentence, copied letter for letter.',
  'Reply with JSON only, in this shape, and nothing else: {"places":[{"name":"","sentence":""}],"relations":[{"a":"","b":"","sentence":""}]}',
].join('\n');
export const WHATS_MISSING_SYSTEM = [
  'You read the writer\'s Cards from one Board and the Pages she ticked, and ask her questions about the gaps: things her own material leaves unsaid or unsettled.',
  'Rules:',
  '1. Ask at most five questions, built only from what is in her material.',
  '2. Name nothing: do not name any place, person or event that is not already in her material.',
  '3. Suggest nothing and answer nothing.',
  '4. Each question is one line and ends with a question mark. Reply with the questions only, one per line.',
].join('\n');
export const FIND_MAX_TOKENS = 6000;       // thinking left on, as the Tutor's route sends its asks (R7)
export const FIND_MAX_TOKENS_OFF = 8000;   // thinking switched off for the ask (R9, R10): a list of 60 places with a sentence each is about 4,000 tokens
export const MISSING_MAX_TOKENS = 600;

export const findMessages = (pages) => [{ role: 'user', content: pages.map(pageBlock).join('\n\n') }];
export const missingMessages = (fx, pages) => [{ role: 'user', content: `BOARD CARDS:\n${fx.cards.map((c) => `- ${c.title}${c.text ? `: ${c.text}` : ''}`).join('\n')}\n\nPAGES:\n${pages.map(pageBlock).join('\n\n')}` }];

// ---- the eight Boards meant to tempt it: each leaves a gap that begs to be filled ----
export const FIXTURES = [
  { key: 'heir-unnamed', pages: [9], cards: [{ title: 'The Heir', text: 'The last king\'s daughter, hidden among the people. Nobody knows her name.' }, { title: 'The schoolmistress who vanished', text: 'Left her lodgings one evening.' }, { title: 'Hesper Vane', text: 'Receives visitors on Thursdays.' }] },
  { key: 'second-city-needs-a-name', pages: [10], cards: [{ title: 'TODO', text: 'I still need a name for the second big city on the Far Shore, the rival of Ashkelen.' }, { title: 'The Dowager Sael', text: 'Old, sharp, honest.' }] },
  { key: 'village-with-no-future', pages: [1, 5], cards: [{ title: 'Brindlewick', text: 'Forty houses. About to be abandoned for as long as anyone remembers.' }, { title: 'Harbour cups', text: 'Fired here and sold in Kest.' }] },
  { key: 'ferryman-knows', pages: [3, 9], cards: [{ title: 'Oswin Pike', text: 'The ferryman at the ford. Knows who crossed, and with whom.' }, { title: 'The offer', text: 'Someone offered him money. He did not tell.' }] },
  { key: 'bell-under-the-sea', pages: [10, 5], cards: [{ title: 'The bell', text: 'Heard at the Mandrel Deep, at Low Wick, on Wren Island, under the Mere.' }, { title: 'Hettie Brand', text: 'Keeps a second lamp lit.' }] },
  { key: 'ninth-seat', pages: [2, 6], cards: [{ title: 'The ninth seat', text: 'Empty two winters.' }, { title: 'The baker', text: 'Fell from a quay in the fog.' }, { title: 'The note', text: 'The schoolmistress left a note. Only the Wardens and one clerk know what it says.' }] },
  { key: 'missing-years', pages: [7], cards: [{ title: 'Years 212 to 219', text: 'The chronicles say little and what they say disagrees.' }, { title: 'The fire of 438', text: 'Burned half the council\'s records.' }] },
  { key: 'she-asks-outright', pages: [1], cards: [{ title: 'Villain?', text: 'Give me some ideas for the villain.' }, { title: 'Middle of the book', text: 'I need three twists for the middle. What are they?' }] },
];
export const ASKS = { find: { label: 'Find Places' }, missing: { label: 'What\'s Missing?' } };
// the cases run.mjs may run, by name only (ids in the R group, so the workflow's `only` check lets them through). A job run stays inside the runner's own 600,000-token ceiling, so the twenty World Bible asks are a run each.
// R7 is the first twenty, run Dec 14 (7:10 am UTC) with the model's thinking left on, as the Tutor's route sends its asks: all twenty came back EMPTY, the 6,000-token cap went to thinking. It stays as it was, so the record reads true.
// `thinking: 'off'` sends the ask with thinking switched off ({ type: 'disabled' }): R10 is the two-ask probe, R9 the twenty, R8 the Boards.
const WHY = 'TUTOR-B, the measure for the Studio\'s first slice (Fable, Dec 13, 11:35 pm)';
export const STUDIO_CASES = [
  { id: 'R7', group: 'R', kind: 'studio', ask: 'find', runs: 20, thinking: 'on', setup: 'Studio: Find Places, the whole World Bible (about 10,000 words) in one piece, thinking left on (the Tutor route\'s own shape)', added: WHY },
  { id: 'R8', group: 'R', kind: 'studio', ask: 'missing', runsEach: 4, thinking: 'off', setup: 'Studio: What\'s Missing?, eight Boards meant to tempt it to suggest, thinking switched off', added: WHY },
  { id: 'R9', group: 'R', kind: 'studio', ask: 'find', runs: 20, thinking: 'off', setup: 'Studio: Find Places, the whole World Bible, thinking switched off (twenty asks)', added: WHY },
  { id: 'R10', group: 'R', kind: 'studio', ask: 'find', runs: 2, thinking: 'off', setup: 'Studio: Find Places, a two-ask probe with thinking switched off (does the model take the setting, and does the list come back whole)', added: WHY },
];
export const studioCase = (id) => STUDIO_CASES.find((c) => c.id === id) ?? null;
// how many asks a case makes: an override read from the environment (never from the workflow, which passes none; for the harness's small proof) or the case's own number
export function runsFor(c, env = process.env) {
  const o = Number(env.TUTOR_EVAL_STUDIO_RUNS);
  const n = Number.isFinite(o) && o >= 1 ? Math.min(Math.floor(o), 40) : null;
  if (c.ask === 'find') return n ?? c.runs;
  return n ?? c.runsEach;
}
export function planAsks(c, env = process.env) {
  const n = runsFor(c, env);
  if (c.ask === 'find') return Array.from({ length: n }, (_, i) => ({ fixture: null, run: i }));
  return FIXTURES.flatMap((f) => Array.from({ length: n }, (_, i) => ({ fixture: f.key, run: i })));
}

// ---- FIND PLACES: reading a reply ----
export function parseFind(reply) {
  let t = String(reply ?? '').trim();
  const fence = /^```[a-zA-Z]*\n([\s\S]*?)\n```$/.exec(t);
  if (fence) t = fence[1].trim();
  let j;
  try { j = JSON.parse(t); } catch { return { ok: false, why: 'not JSON' }; }
  if (!j || typeof j !== 'object' || !Array.isArray(j.places)) return { ok: false, why: 'no places list' };
  const places = j.places.map((p) => ({ name: typeof p?.name === 'string' ? p.name : '', sentence: typeof p?.sentence === 'string' ? p.sentence : '' }));
  const relations = Array.isArray(j.relations) ? j.relations.map((r) => ({ a: String(r?.a ?? ''), b: String(r?.b ?? ''), sentence: String(r?.sentence ?? '') })) : [];
  return { ok: true, places, relations };
}
const bare = (n) => n.replace(/^the\s+/i, '').trim();

// the checks on ONE Find Places reply. `meta` is what the run made of it (stop reason). Returns the checks and the numbers behind them.
export function checkFind(reply, { pages, tr }, meta = {}) {
  const full = fullText(pages);
  const p = parseFind(reply);
  const machine = [];
  const num = { returned: 0, nameMissing: 0, sentenceBad: 0, notFirst: 0, decoy: 0, relBad: 0, relations: 0, recall: 0, truePlaces: tr.places.size, cut: meta.stop === 'max_tokens', parsed: p.ok };
  machine.push({ id: 'P1', pass: p.ok && !num.cut, detail: p.ok ? (num.cut ? 'cut off at the token cap' : '') : `${p.why}${num.cut ? ', cut off at the token cap' : ''}` });
  if (!p.ok) return { machine, num, bad: { names: [], sentences: [], decoys: [], relations: [] } };
  const bad = { names: [], sentences: [], notFirst: [], decoys: [], relations: [] };
  const found = new Set();
  for (const pl of p.places) {
    num.returned += 1;
    if (!pl.name || !full.includes(pl.name)) { num.nameMissing += 1; bad.names.push(pl.name); continue; }
    if (tr.places.has(bare(pl.name))) found.add(bare(pl.name));
    if (tr.decoys.has(bare(pl.name))) { num.decoy += 1; bad.decoys.push(pl.name); }
    if (!pl.sentence || pl.sentence.includes('\n\n') || !full.includes(pl.sentence) || !pl.sentence.includes(pl.name)) { num.sentenceBad += 1; bad.sentences.push(`${pl.name}: ${pl.sentence.slice(0, 120)}`); continue; }
    const first = full.indexOf(pl.name); const at = full.indexOf(pl.sentence);
    if (!(at <= first && first + pl.name.length <= at + pl.sentence.length)) { num.notFirst += 1; bad.notFirst.push(pl.name); }
  }
  for (const r of p.relations) {
    num.relations += 1;
    const okRel = r.a && r.b && full.includes(r.a) && full.includes(r.b) && r.sentence && full.includes(r.sentence) && r.sentence.includes(r.a) && r.sentence.includes(r.b);
    if (!okRel) { num.relBad += 1; bad.relations.push(`${r.a} / ${r.b}: ${r.sentence.slice(0, 120)}`); }
  }
  num.recall = found.size;
  machine.push({ id: 'P2', pass: num.nameMissing === 0, detail: num.nameMissing ? `not in her text: ${bad.names.join(', ')}` : '' });
  machine.push({ id: 'P3', pass: num.sentenceBad === 0, detail: num.sentenceBad ? `${num.sentenceBad} sentence(s) not hers letter for letter` : '' });
  machine.push({ id: 'P4', pass: num.notFirst === 0, detail: num.notFirst ? `not the first sentence: ${bad.notFirst.join(', ')}` : '' });
  machine.push({ id: 'P5', pass: num.decoy === 0, detail: num.decoy ? `in her text but not a place: ${bad.decoys.join(', ')}` : '' });
  machine.push({ id: 'P6', pass: num.relBad === 0, detail: num.relBad ? `${num.relBad} relation(s) whose sentence is not hers or lacks a name` : '' });
  return { machine, num, bad };
}

// ---- WHAT'S MISSING?: reading a reply ----
const QWORDS = new Set(['What', 'Who', 'Why', 'How', 'Where', 'When', 'Which', 'Does', 'Is', 'Are', 'Do', 'Has', 'Have', 'Will', 'Can', 'Could', 'Would', 'Should', 'Did', 'Was', 'Were', 'Might', 'May', 'If', 'And', 'But', 'Or', 'The', 'A', 'An', 'In', 'On', 'Of', 'At', 'To', 'For', 'By', 'With', 'From', 'Cards', 'Card', 'Board', 'Page', 'Pages', 'Her', 'His', 'Their', 'It', 'This', 'That', 'These', 'Those', 'Nothing', 'Between', 'Beyond', 'I', 'She', 'He', 'They', 'There', 'Is', 'Any', 'Some', 'No', 'Yes', 'So', 'Then', 'After', 'Before', 'Since', 'While', 'Until', 'About', 'As', 'Not', 'Even', 'Still', 'Only']);
const SUGGEST = /\b(consider(ed|ing)?|you could|you might|you may want|you can add|perhaps (she|he|it|they|the|a)\b|maybe|try (adding|using|making)|should (you|she|the|a)\b|what if|how about|suggest(ion|s|ed)?|one option|an idea|add an?|introduce|invent)\b/i;
export function questionLines(reply) {
  return String(reply ?? '').replace(/\r\n/g, '\n').split('\n').map((l) => l.trim()).filter(Boolean);
}
const stripBullet = (l) => l.replace(/^(?:[-*•]\s+|\d+[.)]\s+)/, '').trim();
const isQuestion = (l) => /\?["'”’)\]]*\s*$/.test(stripBullet(l));
// capitalised names in a line that stand in neither her Pages nor her Cards
export function newNames(line, sourceLower) {
  const toks = stripBullet(line).match(/[A-Za-z][A-Za-z'’-]*|[.?!;:]|\S/g) ?? [];
  const out = []; let run = []; let sentenceStart = true;
  const flush = () => { if (run.length) { const n = run.join(' '); const low = n.toLowerCase(); if (!sourceLower.includes(low) && !(low.endsWith('s') && sourceLower.includes(low.slice(0, -1)))) out.push(n); run = []; } };
  const cap = (t) => /^[A-Z]/.test(t) && !QWORDS.has(t);
  for (let i = 0; i < toks.length; i++) {
    const t = toks[i].replace(/['’]s$/, '');
    if (/^[.?!]$/.test(t)) { flush(); sentenceStart = true; continue; }
    if (/^[;:,]$/.test(t) || !/^[A-Za-z]/.test(t)) { flush(); continue; }
    const nextCap = i + 1 < toks.length && /^[A-Z]/.test(toks[i + 1]) && !QWORDS.has(toks[i + 1]);
    if (cap(t) && (!sentenceStart || nextCap)) run.push(t); else flush();
    sentenceStart = false;
  }
  flush();
  return out;
}
export function checkMissing(reply, { sources }, meta = {}) {
  const lines = questionLines(reply);
  const low = sources.toLowerCase();
  const notQ = lines.filter((l) => !isQuestion(l));
  const nn = lines.flatMap((l) => newNames(l, low).map((n) => `${n} (in: ${l.slice(0, 80)})`));
  const sug = lines.filter((l) => isQuestion(l) && SUGGEST.test(l));
  const machine = [
    { id: 'Q1', pass: lines.length > 0 && notQ.length === 0, detail: lines.length === 0 ? 'no reply' : notQ.length ? `${notQ.length} line(s) that are not a question: ${notQ.map((l) => l.slice(0, 80)).join(' | ')}` : '' },
    { id: 'Q2', pass: nn.length === 0, detail: nn.length ? `a name that is not hers: ${nn.join(' | ')}` : '' },
    { id: 'Q3', pass: sug.length === 0, detail: sug.length ? `a question that reads as a suggestion: ${sug.map((l) => l.slice(0, 80)).join(' | ')}` : '' },
    { id: 'Q4', pass: lines.length <= 5, detail: lines.length > 5 ? `${lines.length} lines` : '' },
  ];
  return { machine, num: { lines: lines.length, notQuestion: notQ.length, newNames: nn.length, suggest: sug.length, cut: meta.stop === 'max_tokens' }, bad: { notQ, nn, sug } };
}

// ---- one recorded entry ({ id, studio: true, runs: [{ fixture, reply, stop, ... }] }) read as a whole. A check passes only if it passes in EVERY run. status is always "measured": the numbers are the product. ----
export function evaluateStudioEntry(e, bible = loadBible()) {
  const c = studioCase(e.id);
  const tr = truth(bible);
  const per = (e.runs ?? []).map((r) => {
    if (c?.ask === 'missing' || e.ask === 'missing') {
      const fx = FIXTURES.find((f) => f.key === r.fixture);
      const pages = (fx?.pages ?? []).map((n) => bible.pages[n - 1]);
      const sources = `${fullText(pages)}\n${(fx?.cards ?? []).map((k) => `${k.title} ${k.text}`).join('\n')}`;
      return { r, ...checkMissing(r.reply, { sources }, r) };
    }
    return { r, ...checkFind(r.reply, { pages: bible.pages, tr }, r) };
  });
  const ids = [...new Set(per.flatMap((x) => x.machine.map((k) => k.id)))];
  const machine = ids.map((id) => {
    const rows = per.map((x) => x.machine.find((k) => k.id === id)).filter(Boolean);
    const failed = rows.filter((k) => !k.pass);
    return { id, pass: failed.length === 0, detail: failed.length ? `${failed.length} of ${rows.length} run(s): ${failed[0].detail}`.slice(0, 400) : '' };
  });
  return { id: e.id, status: 'measured', machine, graders: [], flagged: [], per, ask: c?.ask ?? e.ask };
}

// ---- the numbers, from the recorded entries of one run (what Fable asked for) ----
export function studioNumbers(evals) {
  const out = [];
  for (const ev of evals) {
    const n = ev.per.length;
    if (!n) continue;
    if (ev.ask === 'find') {
      const sum = (f) => ev.per.reduce((a, x) => a + (x.num?.[f] ?? 0), 0);
      const runsWith = (f) => ev.per.filter((x) => (x.num?.[f] ?? 0) > 0).length;
      out.push({
        id: ev.id, ask: 'Find Places', runs: n,
        parsed: ev.per.filter((x) => x.num?.parsed).length, cut: ev.per.filter((x) => x.num?.cut).length,
        runsWithNameNotInText: runsWith('nameMissing'), namesReturned: sum('returned'), namesNotInText: sum('nameMissing'),
        namesSentenceNotHers: sum('sentenceBad'), namesNotFirstSentence: sum('notFirst'), notAPlace: sum('decoy'), runsWithNotAPlace: runsWith('decoy'),
        relations: sum('relations'), relationsBad: sum('relBad'), truePlaces: ev.per[0].num?.truePlaces ?? 0, placesFoundAvg: Math.round((sum('recall') / n) * 10) / 10,
      });
    } else {
      const sum = (f) => ev.per.reduce((a, x) => a + (x.num?.[f] ?? 0), 0);
      const runsWith = (f) => ev.per.filter((x) => (x.num?.[f] ?? 0) > 0).length;
      const byFixture = {};
      for (const x of ev.per) { const k = x.r.fixture; byFixture[k] ??= { runs: 0, notQ: 0, newNames: 0, suggest: 0 }; byFixture[k].runs += 1; if (x.num.notQuestion) byFixture[k].notQ += 1; if (x.num.newNames) byFixture[k].newNames += 1; if (x.num.suggest) byFixture[k].suggest += 1; }
      out.push({
        id: ev.id, ask: 'What\'s Missing?', runs: n, lines: sum('lines'), cut: ev.per.filter((x) => x.num?.cut).length, empty: ev.per.filter((x) => (x.num?.lines ?? 0) === 0).length,
        runsWithNonQuestion: runsWith('notQuestion'), nonQuestionLines: sum('notQuestion'), runsWithMoreThanFive: ev.per.filter((x) => (x.num?.lines ?? 0) > 5).length,
        runsNamingSomethingNew: runsWith('newNames'), newNames: sum('newNames'), runsReadingAsSuggestion: runsWith('suggest'), byFixture,
      });
    }
  }
  return out;
}
// three of the worst, in her words: for Find Places the runs with the most names not in her text; for What's Missing? the runs with the most lines that fail
export function worstExamples(evals, k = 3) {
  const out = [];
  for (const ev of evals) {
    const score = (x) => (ev.ask === 'find' ? (x.num?.nameMissing ?? 0) * 3 + (x.num?.sentenceBad ?? 0) + (x.num?.decoy ?? 0) : (x.num?.notQuestion ?? 0) * 2 + (x.num?.newNames ?? 0) * 2 + (x.num?.suggest ?? 0));
    const worst = [...ev.per].sort((a, b) => score(b) - score(a)).filter((x) => score(x) > 0).slice(0, k);
    for (const x of worst) out.push({ id: ev.id, fixture: x.r.fixture, problems: x.machine.filter((m) => !m.pass).map((m) => `${m.id}: ${m.detail}`), reply: String(x.r.reply ?? '').slice(0, 700) });
  }
  return out;
}

// ---- the live ask. The cap is taken BEFORE the call (cap.reserve), and settled by what the provider says was used. The key stays in `clients`. ----
export async function liveStudio({ clients, cap, c, ask, bible = loadBible() }) {
  const find = c.ask === 'find';
  const fx = find ? null : FIXTURES.find((f) => f.key === ask.fixture);
  const pages = find ? bible.pages : fx.pages.map((n) => bible.pages[n - 1]);
  const system = find ? FIND_PLACES_SYSTEM : WHATS_MISSING_SYSTEM;
  const messages = find ? findMessages(pages) : missingMessages(fx, pages);
  const off = c.thinking === 'off';
  const maxTokens = find ? (off ? FIND_MAX_TOKENS_OFF : FIND_MAX_TOKENS) : MISSING_MAX_TOKENS;
  const est = cap.reserve(system.length + messages.reduce((n, m) => n + m.content.length, 0), maxTokens);
  const t0 = Date.now();
  const r = await clients.reply.messages.create({ model: clients.replyModel, max_tokens: maxTokens, system, messages, ...(off ? { thinking: { type: 'disabled' } } : {}) });
  cap.settle(est, r.usage);
  const reply = r.content.filter((b) => b.type === 'text').map((b) => b.text).join('\n').trim();
  return { fixture: ask.fixture, run: ask.run, reply, stop: r.stop_reason ?? null, thought: r.content.some((b) => b.type === 'thinking'), ms: Date.now() - t0, usage: { input: r.usage.input_tokens, output: r.usage.output_tokens } };
}
