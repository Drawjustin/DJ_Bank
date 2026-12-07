import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import landing from '../assets/wehago-landing.png';

/**
 * 01 WEHAGO 랜딩 (2026-12 개편된 메인 화면 캡처 기준).
 * 캡처 이미지 + 클릭 영역. 회원가입·로그인·도입안내는 모두 02 로그인 시연 화면으로 이동하고, 실제 가입·로그인은 없다.
 */
const W = 1886;
const H = 8000;
/** [x, y, w, h] — 캡처 이미지 기준 좌표 */
const TO_LOGIN: [number, number, number, number][] = [
  [1502, 21, 96, 44], // 회원가입
  [1607, 21, 80, 44], // 로그인
  [809, 905, 269, 92], // 도입안내 (첫 화면)
  [1004, 7476, 188, 72], // 도입안내 (아래쪽)
];

export default function LandingV2() {
  const nav = useNavigate();
  const [scale, setScale] = useState(() => window.innerWidth / W);
  useEffect(() => {
    const on = () => setScale(window.innerWidth / W);
    window.addEventListener('resize', on);
    return () => window.removeEventListener('resize', on);
  }, []);

  return (
    <div style={{ width: '100%', height: H * scale, overflow: 'hidden', background: '#fff' }}>
      <div style={{ width: W, height: H, position: 'relative', transform: `scale(${scale})`, transformOrigin: '0 0' }}>
        <img src={landing} alt="WEHAGO" draggable={false} style={{ display: 'block', width: W, height: H }} />
        {TO_LOGIN.map(([x, y, w, h], i) => (
          <div key={i} role="button" onClick={() => nav('/login')} style={{ position: 'absolute', left: x, top: y, width: w, height: h, cursor: 'pointer' }} />
        ))}
      </div>
    </div>
  );
}
