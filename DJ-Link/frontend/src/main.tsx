import React from 'react';
import ReactDOM from 'react-dom/client';
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import './styles.css';
import Landing from './screens/LandingV2';
import Login from './screens/LoginV2';
import Dashboard from './screens/DashboardV2';
import DjScreen from './screens/dj/DjScreen';

// 새로 배포되면 열어 둔 탭도 다음 화면 이동 때 새 버전으로 바뀌게 한다 (화면이 한 페이지라 새로고침이 없어서)
if (import.meta.env.PROD) {
  const mine = (document.querySelector('script[src*="/assets/index-"]') as HTMLScriptElement | null)?.src.split('/').pop();
  let last = 0;
  const check = () => {
    if (!mine || Date.now() - last < 30e3) return;
    last = Date.now();
    fetch('/index.html?v=' + Date.now(), { cache: 'no-store' }).then((r) => r.text()).then((h) => {
      const cur = h.match(/assets\/(index-[^"']+\.js)/)?.[1];
      if (cur && cur !== mine) location.reload();
    }).catch(() => {});
  };
  window.addEventListener('hashchange', check);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') check(); });
}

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
