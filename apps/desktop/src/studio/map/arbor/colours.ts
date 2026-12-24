// ARBOR'S MAP, ITS COLOURS (VISUAL-B; the recipe, FINAL, Dec 23, 4:55 pm: fable-orders/arbor-map-recipe-dec23.md, section 3; approved by Nick, "make sure the colors are more closely aligned"). Pure: values only.
// The room's own colours (section 4) are the theme's live tokens, read by name where the room is drawn, never from here or a picture. These are the MAP's: ink, paper, water and growth on the sheet.
export interface MapColours {
  paper: string; browned: string; bands: readonly [low: string, middle: string, high: string, top: string]; bandsOpacity: number; shoreBand: string | null;
  sea: string; seaNear: number; seaFar: number; seaDeep: string; surf: string; river: string; roseGreen: string; roseRed: string; woods: string; marsh: string; shade: string | null; ink: string; strokeOpacity: number; name: string; nameOnWater: string; bareGround: string; seaName: string;
}

export const ARBOR_3D: MapColours = {
  paper: '#DAB97E', browned: '#A77F45', bands: ['#ACB48E', '#D8C796', '#A77F45', '#EFE4CB'], bandsOpacity: 0.92, shoreBand: null,
  sea: '#416C6F', seaNear: 1, seaFar: 0.97, seaDeep: '#22474F', surf: '#9FBBB2', river: '#6C9A95', roseGreen: '#1D2E1C', roseRed: '#4E1F14', woods: '#6D7C3C', marsh: '#7F9A7C', shade: '#3E2D1F', ink: '#241A10', strokeOpacity: 0.4,
  name: '#1C130B', nameOnWater: '#EFE4CB', bareGround: '#BDB98B', seaName: '#EFE4CB',
};

export const ARBOR_2D: MapColours = {
  paper: '#EADCBB', browned: '#A77F45', bands: ['#D5D3A6', '#E0CFA2', '#CFB383', '#EFE4CB'], bandsOpacity: 0.56, shoreBand: '#C6C98C',
  sea: '#8CB0AC', seaNear: 0.84, seaFar: 0.22, seaDeep: '#8CB0AC', surf: '#8CB0AC', river: '#A9C0B0', roseGreen: '#4E6130', roseRed: '#8A3A26', woods: '#AEB57C', marsh: '#A9BA97', shade: null, ink: '#3E2D1F', strokeOpacity: 1,
  name: '#241A10', nameOnWater: '#241A10', bareGround: '#BDB98B', seaName: '#17454E',
};

/** On her Page: the 2D drawing with every colour off, ink on the page's own white. */
export const ARBOR_PAGE_INK = '#1B1E21';

/** The height bands, in map units over the sea: low under 6, middle 6 to 20, high 22 to 46, top 54 to 82 (recipe, layer 4). */
export const BANDS = { middle: 6, high: 22, top: 54, full: 82 } as const;
/** The place she pressed, and the ruler's cord and slip (recipe, "In use"). */
export const PRESSED = { ring: '#E8B04A', edge: '#241A10' } as const;
export const RULER = { cord: '#C3D37C', edge: '#2A3512', slip: '#FBF6EA', words: '#3B4F14' } as const;

/** The live pieces over the picture: the border, the compass rose and the title's frame. On her Page they are line only. */
export interface FrameColours { ink: string; word: string; cream: string; gold: string; green: string; red: string; paper: string; shadow: number }
export const ARBOR_FRAME_3D: FrameColours = { ink: '#241A10', word: '#1C130B', cream: '#EFE4CB', gold: '#C9A46B', green: '#2F5A55', red: '#8E3B26', paper: '#DAB97E', shadow: 0.46 };
export const ARBOR_FRAME_2D: FrameColours = { ink: '#3E2D1F', word: '#241A10', cream: '#EFE4CB', gold: '#C9A46B', green: '#5F7A66', red: '#94452E', paper: '#EADCBB', shadow: 0 };
export const ARBOR_FRAME_PAGE: FrameColours = { ink: ARBOR_PAGE_INK, word: ARBOR_PAGE_INK, cream: '#FFFFFF', gold: '#FFFFFF', green: '#FFFFFF', red: '#FFFFFF', paper: '#FFFFFF', shadow: 0 };

