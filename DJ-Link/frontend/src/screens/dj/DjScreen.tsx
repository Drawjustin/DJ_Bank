import { CSSProperties, useEffect, useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { HotSpec, OVERLAY, SCREENS, byCode } from './registry';

/** 피그마 프레임 폭(1440 또는 1280)을 브라우저 폭에 맞춰 통째로 확대·축소 */
function useScale(w: number) {
  const [scale, setScale] = useState(() => window.innerWidth / w);
  useEffect(() => {
    const on = () => setScale(window.innerWidth / w);
    on();
    window.addEventListener('resize', on);
    return () => window.removeEventListener('resize', on);
  }, [w]);
  return scale;
}

const LAUNCH_SEEN = 'djlink.dj.launchSeen';
type Chat = null | 'home' | 'answer' | 'kakao';

/** 투명 클릭 영역 */
function Spot({ s, onClick }: { s: [number, number, number, number]; onClick: () => void }) {
  const [x, y, w, h] = s;
  return <div role="button" onClick={onClick} style={{ position: 'absolute', left: x, top: y, width: w, height: h, zIndex: 5, cursor: 'pointer' }} />;
}

/** 화면에 고정해서 띄우는 이미지 (챗봇 · 카카오톡). 좌표는 이미지 기준, k = 표시 배율 */
function Floating({ src, w, h, k, style, spots }: { src: string; w: number; h: number; k: number; style: CSSProperties; spots: [number, number, number, number, () => void][] }) {
  return (
    <div style={{ position: 'fixed', zIndex: 9000, width: w * k, height: h * k, ...style }}>
      <img src={src} alt="" draggable={false} style={{ width: '100%', height: '100%', display: 'block' }} />
      {spots.map(([x, y, sw, sh, fn], i) => (
        <div key={i} role="button" onClick={fn} style={{ position: 'absolute', left: x * k, top: y * k, width: sw * k, height: sh * k, cursor: 'pointer' }} />
      ))}
    </div>
  );
}

export default function DjScreen() {
  const { code = '00' } = useParams();
  const def = byCode[code];
  const scale = useScale(def?.w ?? 1440);
  const [msg, setMsg] = useState<string | null>(null);
  const [menu, setMenu] = useState(false);
  const [chat, setChat] = useState<Chat>(null);
  const [launch, setLaunch] = useState(false);
  const [kakaoToast, setKakaoToast] = useState(false);
  const nav = useNavigate();

  const go = (c: string) => nav(`/dj/${c}`);
  const toast = (m: string) => {
    setMsg(m);
    window.setTimeout(() => setMsg((cur) => (cur === m ? null : cur)), 2200);
  };

  // 화면이 바뀔 때: 맨 위로, 메뉴·챗봇 닫기, 화면별 동작
  useEffect(() => {
    window.scrollTo(0, 0);
    setMenu(false);
    setChat(null);
    setKakaoToast(false);
    setLaunch(code === '00' && !sessionStorage.getItem(LAUNCH_SEEN));
    const timers: number[] = [];
    if (def?.auto) timers.push(window.setTimeout(() => go(def.auto![1]), def.auto[0]));
    if (code === '07') timers.push(window.setTimeout(() => setKakaoToast(true), 3000));
    return () => timers.forEach((t) => window.clearTimeout(t));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [code]);

  if (!def) return <Navigate to="/dj/00" replace />;

  const onHot = ([, , , , type, dest]: HotSpec) => {
    if (type === 'NAVIGATE') go(dest);
    else if (type === 'URL') window.open(dest, '_blank', 'noopener');
    else if (type === 'SCROLL') window.scrollTo({ top: Number(dest) * scale, behavior: 'smooth' });
    else if (type === 'NOTE') toast(dest);
    else if (type === 'CHAT') setChat(dest === 'kakao' ? 'kakao' : 'home');
    else if (type === 'MAIN') nav('/main');
  };
  const closeLaunch = () => {
    sessionStorage.setItem(LAUNCH_SEEN, '1');
    setLaunch(false);
  };

  // 챗봇 패널은 프레임 기준 크기(315×514)를 화면 배율에 맞춰 오른쪽 위에 띄운다
  const ck = Math.max(scale, 0.75);

  return (
    <div style={{ width: '100%', height: def.h * scale, overflow: 'hidden', background: '#fff' }}>
      <div style={{ width: def.w, height: def.h, position: 'relative', transform: `scale(${scale})`, transformOrigin: '0 0' }}>
        <img src={def.img} alt={def.title} draggable={false} style={{ display: 'block', width: def.w, height: def.h }} />
        {def.hot.map((h, i) => (
          <Spot key={i} s={[h[0], h[1], h[2], h[3]]} onClick={() => onHot(h)} />
        ))}

        {/* 00 홈: 처음 들어올 때 WEHAGO 소식 팝업 */}
        {launch && (
          <div style={{ position: 'absolute', inset: 0, zIndex: 20, background: 'rgba(0,0,0,0.45)' }}>
            <div style={{ position: 'absolute', left: 270, top: 78, width: 901, height: 621 }}>
              <img src={OVERLAY.launch} alt="WEHAGO 소식" draggable={false} style={{ display: 'block', width: 901, height: 621 }} />
              <Spot s={[852, 6, 40, 36]} onClick={closeLaunch} />
              <Spot s={[836, 585, 60, 30]} onClick={closeLaunch} />
              <Spot s={[16, 585, 120, 30]} onClick={closeLaunch} />
              <Spot s={[760, 530, 125, 28]} onClick={closeLaunch} />
              <Spot s={[260, 339, 178, 46]} onClick={() => { closeLaunch(); go('02'); }} />
            </div>
          </div>
        )}
      </div>

      {/* AI 챗봇 (00-2 홈 → 00-4 답변) */}
      {chat === 'home' && (
        <Floating src={OVERLAY.chatHome} w={315} h={514} k={ck} style={{ right: 16, top: 56 * scale, borderRadius: 16, overflow: 'hidden', boxShadow: '0 8px 28px rgba(0,0,0,0.18)' }} spots={[
          [270, 2, 40, 40, () => setChat(null)],
          ...[293, 321, 348, 376, 404].map((y) => [10, y, 295, 26, () => setChat('answer')] as [number, number, number, number, () => void]),
        ]} />
      )}
      {chat === 'answer' && (
        <Floating src={OVERLAY.chatAnswer} w={634} h={1002} k={(315 / 634) * ck} style={{ right: 16, top: 56 * scale, borderRadius: 16, boxShadow: '0 8px 28px rgba(0,0,0,0.18)', overflow: 'hidden', background: '#fff' }} spots={[
          [10, 15, 60, 60, () => setChat('home')],
          [560, 15, 60, 55, () => setChat(null)],
          [20, 485, 280, 50, () => go('01')],
        ]} />
      )}

      {/* 07 조건 시뮬레이터: 카카오톡 알림 → 채팅창 */}
      {kakaoToast && chat !== 'kakao' && (
        <Floating src={OVERLAY.kakaoToast} w={360} h={152} k={ck} style={{ right: 0, bottom: 64, boxShadow: '0 6px 20px rgba(0,0,0,0.18)' }} spots={[
          [0, 40, 320, 112, () => { setKakaoToast(false); setChat('kakao'); }],
          [320, 4, 40, 34, () => setKakaoToast(false)],
        ]} />
      )}
      {chat === 'kakao' && (
        <Floating src={OVERLAY.kakaoChat} w={504} h={824} k={Math.min(ck, (window.innerHeight - 80) / 824)} style={{ right: 12, bottom: 60 }} spots={[[430, 20, 40, 36, () => setChat(null)]]} />
      )}

      {msg && (
        <div style={{ position: 'fixed', left: '50%', bottom: 48, transform: 'translateX(-50%)', zIndex: 9998, padding: '10px 18px', borderRadius: 10, background: 'rgba(17,17,17,0.85)', color: '#fff', fontSize: 14 }}>
          {msg}
        </div>
      )}

      {/* 시연용 화면 이동 메뉴 (피그마 프로토타입의 화면 목록 역할) */}
      <div style={{ position: 'fixed', right: 16, bottom: 16, zIndex: 9999, fontSize: 13 }}>
        {menu && (
          <div style={{ marginBottom: 8, maxHeight: '70vh', overflowY: 'auto', background: '#fff', border: '1px solid #e5e7eb', borderRadius: 12, boxShadow: '0 8px 24px rgba(0,0,0,0.12)', padding: 6, width: 260 }}>
            {SCREENS.map((s) => (
              <div
                key={s.code}
                role="button"
                onClick={() => go(s.code)}
                style={{ padding: '7px 10px', borderRadius: 8, cursor: 'pointer', background: s.code === code ? '#e8eefe' : undefined, color: s.code === code ? '#2f5bea' : '#1f2329', display: 'flex', gap: 8 }}
              >
                <span style={{ width: 38, color: '#6b7280', flexShrink: 0 }}>{s.code}</span>
                <span>{s.title}</span>
              </div>
            ))}
            <div role="button" onClick={() => { sessionStorage.removeItem(LAUNCH_SEEN); go('00'); setLaunch(true); }} style={{ padding: '7px 10px', borderRadius: 8, cursor: 'pointer', color: '#6b7280', borderTop: '1px solid #eef0f3', marginTop: 4 }}>
              첫 팝업 다시 보기
            </div>
            <div role="button" onClick={() => nav('/main')} style={{ padding: '7px 10px', borderRadius: 8, cursor: 'pointer', color: '#6b7280' }}>
              ← WEHAGO 메인으로
            </div>
          </div>
        )}
        <div role="button" onClick={() => setMenu((m) => !m)} style={{ marginLeft: 'auto', width: 'fit-content', padding: '8px 14px', borderRadius: 20, background: '#2f5bea', color: '#fff', cursor: 'pointer', boxShadow: '0 4px 12px rgba(47,91,234,0.35)' }}>
          {menu ? '닫기' : `화면 목록 · ${code}`}
        </div>
      </div>
    </div>
  );
}
