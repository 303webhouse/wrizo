// SILHOUETTES: THE WORDS THE PARTS ARE MADE OF (INK, Dec 23; Fable's silhouettes-build-brief-dec23.md, section 2 and the box of 9:05 pm; the Wrizors' format, round 2: F:\wrizo-work\fable-orders\people-round-2\people2.ts). Types and two small lists only: no data, no code, so the Card's side (the Portrait that
// tries a shape on) and the seam (tried.ts) can name a person without pulling the shapes in.
/** A person is seven parts: a face, hair, a beard, a hat, a build (the body), clothes and an item (held, worn, or a companion). Hair, beard, hat and item may be 'none'. */
export type Kind = 'face' | 'hair' | 'beard' | 'hat' | 'build' | 'clothes' | 'item';
export const KINDS: readonly Kind[] = ['face', 'hair', 'beard', 'hat', 'build', 'clothes', 'item'];
/** what a stretch of a part is made of. In black nobody sees it; in colour each has its own. light: teeth, eyes, paper. dark: a line drawn in ink (an eye, a brow, a seam) */
export type Role = 'skin' | 'hair' | 'main' | 'second' | 'trim' | 'leather' | 'metal' | 'item' | 'hat' | 'light' | 'dark' | 'chair';
/** the colours she has pressed: a hex for any of the roles. Black is the start (none given). */
export type Colours = Partial<Record<Role, string>>;
/** A person is seven part names, which way she faces, and (if she has pressed any) her colours. What a kept person saves, if Keep is ever allowed, is exactly this and nothing more. */
export type Person = Record<Kind, string> & { flip?: boolean; colours?: Colours };
/** The thirteen worlds, one letter each: fantasy f · ancient and myth a · medieval to 1700 m · 1700 to 1900 h · western w · noir n · gothic and horror g · pirates and steam p · capes (superheroes) c · after the end r · folk tales and animals k · today t · science fiction s. No world pressed is all thirteen. */
export const WORLDS = 'famhwngpcrkts';
export interface Over { r: Role; d: string }
/** bare: which parts this one never wears, as letters: h hair, b beard, t hat */
/** skin (a face): what its owner's bare hands, arms and legs are made of, where it isn't skin (a skeleton: light; a machine: metal) */
/** top (a face): its ear once more, over the hair, so an elf's long ear keeps its root under any cut (topOver: its papers). beast (a face): not an ordinary face: an elf, a wolf, a machine, a skull */
export interface Part { d: string; world: string; name: string; over?: Over[]; base?: Role; bare?: string; front?: boolean; skin?: Role; top?: string; topOver?: Over[]; beast?: boolean }
/** lid: the room inside and above the hat, where hair is not drawn (lid2: the same room for the paper, so cut hair has its ink line) */
export interface Hat extends Part { lid?: string; lid2?: string }
/** glove: the colour of the drawn fist, where it is not skin. oneway: never mirrored (a kimono and a hanfu close left over right on the living) */
export interface Clothes extends Part { held?: string; heldOver?: Over[]; grip?: [number, number]; hands?: [number, number][]; glove?: Role; oneway?: boolean }
/** slide (a stick): in a raised hand it is held higher up instead of lifted off the ground (a spear, a broom) */
export interface Item extends Part { at: 'hand' | 'stand' | 'back' | 'hip' | 'shoulder' | 'beside' | 'face' | 'neck'; fist?: boolean; front?: boolean; grip?: number; slide?: boolean }
export interface Build { name: string; y: number[]; w: number[]; lean: number[]; head: number; tilt: number; limb?: number; tip?: number; chair?: boolean; room?: number }
export interface ShapeSet {
  at: number[]; half: number[]; body: string; chair: string; fist: string; builds: Record<string, Build>;
  faces: Record<string, Part>; hair: Record<string, Part>; beards: Record<string, Part>; hats: Record<string, Hat>; clothes: Record<string, Clothes>; items: Record<string, Item>;
  no: Record<string, string[]>;
}
/** one paper of one person: a path, what it is made of, and how it is moved onto the figure */
/** own: the whole of a part, before its colours: this is what gets an edge. over: held in front of the clothes, so it is cut round with light (whole: but this one is joined to the arm). cut: worn in front (a scarf, a garland), cut round the same way */
export interface Ink { part?: 'face' | 'hair' | 'beard' | 'hat' | 'build' | 'clothes' | 'item'; d: string; r: Role; move?: string; clip?: string; back?: boolean; over?: boolean; whole?: boolean; own?: boolean; cut?: boolean; cloth?: boolean; clip2?: string }
