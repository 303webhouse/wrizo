// HER RIVERS, ROADS AND BORDERS ON THE SEA CHART (MAPS; Fable, Dec 24, 2:12 am; the road and the river are the Wrizors' 8-looks/how-they-were-drawn/seachart.py). Light by day and by night, like the chart itself.
//   a river   a firm bank each side and the shallows' blue between, wider as it goes, open at its mouth
//   a road    even dashes in the chart's ink
//   a border  a long dash and a dot in the compass's magenta, the colour a chart keeps for a limit
import type { LineHand } from '../../../store/mapLines';
import { banked, run } from './inkLines';

export const chartLine: LineHand = (ctx, line, P, sheetW) => {
  const s = Math.max(0.75, sheetW / 1600), last = P.length - 1;
  if (line === 'river') { banked(ctx, P, s, 1.1, 5.4, '#32383C', '#BCDADF'); return; }
  ctx.lineJoin = 'round';
  ctx.lineCap = 'butt';
  ctx.strokeStyle = line === 'road' ? '#1F2428' : '#A23468';
  ctx.lineWidth = (line === 'road' ? 2.1 : 1.8) * s;
  ctx.setLineDash(line === 'road' ? [8 * s, 5 * s] : [14 * s, 5 * s, 2 * s, 5 * s]);
  run(ctx, P, 0, last);
};
