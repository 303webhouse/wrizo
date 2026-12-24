// THE WEB'S HANDS (VISUAL-B; links-web-index-brief-dec24.md, A7: "each theme its own hand"). The frame (WebView.tsx) says where every dot stands, what it is, how many ties it has, whether a face stands in it, where the
// names lie and which dot is open; a theme's hand draws the ties and the marks under them, its own way. A hand only draws: it moves nothing and saves nothing. The frame draws the faces, the names and the presses.
// NOMAD's joins with one line here (and `reach`, how far a dot of theirs stretches, so that names and ties keep clear of it).
import type { ReactNode } from 'react';
import { plansOn } from '../../store/plansGate';
import type { WebKind } from './graph';
import type { NameBox } from './layout';

export interface WebDot { id: string; x: number; y: number; kind: WebKind; ties: number; /** a picture, a portrait or a crest stands in it */ face: boolean }
export interface HandDraw { dots: WebDot[]; ties: [string, string][]; names: NameBox[]; open: string | null; lit: ReadonlySet<string> | null; night: boolean; /** how much larger a mark is drawn on a wide sheet */ scale: number }
export interface WebHand {
  /** how far a dot reaches from its middle: a tie stops there, its name stands beyond it, a press finds it */
  reach(d: Pick<WebDot, 'kind' | 'ties' | 'face'>, night: boolean, scale: number): number;
  draw(p: HandDraw): ReactNode;
}
export const FACE_R = 23;
export const grown = (ties: number): number => Math.min(8, Math.max(0, ties));

export const HANDS: Readonly<Record<string, () => Promise<{ default: WebHand }>>> = {
  machina: () => import('./handMachina'),
  plateau: () => import('./handArbor'),
  flux: () => import('./handFlux'),
  nomad: () => import('../../nomad/webDraw'),
};
/** The Web is a view of a Board in this theme: Plans are on, and the theme has a hand for it. */
export const webOn = (theme: string): boolean => plansOn(theme) && theme in HANDS;
