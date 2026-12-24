// A STAR CHART OR A TOWN IN ANY LOOK (MAPS). The worker's one way in, and the small pictures'. Machina's own lines on the Board come by draw.ts and survey.ts alone, so nothing of the other looks is loaded there.
import { growTown } from '../grow';
import type { Scene } from '../scene';
import type { Colours } from '../../looks/names';

type RGB = [number, number, number];
import type { Ctx } from './brush';
import { starGlow, townGlow } from './glow';
import { onSheet } from './on';
import { starPlate, townPlate, ARBOR, CHART, INK } from './plate';
import { BY_DAY, BY_NIGHT, starSurvey, townSurvey, type How, type Survey } from './survey';

export interface Wish { look: string; night?: boolean; colours?: Colours; /** her Page: black on white */ page?: boolean }

const HEXES: Survey = { ink: '#2C2A24', thin: '#B9B29A', thick: '#8E866C', blue: '#4F8791', paper: '#EEE5C8', water: '#C4DCDC', deep: '#A8C9CE', figures: '#5C5138', tree: '#6F7F4E', leaf: '#C9D0A2', house: '#DECA9C', houseLine: '#4A4334', yard: '#F5F1E4' };
const PAGE: Survey = { ink: '#000000', thin: '#9A9A9A', thick: '#666666', blue: '#555555', paper: '#FFFFFF', water: '#FFFFFF', deep: '#FFFFFF', figures: '#333333', tree: '#555555', leaf: '#FFFFFF', house: '#FFFFFF', houseLine: '#000000', yard: '#FFFFFF' };

const mix = (a: RGB, b: RGB, t: number): RGB => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const css = ([r, g, b]: RGB): string => `rgb(${Math.round(r)}, ${Math.round(g)}, ${Math.round(b)})`;
/** Nomad's sand: the theme's own five colours, as the sand look of a land takes them */
function inSand(c: Colours, night: boolean): Survey {
  const ink: RGB = night ? c.top : mix(c.lo, [20, 8, 4], 0.6), paper = c.mid;
  return {
    ink: css(ink), thin: css(mix(paper, ink, 0.24)), thick: css(mix(paper, ink, 0.46)), blue: css(mix(c.sea, ink, 0.5)), paper: css(paper), water: css(c.sea), deep: css(mix(c.sea, ink, 0.12)),
    figures: css(mix(paper, ink, 0.66)), tree: css(mix(c.lo, ink, 0.3)), leaf: css(mix(paper, c.lo, 0.55)), house: css(c.hi), houseLine: css(mix(paper, ink, 0.72)), yard: css(c.top),
  };
}
/** the hex map's grid, laid over the sheet; nothing of hers is moved to it */
function hexGrid(ctx: Ctx): void {
  const HEX = 54, edge = HEX / 1.7320508075688772, rowH = edge * 1.5;
  ctx.save(); ctx.strokeStyle = '#5C5138'; ctx.globalAlpha = 0.28; ctx.lineWidth = 0.9;
  ctx.beginPath();
  for (let r = 0; r * rowH < 1000 + edge; r += 1) for (let c = 0; c * HEX < 1600 + HEX; c += 1) {
    const x = c * HEX + (r % 2 ? HEX / 2 : 0), y = r * rowH;
    ctx.moveTo(x, y - edge); ctx.lineTo(x + HEX / 2, y - edge / 2); ctx.lineTo(x + HEX / 2, y + edge / 2); ctx.lineTo(x, y + edge);
  }
  ctx.stroke(); ctx.restore();
  ctx.save(); ctx.strokeStyle = '#2B241B'; ctx.lineWidth = 2.4; ctx.strokeRect(10, 10, 1580, 980); ctx.restore();
}
const survey = (ctx: Ctx, s: Scene, P: Survey, how: How): void => { if (s.kind === 'stars') starSurvey(ctx, s, P, how); else townSurvey(ctx, s, growTown(s), P, how); };

export function paintScene(ctx: Ctx, s: Scene, w: number, h: number, wish: Wish): void {
  const { look, night, colours, page } = wish;
  onSheet(ctx, w, h, (how, scale) => {
    if (page) survey(ctx, s, PAGE, how);
    else if (look === 'flux') { if (s.kind === 'stars') starGlow(ctx, s, scale, how); else townGlow(ctx, s, growTown(s), scale, how); }
    else if (look === 'arbor' || look === 'ink' || look === 'chart') {
      const plate = look === 'arbor' ? ARBOR : look === 'ink' ? INK : CHART;
      if (s.kind === 'stars') starPlate(ctx, s, plate, how); else townPlate(ctx, s, growTown(s), plate, how);
    } else if (look === 'sand' && colours) survey(ctx, s, inSand(colours, !!night), how);
    else if (look === 'hex') { survey(ctx, s, HEXES, how); hexGrid(ctx); }
    else survey(ctx, s, night ? BY_NIGHT : BY_DAY, how);
  });
}
