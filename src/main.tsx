import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import App from './App';
import './index.css';

const root = document.getElementById('root')!;
const app = <StrictMode><App /></StrictMode>;
// The build prerenders the page, so there is markup to hydrate. The dev server has none.
if (root.firstElementChild) hydrateRoot(root, app);
else createRoot(root).render(app);
