// SILHOUETTES: THE WORDS THE PARTS ARE MADE OF (INK, Dec 23; Fable's silhouettes-build-brief-dec23.md, section 2; the Wrizors' parts/people.json). Types only: no data, no code, so the Card's side (the Portrait that tries a shape on) and the seam (tried.ts) can name a person without pulling the shapes in.
export type Kind = 'head' | 'hair' | 'build' | 'clothes';
/** A person is four part names and which way she faces. The names are the whole of it: nothing else about a silhouette is ever saved. */
export type Person = Record<Kind, string> & { flip?: boolean };
/** The worlds: Fantasy, Today, Science Fiction. No world pressed (null) is all three. */
export type World = 'f' | 't' | 's';
export type Locks = Partial<Record<Kind, string>>;
export interface Part { d: string; world: string; name: string; held?: string; grip?: [number, number] }
export interface Build { name: string; y: number[]; w: number[]; lean: number[]; head: number; tilt: number; limb?: number; tip?: number; chair?: boolean; room?: number }
export interface ShapeSet { at: number[]; half: number[]; heads: Record<string, Part>; hair: Record<string, Part>; clothes: Record<string, Part>; builds: Record<string, Build>; body: string; chair: string; no: Record<string, string[] | 'bare'> }
/** What one person is drawn as: paths and the moves that set them (the same words the Wrizors' trial used). */
export interface Drawn { clothes: string; held?: { d: string; move: string }; chair?: string; head: string; hair?: string; headMove: string; flip: boolean; top: number; neck: [number, number] }
