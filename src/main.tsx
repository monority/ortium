import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import { AppErrorBoundary } from './components/hud/AppErrorBoundary';
import { LocaleProvider } from './i18n/LocaleContext';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <AppErrorBoundary>
    <LocaleProvider>
      <App />
    </LocaleProvider>
  </AppErrorBoundary>,
);
