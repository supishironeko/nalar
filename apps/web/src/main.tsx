import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App.tsx';
import { appConfig } from './config.ts';
import { FULL_NAME } from './brand.tsx';

const root = document.getElementById('root');
if (!root) throw new Error('Missing #root element');

document.title = appConfig.productName + ' · ' + FULL_NAME;
// Avoids a light flash before saved preferences load. AppContext takes over right after.
document.documentElement.dataset.theme = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
