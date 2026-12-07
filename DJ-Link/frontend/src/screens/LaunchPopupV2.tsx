import { useState, type CSSProperties } from 'react';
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
const TABS: [string, string | null][] = [['전체 5', null], ['중요 1', '중요'], ['서비스 3', '서비스'], ['이벤트 1', '이벤트']];
/** 왼쪽 소식을 누르면 오른쪽에 보이는 본문 (첫 소식은 배너) */
const DETAIL: string[][] = [
  [],
  ['WEHAGO에 새로 들어온 서비스와 주요 기능 업데이트를 모아 안내해 드려요.', '· DJ Bank 지원사업: 정책자금·보조금 공고 찾기와 AI 맞춤 추천', '· ONE AI: 전일 자금·매출 현황을 매일 아침 요약', '· 전자결재: 품의서 초안을 AI가 작성'],
  ['WEHAGO를 쓰는 기업의 임직원이라면 제주은행 직장인 신용대출 한도를 비대면으로 조회할 수 있어요.', '· 조회해도 신용점수에 영향이 없어요.', '· 기간: 2026.11.26 ~ 2027.01.31', '· 조회 고객 중 추첨으로 모바일 상품권을 드려요.'],
  ['2026년 법정의무교육(성희롱 예방, 개인정보 보호, 직장 내 장애인 인식 개선, 산업안전보건)을 아직 다 듣지 않았다면 연말 전에 신청해 주세요.', '· WEHAGO > 법정교육에서 바로 신청할 수 있어요.', '· 이수 현황은 회사 관리자가 한 번에 확인할 수 있어요.'],
  ['다가오는 연말정산, 온라인 강의와 오프라인 설명회 중 편한 방식으로 준비하세요.', '· 온라인: 12.15 ~ 2027.01.31 언제든 수강', '· 오프라인: 2027.01.08(금) 14:00 제주 웰컴센터', '· 신청: WEHAGO > 교육 > 연말정산'],
];

const abs = (x: number, y: number, s: CSSProperties = {}): CSSProperties => ({ position: 'absolute', left: x, top: y, ...s });

function Box({ on }: { on?: boolean }) {
  return <span style={{ display: 'inline-block', width: 12, height: 12, borderRadius: 2, background: on ? '#1e6bff' : '#fff', verticalAlign: -2, marginRight: 6 }} />;
}

export default function LaunchPopupV2({ onClose, onRecommend }: { onClose: () => void; onRecommend: () => void }) {
  const [tab, setTab] = useState(0);
  const [sel, setSel] = useState(0);
  const [skip, setSkip] = useState(false);
  const list = NEWS.map((n, i) => ({ ...n, i })).filter((n) => !TABS[tab][1] || n.tag === TABS[tab][1]);
  const cur = NEWS[sel];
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
          {TABS.map(([t], i) => (
            <span key={t} role="button" onClick={() => { setTab(i); const f = NEWS.findIndex((n) => !TABS[i][1] || n.tag === TABS[i][1]); setSel(f < 0 ? 0 : f); }} style={{ height: 18, padding: '0 7px', borderRadius: 9, fontSize: 10, lineHeight: '18px', fontWeight: i === tab ? 700 : 400, background: i === tab ? '#333' : '#fff', color: i === tab ? '#fff' : '#666', cursor: 'pointer' }}>{t}</span>
          ))}
        </div>

        {/* 소식 목록 */}
        {list.map((n, k) => {
          const top = [75, 165, 254, 343, 432][k];
          const [bg, fg] = TAG[n.tag];
          return (
            <div key={n.title} role="button" onClick={() => setSel(n.i)} style={abs(26, top, { width: 186, height: 83, boxSizing: 'border-box', background: '#fff', borderRadius: 8, cursor: 'pointer', border: n.i === sel ? '1px solid #333' : '1px solid transparent' })}>
              <img src={n.icon} alt="" style={abs(8, 8, { width: 24, height: 24 })} />
              <div style={abs(36, 11, { width: 108, fontSize: 11.5, fontWeight: 700, lineHeight: '18px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' })}>{n.title}</div>
              <span style={abs(186 - 40 - (n.tag.length > 2 ? 6 : 0), 12, { padding: '0 4px', height: 16, lineHeight: '16px', borderRadius: 3, fontSize: 9.5, background: bg, color: fg })}>{n.tag}</span>
              <div style={abs(10, 37, { width: 166, fontSize: 8.5, lineHeight: '13px', color: '#666', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' })}>{n.body}</div>
              <div style={abs(10, 65, { fontSize: 8.5, color: '#666' })}>{n.date}</div>
            </div>
          );
        })}

        {/* 다른 소식을 고르면 본문 */}
        {sel !== 0 && (
          <div style={abs(226, 45, { width: 653, height: 522, borderRadius: 12, background: '#fff', padding: '30px 34px', boxSizing: 'border-box' })}>
            <span style={{ padding: '2px 6px', borderRadius: 3, fontSize: 11, background: TAG[cur.tag][0], color: TAG[cur.tag][1] }}>{cur.tag}</span>
            <div style={{ marginTop: 12, fontSize: 22, fontWeight: 700, lineHeight: '30px' }}>{cur.title}</div>
            <div style={{ marginTop: 6, fontSize: 12, color: '#888' }}>{cur.date} · WEHAGO</div>
            <div style={{ height: 1, background: '#eceef2', margin: '18px 0' }} />
            {DETAIL[sel].map((p, i) => <p key={i} style={{ margin: '0 0 10px', fontSize: 14, lineHeight: '23px', color: '#333' }}>{p}</p>)}
          </div>
        )}

        {/* 배너 */}
        {sel === 0 && <div style={abs(226, 45, { width: 653, height: 522, borderRadius: 12, overflow: 'hidden', background: 'linear-gradient(115deg, #5b9dfb 0%, #5a8af8 50%, #6a64ee 100%)' })}>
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
            <div role="button" onClick={() => { setSkip(true); window.setTimeout(onClose, 180); }} style={abs(536, 15, { fontSize: 10.5, color: '#fff', lineHeight: '16px', cursor: 'pointer', whiteSpace: 'nowrap' })}><Box on={skip} />오늘 하루 보지 않기</div>
          </div>
        </div>}

        {/* 하단 바 */}
        <div style={abs(0, 578, { width: 901, height: 43, background: '#333' })}>
          <div role="button" onClick={() => { setSkip(true); window.setTimeout(onClose, 180); }} style={abs(18, 13, { fontSize: 11.5, color: '#fff', lineHeight: '17px', cursor: 'pointer' })}><Box on={skip} />오늘 하루 보지 않기</div>
          <div role="button" onClick={onClose} style={abs(836, 13, { fontSize: 11.5, color: '#fff', lineHeight: '17px', cursor: 'pointer', whiteSpace: 'nowrap' })}>✕ 닫기</div>
        </div>
      </div>
    </div>
  );
}
