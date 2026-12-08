import React from 'react';
import ReactDOM from 'react-dom/client';
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import './styles.css';
import Landing from './screens/LandingV2';
import Login from './screens/LoginV2';
import Dashboard from './screens/DashboardV2';
import DjScreen from './screens/dj/DjScreen';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <HashRouter>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/main" element={<Dashboard />} />
        <Route path="/djbank" element={<Navigate to="/dj/00" replace />} />
        <Route path="/dj/:code" element={<DjScreen />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </HashRouter>
  </React.StrictMode>,
);
