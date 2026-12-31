import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@/ui/fonts.css';
import '@/ui/theme.css';
import '@/ui/palette.css';
import '@/ui/desk.css';
import { App } from '@/app/App';
import { DEMO } from '@/state/store';

const root = document.getElementById('app');
if (root) createRoot(root).render(<StrictMode><App /></StrictMode>);
if (!DEMO && import.meta.env.PROD && 'serviceWorker' in navigator) void navigator.serviceWorker.register('./sw.js').catch(() => undefined);
