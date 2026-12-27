// FACES, WHAT THE CARD SAYS (INK; Fable's cast\brief.md, section 4). A plain list of words and no AI: an age in figures or words, hair and its color, a beard, glasses, a scar, an eye patch, a hat, a headscarf, horns,
// thin and heavy. It only sets where the first throw begins; she sees no sentence about it. NEVER a guess at anybody's skin or people, and none from a name. PURE. Where a sentence could be about somebody or something
// else (denied, somebody else's, a house's age, a raised glass), it says nothing: a missed word costs her one press, a wrong one costs her trust.
import type { Who } from '../../people/cast';

const ONES = ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'];
const TEENS = ['ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const TENS = ['twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
const NUM = `(?:\\d{1,2}|(?:${TENS.join('|')})(?:[- ](?:${ONES.join('|')}))?|${TEENS.join('|')}|${ONES.join('|')})`;
function count(w: string): number | null {
  if (/^\d+$/.test(w)) return Number(w);
  const [a, b] = w.split(/[- ]/);
  if (TENS.includes(a)) return 20 + TENS.indexOf(a) * 10 + (b ? ONES.indexOf(b) + 1 : 0);
  if (TEENS.includes(a)) return 10 + TEENS.indexOf(a);
  return ONES.includes(a) ? ONES.indexOf(a) + 1 : null;
}
/** the age slider's place for a number of years (walk.ts years(), the other way) */
export const ageFor = (y: number): number => Math.round(1000 * (y <= 10 ? 0 : y <= 25 ? ((y - 10) / 15) * 0.25 : y <= 50 ? 0.25 + ((y - 25) / 25) * 0.25 : y <= 60 ? 0.5 + ((y - 50) / 10) * 0.2 : 0.7 + (Math.min(20, y - 60) / 20) * 0.3)) / 1000;

const PERSON = '(?:man|woman|lady|gentleman|person|one|soul)';
const OTHERS = new Set(['mother', 'father', 'mum', 'mom', 'dad', 'sister', 'brother', 'wife', 'husband', 'son', 'daughter', 'friend', 'partner', 'aunt', 'uncle', 'cousin', 'grandmother', 'grandfather', 'grandma', 'grandpa', 'boss', 'neighbour', 'neighbor', 'dog', 'cat', 'horse']);
const THINGS = 'house|car|wine|scotch|whisky|whiskey|building|tree|map|letter|photo|photograph|picture|company|firm|dog|cat|horse|boat|ship|church|school|debt|grudge|secret|war|book|coat|chair';
/** whether what stands at `at` is denied, or somebody else's */
function denied(s: string, at: number): boolean {
  const words = s.slice(0, at).split(/[^a-z0-9'-]+/).filter(Boolean), near = words.slice(-4);
  return near.some((w) => /^(no|not|never|without|nor)$|n't$/.test(w))
    || near.some((w) => /('s|s')$/.test(w) && !/^(he|she|it|that|there|who|what)'s$/.test(w))
    || words.some((w) => OTHERS.has(w));
}

export function hintsOf(said: string): Who & { sex?: 'w' | 'm' } {
  const out: Record<string, unknown> = {}, extras = new Set<string>(), sexes = new Set<'w' | 'm'>();
  const set = (k: string, v: unknown) => { if (out[k] === undefined) out[k] = v; };
  for (const sentence of said.toLowerCase().replace(/’/g, "'").split(/[.;!?\n]+|\bbut\b/)) {
    const s = sentence.trim();
    if (!s) continue;
    const at = (source: string): RegExpExecArray | null => { const m = new RegExp(source, 'g'); for (let x = m.exec(s); x; x = m.exec(s)) if (!denied(s, x.index)) return x; return null; };
    // a part of the sentence that is nothing but the word ("Marlowe, fifty, tired")
    const alone = (source: string): boolean => s.split(',').some((part) => { const p = part.trim(); const m = new RegExp(`^(?:${source})$`).exec(p); return !!m && !denied(s, s.indexOf(p)); });

    // AGE
    let y: number | null = null;
    const year = at(`\\b(${NUM})[- ]years?[- ]old\\b(?![- ](?:${THINGS})\\b)`) ?? at(`\\baged?[: ]+(${NUM})\\b`) ?? at(`\\b(?:${PERSON}|boy|girl|child) of (${NUM})\\b(?! (?:years?|minutes?|hours?|men|women))`);
    if (year) y = count(year[1]);
    if (y === null) for (const part of s.split(',')) { const p = part.trim(), m = new RegExp(`^(${NUM})$`).exec(p); if (m && !denied(s, s.indexOf(p))) { const n = count(m[1]); if (n !== null && n >= 13) { y = n; break; } } }
    const decade = at(`\\bin (?:his|her|their) (late |early |mid[- ]?)?(teens|twenties|thirties|forties|fifties|sixties|seventies|eighties)\\b`);
    if (y === null && decade) { const base = decade[2] === 'teens' ? 10 : 20 + ['twenties', 'thirties', 'forties', 'fifties', 'sixties', 'seventies', 'eighties'].indexOf(decade[2]) * 10; y = base + (/late/.test(decade[1] ?? '') ? 8 : /early/.test(decade[1] ?? '') ? 2 : 5); }
    if (y !== null && y > 0) { set('age', ageFor(y)); if (y <= 12) set('head', 'child'); }
    if (at(`\\b(?:is|was|just|only|still) (?:a|an) (?:little |small |young )?(?:child|kid|boy|girl)\\b`) || at(`^(?:a|an) (?:little |small )?(?:child|kid|boy|girl)\\b`)) { set('age', 0.05); set('head', 'child'); }
    else if (at(`\\bteen(?:ager|age)?\\b`)) set('age', ageFor(15));
    else if (at(`\\bmiddle[- ]aged\\b`)) set('age', ageFor(52));
    else if (at(`\\belderly\\b`) || at(`\\b(?:is|was|looks|getting|grown) (?:very |quite |so )?old\\b(?![- ]friend)`) || at(`\\ban? (?:very )?old ${PERSON}\\b`) || alone('old|very old')) set('age', ageFor(72));
    else if (at(`\\b(?:is|was|looks) (?:very |quite |so )?young\\b`) || at(`\\ban? young ${PERSON}\\b`) || alone('young')) set('age', ageFor(24));

    // HAIR, then its color (a color says nothing without the word hair, or a word that is a hair's color by itself)
    if (at(`\\bbald(?:ing)?\\b`)) set('hair', /balding/.test(s) ? 'thin' : 'bald');
    else if (at(`\\bshaved head\\b`)) set('hair', 'bald');
    else if (at(`\\bthinning\\b`) || at(`\\bthin(?:ning)? hair\\b`)) set('hair', 'thin');
    else if (at(`\\b(?:braids|braided|plaits)\\b`)) set('hair', 'braids');
    else if (at(`\\bhead ?scarf\\b`) || at(`\\bhijab\\b`)) set('hair', 'scarf');
    else if (at(`\\b(?:in a bob|bobbed hair|a bob)\\b`)) set('hair', 'bob');
    else if (at(`\\b(?:afro|coiled hair|coils)\\b`)) set('hair', 'crop');
    else if (at(`\\b(?:curly|wavy) (?:[a-z]+ )?hair\\b`) || at(`\\b(?:curls)\\b`) || at(`\\bcurly[- ]haired\\b`)) set('hair', 'waves');
    else if (at(`\\blong (?:[a-z]+ ){0,2}hair\\b`) || at(`\\blong[- ]haired\\b`)) set('hair', 'straight');
    else if (at(`\\bshort (?:[a-z]+ ){0,2}hair\\b`) || at(`\\bshort[- ]haired\\b`) || at(`\\bcropped hair\\b`)) set('hair', 'short');
    const COLOR: [string, string][] = [['auburn', 'auburn'], ['red|ginger|copper', 'brick'], ['blond|blonde|golden', 'blond'], ['brown|chestnut', 'brown'], ['black|raven|dark', 'black'], ['graying|greying', 'pepper'], ['gray|grey|silver', 'iron'], ['white', 'white']];
    for (const [words, id] of COLOR) {
      if (at(`\\b(?:${words})(?:[- ](?:curly|wavy|long|short|thick|thinning))? hair(?:ed)?\\b`) || at(`\\b(?:${words})[- ]haired\\b`) || at(`\\bhair (?:is|was|gone|going|turned|turning) (?:[a-z]+ )?(?:${words})\\b`) || at(`\\b(?:${words}) (?:curly |wavy |long |short )hair\\b`)) { set('hairInk', id); break; }
    }
    if (at(`\\b(?:redhead|ginger-haired)\\b`)) set('hairInk', 'brick');
    else if (at(`\\b(?:is|was|a) blonde?\\b`)) set('hairInk', 'blond');
    else if (at(`\\bbrunette\\b`)) set('hairInk', 'brown');

    // THE BEARD
    if (at(`\\bclean[- ]shaven\\b`)) set('beard', null);
    else if (at(`\\b(?:beard|bearded)\\b`)) set('beard', 'full');
    else if (at(`\\b(?:stubble|unshaven)\\b`)) set('beard', 'stubble');
    else if (at(`\\bm(?:o)?ustache\\b`)) set('beard', 'mustache');

    // WHAT THEY WEAR AND BEAR: only where it is worn (a raised glass and the drop of a hat are not)
    const WORN = '(?:wears|wearing|wore|in|with|behind|has|round|thick|reading|wire-rimmed|horn-rimmed|steel-rimmed)';
    const worn = (what: string) => at(`\\b${WORN} (?:[a-z-]+ ){0,2}?(?:${what})\\b(?! of\\b)`) || alone(`(?:a |an )?(?:[a-z-]+ )?(?:${what})`);
    if (at('\\bbrass (?:spectacles|glasses)\\b')) extras.add('brass');
    else if (worn('glasses|spectacles') || at('\\bbespectacled\\b')) extras.add('glasses');
    if (at('\\bscar(?:red)?\\b')) extras.add('scar');
    if (at('\\beye ?patch\\b')) extras.add('patch');
    if (worn('hat|fedora')) extras.add('hat');
    if (at(`\\bhorned\\b(?![- ]rim)`) || at('\\b(?:has|with|two|curved) (?:[a-z]+ )?horns\\b')) extras.add('horns');

    // A MAN OR A WOMAN (Fable, Dec 26, 10:09 pm: "man", "woman", "boy", "girl"; he and she only as the first line's own subject, below). It only chooses among the kit's lettered rows for the first throw
    if (at('\\b(?:woman|girl)\\b')) sexes.add('w');
    if (at('\\b(?:man|boy)\\b(?![- ]of[- ]war)')) sexes.add('m');

    // THIN AND HEAVY
    if (at('\\bgaunt\\b')) set('weight', -1);
    else if (at(`\\b(?:skinny|wiry|scrawny)\\b`) || at(`\\b(?:is|was|looks|tall and) (?:very |quite |so )?thin\\b`) || at(`\\ba thin ${PERSON}\\b`) || alone('thin|very thin')) set('weight', -0.5);
    else if (at('\\b(?:heavyset|heavy-set|stout|portly|plump|fat)\\b') || at(`\\ban? (?:big|heavy|large) ${PERSON}\\b`)) set('weight', 0.6);
  }
  // he or she, where it is the first line's own subject: the first line under their name starts with it, or a sentence of the name's line does
  const [name = '', ...rest] = said.toLowerCase().split('\n'), first = rest.find((l) => l.trim()) ?? '';
  for (const s of [first, ...name.split(/[.;!?]+/).slice(1)]) { const m = /^\s*["'“‘]?(he|she)\b/.exec(s); if (m) sexes.add(m[1] === 'she' ? 'w' : 'm'); }
  if (/^\s*(he|she)\b/.test(name)) sexes.add(name.trim().startsWith('she') ? 'w' : 'm');
  if (sexes.size === 1) out.sex = [...sexes][0];   // both, or neither: both walk in
  if (extras.size) out.extras = [...extras];
  return out as Who & { sex?: 'w' | 'm' };
}
