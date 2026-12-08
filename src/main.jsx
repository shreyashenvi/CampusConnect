import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { isFirebaseConfigured } from './firebase/config';
import { ensureSeeded } from './services/demoStore';
import './index.css';

// Seed demo-mode sample data synchronously, before the first render, so that
// every page's very first effect (even ones that run before AuthProvider's
// own effect) already sees a populated localStorage store.
if (!isFirebaseConfigured) ensureSeeded();

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <App />
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  </React.StrictMode>,
);
