import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { POLICY_SUMMARY as P } from '../data/demo';
import dash from '../assets/wehago-dashboard.webp';
import moneyBag from '../assets/money-bag-3d.png';
import LaunchPopupV2 from './LaunchPopupV2';

/**
 * 04 WEHAGO 메인 대시보드 (2026-12 실제 화면 캡처, 1280 기준 @2x).
 * 캡처 위에 시연용 동작만 얹는다: 로그인 직후 소식 팝업(?popup=news), 잠시 후 정책자금 알림(07), DJ Bank 진입.
 */
const W = 1280;
const H = 2039;
const LAUNCH_SEEN = 'djlink.dj.launchSeen';
/** 실제 WEHAGO 소식 팝업 크기·위치 (1280 기준 가로 1060, 위 90). 통합본 팝업(901×621)을 이 크기로 키운다. */
const POPUP = { w: 1060, top: 90 };

export default function DashboardV2() {
  const nav = useNavigate();
  const [params, setParams] = useSearchParams();
  const showNews = params.get('popup') === 'news';
  const [alert, setAlert] = useState(params.get('alert') === '1');
  const [scale, setScale] = useState(() => window.innerWidth / W);

  useEffect(() => {
    const on = () => setScale(window.innerWidth / W);
    window.addEventListener('resize', on);
    return () => window.removeEventListener('resize', on);
  }, []);
  // 소식 팝업을 닫고 잠시 뒤 정책자금 알림이 도착하는 연출 (?alert=1 이면 바로)
  useEffect(() => {
    if (alert || showNews) return;
    const t = setTimeout(() => setAlert(true), 2500);
    return () => clearTimeout(t);
  }, [alert, showNews]);

  const closeNews = () => { sessionStorage.setItem(LAUNCH_SEEN, '1'); params.delete('popup'); setParams(params, { replace: true }); };
  const openFunds = () => nav('/djbank');

  return (
    <div style={{ width: '100%', height: H * scale, overflow: 'hidden', background: '#fff' }}>
      <div style={{ width: W, height: H, position: 'relative', transform: `scale(${scale})`, transformOrigin: '0 0' }}>
        <img src={dash} alt="WEHAGO" draggable={false} style={{ display: 'block', width: W, height: H }} />
        {/* 헤더 사용자 이름: 캡처의 실명은 지우고 시연용 페르소나로 표시 */}
        <div style={{ position: 'absolute', left: 1000, top: 19, width: 119, height: 16, textAlign: 'right', fontSize: 12.5, lineHeight: '16px', color: '#888', letterSpacing: -0.3, whiteSpace: 'nowrap', pointerEvents: 'none' }}>김소연 사원</div>

        {/* ERP > DJ Bank 타일 */}
        <div role="button" onClick={openFunds} style={{ position: 'absolute', left: 276, top: 362, width: 74, height: 82, cursor: 'pointer' }} />

        {alert && (
          <>
            {/* 종 알림 점, DJ Bank 타일 배지 */}
            <span style={{ position: 'absolute', left: 845, top: 15, width: 7, height: 7, borderRadius: 4, background: '#ff4d5e' }} />
            <div role="button" onClick={openFunds} style={{ position: 'absolute', left: 326, top: 361, background: '#ff4d5e', color: '#fff', fontSize: 11, fontWeight: 700, borderRadius: 9, padding: '1px 6px', cursor: 'pointer', boxShadow: '0 1px 3px rgba(0,0,0,0.3)' }}>{P.newCount}</div>

            {/* 검색창 아래 정책자금 알림 */}
            <div style={{ position: 'absolute', left: 0, top: 160, width: W, display: 'flex', justifyContent: 'center', pointerEvents: 'none' }}>
              <div role="button" onClick={openFunds} style={{ pointerEvents: 'auto', display: 'flex', alignItems: 'center', gap: 10, padding: '6px 14px', background: 'rgba(255,255,255,0.14)', border: '1px solid rgba(255,255,255,0.35)', borderRadius: 18, animation: 'djl-drop .45s ease-out', color: '#fff', fontSize: 14, cursor: 'pointer', whiteSpace: 'nowrap', letterSpacing: -0.4 }}>
                <span style={{ width: 22, height: 22, borderRadius: 11, background: 'linear-gradient(#ffd84d, #f5a623)', color: '#8a5a00', fontSize: 12, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>₩</span>
                <span>우리 회사가 받을 수 있는 정책자금 <b style={{ color: '#ffe066' }}>{P.matchCount}건 · 최대 {P.maxAmountLong}</b></span>
                <span style={{ width: 1, height: 14, background: 'rgba(255,255,255,0.4)' }} />
                <span style={{ background: '#ff4d5e', borderRadius: 9, padding: '2px 6px', fontSize: 10, fontWeight: 700 }}>NEW {P.newCount}</span>
                <span style={{ fontSize: 13, opacity: 0.9 }}>새 공고가 올라왔어요</span>
                <b style={{ fontSize: 13 }}>확인하기 ›</b>
              </div>
            </div>

            {/* 오른쪽 배너 자리: AI 정책자금 알림 */}
            <div style={{ position: 'absolute', left: 810, top: 539, width: 369, height: 180, boxSizing: 'border-box', background: 'linear-gradient(90deg, #eef2ff, #f3ecff)', border: '1px solid #d9ddf7', borderRadius: 10, overflow: 'hidden', color: '#333', letterSpacing: -0.4 }}>
              <img src={moneyBag} alt="" style={{ position: 'absolute', left: 233, top: 49, width: 124, height: 108, objectFit: 'contain' }} />
              <span style={{ position: 'absolute', left: 23, top: 19, background: '#6b4df5', color: '#fff', borderRadius: 9, padding: '2px 7px', fontSize: 10, fontWeight: 700 }}>AI 정책자금 알림</span>
              <div style={{ position: 'absolute', left: 23, top: 45, fontSize: 14, fontWeight: 700 }}>받을 수 있는 정책자금</div>
              <div style={{ position: 'absolute', left: 22, top: 65, fontSize: 26, fontWeight: 900, color: '#2f5bea', letterSpacing: -1 }}>{P.matchCount}건 · 최대 {P.maxAmountShort}</div>
              <div style={{ position: 'absolute', left: 23, top: 103, fontSize: 12, color: '#555' }}>새 공고 {P.newCount}건 · <span style={{ fontWeight: 500, color: '#e5484d' }}>마감 임박 {P.urgentCount}건 (D-{P.urgentDday})</span></div>
              <div role="button" onClick={openFunds} style={{ position: 'absolute', left: 23, top: 133, padding: '6px 14px', background: '#1f232b', borderRadius: 15, color: '#fff', fontSize: 12, fontWeight: 500, cursor: 'pointer' }}>맞춤 공고 보기 ›</div>
            </div>
          </>
        )}

      </div>

      {/* 로그인 직후: 통합본 00 맨처음 팝업. 실제 WEHAGO 소식 팝업처럼 화면에 고정하고, 창 높이에 맞춰 크기를 정한다. */}
      {showNews && (() => {
        const k = Math.min((POPUP.w / 901) * scale, (window.innerHeight - 32) / 621);
        const left = (window.innerWidth - 901 * k) / 2;
        const top = Math.max(16, Math.min(POPUP.top * scale, window.innerHeight - 621 * k - 16));
        return (
          <div style={{ position: 'fixed', inset: 0, zIndex: 50, background: 'rgba(0,0,0,0.45)' }}>
            <div style={{ position: 'absolute', left, top, width: 901, height: 621, transform: `scale(${k})`, transformOrigin: '0 0' }}>
              <LaunchPopupV2 onClose={closeNews} onRecommend={() => { sessionStorage.setItem(LAUNCH_SEEN, '1'); nav('/dj/02'); }} />
            </div>
          </div>
        );
      })()}
    </div>
  );
}
