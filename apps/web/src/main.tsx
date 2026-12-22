import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App.tsx';
import { appConfig } from './config.ts';

const root = document.getElementById('root');
if (!root) throw new Error('Missing #root element');

document.title = appConfig.productName;
createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
