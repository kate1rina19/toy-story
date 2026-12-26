import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter, HashRouter } from 'react-router-dom';
import { Capacitor } from '@capacitor/core';
import App from './App';
import { AuthProvider } from './lib/useAuth';
import './styles/globals.css';

const root = document.getElementById('root');
if (!root) throw new Error('Не знайдено кореневий елемент.');
const application = <AuthProvider><App /></AuthProvider>;
ReactDOM.createRoot(root).render(
  <React.StrictMode>
    {Capacitor.isNativePlatform()
      ? <HashRouter>{application}</HashRouter>
      : <BrowserRouter basename={import.meta.env.BASE_URL}>{application}</BrowserRouter>}
  </React.StrictMode>,
);
