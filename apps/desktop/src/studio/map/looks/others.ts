// MAP LOOKS: THE OTHER LANES' FILES (MAPS): NOMAD's sand and VISUAL-B's arbor and flux, taken into the worker as they come. A file that is not in the tree is simply not here; nothing breaks and nothing needs a second edit.
export const others = import.meta.glob('./{sand,arbor,flux}.ts', { eager: true }) as Record<string, Record<string, unknown>>;
