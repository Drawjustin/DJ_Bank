import { useState } from 'react';

/** 05 기업 정보 선택: ERP에서 가져온 값과 '우리 회사 상황'을 직접 고칠 수 있게 한다. (좌표는 1440 틀 기준) */
const KEY = 'djlink.dj.company';
const ERP = ['제조업 · 화장품', '2021.06 · 업력 5년', '제주특별자치도 제주시', '14.2억 원 (2025년)', '11명', '없음 · 미국 온라인몰 입점 계약 체결, 2027년 상반기 첫 선적 예정'];
const MEMO = '내년 상반기 미국 온라인몰 입점용 신제품(세럼 2종) 초도 물량을 국내 OEM사에 발주했어요. 발주 금액은 1억 3,200만 원, 납기는 2027년 4월이고, 대금을 1~2월에 나눠서 줘야 해서 운전자금이 필요해요.';
const MAX = 500;
const LABEL = ['업종', '설립일 · 업력', '사업장 소재지', '최근 연매출', '상시근로자 수', '수출 실적'];

type Saved = { erp: string[]; memo: string };
const load = (): Saved => {
  try {
    const v = JSON.parse(sessionStorage.getItem(KEY) || 'null');
    if (v && Array.isArray(v.erp) && typeof v.memo === 'string') return { erp: ERP.map((d, i) => v.erp[i] ?? d), memo: v.memo };
  } catch { /* 처음 값 */ }
  return { erp: ERP, memo: MEMO };
};

/** 이용 동의 뒤 챗봇이 답변 서버에 함께 보내는 우리 회사 정보 (05 화면에 보이는 값 그대로) */
export const companyLines = (): string[] => {
  const v = load();
  return ['회사명: (주)탐라코스랩', ...v.erp.map((t, i) => LABEL[i] + ': ' + t), '기업 규모: 소기업', '보유 확인: 여성기업 확인 (벤처 · 이노비즈 · 기업부설연구소 없음)', '우리 회사 상황: ' + v.memo];
};

/** on: ERP 여섯 줄의 체크 상태 (끈 줄은 값 대신 '선택하면 가져와요') */
export default function CompanyEdit({ on }: { on: boolean[] }) {
  const [v, setV] = useState<Saved>(load);
  const save = (n: Saved) => { setV(n); sessionStorage.setItem(KEY, JSON.stringify(n)); };
  const font = "'Noto Sans KR', sans-serif";
  return (
    <>
      <div style={{ position: 'absolute', left: 405, top: 358, width: 85, height: 30, zIndex: 6, background: '#fff', pointerEvents: 'none' }}>
        <div style={{ position: 'absolute', left: 1, top: 1, width: 82.5, height: 27.5, borderRadius: 6, background: '#e8efff', color: '#315ace', fontFamily: font, fontSize: 13, fontWeight: 700, lineHeight: '27.5px', textAlign: 'center' }}>{on.filter(Boolean).length}개 선택됨</div>
      </div>
      {v.erp.map((t, i) => (!on[i] ? (
        <div key={i} style={{ position: 'absolute', left: 593, top: 410 + 49 * i, width: 760, height: 34, zIndex: 6, boxSizing: 'border-box', padding: '0 9px', background: '#fff', fontFamily: font, fontSize: 15, lineHeight: '34px', color: '#6b6f77', pointerEvents: 'none' }}>선택하면 가져와요</div>
      ) : (
        <input key={i} value={t} aria-label="ERP 정보" spellCheck={false}
          onChange={(e) => save({ ...v, erp: v.erp.map((x, k) => (k === i ? e.target.value : x)) })}
          onFocus={(e) => { e.currentTarget.style.borderColor = '#2f5bea'; }}
          onBlur={(e) => { e.currentTarget.style.borderColor = 'transparent'; if (!e.currentTarget.value.trim()) save({ ...v, erp: v.erp.map((x, k) => (k === i ? ERP[i] : x)) }); }}
          onMouseEnter={(e) => { if (document.activeElement !== e.currentTarget) e.currentTarget.style.borderColor = '#d0d5dd'; }}
          onMouseLeave={(e) => { if (document.activeElement !== e.currentTarget) e.currentTarget.style.borderColor = 'transparent'; }}
          style={{ position: 'absolute', left: 593, top: 410 + 49 * i, width: i === 5 ? 760 : 420, height: 34, zIndex: 6, boxSizing: 'border-box', padding: '0 8px', border: '1px solid transparent', borderRadius: 6, outline: 'none', background: '#fff', fontFamily: font, fontSize: 15.5, fontWeight: 500, color: '#1f2329', letterSpacing: -0.2 }} />
      )))}
      <textarea value={v.memo} maxLength={MAX} aria-label="우리 회사 상황" spellCheck={false}
        onChange={(e) => save({ ...v, memo: e.target.value })}
        onFocus={(e) => { e.currentTarget.style.borderColor = '#2f5bea'; }}
        onBlur={(e) => { e.currentTarget.style.borderColor = '#e8e7ea'; }}
        style={{ position: 'absolute', left: 406, top: 1075, width: 950, height: 108, zIndex: 6, boxSizing: 'border-box', padding: '13px 16px', border: '1px solid #e8e7ea', borderRadius: 8, outline: 'none', resize: 'none', background: '#fff', fontFamily: font, fontSize: 16, lineHeight: '29px', color: '#1f2329', letterSpacing: -0.2 }} />
      <div style={{ position: 'absolute', left: 1200, top: 1199, width: 156, height: 22, zIndex: 6, background: '#fff', textAlign: 'right', fontFamily: font, fontSize: 13, lineHeight: '22px', color: '#8b93a1', pointerEvents: 'none' }}>
        {v.memo.length} / {MAX}자
      </div>
    </>
  );
}
