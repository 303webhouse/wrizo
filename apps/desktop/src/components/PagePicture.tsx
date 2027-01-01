// A PAGE PRESET'S PICTURE (Nick, Dec 31: "a lot of our Board UIs, preset lists, etc. are very sparse, text-heavy, uninspiring"). The Sections a press makes, as small sheets side by side, each drawn the way its kind of page looks: a title page, a scene of a script,
// a poem's short lines, a list and its steps, a letter, a picture over its words. Nothing in it is a sample of writing: lines only. Drawn from the preset's own Sections (reorg/docKinds.ts), so a preset added later has its picture too.
import { memo } from 'react';

type Kind = 'title' | 'heading' | 'script' | 'poem' | 'song' | 'list' | 'steps' | 'letter' | 'picture' | 'chart' | 'table' | 'narrow' | 'sources' | 'chapter' | 'contents' | 'headline' | 'said' | 'columns' | 'prose' | 'named' | 'blank';
/** h a heading's bar, t a line of text, a what is the app's own green, b a box, s a soft fill */
type Mark = readonly ['h' | 't' | 'a' | 'b' | 's', string];
const W = 270, H = 349, L = 34, R = 236;
const bar = (k: 'h' | 't' | 'a', y: number, x0 = L, x1 = R): Mark => [k, `M${x0} ${y}H${x1}`];
/** some lines of prose from y down, the last of each part short */
const prose = (y: number, n: number, x0 = L, x1 = R, inset = 0): Mark[] => Array.from({ length: n }, (_, i) => bar('t', y + i * 23, x0 + (i === 0 ? inset : 0), i === n - 1 ? x0 + (x1 - x0) * 0.58 : x1));
const mid = (k: 'h' | 't', y: number, w: number): Mark => bar(k, y, W / 2 - w / 2, W / 2 + w / 2);

const DRAWN: Readonly<Record<Kind, () => Mark[]>> = {
  title: () => [mid('h', 128, 150), mid('h', 156, 96), mid('t', 206, 64), mid('t', 300, 84)],
  heading: () => [bar('t', 40, L, 104), bar('t', 60, L, 118), bar('t', 80, L, 90), mid('h', 120, 126), ...prose(156, 7, L, R, 20)],
  script: () => [bar('h', 42, L, 168), ...prose(70, 2), mid('t', 130, 50), bar('t', 153, 80, 194), bar('t', 174, 80, 158), mid('t', 214, 50), bar('t', 237, 80, 190), ...prose(278, 2)],
  poem: () => [bar('h', 44, L, 110), ...[150, 112, 172, 90, 0, 138, 162, 104, 146, 0, 122, 84].flatMap((w, i): Mark[] => (w ? [bar('t', 84 + i * 20, L, L + w)] : []))],
  song: () => [bar('a', 42, L, 66), bar('t', 64, L, 168), bar('t', 84, L, 140), bar('t', 104, L, 176), bar('a', 142, L, 76), bar('t', 164, 52, 190), bar('t', 184, 52, 170), bar('t', 204, 52, 196), bar('a', 242, L, 66), bar('t', 264, L, 160), bar('t', 284, L, 178), bar('t', 304, L, 130)],
  list: () => [bar('h', 44, L, 138), ...[150, 108, 170, 126, 92, 146, 118].flatMap((w, i): Mark[] => [['s', `M${L} ${78 + i * 34}h13v13h-13z`], bar('t', 85 + i * 34, 60, 60 + w)])],
  steps: () => [bar('h', 44, L, 128), ...[0, 1, 2, 3].flatMap((i): Mark[] => [['s', `M${L} ${78 + i * 64}h22v22h-22z`], bar('t', 84 + i * 64, 70, R), bar('t', 106 + i * 64, 70, 168)])],
  letter: () => [bar('t', 42, 168, R), bar('t', 88, L, 116), ...prose(122, 4, L, R), ...prose(224, 3, L, R), bar('t', 304, 140, 214)],
  picture: () => [['b', `M${L} 38H${R}V214H${L}Z`], ['s', `M184 72a15 15 0 1 0 .1 0z`], ['a', `M${L + 6} 196L92 124L130 168L160 136L${R - 6} 200`], mid('t', 252, 168), mid('t', 276, 120)],
  chart: () => [bar('h', 44, L, 120), ['a', 'M52 214V150M98 214V112M144 214V136M190 214V84'], ['t', `M${L} 224H${R}`], ...prose(256, 3)],
  table: () => [bar('h', 44, L, 130), ['b', `M${L} 78H${R}V226H${L}Z`], ['t', `M${L} 115H${R}M${L} 152H${R}M${L} 189H${R}M128 78V226`], ...prose(258, 3)],
  narrow: () => [mid('h', 70, 92), ...prose(108, 7, 58, 212)],
  sources: () => [mid('h', 46, 128), ...[0, 1, 2, 3, 4].flatMap((i): Mark[] => [bar('t', 84 + i * 50, L, R), bar('t', 105 + i * 50, 64, 190 - (i % 2) * 34)])],
  chapter: () => [mid('h', 96, 92), ['a', `M${W / 2 - 14} 124H${W / 2 + 14}`], ...prose(164, 4, L, R, 22), ...prose(256, 3, L, R, 22)],
  contents: () => [mid('h', 58, 104), ...[0, 1, 2, 3, 4, 5, 6].flatMap((i): Mark[] => [bar('t', 98 + i * 32, L, 150 - (i % 3) * 18), bar('t', 98 + i * 32, 218, R)])],
  headline: () => [bar('h', 48), bar('h', 76, L, 178), bar('t', 108, L, 96), ...prose(146, 8, L, 126), ...prose(146, 8, 144, R)],
  said: () => [['a', 'M44 92c-6-30 6-46 26-50M84 92c-6-30 6-46 26-50'], ...prose(132, 5, 52, 218), bar('t', 272, 52, 118)],
  columns: () => [bar('h', 44, L, 150), ...prose(82, 11, L, 126), ...prose(82, 11, 144, R)],
  prose: () => [bar('h', 44, L, 138), ...prose(82, 5, L, R), ...prose(212, 5, L, R, 20)],
  named: () => [bar('h', 44, L, 138)],
  blank: () => [],
};

/** what a Section of this name looks like, in a preset of this kind */
function kindOf(id: string, group: string, script: boolean, name: string): Kind {
  const n = name.toLowerCase(), is = (r: RegExp): boolean => r.test(n);
  if (is(/^title page|^front matter/)) return 'title';
  if (is(/^heading block|^header$|^addresses$/)) return id === 'cover-letter' ? 'letter' : 'heading';
  if (script) return is(/^characters|^setting/) ? 'list' : 'script';
  if (is(/table of contents|chapter outline/)) return 'contents';
  if (is(/^(references|works cited|bibliography|sources?|notes|comparable books)\b/)) return 'sources';
  if (id === 'poem' || is(/^poem/)) return 'poem'; if (id === 'song') return 'song'; if (id === 'letter') return 'letter'; if (id === 'picture-book') return 'picture';
  if (is(/ingredients|what you need|attendees|agenda|action|deliverables|^next$|^done$|^blocked$|skills|quick hits|open questions|the wish|promises|decisions$/)) return 'list';
  if (is(/steps|activities|^activity|approach|method|what we did|how it works|if it goes wrong/)) return 'steps';
  if (is(/results?$|findings|the result|the evidence|evaluation|the market|the finding|how we.ll know/)) return 'chart';
  if (is(/budget|timeline|money|yield and time|trade-offs|options|experience|season one|future seasons/)) return 'table';
  if (is(/abstract|summary|logline|the point$|the claim|the short answer|the ask$|the request|the announcement/)) return 'narrow';
  if (is(/quote|in their words|the reading|monologue/)) return 'said';
  if (is(/headline|name and date|for immediate release/)) return 'headline';
  if (group === 'web') return 'columns';
  if (is(/^(chapter|part|story|essay|act|epilogue|prologue|the last page|opening scene|teaser)\b/)) return 'chapter';
  return 'prose';
}

export interface Paged { sheets: Kind[]; more: boolean }
export const paged = (p: { id: string; group: string; kind: string; play?: { plain: readonly string[] } }, names: readonly string[]): Paged => {
  const all = names.map((n) => kindOf(p.id, p.group, p.kind === 'screenplay' && !p.play?.plain.includes(n), n));
  // five sheets, and where there are more the last of the five has others under it; the front and the end are both seen
  return { sheets: all.length > 5 ? [...all.slice(0, 4), all[all.length - 1]] : all, more: all.length > 5 };
};

/** ONE PAGE AS ONE SHEET, for a Project's pieces (components/ProjectPieces.tsx): the sheet that says most of what it is (never its title page where it has others), with others under it where it has more Sections. No Sections: a blank sheet. */
export const OneSheet = memo(function OneSheet({ of }: { of: Paged }) {
  const shown = of.sheets.find((s) => s !== 'title' && s !== 'heading' && s !== 'contents') ?? of.sheets[0] ?? 'blank', more = of.sheets.length > 1;
  return (
    <svg className="wz-shape wz-sheets" viewBox={`-4 -22 ${W + 32} ${H + 30}`} aria-hidden="true">
      {more && <><rect className="wz-sheet-under" x={22} y={-16} width={W} height={H} /><rect className="wz-sheet-under" x={11} y={-8} width={W} height={H} /></>}
      <rect className="wz-sheet" width={W} height={H} />
      {DRAWN[shown]().map(([m, d], j) => <path key={j} d={d} data-m={m} />)}
    </svg>
  );
});

/** `full`: beside the gallery, where three are enough and each is larger. */
export const PagePicture = memo(function PagePicture({ of, full }: { of: Paged; full?: boolean }) {
  const shown = full && of.sheets.length > 3 ? of.sheets.slice(0, 3) : of.sheets, n = shown.length, more = of.more || (full && of.sheets.length > 3);
  const w = [520, 440, 390, 330, 272][n - 1] ?? 272, k = w / W, h = H * k, gap = n > 3 ? 40 : 56, x0 = 800 - (n * w + (n - 1) * gap) / 2 - (more ? 14 : 0), high = Math.max(620, h + 60), y0 = (high - h) / 2;
  return (
    <svg className="wz-shape wz-sheets" viewBox={`0 0 1600 ${Math.round(high)}`} data-full={full ? '' : undefined} aria-hidden="true">
      {shown.map((s, i) => (
        <g key={i} transform={`translate(${(x0 + i * (w + gap)).toFixed(1)} ${y0.toFixed(1)}) scale(${k.toFixed(4)})`}>
          {more && i === n - 1 && <><rect className="wz-sheet-under" x={22} y={-16} width={W} height={H} /><rect className="wz-sheet-under" x={11} y={-8} width={W} height={H} /></>}
          <rect className="wz-sheet" width={W} height={H} />
          {DRAWN[s]().map(([m, d], j) => <path key={j} d={d} data-m={m} />)}
        </g>
      ))}
    </svg>
  );
});
