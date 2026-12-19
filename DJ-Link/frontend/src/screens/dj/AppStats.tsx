/**
 * 09-5 신청 현황 통계 (코드로 그린 화면)
 * 숫자는 모두 신청 현황 목록(listApps)과 미선정 기록(readLost)에서 계산한다.
 * 목록에서 지우거나, 상태를 바꾸거나, 미선정으로 처리하면 여기 숫자 · AI 핵심 요약이 같이 바뀐다.
 * AI 핵심 요약의 기준 시각은 매일 오전 9시(한국 시간).
 */
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import FOOT from '../../assets/dj/c/foot.webp';
import { KB2, listApps, readLost, type App, type LostRec } from './AppStatus';
import { aiStampDate, nextAiRefreshMs } from './AiStamp';

type Field = '융자 · 이차보전' | '보증' | '인증 · 기술' | '고용' | '판로 · 디자인' | '수출 마케팅' | '기타 지원';
const FIELDS: Field[] = ['융자 · 이차보전', '보증', '인증 · 기술', '고용', '판로 · 디자인', '수출 마케팅', '기타 지원'];
const fieldOf = (tags: string[], kind: App['kind']): Field => {
  const t = tags.join(' ');
  if (/보증/.test(t)) return '보증';
  if (/융자|이차|금융|자금/.test(t)) return '융자 · 이차보전';
  if (/인증|기술|스마트|R&D|연구/.test(t)) return '인증 · 기술';
  if (/고용|인력|채용/.test(t)) return '고용';
  if (/수출|해외|전시|마케팅/.test(t)) return '수출 마케팅';
  if (/판로|디자인|물류|내수|온라인/.test(t)) return '판로 · 디자인';
  return kind === '정책자금' ? '융자 · 이차보전' : '기타 지원';
};
const yearOf = (d: string) => Number((d || '').slice(0, 4)) || 0;
/** 만 원 → '2억 7,520만' */
const man = (n: number) => {
  const e = Math.floor(n / 10000), r = Math.round(n % 10000);
  if (!e) return `${r.toLocaleString()}만`;
  return r ? `${e}억 ${r.toLocaleString()}만` : `${e}억`;
};
const pct = (a: number, b: number) => (b ? Math.round((a / b) * 100) : 0);

/** 선정된 사업별 사후 관리 일정 (그 사업이 목록에 선정으로 있을 때만 보인다) */
const AFTER: { id: string; t: string; due: string; sub: string }[] = [
  { id: 'jq', t: '[제주] JQ 인증 시험성적서 정산 서류 제출', due: '2026-12-15', sub: '제주특별자치도경제통상진흥원' },
  { id: 'kb1', t: 'K-뷰티론 1회차 용기 발주 증빙 확인', due: '2026-12-26', sub: '880만 원 · 중소벤처기업진흥공단' },
  { id: 'logi', t: '수출물류 지원사업 사업비 집행 마감', due: '2026-12-31', sub: '미집행 1,790만 원' },
  { id: 'kb2', t: 'K-뷰티론 2회차 대출 약정 · 실행', due: '2027-01-08', sub: '1억 3,200만 원 · 제주은행' },
  { id: 'youth25', t: '청년일자리도약장려금 지급 신청', due: '2027-01-15', sub: '청년 채용 6개월 유지 확인' },
  { id: 'fac25', t: '제주 육성자금 원금 분할상환 시작', due: '2027-03-02', sub: '분기 2,000만 원 · 자금 흐름 예측에 반영' },
];

const FF = "'Noto Sans KR', 'Apple SD Gothic Neo', sans-serif";
const card = { background: '#fff', border: '1px solid #e5e7eb', borderRadius: 14, boxSizing: 'border-box' } as const;
const pill = (txt: string, bg: string, fg: string, fs = 12) => (
  <span style={{ display: 'inline-flex', alignItems: 'center', height: fs + 10, padding: '0 8px', borderRadius: 5, background: bg, color: fg, fontSize: fs, fontWeight: 700, whiteSpace: 'nowrap' }}>{txt}</span>
);

export default function AppStats({ go, notice, onHeight }: { go: (c: string) => void; notice: (k: string) => void; onHeight: (h: number) => void }) {
  const box = useRef<HTMLDivElement>(null);
  const chartRef = useRef<HTMLDivElement>(null);
  const fieldRef = useRef<HTMLDivElement>(null);
  const lostRef = useRef<HTMLDivElement>(null);
  // 매일 오전 9시에 기준 시각이 바뀐다 (열어 둔 채 9시가 지나도)
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => { const t = window.setTimeout(() => setNow(Date.now()), nextAiRefreshMs(now)); return () => window.clearTimeout(t); }, [now]);
  useLayoutEffect(() => { if (box.current) onHeight(122 + box.current.offsetHeight); });

  const apps = listApps();
  const lost: LostRec[] = readLost();
  const won = apps.filter((a) => a.stage === 'won');
  const prog = apps.filter((a) => a.stage !== 'won');
  const nStage = (k: App['stage']) => apps.filter((a) => a.stage === k).length;
  const total = apps.length + lost.length;
  const res = won.length + lost.length;
  const { y: Y, m: M, d: D } = aiStampDate(now);
  const today = Date.UTC(Y, Number(M) - 1, Number(D));
  const cash = (a: App) => (a.money === 'grant' || a.money === 'loan' ? a.amt ?? 0 : 0);
  const grant = won.filter((a) => a.money === 'grant'), loan = won.filter((a) => a.money === 'loan'), inkind = won.filter((a) => a.money === 'inkind' || !a.money);
  const sum = (l: App[]) => l.reduce((s, a) => s + cash(a), 0);
  const inY = (a: { start?: string; date?: string }) => yearOf((a as App).start ?? (a as LostRec).date) === Y;
  const yWon = won.filter(inY), yLost = lost.filter((l) => yearOf(l.date) === Y), yAmt = sum(yWon);
  const policyWon = won.filter((a) => a.kind === '정책자금').length, policyRes = policyWon + lost.filter((l) => l.kind === '정책자금').length;
  const grantWon = won.length - policyWon, grantRes = res - policyRes;

  // 분야별 성과
  const rows = FIELDS.map((f) => {
    const w = won.filter((a) => fieldOf(a.tags, a.kind) === f), l = lost.filter((x) => fieldOf(x.tags, x.kind) === f), p = prog.filter((a) => fieldOf(a.tags, a.kind) === f);
    const all = [...w, ...l, ...p];
    const policy = all.filter((a) => a.kind === '정책자금').length;
    return { f, won: w.length, res: w.length + l.length, prog: p.length, kind: policy * 2 >= all.length ? '정책자금' : '보조금', n: all.length };
  }).filter((r) => r.n > 0);
  const weak = rows.filter((r) => r.res > 0).sort((a, b) => pct(a.won, a.res) - pct(b.won, b.res) || b.res - a.res)[0];
  const weakOn = !!weak && pct(weak.won, weak.res) < 100;

  // 연도별 받은 금액 (현금만 · 현물 제외)
  const y0 = Math.min(2024, ...won.map((a) => yearOf(a.start)).filter(Boolean));
  const years = Array.from({ length: Math.max(1, Y - y0 + 1) }, (_, i) => y0 + i).slice(-4);
  const bars = years.map((yr) => { const l = won.filter((a) => yearOf(a.start) === yr); return { yr, loan: sum(l.filter((a) => a.money === 'loan')), grant: sum(l.filter((a) => a.money === 'grant')) }; });
  const top = Math.max(10000, Math.ceil(Math.max(...bars.map((b) => b.loan + b.grant)) / 10000) * 10000);

  // 추천 정책자금: K-뷰티론 2회차 진행 상태를 따른다
  const kb = sessionStorage.getItem(KB2) || '';
  const kbLost = lost.some((l) => l.id.startsWith('kb2:'));
  const rec = kb === 'won' || (kbLost && !kb)
    ? { t: '신시장진출지원자금', s: '중진공 · 수출 첫걸음 기업 · 최대 10억 원', l: '정책자금 찾기에서 보기 ›', go: '01' }
    : kb === 'draft' ? { t: 'K-뷰티론 2회차', s: '신청서 작성 중 · 신청 준비에서 이어서 작성해요', l: '이어서 작성하기 ›', go: '12' }
      : kb === 'done' ? { t: 'K-뷰티론 2회차', s: '접수 완료 · 심사 결과를 기다리고 있어요', l: '신청 현황에서 보기 ›', go: '09-2' }
        : kb === 'review' ? { t: 'K-뷰티론 2회차', s: '심사 중 · 결과가 나오면 자금 비서에 반영돼요', l: '신청 현황에서 보기 ›', go: '09-3' }
          : { t: 'K-뷰티론 2회차', s: '남은 한도 2억 3,000만 원 · 발주서로 신청 가능', l: '자금 비서에서 보기 ›', go: '13' };

  // 사후 관리 일정 · 30일 안에 챙길 일
  const wonIds = new Set(won.map((a) => a.id));
  const after = AFTER.filter((x) => wonIds.has(x.id)).map((x) => ({ ...x, dd: Math.round((Date.parse(x.due) - today) / 864e5) }));
  const soon = after.filter((x) => x.dd >= 0 && x.dd <= 30);
  const shownAfter = [...after.filter((x) => x.dd >= 0), ...after.filter((x) => x.dd < 0)].slice(0, 4);
  const gap = kb === 'won' ? 'K-뷰티론 2회차 1억 3,200만 원이 실행되면 2027년 2월 운영자금 공백을 메울 수 있어요' : null;

  // 전체 신청 결과 도넛
  const seg = [{ k: '선정', n: won.length, c: '#2e5ce9' }, { k: '미선정', n: lost.length, c: '#f4a3a3' }, { k: '진행 중', n: prog.length, c: '#d5d9e0' }];
  const R = 56, C = 2 * Math.PI * R;
  let acc = 0;

  const link = (txt: string, color: string, on: () => void) => (
    <span role="button" onClick={on} style={{ fontSize: 13, fontWeight: 700, color, cursor: 'pointer' }}>{txt}</span>
  );
  const to = (r: { current: HTMLDivElement | null }) => r.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  const outline = { height: 40, padding: '0 16px', border: '1px solid #dfe2e8', borderRadius: 20, background: '#fff', color: '#1f2329', fontSize: 14, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' } as const;

  return (
    <div style={{ position: 'absolute', left: 322, top: 122, width: 1118, background: '#fff', zIndex: 3, fontFamily: FF, color: '#1f2329' }}>
      <div ref={box}>
        <div style={{ padding: '30px 59px 0' }}>
          <div style={{ fontSize: 13, color: '#6b7280' }}>
            <span role="button" onClick={() => go('01')} style={{ cursor: 'pointer' }}>지원사업</span> › <span role="button" onClick={() => go('09')} style={{ cursor: 'pointer' }}>신청 현황</span> › <span style={{ color: '#2f5bea' }}>신청 현황 통계</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginTop: 10 }}>
            <div>
              <h1 style={{ margin: 0, fontSize: 30, fontWeight: 700, letterSpacing: '-0.5px' }}>신청 현황 통계</h1>
              <p style={{ margin: '10px 0 0', fontSize: 15, color: '#4b5563' }}>신청한 공고의 결과와 받은 자금을 한눈에 정리했어요. 앞으로의 자금 흐름은 자금 비서에서 볼 수 있어요.</p>
            </div>
            <button type="button" onClick={() => go('10')} style={{ ...outline, height: 50, padding: '0 22px', border: '1.5px solid #5b4bd8', borderRadius: 10, color: '#4b3cc9', fontSize: 15, display: 'inline-flex', alignItems: 'center', gap: 8 }}>
              <svg width="14" height="16" viewBox="0 0 14 16"><path d="M1 1.5h12v13l-6-3.6-6 3.6z" fill="#4b3cc9" /></svg>관심 공고 보기
              <span style={{ width: 22, height: 22, borderRadius: '50%', background: '#5b4bd8', color: '#fff', fontSize: 13, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>{sessionStorage.getItem('djlink.dj.kbSave') === '1' ? 5 : 4}</span>
            </button>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 26 }}>
            <button type="button" onClick={() => go('09')} style={outline}>전체 {apps.length}</button>
            <button type="button" style={{ ...outline, background: '#1f2329', color: '#fff', border: 0, cursor: 'default' }}>신청 현황 통계</button>
            <span style={{ marginLeft: 'auto', fontSize: 13, color: '#6b7280' }}>누적 {y0}.01 ~ {Y}.{M} · ERP 연계 {Y}.{M}.{D} 09:00 업데이트</span>
          </div>

          {/* AI 핵심 요약 */}
          <div style={{ marginTop: 22, background: '#f7f6ff', border: '1px solid #e4defc', borderRadius: 16, padding: '20px 23px 23px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span style={{ width: 30, height: 30, borderRadius: 8, background: 'linear-gradient(135deg,#7b5cf0,#5b3fd6)', color: '#fff', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 15 }}>✦</span>
              <span style={{ fontSize: 17, fontWeight: 700, color: '#3b2a9e' }}>AI 핵심 요약</span>
              {pill(`${M}.${D} 09:00 기준`, '#fff', '#6b4ee6')}
              <span title="펀드핏 AI가 매일 오전 9시에 신청 이력과 ERP 자료를 다시 읽고 요약을 새로 만들어요" style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 12, color: '#7b7f8a' }}>
                <svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true"><path d="M13 8a5 5 0 1 1-1.46-3.54M13 3v2.5h-2.5" fill="none" stroke="#8b8f99" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>매일 오전 9시 자동 갱신
              </span>
              <span style={{ marginLeft: 'auto', fontSize: 13, color: '#61656a' }}>(주)탐라코스랩의 신청 이력 {total}건{lost.length ? `(미선정 ${lost.length}건 포함)` : ''}을 분석했어요</span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginTop: 16 }}>
              <div style={{ background: '#fff', borderRadius: 12, padding: '16px 18px' }}>
                {pill('올해 성과', '#e7f0fd', '#2f5ea8')}
                <div style={{ marginTop: 10, fontSize: 24, fontWeight: 700 }}>{yAmt ? `${man(yAmt)} 원 확보` : `${yWon.length}건 선정`}</div>
                <div style={{ marginTop: 4, fontSize: 13, color: '#626767' }}>{Y}년 결과 {yWon.length + yLost.length}건 중 {yWon.length}건 선정 · 선정률 {pct(yWon.length, yWon.length + yLost.length)}%</div>
                <div style={{ marginTop: 8 }}>{link('연도별 추이 보기 ›', '#2f5bea', () => to(chartRef))}</div>
              </div>
              <div style={{ background: '#fff', borderRadius: 12, padding: '16px 18px' }}>
                {pill('개선 포인트', '#ffefed', '#a22d27')}
                <div style={{ marginTop: 10, fontSize: 24, fontWeight: 700, color: weakOn ? '#c2321f' : '#1f2329' }}>{weakOn ? `${weak!.f} ${pct(weak!.won, weak!.res)}%` : '모든 분야 선정'}</div>
                <div style={{ marginTop: 4, fontSize: 13, color: '#646665' }}>{weakOn ? `분야 중 선정률이 가장 낮아요 · ${weak!.res}건 중 ${weak!.won}건` : '결과가 나온 분야는 모두 선정됐어요'}</div>
                <div style={{ marginTop: 8 }}>{link(lost.length ? '미선정 사유 보기 ›' : '분야별 성과 보기 ›', '#b4382c', () => to(lost.length ? lostRef : fieldRef))}</div>
              </div>
              <div style={{ background: '#fff', borderRadius: 12, padding: '16px 18px' }}>
                {pill('추천 정책자금', '#f1effd', '#615a83')}
                <div style={{ marginTop: 10, fontSize: 24, fontWeight: 700 }}>{rec.t}</div>
                <div style={{ marginTop: 4, fontSize: 13, color: '#656768' }}>{rec.s}</div>
                <div style={{ marginTop: 8 }}>{link(rec.l, '#5b3fd6', () => go(rec.go))}</div>
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', marginTop: 12, background: '#fff', borderRadius: 12, borderLeft: '4px solid #6b4de7', padding: '14px 16px 14px 18px' }}>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: 16, fontWeight: 700 }}>
                  {gap ? gap : <>2027년 2월 운영자금 <span style={{ color: '#d92d20' }}>약 6,700만 원 부족</span> 예상</>}
                  <span style={{ margin: '0 8px', color: '#9ca3af' }}>·</span>
                  {soon.length ? `30일 안에 챙길 일 ${soon.length}건 (가장 빠른 D-${soon[0].dd})` : '30일 안에 마감되는 일정은 없어요'}
                  {prog.length > 0 && <><span style={{ margin: '0 8px', color: '#9ca3af' }}>·</span>진행 중 {prog.length}건</>}
                </div>
                <div style={{ marginTop: 4, fontSize: 13, color: '#636564' }}>자금 흐름 예측, 2월 공백에 맞는 정책자금, 사업별 마감 일정은 자금 비서에서 확인하세요</div>
              </div>
              <button type="button" onClick={() => go('13')} style={{ marginLeft: 'auto', flexShrink: 0, height: 38, padding: '0 16px', border: 0, borderRadius: 8, background: '#6b4de7', color: '#fff', fontSize: 14, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' }}>자금 비서에서 확인 ›</button>
            </div>
          </div>

          {/* 숫자 카드 */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginTop: 24 }}>
            {[
              { k: '받은 보조금', p: pill('무상 · 선정 확정', '#f0eefa', '#615a85', 11), v: `${man(sum(grant))} 원`, s: `올해 ${man(sum(yWon.filter((a) => a.money === 'grant')))} 원 · ${grant.length}건${inkind.length ? ` · 현물 ${inkind.length}건 별도` : ''}` },
              { k: '승인된 정책자금', p: pill('상환 필요', '#e8efff', '#3d5789', 11), v: `${man(sum(loan))} 원`, s: `올해 ${man(sum(yWon.filter((a) => a.money === 'loan')))} 원 · 융자 · 보증 ${loan.length}건` },
              { k: '선정 성공률', p: pill('결과 나온 건 기준', '#e3f7ec', '#237150', 11), v: `${pct(won.length, res)}%`, v2: `${res}건 중 ${won.length}건`, s: `미선정 ${lost.length}건 · 올해 ${pct(yWon.length, yWon.length + yLost.length)}%` },
              { k: '진행 중', p: null, v: `${prog.length}건`, s: `작성 ${nStage('draft')} · 접수 ${nStage('done')} · 심사 ${nStage('review')}` },
            ].map((c) => (
              <div key={c.k} role="button" onClick={() => (c.k === '진행 중' ? go('09') : c.k === '선정 성공률' ? to(fieldRef) : go('09-4'))} style={{ ...card, height: 128, padding: '17px 17px 0', cursor: 'pointer' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}><span style={{ fontSize: 13, color: '#6b7280' }}>{c.k}</span>{c.p}</div>
                <div style={{ marginTop: 10, fontSize: 26, fontWeight: 700 }}>{c.v}{c.v2 && <span style={{ marginLeft: 8, fontSize: 13, fontWeight: 400, color: '#6b6e6f' }}>{c.v2}</span>}</div>
                <div style={{ marginTop: 10, fontSize: 12, color: '#6b7280' }}>{c.s}</div>
              </div>
            ))}
          </div>

          {/* 연도별 받은 금액 · 전체 신청 결과 */}
          <div style={{ display: 'grid', gridTemplateColumns: '1.94fr 1fr', gap: 12, marginTop: 24 }}>
            <div ref={chartRef} style={{ ...card, padding: '22px 23px' }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
                <div>
                  <div style={{ fontSize: 16, fontWeight: 700 }}>연도별 받은 금액 추이</div>
                  <div style={{ marginTop: 4, fontSize: 13, color: '#616463' }}>갚지 않는 보조금과 갚아야 하는 정책자금(융자 · 보증)을 나눠서 보여줘요{inkind.length ? ' · 현물 제외' : ''}</div>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 8 }}>
                  <div style={{ display: 'flex', gap: 14, fontSize: 13, color: '#4b5563' }}>
                    <span><i style={{ display: 'inline-block', width: 10, height: 10, borderRadius: 2, background: '#2e5ce9', marginRight: 6 }} />정책자금</span>
                    <span><i style={{ display: 'inline-block', width: 10, height: 10, borderRadius: 2, background: '#694ee6', marginRight: 6 }} />보조금</span>
                  </div>
                  {prog.length > 0 && pill(`진행 중 ${prog.length}건 결과 대기`, '#fff4e6', '#6f4513', 11)}
                </div>
              </div>
              <div style={{ position: 'relative', height: 220, marginTop: 14 }}>
                {[0, 1, 2, 3].map((i) => {
                  const v = (top / 3) * (3 - i);
                  return (
                    <div key={i} style={{ position: 'absolute', left: 0, right: 0, top: 10 + i * 60, display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span style={{ width: 34, textAlign: 'right', fontSize: 11, color: '#666868' }}>{v ? (v >= 10000 ? `${+(v / 10000).toFixed(1)}억` : `${Math.round(v).toLocaleString()}만`) : '0'}</span>
                      <span style={{ flex: 1, height: 1, background: i === 3 ? '#d5d9e0' : '#eef0f3' }} />
                    </div>
                  );
                })}
                <div style={{ position: 'absolute', left: 50, right: 8, top: 10, height: 180, display: 'flex', justifyContent: 'space-around', alignItems: 'flex-end' }}>
                  {bars.map((b) => {
                    const hl = (b.loan / top) * 180, hg = (b.grant / top) * 180, cur = b.yr === Y;
                    return (
                      <div key={b.yr} style={{ width: 64, display: 'flex', flexDirection: 'column', alignItems: 'center', position: 'relative' }}>
                        <div style={{ position: 'absolute', bottom: hl + hg + 6, whiteSpace: 'nowrap', fontSize: 14, fontWeight: 700, color: cur ? '#131517' : '#646667' }}>{b.loan + b.grant ? man(b.loan + b.grant) : '-'}</div>
                        <div style={{ width: 64, height: hg, background: cur ? '#694ee6' : '#b7a8f3', borderRadius: hl ? '4px 4px 0 0' : '4px 4px 0 0' }} />
                        <div style={{ width: 64, height: hl, background: cur ? '#2e5ce9' : '#8ea6f2', borderRadius: hg ? 0 : '4px 4px 0 0' }} />
                        <div style={{ position: 'absolute', top: '100%', marginTop: 10, whiteSpace: 'nowrap', fontSize: 12, color: cur ? '#131615' : '#676a69', fontWeight: cur ? 700 : 400 }}>{cur ? `${b.yr} · 올해` : b.yr}</div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
            <div style={{ ...card, padding: '22px 23px' }}>
              <div style={{ fontSize: 16, fontWeight: 700 }}>전체 신청 결과</div>
              <div style={{ marginTop: 4, fontSize: 12, color: '#626767' }}>{y0}~{Y} 총 {total}건 · 미선정 포함</div>
              <div style={{ position: 'relative', width: 140, height: 140, margin: '14px auto 0' }}>
                <svg width="140" height="140" viewBox="0 0 140 140" style={{ transform: 'rotate(-90deg)' }}>
                  <circle cx="70" cy="70" r={R} fill="none" stroke="#eef0f3" strokeWidth="26" />
                  {seg.filter((g) => g.n).map((g) => {
                    const len = (g.n / Math.max(1, total)) * C;
                    const el = <circle key={g.k} cx="70" cy="70" r={R} fill="none" stroke={g.c} strokeWidth="26" strokeDasharray={`${len} ${C - len}`} strokeDashoffset={-acc} />;
                    acc += len;
                    return el;
                  })}
                </svg>
                <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                  <div style={{ fontSize: 22, fontWeight: 700 }}>{pct(won.length, res)}%</div>
                  <div style={{ fontSize: 11, color: '#66686a', fontWeight: 700 }}>선정률</div>
                </div>
              </div>
              <div style={{ marginTop: 16, display: 'flex', flexDirection: 'column', gap: 6 }}>
                {seg.map((g) => (
                  <div key={g.k} role="button" onClick={() => (g.k === '미선정' ? to(lostRef) : go(g.k === '선정' ? '09-4' : '09'))} style={{ display: 'flex', alignItems: 'center', fontSize: 13, padding: '0 12px', cursor: 'pointer' }}>
                    <i style={{ width: 8, height: 8, borderRadius: '50%', background: g.c, marginRight: 10 }} />{g.k}
                    <b style={{ marginLeft: 'auto' }}>{g.n}건 · {pct(g.n, total)}%</b>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* 분야별 성과 · 사후 관리 일정 */}
          <div style={{ display: 'grid', gridTemplateColumns: '1.94fr 1fr', gap: 12, marginTop: 24 }}>
            <div ref={fieldRef} style={{ ...card, padding: '22px 23px' }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
                <div>
                  <div style={{ fontSize: 16, fontWeight: 700 }}>분야별 성과</div>
                  <div style={{ marginTop: 4, fontSize: 12, color: '#646667' }}>결과가 나온 {res}건 기준 선정률이에요. 진행 중인 건은 따로 표시했어요</div>
                </div>
                <div style={{ display: 'flex', gap: 6 }}>
                  {pill(`정책자금 ${policyWon} / ${policyRes} · ${pct(policyWon, policyRes)}%`, '#e8efff', '#3d548e')}
                  {pill(`보조금 ${grantWon} / ${grantRes} · ${pct(grantWon, grantRes)}%`, '#f1effd', '#5e528c')}
                </div>
              </div>
              <div style={{ marginTop: 16, fontSize: 13 }}>
                <div style={{ display: 'grid', gridTemplateColumns: '170px 80px 90px 1fr 60px', alignItems: 'center', height: 32, padding: '0 12px', background: '#f4f6fa', borderRadius: 8, color: '#61656a', fontSize: 12 }}>
                  <span>분야</span><span>유형</span><span>선정 / 결과</span><span>선정률</span><span style={{ textAlign: 'right' }}>진행 중</span>
                </div>
                {rows.map((r) => {
                  const p = pct(r.won, r.res), hot = weakOn && r.f === weak!.f;
                  return (
                    <div key={r.f} style={{ display: 'grid', gridTemplateColumns: '170px 80px 90px 1fr 60px', alignItems: 'center', height: 39, padding: '0 12px', borderBottom: '1px solid #eef0f3', background: hot ? '#ffefed' : undefined, borderRadius: hot ? 8 : 0 }}>
                      <b style={{ fontWeight: 700 }}>{r.f}</b>
                      <span>{r.kind === '정책자금' ? pill('정책자금', '#e8efff', '#3c5686', 11) : pill('보조금', '#f1effb', '#61588f', 11)}</span>
                      <span>{r.res ? `${r.won} / ${r.res}건` : '-'}</span>
                      <span style={{ display: 'flex', alignItems: 'center', gap: 8, paddingRight: 12 }}>
                        <span style={{ flex: 1, height: 6, borderRadius: 3, background: '#eef0f3', overflow: 'hidden' }}><span style={{ display: 'block', height: 6, width: `${r.res ? p : 0}%`, background: hot ? '#d92d20' : r.kind === '정책자금' ? '#2e5ce9' : '#694ee6' }} /></span>
                        <b style={{ width: 40, textAlign: 'right', color: hot ? '#c2321f' : '#131515' }}>{r.res ? `${p}%` : '대기'}</b>
                      </span>
                      <span style={{ textAlign: 'right', color: '#4b5563' }}>{r.prog ? `${r.prog}건` : '–'}</span>
                    </div>
                  );
                })}
              </div>
            </div>
            <div style={{ ...card, padding: '22px 23px', display: 'flex', flexDirection: 'column' }}>
              <div style={{ fontSize: 16, fontWeight: 700 }}>사후 관리 일정</div>
              <div style={{ marginTop: 4, fontSize: 12, color: '#636564' }}>선정 뒤에도 챙겨야 할 정산 · 보고 · 상환 일정이에요</div>
              <div style={{ marginTop: 12, display: 'flex', flexDirection: 'column' }}>
                {shownAfter.length === 0 && <div style={{ padding: '30px 0', textAlign: 'center', fontSize: 13, color: '#6b7280' }}>챙길 사후 관리 일정이 없어요</div>}
                {shownAfter.map((x, i) => {
                  const [bg, fg, txt] = x.dd < 0 ? ['#f1f3f6', '#6b7280', '지남'] : x.dd <= 30 ? ['#ffefed', '#ab2a28', `D-${x.dd}`] : ['#e8efff', '#2e4da5', `${x.due.slice(2, 4)}.${x.due.slice(5, 7)}`];
                  return (
                    <div key={x.id} role="button" onClick={() => go('13-2')} style={{ display: 'flex', gap: 12, padding: '12px 0', borderTop: i ? '1px solid #eef0f3' : 0, cursor: 'pointer' }}>
                      <span style={{ flexShrink: 0, width: 44 }}>{pill(txt, bg, fg)}</span>
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontSize: 14, fontWeight: 700, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{x.t}</div>
                        <div style={{ marginTop: 3, fontSize: 12, color: '#656768' }}>{x.due.replace(/-/g, '.')} · {x.sub}</div>
                      </div>
                    </div>
                  );
                })}
              </div>
              <div style={{ marginTop: 'auto', paddingTop: 8, textAlign: 'right' }}>{link('자금 비서에서 전체 일정 보기 ›', '#5b5378', () => go('13'))}</div>
            </div>
          </div>

          {/* 미선정 이력 */}
          <div ref={lostRef} style={{ ...card, padding: '22px 23px', marginTop: 24 }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
              <div>
                <div style={{ fontSize: 16, fontWeight: 700 }}>미선정 이력 <span style={{ color: '#c2410c' }}>{lost.length}</span></div>
                <div style={{ marginTop: 4, fontSize: 12, color: '#636564' }}>신청 현황 목록에서 미선정으로 처리한 공고예요. 선정 완료에는 세지 않고 선정률에만 반영해요</div>
              </div>
              {link('신청 현황으로 가기 ›', '#2f5bea', () => go('09'))}
            </div>
            {lost.length === 0 && <div style={{ marginTop: 14, padding: '22px 0', textAlign: 'center', fontSize: 13, color: '#6b7280', background: '#f8f9fb', borderRadius: 10 }}>미선정 이력이 없어요. 신청 현황에서 접수 완료 · 심사중인 공고를 미선정으로 처리할 수 있어요</div>}
            <div style={{ marginTop: 10, display: 'flex', flexDirection: 'column' }}>
              {lost.map((l, i) => (
                <div key={l.id} style={{ display: 'grid', gridTemplateColumns: '96px 1fr 300px', gap: 16, alignItems: 'center', padding: '12px 4px', borderTop: i ? '1px solid #eef0f3' : 0 }}>
                  <span style={{ fontSize: 13, color: '#6b7280' }}>{l.date}</span>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                      {pill(l.kind === '정책자금' ? '정책자금' : '보조금', l.kind === '정책자금' ? '#e8efff' : '#f1effb', l.kind === '정책자금' ? '#3c5686' : '#61588f', 11)}
                      {pill(fieldOf(l.tags, l.kind), '#f1f3f6', '#4b5563', 11)}
                      <b style={{ fontSize: 14, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{l.t}</b>
                    </div>
                    <div style={{ marginTop: 3, fontSize: 12, color: '#2f5bea' }}>{l.org}</div>
                  </div>
                  <div style={{ fontSize: 13, color: '#9a3412', background: '#fff7ed', borderRadius: 8, padding: '8px 10px', lineHeight: 1.45 }}><b style={{ marginRight: 6 }}>사유</b>{l.reason}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
        <div style={{ position: 'relative', marginTop: 60, height: 158 }}>
          <img src={FOOT} alt="" draggable={false} style={{ display: 'block', width: 1118, height: 158 }} />
          <div role="button" onClick={() => notice('terms')} style={{ position: 'absolute', left: 58, top: 30, width: 52, height: 22, cursor: 'pointer' }} />
          <div role="button" onClick={() => notice('privacy')} style={{ position: 'absolute', left: 124, top: 30, width: 110, height: 22, cursor: 'pointer' }} />
        </div>
      </div>
    </div>
  );
}
