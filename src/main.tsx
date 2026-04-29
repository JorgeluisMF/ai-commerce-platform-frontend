import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import { AuthBootstrap } from '@/app/providers/AuthBootstrap';
import { QueryProvider } from '@/app/providers/QueryProvider';
import { ThemeSync } from '@/app/providers/ThemeSync';
import App from './App';
import { ToastProvider } from '@/shared/ui/Toast';

import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryProvider>
      <ToastProvider>
        <ThemeSync>
          <AuthBootstrap>
            <App />
          </AuthBootstrap>
        </ThemeSync>
      </ToastProvider>
    </QueryProvider>
  </StrictMode>,
);
