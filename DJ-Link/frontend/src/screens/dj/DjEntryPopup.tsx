import type { CSSProperties } from 'react';
import moneyBag from '../../assets/money-bag-3d.png';
import home from '../../assets/dj/chrome/home_full.webp';
import { NOTICE_COUNT_TEXT } from '../../noticeCount';

/**
 * DJ Bank 들어올 때 뜨는 안내 팝업 (실제 DJ Bank 출시 팝업 형식, 960×660).
 * 글자·아이콘은 모두 HTML/SVG라서 화면 배율과 상관없이 선명하다. 가운데 노트북 안 화면만 그림(00 홈).
 */
const FONT = "Pretendard, 'Apple SD Gothic Neo', 'Noto Sans KR', sans-serif";
const abs = (x: number, y: number, s: CSSProperties = {}): CSSProperties => ({ position: 'absolute', left: x, top: y, ...s });

function Tile({ x, y, size, from, to, children }: { x: number; y: number; size: number; from: string; to: string; children: React.ReactNode }) {
  return (
    <div style={abs(x, y, { width: size, height: size, borderRadius: size * 0.28, background: `linear-gradient(145deg, ${from}, ${to})`, boxShadow: `0 10px 24px ${to}66, inset 0 1px 1px rgba(255,255,255,0.6)`, display: 'flex', alignItems: 'center', justifyContent: 'center' })}>
      {children}
    </div>
  );
}

export default function DjEntryPopup({ onClose, onRecommend, onGuide }: { onClose: () => void; onRecommend: () => void; onGuide: () => void }) {
  return (
    <div style={{ position: 'relative', width: 960, height: 660, borderRadius: 24, overflow: 'hidden', fontFamily: FONT, letterSpacing: -0.4, color: '#111', userSelect: 'none',
      background: 'radial-gradient(520px 300px at 0% 0%, #e9ecff 0%, rgba(233,236,255,0) 70%), radial-gradient(600px 360px at 100% 100%, #eee8ff 0%, rgba(238,232,255,0) 70%), #fbfbff',
      boxShadow: '0 20px 60px rgba(0,0,0,0.3)' }}>
      {/* 닫기 */}
      <div role="button" onClick={onClose} style={abs(904, 22, { width: 36, height: 36, cursor: 'pointer' })}>
        <svg width="36" height="36" viewBox="0 0 36 36"><path d="M9 9 L27 27 M27 9 L9 27" stroke="#555" strokeWidth="1.6" /></svg>
      </div>

      {/* 제목 */}
      <div style={abs(0, 50, { width: 960, textAlign: 'center' })}>
        <div style={{ fontSize: 34, fontWeight: 800, lineHeight: '44px', letterSpacing: -1 }}>정책자금 · 지원사업 찾기를 하나로</div>
        <div style={{ fontSize: 34, fontWeight: 800, lineHeight: '46px', letterSpacing: -1, background: 'linear-gradient(90deg, #2f5bea 0%, #6a4df0 55%, #b03ee0 100%)', WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent', display: 'inline-block' }}>
          AI 맞춤 추천 DJ Bank 지원사업 오픈!
        </div>
        <div style={{ fontSize: 17, lineHeight: '26px', color: '#222', marginTop: 8 }}>
          기업마당 공고 {NOTICE_COUNT_TEXT}건을 우리 회사의 지역 · 업종 · 목적과 비교해 맞춤 공고를 추천해 드립니다.
        </div>
      </div>

      {/* 버튼 */}
      <div style={abs(0, 186, { width: 960, display: 'flex', justifyContent: 'center', gap: 10 })}>
        <div role="button" onClick={onRecommend} style={{ height: 44, padding: '0 22px 0 26px', borderRadius: 22, background: 'linear-gradient(90deg, #3555f2, #6a3ff0)', color: '#fff', fontSize: 16, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', boxShadow: '0 6px 16px rgba(70,70,240,0.35)' }}>
          AI 맞춤 추천 받기
          <svg width="8" height="13" viewBox="0 0 8 13"><path d="M1.5 1.5 L6.5 6.5 L1.5 11.5" fill="none" stroke="#fff" strokeWidth="1.8" /></svg>
        </div>
        <div role="button" onClick={onGuide} style={{ height: 44, padding: '0 22px', borderRadius: 22, background: '#fff', border: '1px solid #d6dbf5', color: '#3a4bd8', fontSize: 16, fontWeight: 600, display: 'flex', alignItems: 'center', boxSizing: 'border-box', cursor: 'pointer' }}>
          이용가이드 보기
        </div>
      </div>

      {/* 노트북 안 DJ Bank 지원사업 홈 */}
      <div style={abs(158, 262, { width: 643, height: 340, background: '#1b1b1d', borderRadius: 24, boxShadow: '0 16px 40px rgba(40,40,90,0.25)' })}>
        <div style={abs(12, 12, { width: 619, height: 330, borderRadius: 12, overflow: 'hidden', background: '#fff' })}>
          <img src={home} alt="" style={{ display: 'block', width: 619 }} />
        </div>
      </div>

      {/* 떠 있는 카드들 */}
      <div style={abs(90, 338, { display: 'flex', alignItems: 'center', gap: 8, padding: '9px 12px 9px 16px', background: '#fff', borderRadius: 12, boxShadow: '0 8px 22px rgba(60,70,140,0.16)', fontSize: 14, whiteSpace: 'nowrap' })}>
        우리 회사 맞춤 공고
        <span style={{ padding: '3px 8px', borderRadius: 6, background: '#e8edff', color: '#2f5bea', fontWeight: 700, fontSize: 13 }}>7건</span>
      </div>
      <div style={abs(50, 402, { width: 214, height: 70, background: 'rgba(255,255,255,0.96)', borderRadius: 14, boxShadow: '0 8px 22px rgba(60,70,140,0.16)' })}>
        <img src={moneyBag} alt="" style={abs(6, 4, { width: 62, height: 62, objectFit: 'contain' })} />
        <div style={abs(74, 15, { fontSize: 14, lineHeight: '20px', fontWeight: 500, whiteSpace: 'nowrap' })}>정책자금 최대 <b style={{ color: '#2f5bea' }}>3.2억원</b><br />받을 수 있어요</div>
      </div>
      <Tile x={781} y={318} size={46} from="#7fd3f7" to="#3fa2ee">
        <svg width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="#fff" strokeWidth="1.6"><rect x="4" y="2.5" width="14" height="17" rx="2" /><path d="M7.5 7h7M7.5 10.5h7M7.5 14h4" /></svg>
      </Tile>
      <Tile x={824} y={364} size={56} from="#ab9cf9" to="#7a62ef">
        <svg width="26" height="26" viewBox="0 0 26 26" fill="none" stroke="#fff" strokeWidth="1.7"><path d="M3 10 L13 4 L23 10 Z" /><path d="M6 11v8M10.5 11v8M15.5 11v8M20 11v8M3 21.5h20" /></svg>
      </Tile>
      <div style={abs(640, 462, { display: 'flex', alignItems: 'center', gap: 10, padding: '10px 16px', background: '#fff', borderRadius: 14, boxShadow: '0 8px 22px rgba(60,70,140,0.16)', fontSize: 12.5, color: '#999', whiteSpace: 'nowrap' })}>
        {['AI 추천', '신청 준비', '접수 완료', '선정'].map((s, i) => (
          <span key={s} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, color: i === 0 ? '#222' : '#999', fontWeight: i === 0 ? 700 : 400 }}>
              <span style={{ width: 18, height: 18, borderRadius: 9, background: i === 0 ? '#2f5bea' : '#c9ccd6' }} />
              {s}
            </span>
            {i < 3 && <span style={{ color: '#c9ccd6' }}>›</span>}
          </span>
        ))}
      </div>

      {/* 하단 안내 */}
      <div style={abs(0, 558, { width: 960, height: 102, background: 'rgba(255,255,255,0.94)', textAlign: 'center', fontSize: 15, lineHeight: '25px', color: '#333', paddingTop: 26, boxSizing: 'border-box' })}>
        <b style={{ color: '#2f5bea', fontWeight: 700 }}>DJ Bank</b><b>는 더존비즈온과 제주은행(신한금융그룹 계열사로 1금융권)</b>이 함께하는 <b>디지털 뱅킹 서비스</b>입니다.<br />
        기업의 자금 조달과 자금 집행 업무를 지원하며, <b>회계 모듈 또는 급여 모듈 이용하는 고객을 대상으로 제공합니다.</b>
      </div>
    </div>
  );
}
