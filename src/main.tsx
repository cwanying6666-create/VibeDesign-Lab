import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './index.css';
import './styles/pen-mobile.css';
import './styles/pen-hero-viewport.css';
createRoot(document.getElementById('root')!).render(<React.StrictMode><App /></React.StrictMode>);
