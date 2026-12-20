/**
 * 09 신청 현황 (코드로 그린 화면)
 * 처음 들어오면 작성중 0 · 접수 완료 0 · 심사중 0 · 선정 완료 10.
 * K-뷰티론 2회차는 [신청 시작하기]를 누르면 작성중, 신청 준비에서 [접수를 마쳤어요]를 누르면 접수 완료로 바뀐다.
 * 접수 뒤에는 카드의 버튼으로 심사중 · 선정 완료로 직접 바꾼다 (소관기관 결과를 받아 사용자가 표시하는 흐름).
 * 페르소나: (주)탐라코스랩 (가상 회사). 좌표는 프레임(1440) 기준, 본문 폭 1000.
 */
import { createPortal } from 'react-dom';
import { useLayoutEffect, useRef, useState } from 'react';
import FOOT from '../../assets/dj/c/foot.webp';

/** K-뷰티론 2회차 진행 상태 ('' 아직 없음 · draft 작성중 · done 접수 완료 · review 심사중 · won 선정 완료) */
export const KB2 = 'djlink.dj.kb2';
/** 목록에서 지운 공고 */
const HIDE = 'djlink.dj.hide';

export type Stage = 'draft' | 'done' | 'review' | 'won';
type App = {
  id: string; ref?: string; stage: Stage; kind: '정책자금' | '보조금 지원 사업'; tags: string[]; open?: boolean;
  t: string; org: string; what: string; start: string; period: string; to?: string;
  /** 받은 금액(만 원)과 종류: grant 보조금(현금) · loan 정책자금(융자 · 보증) · inkind 현물 */
  amt?: number; money?: 'grant' | 'loan' | 'inkind';
};

/** 2024~2026 선정된 10건 (페르소나 신청 이력에서 고름) */
const WON: App[] = [
  { id: 'kb1', stage: 'won', amt: 7000, money: 'loan', kind: '정책자금', tags: ['융자'], open: true, t: '2026년 중소기업 K-뷰티론 정책자금 지원계획 공고 (1회차)', org: '중소벤처기업진흥공단', what: '7,000만 원 선정 · 발주서 기반 운전자금', start: '2026.10.14', period: '예산 소진시까지', to: '03-1' },
  { id: 'jq', stage: 'won', amt: 100, money: 'grant', kind: '보조금 지원 사업', tags: ['시험·인증'], open: true, t: '[제주] 제주우수제품품질인증(JQ) 인증기업 시험성적서 비용 지원 참여기업 모집 공고', org: '제주특별자치도경제통상진흥원', what: '시험성적서 비용 100만 원', start: '2026.06.02', period: '예산 소진시까지' },
  { id: 'logi', stage: 'won', amt: 1400, money: 'grant', kind: '보조금 지원 사업', tags: ['물류비 지원'], t: '[제주] 2026년 해외 수출물류 네트워크 지원사업 참가업체 모집 공고', org: '제주특별자치도경제통상진흥원', what: '협약 사업비 2,000만 원 · 자부담 30%', start: '2026.03.10', period: '2026.02.11 ~ 2026.12.31' },
  { id: 'youth25', stage: 'won', amt: 720, money: 'grant', kind: '보조금 지원 사업', tags: ['고용'], t: '2025년 청년일자리도약장려금 참여기업 모집 공고', org: '고용노동부', what: '청년 채용 장려금 720만 원', start: '2025.09.01', period: '2025.01.02 ~ 2025.12.31' },
  { id: 'guar25', stage: 'won', amt: 5000, money: 'loan', kind: '정책자금', tags: ['보증'], t: '[제주] 2025년 지역신용보증재단 특례보증 지원계획 공고', org: '제주신용보증재단', what: '특례보증 5,000만 원', start: '2025.06.17', period: '2025.03.04 ~ 2025.12.31' },
  { id: 'cert25', stage: 'won', amt: 1800, money: 'grant', kind: '보조금 지원 사업', tags: ['시험·인증'], t: '2025년 K-뷰티 해외인증 지원사업 참여기업 모집 공고', org: '대한화장품산업연구원', what: '해외인증 비용 1,800만 원', start: '2025.05.20', period: '2025.05.12 ~ 2025.06.13' },
  { id: 'fac25', stage: 'won', amt: 20000, money: 'loan', kind: '정책자금', tags: ['융자'], t: '[제주] 2025년 중소기업육성자금(시설자금) 융자지원계획 공고', org: '제주특별자치도경제통상진흥원', what: '시설자금 2억 원 · 이차보전', start: '2025.04.08', period: '2025.01.02 ~ 2025.12.31' },
  { id: 'design24', stage: 'won', amt: 1200, money: 'grant', kind: '보조금 지원 사업', tags: ['디자인'], t: '[제주] 2024년 디자인 개발 지원사업 참여기업 모집 공고', org: '제주특별자치도경제통상진흥원', what: '패키지 디자인 개발 1,200만 원', start: '2024.05.27', period: '2024.05.13 ~ 2024.06.07' },
  { id: 'smart24', stage: 'won', amt: 500, money: 'grant', kind: '보조금 지원 사업', tags: ['스마트 기술'], t: '2024년 스마트상점 기술보급사업 참여기업 모집 공고', org: '소상공인시장진흥공단', what: '스마트 기술 도입 500만 원', start: '2024.04.15', period: '2024.03.25 ~ 2024.05.31' },
  { id: 'op24', stage: 'won', amt: 8000, money: 'loan', kind: '정책자금', tags: ['융자'], t: '[제주] 2024년 중소기업육성자금(경영안정자금) 융자지원계획 공고', org: '제주특별자치도경제통상진흥원', what: '경영안정자금 8,000만 원 · 이차보전', start: '2024.03.11', period: '2024.01.02 ~ 2024.12.31' },
];
const kb2 = (stage: Stage): App => ({ id: 'kb2', stage, ...(stage === 'won' ? { amt: 13200, money: 'loan' as const } : {}), kind: '정책자금', tags: ['융자'], open: true, t: '2026년 중소기업 K-뷰티론 정책자금 지원계획 공고 (2회차)', org: '중소벤처기업진흥공단', what: stage === 'won' ? '1억 3,200만 원 선정 · OEM 발주서 기반 운전자금' : '발주서당 1.5억 원 이내 · 남은 연 한도 2억 3,000만 원', start: '2026.12.08', period: '예산 소진시까지', to: '03-1' });

/** 정책자금 찾기(끼워 넣은 policy.html)에서 신청한 공고. 그쪽이 sessionStorage에 적어 둔다 */
export const APPS = 'djlink.dj.apps';
type RefApp = { id: string; status: string; checks?: Record<string, number>; date?: string; sub?: string; t: string; org: string; k: string; c2?: string; period: string; n: string; prog?: number };
const REF_STAGE: Record<string, Stage> = { '작성중': 'draft', '접수 완료': 'done', '심사중': 'review', '선정': 'won' };
const STAGE_TXT: Record<Stage, string> = { draft: '작성중', done: '접수 완료', review: '심사중', won: '선정' };
const readRef = (): RefApp[] => { try { const l = JSON.parse(sessionStorage.getItem(APPS) || '[]'); return Array.isArray(l) ? l : []; } catch { return []; } };
const writeRef = (l: RefApp[]) => sessionStorage.setItem(APPS, JSON.stringify(l));
const dot = (d?: string) => (d || '').replace(/-/g, '.');
const refApps = (): App[] => readRef().filter((r) => REF_STAGE[r.status]).map((r) => {
  const stage = REF_STAGE[r.status];
  return {
    id: 'ref:' + r.id, ref: r.n, stage, kind: r.k === 's' ? '보조금 지원 사업' : '정책자금', tags: r.c2 ? [r.c2] : [], t: r.t, org: r.org, start: dot(r.date), period: r.period,
    what: stage === 'draft' ? `신청 준비 ${r.prog ?? 0}% · 자격 확인과 서류를 체크하고 있어요` : stage === 'done' ? `${dot(r.sub || r.date)} 접수 · 소관기관 심사 결과를 기다려요` : stage === 'review' ? '소관기관 심사 중' : '선정 완료',
  };
});

/** 미선정 처리한 신청: 신청 현황 목록에서는 빠지고 신청 현황 통계에만 잡힌다 */
export const LOST = 'djlink.dj.lost';
export type LostRec = { id: string; t: string; org: string; kind: App['kind']; tags: string[]; date: string; reason: string; past?: boolean };
/** 지난 미선정 이력 (페르소나 신청 이력). 처음 들어오면 이 두 건만 있다 */
const LOST_SEED: LostRec[] = [
  { id: 'h-kotra25', past: true, t: '2025년 해외전시회 한국관 참가 지원사업 (뷰티 분야)', org: '대한무역투자진흥공사', kind: '보조금 지원 사업', tags: ['수출 마케팅'], date: '2025.07.18', reason: '평가 점수 미달 · 수출 실적 증빙이 부족했어요' },
  { id: 'h-online24', past: true, t: '2024년 온라인 판로 지원사업 참여기업 모집 공고', org: '중소벤처기업진흥공단', kind: '보조금 지원 사업', tags: ['판로'], date: '2024.08.30', reason: '예산 소진으로 조기 마감됐어요' },
];
export const readLost = (): LostRec[] => { try { const r = sessionStorage.getItem(LOST); if (r === null) return LOST_SEED; const l = JSON.parse(r); return Array.isArray(l) ? l : LOST_SEED; } catch { return LOST_SEED; } };
const writeLost = (l: LostRec[]) => sessionStorage.setItem(LOST, JSON.stringify(l));
const readHide = (): string[] => { try { return JSON.parse(sessionStorage.getItem(HIDE) || '[]'); } catch { return []; } };
/** 신청 현황 목록에 보이는 전체 신청 (신청 현황 통계도 이 목록으로 계산한다) */
export function listApps(hide: string[] = readHide()): App[] {
  const st = sessionStorage.getItem(KB2);
  // K-뷰티론 2회차는 숨김 목록 대신 신청 상태로만 보인다 (삭제 후 다시 신청하면 다시 보이게)
  return [...refApps(), ...(st === 'draft' || st === 'done' || st === 'review' || st === 'won' ? [kb2(st)] : []), ...WON].filter((a) => a.id === 'kb2' || !hide.includes(a.id));
}
export type { App };
/** 신청 현황 · 신청 현황 통계 위의 탭 버튼. 두 화면이 같은 모양을 써서 탭을 오가도 크기가 그대로다 */
export const tabPill = (on: boolean) => ({ boxSizing: 'border-box', height: 40, padding: '0 16px', border: `1px solid ${on ? '#1f2329' : '#dfe2e8'}`, borderRadius: 20, background: on ? '#1f2329' : '#fff', color: on ? '#fff' : '#1f2329', fontSize: 14, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' } as const);
const todayDot = () => { const k = new Date(Date.now() + 9 * 3600e3); return `${k.getUTCFullYear()}.${String(k.getUTCMonth() + 1).padStart(2, '0')}.${String(k.getUTCDate()).padStart(2, '0')}`; };
const LOST_WHY = ['평가 점수 미달', '예산 소진 · 조기 마감', '서류 미비', '지원 자격 미충족'];

const STAGES: { k: Stage; label: string; code: string }[] = [
  { k: 'draft', label: '작성중', code: '09-1' }, { k: 'done', label: '접수 완료', code: '09-2' },
  { k: 'review', label: '심사중', code: '09-3' }, { k: 'won', label: '선정 완료', code: '09-4' },
];
const STEP_OF: Record<Stage, number> = { draft: 0, done: 1, review: 2, won: 3 };
const STATUS_TAG: Record<Stage, [string, string, string]> = { draft: ['작성중', '#f1f3f6', '#4b5563'], done: ['접수 완료', '#e8eefe', '#2f5bea'], review: ['심사중', '#fff4e5', '#c26a00'], won: ['선정', '#e6f6ec', '#1a9b55'] };
const PER = 5;

export function filterOf(code: string): Stage | '' {
  return STAGES.find((s) => s.code === code)?.k ?? '';
}

const tag = (txt: string, bg: string, fg: string) => (
  <span key={txt} style={{ display: 'inline-flex', alignItems: 'center', height: 24, padding: '0 8px', borderRadius: 4, background: bg, color: fg, fontSize: 13, fontWeight: 700 }}>{txt}</span>
);

export default function AppStatus({ code, go, note, notice, onHeight, openRef }: {
  code: string; go: (c: string) => void; note: (m: string) => void; notice: (k: string) => void; onHeight: (h: number) => void;
  /** 정책자금 찾기를 이 주소(#p-번호 · #apply-번호)로 연다 */
  openRef: (hash: string) => void;
}) {
  const filter = filterOf(code);
  const [hide, setHide] = useState<string[]>(readHide);
  const [lostAsk, setLostAsk] = useState<App | null>(null);
  const [why, setWhy] = useState('');
  const [page, setPage] = useState(1);
  const [ask, setAsk] = useState<App | null>(null);
  const [, setTick] = useState(0);
  const box = useRef<HTMLDivElement>(null);
  const all = listApps(hide);
  const list = filter ? all.filter((a) => a.stage === filter) : all;
  const pages = Math.max(1, Math.ceil(list.length / PER));
  const pg = Math.min(page, pages);
  const shown = list.slice((pg - 1) * PER, pg * PER);
  const count = (k: Stage) => all.filter((a) => a.stage === k).length;

  useLayoutEffect(() => { setPage(1); }, [code]);
  useLayoutEffect(() => { if (box.current) onHeight(122 + box.current.offsetHeight); });

  const remove = (a: App) => {
    if (a.ref) { writeRef(readRef().filter((r) => 'ref:' + r.id !== a.id)); setTick((t) => t + 1); }
    else if (a.id === 'kb2') { sessionStorage.removeItem(KB2); setTick((t) => t + 1); } // 신청 기록만 지운다: 다시 신청하면 처음(작성중)부터 다시 보인다
    else {
      const next = [...hide, a.id];
      setHide(next);
      sessionStorage.setItem(HIDE, JSON.stringify(next));
    }
    setAsk(null);
    note('신청 현황 목록에서 삭제했어요.');
  };
  /** 미선정: 사유와 함께 미선정 기록으로 옮기고 목록에서 뺀다 (선정 완료에는 세지 않고 통계에만 잡힘) */
  const markLost = (a: App, reason: string) => {
    writeLost([{ id: a.id + ':' + Date.now(), t: a.t, org: a.org, kind: a.kind, tags: a.tags, date: todayDot(), reason: reason.trim() || '사유를 적지 않았어요' }, ...readLost()]);
    if (a.ref) writeRef(readRef().filter((r) => 'ref:' + r.id !== a.id));
    else if (a.id === 'kb2') sessionStorage.removeItem(KB2);
    setTick((t) => t + 1);
    setLostAsk(null);
    note('미선정으로 처리했어요. 신청 현황 목록에서는 빠지고, 신청 현황 통계에 사유와 함께 남아요.');
  };
  /** K-뷰티론 2회차 상태를 버튼으로 바꾼다. 단계별로 걸러 보는 중이면 옮겨 간 단계로 따라간다 */
  const move = (a: App, to: 'done' | 'review' | 'won', back = false) => {
    if (a.ref) writeRef(readRef().map((r) => ('ref:' + r.id === a.id ? { ...r, status: STAGE_TXT[to] } : r)));
    else sessionStorage.setItem(KB2, to);
    setTick((t) => t + 1);
    const label = to === 'done' ? '접수 완료' : to === 'review' ? '심사중' : '선정 완료';
    note(back ? `상태를 ${label}로 되돌렸어요.` : to === 'won' ? '선정 완료로 바꿨어요. 선정 금액과 집행 일정은 자금 비서에서 이어서 챙길 수 있어요.' : '심사중으로 바꿨어요. 결과가 나오면 선정 완료로 바꿔 주세요.');
    if (filter) go(STAGES.find((s) => s.k === to)!.code);
  };
  const pageBtn = (label: string, to: number, on = false, off = false) => (
    <button key={label} type="button" disabled={off} onClick={() => { setPage(to); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
      style={{ minWidth: label.length > 1 ? 52 : 34, height: 34, padding: '0 10px', border: label.length > 1 ? '1px solid #e2e5ea' : 0, borderRadius: 6, background: '#fff', color: off ? '#c0c5cc' : on ? '#1f2329' : '#6b7280', fontWeight: on ? 700 : 400, fontSize: 14, cursor: off ? 'default' : 'pointer', fontFamily: 'inherit' }}>{label}</button>
  );
  const outline = { height: 36, padding: '0 14px', border: '1px solid #dfe2e8', borderRadius: 8, background: '#fff', color: '#1f2329', fontSize: 14, fontWeight: 500, cursor: 'pointer', fontFamily: 'inherit' } as const;
  const solid = { ...outline, border: 0, background: '#2f5bea', color: '#fff', fontWeight: 700 } as const;
  const emptyTxt = filter === 'draft' ? '작성중인 신청이 없어요' : filter === 'done' ? '접수를 마친 신청이 없어요' : filter === 'review' ? '심사 중인 신청이 없어요' : '신청한 공고가 없어요';

  return (
    <div style={{ position: 'absolute', left: 322, top: 122, width: 1118, background: '#fff', zIndex: 3, fontFamily: "'Noto Sans KR', 'Apple SD Gothic Neo', sans-serif", color: '#1f2329' }}>
      <div ref={box}>
        <div style={{ padding: '30px 59px 0' }}>
          <div style={{ fontSize: 13, color: '#6b7280' }}>
            <span role="button" onClick={() => go('01')} style={{ cursor: 'pointer' }}>지원사업</span> › 신청 현황
          </div>
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginTop: 10 }}>
            <div>
              <h1 style={{ margin: 0, fontSize: 30, fontWeight: 700, letterSpacing: '-0.5px' }}>신청 현황</h1>
              <p style={{ margin: '10px 0 0', fontSize: 15, color: '#4b5563' }}>정책자금과 보조금 지원 사업의 신청 진행 상황을 한눈에 확인하세요. 접수 이후 상태는 결과에 맞춰 직접 바꿀 수 있어요.</p>
            </div>
            <button type="button" onClick={() => go('10')} style={{ ...outline, height: 50, padding: '0 22px', border: '1.5px solid #5b4bd8', borderRadius: 10, color: '#4b3cc9', fontSize: 15, fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 8 }}>
              <svg width="14" height="16" viewBox="0 0 14 16"><path d="M1 1.5h12v13l-6-3.6-6 3.6z" fill="#4b3cc9" /></svg>관심 공고 보기
              <span style={{ width: 22, height: 22, borderRadius: '50%', background: '#5b4bd8', color: '#fff', fontSize: 13, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>{sessionStorage.getItem('djlink.dj.kbSave') === '1' ? 5 : 4}</span>
            </button>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 26 }}>
            <button type="button" onClick={() => go('09')} style={tabPill(!filter)}>전체 {all.length}</button>
            <button type="button" onClick={() => go('09-5')} style={tabPill(false)}>신청 현황 통계</button>
            <span style={{ marginLeft: 'auto', fontSize: 13, color: '#6b7280' }}>2024~2026 선정 {count('won')}건 · 지난 결과와 받은 자금은 신청 현황 통계에서 볼 수 있어요</span>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14, marginTop: 22 }}>
            {STAGES.map((s) => {
              const on = filter === s.k;
              return (
                <div key={s.k} role="button" onClick={() => go(on ? '09' : s.code)} style={{ height: 94, boxSizing: 'border-box', padding: '18px 20px', borderRadius: 14, cursor: 'pointer', background: on ? '#eef3ff' : '#f4f5f7', border: on ? '2px solid #3b6ff0' : '2px solid transparent' }}>
                  <div style={{ fontSize: 14, color: on ? '#2f5bea' : '#4b5563' }}>{s.label}</div>
                  <div style={{ marginTop: 6, fontSize: 26, fontWeight: 700, color: on ? '#2f5bea' : '#1f2329' }}>{count(s.k)}건</div>
                </div>
              );
            })}
          </div>

          <div style={{ marginTop: 26, display: 'flex', flexDirection: 'column', gap: 24 }}>
            {shown.length === 0 && (
              <div style={{ border: '1px solid #e5e7eb', borderRadius: 16, padding: '56px 0', textAlign: 'center' }}>
                <div style={{ fontSize: 17, fontWeight: 700 }}>{emptyTxt}</div>
                <p style={{ margin: '8px 0 20px', fontSize: 14, color: '#6b7280' }}>정책자금 찾기에서 우리 회사에 맞는 공고를 골라 신청을 시작해 보세요.</p>
                <button type="button" onClick={() => go('01')} style={solid}>정책자금 찾기</button>
              </div>
            )}
            {shown.map((a) => {
              const step = STEP_OF[a.stage];
              const [stTxt, stBg, stFg] = STATUS_TAG[a.stage];
              return (
                <div key={a.id} style={{ border: '1px solid #e5e7eb', borderRadius: 16, padding: '24px 24px 20px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 24 }}>
                    <div style={{ minWidth: 0 }}>
                      <div style={{ display: 'flex', gap: 6 }}>
                        {tag(a.kind, a.kind === '정책자금' ? '#e8eefe' : '#efeafd', a.kind === '정책자금' ? '#2f5bea' : '#6a4bd8')}
                        {a.tags.map((t) => tag(t, '#f1f3f6', '#4b5563'))}
                        {tag(stTxt, stBg, stFg)}
                        {a.open && tag('상시 접수', '#e8eefe', '#2f5bea')}
                      </div>
                      <div role="button" onClick={() => (a.ref ? openRef('#p-' + a.ref) : a.to ? go(a.to) : note('접수가 끝난 공고예요. 공고 원문은 기업마당에서 볼 수 있어요.'))} style={{ marginTop: 10, fontSize: 18, fontWeight: 700, cursor: 'pointer' }}>{a.t}</div>
                      <div style={{ marginTop: 8, fontSize: 14, color: '#6b7280' }}>
                        <span style={{ color: '#2f5bea' }}>{a.org}</span><span style={{ margin: '0 8px', color: '#d1d5db' }}>|</span>지원 내용 <b style={{ color: '#1f2329' }}>{a.what}</b>
                      </div>
                    </div>
                    <div style={{ flexShrink: 0, display: 'grid', gridTemplateColumns: 'auto auto', columnGap: 14, rowGap: 6, fontSize: 14, alignContent: 'start' }}>
                      <span style={{ color: '#6b7280' }}>신청 시작일</span><span>{a.start}</span>
                      <span style={{ color: '#6b7280' }}>신청 기간</span><span>{a.period}</span>
                    </div>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 6, marginTop: 20 }}>
                    {['작성', '접수', '심사', a.stage === 'won' ? '선정' : '결과'].map((l, i) => (
                      <div key={l}>
                        <div style={{ height: 5, borderRadius: 3, background: i < step || (i === step && a.stage !== 'draft') ? '#2f5bea' : i === step ? 'linear-gradient(to right,#2f5bea 0 20%,#e5e7eb 20%)' : '#e5e7eb' }} />
                        <div style={{ marginTop: 8, fontSize: 14, color: i === step ? '#2f5bea' : '#6b7280', fontWeight: i === step ? 700 : 400 }}>{i === step && a.stage === 'draft' ? '작성중' : i === step && a.stage === 'done' ? '접수 완료' : i === step && a.stage === 'review' ? '심사중' : l}</div>
                      </div>
                    ))}
                  </div>
                  <div style={{ borderTop: '1px solid #eef0f3', marginTop: 14, paddingTop: 14, display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                    {a.stage === 'draft' && <button type="button" onClick={() => (a.ref ? openRef('#apply-' + a.ref) : go('12'))} style={solid}>이어서 작성</button>}
                    {(a.id === 'kb2' || a.ref) && a.stage !== 'draft' && <button type="button" onClick={() => (a.ref ? openRef('#p-' + a.ref) : go('03-1'))} style={outline}>공고 보기</button>}
                    {(a.id === 'kb2' || a.ref) && (a.stage === 'review' || a.stage === 'won') && <button type="button" onClick={() => move(a, a.stage === 'won' ? 'review' : 'done', true)} style={outline}>이전 단계로</button>}
                    {(a.id === 'kb2' || a.ref) && a.stage === 'done' && <button type="button" onClick={() => move(a, 'review')} style={solid}>심사중으로 변경</button>}
                    {(a.id === 'kb2' || a.ref) && (a.stage === 'done' || a.stage === 'review') && <button type="button" onClick={() => { setWhy(''); setLostAsk(a); }} style={{ ...outline, color: '#c2410c', borderColor: '#f3c9b8' }}>미선정</button>}
                    {(a.id === 'kb2' || a.ref) && a.stage === 'review' && <button type="button" onClick={() => move(a, 'won')} style={solid}>선정 완료로 변경</button>}
                    <button type="button" onClick={() => setAsk(a)} style={outline}>목록에서 삭제</button>
                  </div>
                </div>
              );
            })}
          </div>

          {list.length > PER && (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 6, marginTop: 30 }}>
              {pageBtn('처음', 1, false, pg === 1)}
              {Array.from({ length: pages }, (_, i) => pageBtn(String(i + 1), i + 1, pg === i + 1))}
              {pageBtn('다음', pg + 1, false, pg === pages)}
              {pageBtn('마지막', pages, false, pg === pages)}
            </div>
          )}
        </div>
        <div style={{ position: 'relative', marginTop: 60, height: 158 }}>
          <img src={FOOT} alt="" draggable={false} style={{ display: 'block', width: 1118, height: 158 }} />
          <div role="button" onClick={() => notice('terms')} style={{ position: 'absolute', left: 58, top: 30, width: 52, height: 22, cursor: 'pointer' }} />
          <div role="button" onClick={() => notice('privacy')} style={{ position: 'absolute', left: 124, top: 30, width: 110, height: 22, cursor: 'pointer' }} />
        </div>
      </div>

      {lostAsk && createPortal(
        <div onClick={(e) => { if (e.target === e.currentTarget) setLostAsk(null); }} style={{ position: 'fixed', inset: 0, zIndex: 80, background: 'rgba(17,24,39,.28)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ width: 460, background: '#fff', borderRadius: 16, padding: '26px 24px 20px', border: '1px solid #e5e7eb', boxShadow: '0 16px 40px rgba(0,0,0,.18)', fontFamily: "'Noto Sans KR', sans-serif", color: '#1f2329' }}>
            <div style={{ fontSize: 17, fontWeight: 700 }}>미선정으로 처리할까요?</div>
            <p style={{ margin: '8px 0 16px', fontSize: 14, lineHeight: 1.6, color: '#4b5563' }}>‘{lostAsk.t}’</p>
            <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 8 }}>미선정 사유</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 10 }}>
              {LOST_WHY.map((w) => (
                <button key={w} type="button" onClick={() => setWhy(w)} style={{ height: 30, padding: '0 12px', borderRadius: 15, border: why === w ? '1px solid #2f5bea' : '1px solid #dfe2e8', background: why === w ? '#eef3ff' : '#fff', color: why === w ? '#2f5bea' : '#4b5563', fontSize: 13, cursor: 'pointer', fontFamily: 'inherit' }}>{w}</button>
              ))}
            </div>
            <textarea value={why} onChange={(e) => setWhy(e.target.value)} placeholder="소관기관이 알려 준 사유나 다음 신청 때 챙길 점을 적어 두세요" rows={3}
              style={{ width: '100%', boxSizing: 'border-box', resize: 'none', border: '1px solid #dfe2e8', borderRadius: 8, padding: '10px 12px', fontSize: 14, lineHeight: 1.5, fontFamily: 'inherit', outline: 'none' }} />
            <p style={{ margin: '10px 0 18px', fontSize: 13, color: '#6b7280', lineHeight: 1.5 }}>미선정 건은 신청 현황 목록에서 빠지고 선정 완료에도 세지 않아요. 신청 현황 통계의 선정률과 미선정 이력에는 남아요.</p>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
              <button type="button" onClick={() => setLostAsk(null)} style={outline}>취소</button>
              <button type="button" onClick={() => markLost(lostAsk, why)} style={{ ...solid, background: '#c2410c' }}>미선정으로 처리</button>
            </div>
          </div>
        </div>,
        document.body,
      )}
      {ask && createPortal(
        <div onClick={(e) => { if (e.target === e.currentTarget) setAsk(null); }} style={{ position: 'fixed', inset: 0, zIndex: 80, background: 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ width: 400, background: '#fff', borderRadius: 16, padding: '26px 24px 20px', border: '1px solid #e5e7eb', boxShadow: '0 16px 40px rgba(0,0,0,.18)', fontFamily: "'Noto Sans KR', sans-serif" }}>
            <div style={{ fontSize: 17, fontWeight: 700 }}>목록에서 삭제할까요?</div>
            <p style={{ margin: '10px 0 20px', fontSize: 14, lineHeight: 1.6, color: '#4b5563' }}>‘{ask.t}’을(를) 신청 현황에서 지워요. 소관기관에 낸 신청은 취소되지 않아요.</p>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
              <button type="button" onClick={() => setAsk(null)} style={outline}>취소</button>
              <button type="button" onClick={() => remove(ask)} style={solid}>삭제</button>
            </div>
          </div>
        </div>,
        document.body,
      )}
    </div>
  );
}
