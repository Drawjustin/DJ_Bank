/** 카카오톡 채팅창 · DJ Bank (피그마 '카카오톡 채팅창 · DJ Bank' 440×900 그대로, 대화 영역은 실제로 스크롤된다) */
const BODY = `김하늘님 회사에 맞는 정책자금 공고가
있어 알려드려요.

■ 지원 내용: 화장품 생산자금 융자
■ 지원 대상: 화장품 생산 발주서
(또는 발주 증빙서류)가 있는 중소기업
■ 지원 한도: 1회 최대 1억 5,000만 원
(기업당 연 3억 원, 연 2회 신청)
■ 대출 기간: 5년 이내 (거치 2년 이내)
■ 대출 금리: 정책자금 기준금리 -0.3%p
(업력 7년 미만 기업)
■ 신청 기간: 예산 소진 시까지 수시 접수
■ 신청 방법: 중진공 누리집에서 신청

※ 기업평가 결과에 따라 지원 여부와
금액이 달라질 수 있어요.
문의: 중소기업 통합콜센터 1357`;

const W = 440, HEAD = 161, FOOT = 140;
const ink = { stroke: '#222', strokeWidth: 1.6, fill: 'none', strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };

export default function KakaoChat({ k, onClose, onDetail }: { k: number; onClose: () => void; onDetail: () => void }) {
  // 화면 높이에 맞춰 창 높이를 줄이고, 줄어든 만큼 대화 영역이 스크롤된다
  const H = Math.max(520, Math.min(760, window.innerHeight / k - 28));
  const mid = H - HEAD - FOOT;
  return (
    <div className="djl-kakao-in" style={{ position: 'fixed', right: 12, bottom: 12, zIndex: 9000, width: W * k, height: H * k }}>
      <div style={{ width: W, height: H, transform: `scale(${k})`, transformOrigin: '0 0', background: '#bacee0', borderRadius: 2, boxShadow: '0 10px 32px rgba(0,0,0,.28), 0 0 0 1px rgba(0,0,0,.08)', fontFamily: "'Noto Sans KR', 'Apple SD Gothic Neo', sans-serif", position: 'relative', overflow: 'hidden', userSelect: 'none' }}>
        <style>{'.djl-kk-sc::-webkit-scrollbar{width:6px}.djl-kk-sc::-webkit-scrollbar-thumb{background:#9aa9b6;border-radius:3px}.djl-kk-sc::-webkit-scrollbar-track{background:transparent}.djl-kk-btn:hover{background:#ececec!important}'}</style>
        {/* 창 단추 */}
        <svg width={W} height={36} style={{ position: 'absolute', left: 0, top: 0 }}>
          <path d="M347 19.5h11" stroke="#444" strokeWidth={1.4} />
          <rect x={378.5} y={13.5} width={10} height={10} stroke="#444" strokeWidth={1.4} fill="none" />
          <path d="M411 13l11 11M422 13l-11 11" stroke="#444" strokeWidth={1.4} />
        </svg>
        <div role="button" title="닫기" onClick={onClose} style={{ position: 'absolute', left: 403, top: 5, width: 32, height: 28, cursor: 'pointer' }} />
        {/* 채널 머리 */}
        <div style={{ position: 'absolute', left: 17, top: 45, width: 50, height: 50, borderRadius: 16, background: '#e8eefe', color: '#2f5bea', fontSize: 24, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>D</div>
        <div style={{ position: 'absolute', left: 79, top: 45, fontSize: 18, lineHeight: '26px', fontWeight: 700, color: '#111', display: 'flex', alignItems: 'center', gap: 6 }}>
          DJ Bank
          <svg width={16} height={16}><circle cx={8} cy={8} r={8} fill="#3a3a3a" /><path d="M4.5 8.2l2.3 2.2 4.4-4.6" stroke="#fff" strokeWidth={1.6} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </div>
        <div style={{ position: 'absolute', left: 79, top: 73, fontSize: 13, lineHeight: '20px', color: '#4a5560' }}>1588-0000 ▾</div>
        <svg width={60} height={24} style={{ position: 'absolute', left: 368, top: 57 }}>
          <circle cx={10} cy={10} r={7} {...ink} /><path d="M15 15l5 5" {...ink} />
          <path d="M37 6h18M37 12h18M37 18h18" {...ink} />
        </svg>
        <div style={{ position: 'absolute', left: 15, top: 109, width: 412, height: 44, background: '#fff', borderRadius: 4, display: 'flex', fontSize: 14, color: '#222' }}>
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, cursor: 'pointer' }}>
            <span style={{ background: '#222', color: '#fff', fontSize: 9, fontWeight: 700, borderRadius: 8, padding: '2px 5px', lineHeight: '13px' }}>Ch</span>
            <b style={{ fontSize: 13, marginLeft: -6, marginTop: -8 }}>+</b>채널 추가
          </div>
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7, cursor: 'pointer' }}>
            <svg width={17} height={17}><circle cx={8.5} cy={8.5} r={7.5} {...ink} /><path d="M3.2 3.2l10.6 10.6" {...ink} /></svg>알림톡 받지 않기
          </div>
        </div>
        {/* 대화 영역 (스크롤) */}
        <div className="djl-kk-sc" onWheel={(e) => e.stopPropagation()} style={{ position: 'absolute', left: 0, top: HEAD, width: W, height: mid, overflowY: 'auto', overscrollBehavior: 'contain' }}>
          <div style={{ position: 'relative', height: 608 }}>
            <div style={{ position: 'absolute', left: 135, top: 12, width: 170, height: 24, borderRadius: 12, background: 'rgba(0,0,0,.1)', color: '#fff', fontSize: 11, lineHeight: '24px', textAlign: 'center' }}>2026년 11월 14일 토요일</div>
            <div style={{ position: 'absolute', left: 12, top: 52, width: 38, height: 38, borderRadius: 13, background: '#e8eefe', color: '#2f5bea', fontSize: 18, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>D</div>
            <div style={{ position: 'absolute', left: 58, top: 52, fontSize: 12, lineHeight: '17px', color: '#3a4450' }}>DJ Bank</div>
            <div style={{ position: 'absolute', left: 58, top: 74, width: 300, height: 510, background: '#fff', borderRadius: 10, overflow: 'hidden' }}>
              <div style={{ height: 36, background: '#fee500', color: '#3c1e1e', fontSize: 13, fontWeight: 700, lineHeight: '36px', paddingLeft: 14 }}>알림톡 도착</div>
              <div style={{ position: 'absolute', left: 14, top: 50, width: 272, fontSize: 15, lineHeight: '22px', fontWeight: 700, color: '#111', whiteSpace: 'pre-line' }}>{'[맞춤 공고]\n2026년 중소기업 K-뷰티론 정책자금'}</div>
              <div style={{ position: 'absolute', left: 14, top: 104, width: 272, fontSize: 13, lineHeight: '20px', color: '#222', whiteSpace: 'pre-line', letterSpacing: -0.2 }}>{BODY}</div>
              <div className="djl-kk-btn" role="button" onClick={onDetail} style={{ position: 'absolute', left: 14, top: 458, width: 272, height: 38, boxSizing: 'border-box', background: '#f5f5f5', border: '1px solid #e2e2e2', borderRadius: 6, fontSize: 13, fontWeight: 500, color: '#222', lineHeight: '36px', textAlign: 'center', cursor: 'pointer' }}>공고 자세히 보기</div>
            </div>
            <div style={{ position: 'absolute', left: 364, top: 567, fontSize: 11, lineHeight: '16px', color: '#55606b' }}>오후 3:12</div>
          </div>
        </div>
        {/* 입력 영역 */}
        <div style={{ position: 'absolute', left: 0, top: H - FOOT, width: W, height: FOOT, background: '#fff' }}>
          <div style={{ position: 'absolute', left: 14, top: 16, width: 1, height: 18, background: '#333', animation: 'djlCaret 1s steps(1) infinite' }} />
          <div style={{ position: 'absolute', left: 17, top: 13, fontSize: 14, lineHeight: '21px', color: '#a0a0a0' }}>메시지 입력</div>
          <svg width={70} height={24} style={{ position: 'absolute', left: 14, top: 104 }}>
            <path d="M3 2h7l5 5v12H3z" stroke="#333" strokeWidth={1.4} fill="none" strokeLinejoin="round" /><path d="M10 2v5h5" stroke="#333" strokeWidth={1.4} fill="none" />
            <path d="M34 2v14h14M30 6h14v14" stroke="#333" strokeWidth={1.4} fill="none" />
          </svg>
          <div style={{ position: 'absolute', left: 280, top: 115, width: 56, height: 1, background: '#c8c8c8' }} />
          <div style={{ position: 'absolute', left: 330, top: 109, width: 12, height: 12, boxSizing: 'border-box', borderRadius: '50%', background: '#fff', border: '1px solid #b0b0b0' }} />
          <div style={{ position: 'absolute', left: 360, top: 92, width: 66, height: 36, borderRadius: 4, background: '#f0f0f0', color: '#b8b8b8', fontSize: 14, lineHeight: '36px', textAlign: 'center' }}>전송</div>
          <style>{'@keyframes djlCaret{50%{opacity:0}}'}</style>
        </div>
      </div>
    </div>
  );
}
