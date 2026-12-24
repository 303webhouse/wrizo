import React from 'react';
import ReactDOM from 'react-dom/client';
import { LastResort } from './components/Boundary';

// STORAGE STEP 2: the device's database would not answer, and the old copy is gone (the move was finished). An empty app would look like lost work, so the app's own last-resort
// page is shown instead: it says something is wrong and offers the reload.
function Broken(): never { throw new Error('the device store could not be read'); }
export function storeUnreadable(): void {
  const root = document.getElementById('root');
  if (root) ReactDOM.createRoot(root).render(<React.StrictMode><LastResort><Broken /></LastResort></React.StrictMode>);
}
