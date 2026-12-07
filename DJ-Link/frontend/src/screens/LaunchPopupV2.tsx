import type { CSSProperties } from 'react';
import cube from '../assets/dj/popup/cube.png';
import logos from '../assets/dj/popup/logos.png';
import icon0 from '../assets/dj/popup/icon0.png';
import icon1 from '../assets/dj/popup/icon1.png';
import icon2 from '../assets/dj/popup/icon2.png';
import icon3 from '../assets/dj/popup/icon3.png';
import icon4 from '../assets/dj/popup/icon4.png';

/**
 * 통합본 "00 맨처음 팝업" (WEHAGO 소식)을 글자로 다시 만든 것.
 * 좌표는 Figma 프레임(901×621) 기준이고, 바깥에서 transform scale로 키워도 글자가 선명하다.
 * 그림은 로고·아이콘·DJ 큐브만 잘라 쓴다.
 */
const FONT = "Pretendard, 'Apple SD Gothic Neo', 'Noto Sans KR', sans-serif";

const NEWS = [
  { icon: icon0, title: 'DJ Bank AI 오픈', tag: '서비스', body: 'DJ Bank 지원사업에서 정책자금 · 보조금 공고를 AI로 추천받아 보세요.', date: '2026.12.07' },
  { icon: icon1, title: '새로운 서비스 소식', tag: '서비스', body: '새롭게 제공되는 서비스와 주요 기능을 확인해 보세요.', date: '2026.09.30' },
  { icon: icon2, title: 'DJB 직장인 신용대출 상품 안내', tag: '이벤트', body: 'WEHAGO 이용 기업 임직원이라면, 비대면으로 대출 한도를 조회하는 방법을 알아보세요.', date: '2026.11.26' },
  { icon: icon3, title: '법정교육, 이수 완료?', tag: '서비스', body: '아직 남은 2026년 법정의무교육, 지금 신청하고 연말 부담을 덜어보세요.', date: '2026.10.21' },
  { icon: icon4, title: '연말정산 온·오프라인 교육', tag: '중요', body: '다가오는 연말정산, 원하는 방식으로 다양하게 학습하세요!', date: '2026.11.11' },
];
const TAG: Record<string, [string, string]> = { 서비스: ['#eaf0fe', '#2f6bf0'], 이벤트: ['#fef3e2', '#e8890c'], 중요: ['#fdecec', '#e5484d'] };
const TABS = ['전체 5', '중요 1', '서비스 3', '이벤트 1'];

const abs = (x: number, y: number, s: CSSProperties = {}): CSSProperties => ({ position: 'absolute', left: x, top: y, ...s });

function Box({ on }: { on?: boolean }) {
  return <span style={{ display: 'inline-block', width: 12, height: 12, borderRadius: 2, background: on ? '#1e6bff' : '#fff', verticalAlign: -2, marginRight: 6 }} />;
}

export default function LaunchPopupV2({ onClose, onRecommend }: { onClose: () => void; onRecommend: () => void }) {
  return (
    <div style={{ position: 'relative', width: 901, height: 621, fontFamily: FONT, letterSpacing: -0.3, color: '#222', userSelect: 'none' }}>
      {/* 카드 */}
      <div style={abs(0, 0, { width: 901, height: 621, background: '#f0f2f6', borderRadius: 12, overflow: 'hidden', boxShadow: '0 10px 40px rgba(0,0,0,0.28)' })}>
        <div style={abs(22, 13, { fontSize: 15, fontWeight: 700, lineHeight: '22px' })}>WEHAGO 소식</div>
        <div role="button" onClick={onClose} style={abs(852, 8, { width: 36, height: 32, cursor: 'pointer' })}>
          <svg width="36" height="32" viewBox="0 0 36 32"><path d="M12 10 L24 22 M24 10 L12 22" stroke="#333" strokeWidth="1.6" /></svg>
        </div>

        {/* 탭 */}
        <div style={abs(26, 45, { display: 'flex', gap: 5 })}>
          {TABS.map((t, i) => (
            <span key={t} style={{ height: 18, padding: '0 7px', borderRadius: 9, fontSize: 10, lineHeight: '18px', fontWeight: i ? 400 : 700, background: i ? '#fff' : '#333', color: i ? '#666' : '#fff' }}>{t}</span>
          ))}
        </div>

        {/* 소식 목록 */}
        {NEWS.map((n, i) => {
          const top = [75, 165, 254, 343, 432][i];
          const [bg, fg] = TAG[n.tag];
          return (
            <div key={n.title} style={abs(26, top, { width: 186, height: 83, boxSizing: 'border-box', background: '#fff', borderRadius: 8, border: i === 0 ? '1px solid #333' : '1px solid transparent' })}>
              <img src={n.icon} alt="" style={abs(8, 8, { width: 24, height: 24 })} />
              <div style={abs(36, 11, { width: 108, fontSize: 11.5, fontWeight: 700, lineHeight: '18px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' })}>{n.title}</div>
              <span style={abs(186 - 40 - (n.tag.length > 2 ? 6 : 0), 12, { padding: '0 4px', height: 16, lineHeight: '16px', borderRadius: 3, fontSize: 9.5, background: bg, color: fg })}>{n.tag}</span>
              <div style={abs(10, 37, { width: 166, fontSize: 8.5, lineHeight: '13px', color: '#666', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' })}>{n.body}</div>
              <div style={abs(10, 65, { fontSize: 8.5, color: '#666' })}>{n.date}</div>
            </div>
          );
        })}

        {/* 배너 */}
        <div style={abs(226, 45, { width: 653, height: 522, borderRadius: 12, overflow: 'hidden', background: 'linear-gradient(115deg, #5b9dfb 0%, #5a8af8 50%, #6a64ee 100%)' })}>
          <img src={logos} alt="제주은행 · DJ Bank · DOUZONE" style={abs(24, 27, { width: 280, height: 34 })} />
          <div style={abs(34, 82, { fontSize: 19.5, color: '#fff', lineHeight: '28px' })}>흩어진 정책자금, 우리 회사에 맞는 것만</div>
          <div style={abs(32, 116, { fontSize: 40, fontWeight: 700, color: '#fff', lineHeight: '52px', letterSpacing: -1 })}>DJ Bank AI가<br />골라드려요</div>
          <div style={abs(34, 240, { fontSize: 14, color: '#fff', lineHeight: '22px' })}>기업마당 공고 1,324건을 우리 회사의 지역 · 업종 · 목적과 비교해 드려요.</div>
          <div role="button" onClick={onRecommend} style={abs(35, 295, { width: 176, height: 45, borderRadius: 8, background: '#fff', color: '#2f5bea', fontSize: 15.5, fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, cursor: 'pointer' })}>
            AI 맞춤 추천 받기
            <svg width="8" height="13" viewBox="0 0 8 13"><path d="M1.5 1.5 L6.5 6.5 L1.5 11.5" fill="none" stroke="#2f5bea" strokeWidth="1.8" /></svg>
          </div>
          <img src={cube} alt="" style={abs(334, 261, { width: 315, height: 213 })} />
          <div style={abs(0, 476, { width: 653, height: 46, background: '#254775' })}>
            <div style={abs(0, 15, { width: 517, textAlign: 'right', fontSize: 10.5, color: '#fff', lineHeight: '16px' })}>DJ Bank는 (주)더존비즈온과 함께하는 (주)제주은행의 디지털 뱅킹 서비스입니다.</div>
            <div role="button" onClick={onClose} style={abs(536, 15, { fontSize: 10.5, color: '#fff', lineHeight: '16px', cursor: 'pointer', whiteSpace: 'nowrap' })}><Box />오늘 하루 보지 않기</div>
          </div>
        </div>

        {/* 하단 바 */}
        <div style={abs(0, 578, { width: 901, height: 43, background: '#333' })}>
          <div role="button" onClick={onClose} style={abs(18, 13, { fontSize: 11.5, color: '#fff', lineHeight: '17px', cursor: 'pointer' })}><Box />오늘 하루 보지 않기</div>
          <div role="button" onClick={onClose} style={abs(836, 13, { fontSize: 11.5, color: '#fff', lineHeight: '17px', cursor: 'pointer', whiteSpace: 'nowrap' })}>✕ 닫기</div>
        </div>
      </div>
    </div>
  );
}
