// Not for a train: prints this tree's switch-off strip and pop-outs (GOLDEN lines), for the reference reorg-rails reads where Notes changed them. It always exits 1, so the run keeps its output.
const real = process.exit.bind(process);
process.exit = () => real(1);
process.env.REORG_RAILS_MODE = 'capture';
await import('./reorg-rails.mjs');
