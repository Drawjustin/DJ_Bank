import { FormEvent, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import loginImg from '../assets/wehago-login.png';

/**
 * 02 로그인 — 2026-12 개편된 로그인 화면 캡처(2배 이미지)를 배경으로 쓰고, 로고는 FAKE_WEHAGO 로 바꿔 실제 서비스가 아님을 표시한다.
 * 시연 계정 djlink / 1234 만 통과. 입력값은 화면 안에서만 쓰고 어디에도 저장·전송하지 않는다.
 */
const W = 1440;
const H = 1024;
const DEMO_ID = 'djlink';
const DEMO_PW = '1234';

const logoText = (size: number): React.CSSProperties => ({
  fontSize: size, fontWeight: 300, letterSpacing: size * 0.08, color: '#111', whiteSpace: 'nowrap', fontFamily: 'inherit',
});
const field: React.CSSProperties = {
  position: 'absolute', left: 552, width: 330, height: 49, border: 0, outline: 'none', background: '#fff',
  fontSize: 16, color: '#222', fontFamily: 'inherit', padding: 0,
};

export default function LoginV2() {
  const nav = useNavigate();
  const [scale, setScale] = useState(() => window.innerWidth / W);
  const [id, setId] = useState('');
  const [pw, setPw] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => {
    const on = () => setScale(window.innerWidth / W);
    window.addEventListener('resize', on);
    return () => window.removeEventListener('resize', on);
  }, []);

  const ready = id.length > 0 && pw.length > 0;
  const submit = (e?: FormEvent) => {
    e?.preventDefault();
    if (!ready) return;
    if (id.trim() === DEMO_ID && pw === DEMO_PW) nav('/main?popup=news');
    else setError('아이디 또는 비밀번호를 다시 확인해 주세요.');
  };

  return (
    <div style={{ width: '100%', height: Math.max(H * scale, window.innerHeight), overflow: 'hidden', background: '#f8f9fe' }}>
      <form onSubmit={submit} style={{ width: W, height: H, position: 'relative', transform: `scale(${scale})`, transformOrigin: '0 0', background: `url(${loginImg}) 0 0 / ${W}px ${H}px no-repeat` }}>
        {/* 상단 로고 */}
        <div role="button" onClick={() => nav('/')} style={{ position: 'absolute', left: 14, top: 8, width: 150, height: 38, background: '#fff', display: 'flex', alignItems: 'center', paddingLeft: 8, cursor: 'pointer' }}>
          <span style={logoText(19)}>FAKE_WEHAGO</span>
        </div>
        {/* 가운데 로고 */}
        <div style={{ position: 'absolute', left: 540, top: 262, width: 360, height: 54, background: '#fafaff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <span style={logoText(30)}>FAKE_WEHAGO</span>
        </div>

        <input style={{ ...field, top: 350 }} placeholder="아이디" value={id} onChange={(e) => { setId(e.target.value); setError(''); }} autoComplete="off" spellCheck={false} />
        <input style={{ ...field, top: 414 }} placeholder="비밀번호" type={showPw ? 'text' : 'password'} value={pw} onChange={(e) => { setPw(e.target.value); setError(''); }} autoComplete="off" />
        <div role="button" onClick={() => setShowPw((v) => !v)} style={{ position: 'absolute', left: 890, top: 426, width: 30, height: 26, cursor: 'pointer' }} />

        <button type="submit" disabled={!ready} style={{ position: 'absolute', left: 510, top: 523, width: 420, height: 44, borderRadius: 6, border: 0, background: ready ? '#1c90fb' : '#d3d3d3', color: '#fff', fontSize: 16, fontWeight: 700, fontFamily: 'inherit', cursor: ready ? 'pointer' : 'default' }}>
          로그인
        </button>
        {error && <div style={{ position: 'absolute', left: 510, top: 500, width: 420, textAlign: 'center', fontSize: 13, color: '#e5484d', background: '#fafaff' }}>{error}</div>}
      </form>
    </div>
  );
}
