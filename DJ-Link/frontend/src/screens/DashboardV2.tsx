import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { POLICY_SUMMARY as P } from '../data/demo';
import dash from '../assets/wehago-dashboard.webp';
import moneyBag from '../assets/money-bag-3d.png';
import LaunchPopupV2 from './LaunchPopupV2';
import { useServiceUI, type UIKind } from './dj/ServiceUI';

type Hot = [number, number, number, number, UIKind | 'GO' | 'URL', string];
const APPS: [number, number, string][] = [
  [130, 265, '회계관리'], [208, 265, '급여관리'], [286, 265, '매출채권팩토링'], [364, 265, '전자세금계산서'], [130, 362, '거래처관리'], [208, 362, '기업신용평가'],
  [497, 265, '메신저'], [575, 265, '메일'], [653, 265, '게시판'], [731, 265, '문자'], [497, 362, '팩스'],
  [864, 265, '일정관리'], [942, 265, '연락처'], [1020, 265, 'WE드라이브'], [1098, 265, '법정교육'],
];
const NEWS = [
  '조세 소송에서 6대 로펌 이름값은 얼마나 될까',
  "관세청 'AI 전문인력' 500명 키운다",
  "안덕수도 SNS에 '세무조사 예고편' 띄울까",
  '세무조사 받기 좋은 날 따로 있다',
  '병원·마트·운송업은 왜 가입이 될 수 없나',
];
/** WEHAGO 메인 위의 클릭 영역 (1280 기준) */
const HOTS: Hot[] = [
  [737, 12, 72, 30, 'NOTICE', 'oneai'], [826, 10, 28, 32, 'GO', '/dj/00-a'], [872, 10, 26, 32, 'NOTICE', 'points'], [917, 10, 26, 32, 'NOTICE', 'help'], [962, 10, 26, 32, 'NOTICE', 'org'],
  [1002, 8, 140, 38, 'PROFILE', ''], [1140, 8, 34, 38, 'PROFILE', ''],
  [100, 168, 26, 26, 'DENY', 'WEHAGO 앱 관리'], [135, 168, 26, 26, 'DENY', 'WEHAGO 스토어'], [1154, 168, 28, 28, 'DENY', '홈 화면 설정'],
  ...APPS.map(([x, y, n]): Hot => [x - 8, y - 4, 70, 80, 'DENY', n]),
  [1177, 360, 82, 100, 'DENY', '세법/노무도우미'], [1177, 468, 82, 92, 'DENY', '세법/노무도우미'], [1177, 563, 82, 97, 'DENY', 'AI Edition'],
  [116, 552, 22, 22, 'LOAD', ''], [142, 552, 20, 22, 'LOAD', ''], [338, 552, 20, 22, 'LOAD', ''], [362, 552, 22, 22, 'LOAD', ''],
  [110, 636, 285, 155, 'NOTE', '선택한 날짜에 등록된 일정이 없어요.'], [748, 550, 24, 24, 'NOTICE', 'add-schedule'],
  [810, 540, 370, 180, 'GO', '/djbank'],
  [112, 865, 70, 26, 'DENY', '게시판'], [710, 856, 80, 44, 'LOAD', ''], [382, 1095, 128, 30, 'DENY', '게시판'],
  [180, 1233, 36, 28, 'LOAD', ''], [226, 1233, 36, 28, 'LOAD', ''], [274, 1233, 36, 28, 'LOAD', ''], [320, 1233, 28, 28, 'LOAD', ''], [355, 1233, 60, 28, 'LOAD', ''],
  ...NEWS.map((t, i): Hot => [412, 1282 + 48 * i, 360, 32, 'URL', `https://search.naver.com/search.naver?where=news&query=${encodeURIComponent(t)}`]),
  [100, 1272, 300, 245, 'URL', `https://search.naver.com/search.naver?where=news&query=${encodeURIComponent('관세 고액체납 명단 전자담배')}`],
  [112, 1548, 75, 28, 'NOTICE', 'notices'],
  [100, 1765, 690, 95, 'NOTICE', 'help'], [810, 1765, 370, 95, 'DENY', '근태관리'],
  [100, 1924, 280, 22, 'NOTICE', 'maint'],
  [96, 1964, 86, 22, 'NOTICE', 'oneai'], [192, 1964, 52, 22, 'NOTICE', 'terms'], [254, 1964, 92, 22, 'NOTICE', 'privacy'], [356, 1964, 106, 22, 'NOTICE', 'help'], [474, 1964, 72, 22, 'LOAD', ''],
];
/** 비어 있던 공지사항 칸을 채우는 목록 */
const BOARD: [string, string, string][] = [
  ["[공지] AI 정책자금 맞춤 추천 서비스 'DJ Bank AI' 오픈", '2026.12.07', 'ai-open'],
  ['[이벤트] DJ Bank 이용하고 ONE AI 혜택을 받아보세요', '2026.12.01', 'one-ai'],
  ['[안내] 비대면 계좌 조회 서비스 이용 관련 안내', '2026.11.28', 'acct-guide'],
  ['[점검] 12/13(일) 02:00~06:00 시스템 정기 점검', '2026.11.20', 'maint'],
];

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
  const sui = useServiceUI(scale);
  const onHot = ([, , , , k, d]: Hot) => {
    if (k === 'GO') nav(d);
    else if (k === 'URL') window.open(d, '_blank', 'noopener');
    else sui.run(k, d);
  };

  return (
    <div style={{ width: '100%', height: H * scale, overflow: 'hidden', background: '#fff' }}>
      <div style={{ width: W, height: H, position: 'relative', transform: `scale(${scale})`, transformOrigin: '0 0' }}>
        <img src={dash} alt="WEHAGO" draggable={false} style={{ display: 'block', width: W, height: H }} />
        {/* 헤더 사용자 이름: 캡처의 실명은 지우고 시연용 페르소나로 표시 */}
        <div style={{ position: 'absolute', left: 1000, top: 19, width: 119, height: 16, textAlign: 'right', fontSize: 12.5, lineHeight: '16px', color: '#888', letterSpacing: -0.3, whiteSpace: 'nowrap', pointerEvents: 'none' }}>김하늘 대표</div>

        {HOTS.map((h, i) => (
          <div key={i} role="button" onClick={() => onHot(h)} style={{ position: 'absolute', left: h[0], top: h[1], width: h[2], height: h[3], cursor: 'pointer' }} />
        ))}
        {/* 검색창 */}
        <input
          placeholder=""
          onKeyDown={(e) => { if (e.key === 'Enter') sui.run('LOAD', ''); }}
          style={{ position: 'absolute', left: 478, top: 113, width: 300, height: 32, border: 'none', outline: 'none', background: 'transparent', color: '#fff', fontSize: 16, fontFamily: 'inherit' }}
          onFocus={(e) => { e.currentTarget.style.background = 'rgba(30,40,90,0.95)'; }}
          onBlur={(e) => { if (!e.currentTarget.value) e.currentTarget.style.background = 'transparent'; }}
        />
        {/* 공지사항 */}
        <div style={{ position: 'absolute', left: 101, top: 1589, width: 688, height: 150, background: '#fff', borderRadius: '0 0 10px 10px', padding: '10px 16px', boxSizing: 'border-box', fontFamily: "Pretendard, 'Apple SD Gothic Neo', 'Noto Sans KR', sans-serif", letterSpacing: -0.3 }}>
          {BOARD.map(([t, d, k]) => (
            <div key={k} role="button" onClick={() => sui.run('NOTICE', k)} style={{ display: 'flex', alignItems: 'center', height: 32, fontSize: 13.5, color: '#333', cursor: 'pointer', borderBottom: '1px solid #f1f2f5' }}>
              <span style={{ flex: 1, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{t}</span>
              <span style={{ marginLeft: 16, color: '#999', fontSize: 12.5 }}>{d}</span>
            </div>
          ))}
        </div>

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

      {sui.ui}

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
