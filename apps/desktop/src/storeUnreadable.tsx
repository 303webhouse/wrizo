import React from 'react';
import ReactDOM from 'react-dom/client';
import { LastResort } from './components/Boundary';
import { liftGround } from './store/ground';

// STORAGE STEP 2: the device's database would not answer, and the old copy is gone (the move was finished). An empty app would look like lost work, so the app's own last-resort
// page is shown instead: it says something is wrong and offers the reload.
function Broken(): never { throw new Error('the device store could not be read'); }
let shown: ReturnType<typeof ReactDOM.createRoot> | null = null;
export function storeUnreadable(): void {
  const root = document.getElementById('root');
  if (!root || shown) return;
  shown = ReactDOM.createRoot(root);
  shown.render(<React.StrictMode><LastResort><Broken /></LastResort></React.StrictMode>);
  liftGround();
}
/** A late answer: the page comes down and the app starts. */
export function storeAnswered(): void { shown?.unmount(); shown = null; }
