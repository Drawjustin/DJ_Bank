import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

/**
 * 13 자금 비서 · 자금 예측: '회사 일정 추가'가 실제로 동작한다.
 * 일정을 넣으면 일정 목록, 6개월 자금 흐름 그래프, AI 핵심 요약(부족액 · D-day)을 바로 다시 계산해 그린다.
 * 넣은 일정이 없을 때는 아무것도 덮지 않는다 (원래 그림 그대로). 좌표는 1440 틀 기준, 금액 단위는 만 원.
 * 'K-뷰티론 2회차 반영' 스위치를 끄면 그래프를 다시 그려 대출을 받았을 때의 점선을 뺀다.
 */
const KEY = 'djlink.dj.plans';
/** 'K-뷰티론 2회차 반영' 스위치: '0'이면 끔 (기본은 켬) */
const LOAN_KEY = 'djlink.dj.loanOn';
type Plan = { id: number; m: number; title: string; amt: number; dir: 'out' | 'in' };

/** 예측 기간: 3 · 6 · 12개월 중 고른다 (기본 6개월 = 원래 그림) */
const PERIOD_KEY = 'djlink.dj.period';
const PERIODS = [3, 6, 12] as const;
const MONTHS = ['2026.12', '2027.01', '2027.02', '2027.03', '2027.04', '2027.05', '2027.06', '2027.07', '2027.08', '2027.09', '2027.10', '2027.11'];
const MLAB = ['12월', '2027.01', '2월', '3월', '4월', '5월', '6월', '7월', '8월', '9월', '10월', '11월'];
const MNAME = ['2026년 12월', '2027년 1월', '2027년 2월', '2027년 3월', '2027년 4월', '2027년 5월', '2027년 6월', '2027년 7월', '2027년 8월', '2027년 9월', '2027년 10월', '2027년 11월'];
const MSHORT = ['12월', '1월', '2월', '3월', '4월', '5월', '6월', '7월', '8월', '9월', '10월', '11월'];
/** 오늘(12.06)부터 그 달 1일까지 남은 날 */
const DDAY = [0, 26, 57, 85, 116, 146, 177, 207, 238, 269, 299, 330];
// 6월 이후: 미국 온라인몰 매출이 붙어 입금이 늘고, 7 · 10월에는 육성자금 원금 분기 상환 2,000만 원이 나간다
const IN = [11500, 10500, 10000, 13500, 12000, 16000, 16500, 17000, 17500, 18000, 18500, 19000];
const OUT = [11000, 18000, 17700, 13000, 11000, 11500, 12000, 14500, 12000, 13000, 14500, 13000];
const START = 18000;
const LOAN = 13200;
const MIN = 10000;
const CX = [527.75, 677.75, 827.75, 977.75, 1127.75, 1277.75];
const FONT = "'Noto Sans KR', 'Apple SD Gothic Neo', sans-serif";

const BASE_CHIP: ([string, string, string] | null)[] = [
  null,
  ['OEM 대금 1차', '#834b12', '#fef4e6'],
  ['OEM 대금 2차', '#834b12', '#fef4e6'],
  ['원금 상환 시작', '#0c777c', '#e0f5f5'],
  ['OEM 납기 · 선적', '#6553af', '#f1effd'],
  ['미국 첫 매출', '#237e57', '#e5f7ec'],
  null,
  ['원금 분기 상환', '#0c777c', '#e0f5f5'],
  null,
  null,
  ['원금 분기 상환', '#0c777c', '#e0f5f5'],
  null,
];
const BASE_ROWS: { m: number; color: string; title: string; sub: string }[] = [
  { m: 0, color: '#824a17', title: '세럼 2종 초도 물량 OEM 발주', sub: '1억 3,200만 원 · 1~2월 분할 지급 · 용기·단상자 포함' },
  { m: 4, color: '#6151a8', title: 'OEM 납기 · 미국 온라인몰 첫 선적', sub: '수출 실적 첫 발생 예정' },
  { m: 5, color: '#2a7b5c', title: '미국 온라인몰 첫 매출 정산', sub: '입점 계약 체결 완료 · 매출 회수 45일 가정' },
];
const PRESETS: { label: string; title: string; amt: number; dir: 'out' | 'in'; m: number }[] = [
  { label: '인력 채용', title: '생산 인력 2명 채용', amt: 3000, dir: 'out', m: 3 },
  { label: '설비 투자', title: '충진 설비 추가 도입', amt: 5000, dir: 'out', m: 3 },
  { label: '신제품 출시', title: '신제품 출시 마케팅', amt: 2000, dir: 'out', m: 4 },
  { label: '해외 진출', title: '미국 박람회 참가', amt: 1500, dir: 'out', m: 4 },
  { label: '대형 수주', title: '국내 유통사 대형 수주 대금', amt: 8000, dir: 'in', m: 2 },
];

const won = (v: number) => {
  const a = Math.abs(Math.round(v)); const uk = Math.floor(a / 10000); const rest = a % 10000;
  const s = uk ? `${uk}억${rest ? ` ${rest.toLocaleString()}만` : ''} 원` : `${rest.toLocaleString()}만 원`;
  return (v < 0 ? '-' : '') + s;
};
const load = (): Plan[] => {
  try { const v = JSON.parse(sessionStorage.getItem(KEY) || '[]'); if (Array.isArray(v)) return v.filter((p) => p && typeof p.m === 'number' && typeof p.amt === 'number'); } catch { /* 없음 */ }
  return [];
};
const calc = (plans: Plan[], n = 6, kbWon = false) => {
  const inn = IN.slice(0, n); const out = OUT.slice(0, n);
  if (kbWon) inn[1] += LOAN; // 선정된 K-뷰티론 2회차는 가정이 아니라 실제 1월 입금으로 넣는다
  plans.forEach((p) => { if (p.m >= n) return; if (p.dir === 'in') inn[p.m] += p.amt; else out[p.m] += p.amt; });
  const bal: number[] = []; let b = START;
  for (let i = 0; i < n; i++) { b += inn[i] - out[i]; bal.push(b); }
  const loan = bal.map((x, i) => x + (i >= 1 ? LOAN : 0));
  let low = 0; bal.forEach((x, i) => { if (x < bal[low]) low = i; });
  const first = bal.findIndex((x) => x < MIN);
  return { inn, out, bal, loan, low, first };
};

export default function FundPlan({ note, kbWon = false, kbApplied = false }: { note: (m: string) => void; kbWon?: boolean; kbApplied?: boolean }) {
  // K-뷰티론 2회차 '반영 시' 가정은 실제로 접수한 뒤(접수 완료 · 심사중)에만 보여준다. 신청 전에는 스위치 · 점선 · 범례를 모두 숨긴다
  const kbScenario = kbApplied && !kbWon;
  const [plans, setPlans] = useState<Plan[]>(load);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<{ m: number; title: string; amt: string; dir: 'out' | 'in' }>({ m: 3, title: '', amt: '', dir: 'out' });
  const [flash, setFlash] = useState<number | null>(null);
  const [loanOn, setLoanOn] = useState(() => sessionStorage.getItem(LOAN_KEY) !== '0');
  const [n, setN] = useState<number>(() => { const v = Number(sessionStorage.getItem(PERIOD_KEY)); return (PERIODS as readonly number[]).includes(v) ? v : 6; });
  const pickN = (v: number) => { setN(v); sessionStorage.setItem(PERIOD_KEY, String(v)); };
  const toggleLoan = () => {
    const v = !loanOn; setLoanOn(v); sessionStorage.setItem(LOAN_KEY, v ? '1' : '0');
    note(v ? 'K-뷰티론 2회차 1억 3,200만 원을 받았을 때의 잔액을 함께 보여드려요.' : 'K-뷰티론 2회차를 빼고, 지금 자금만으로 예측한 잔액을 보여드려요.');
  };
  const list = useRef<HTMLDivElement>(null);
  const save = (n: Plan[]) => { setPlans(n); sessionStorage.setItem(KEY, JSON.stringify(n)); };

  const rows = [
    ...BASE_ROWS.map((r, i) => ({ key: `b${i}`, m: r.m, color: r.color, title: r.title, sub: r.sub, id: null as number | null })),
    ...(kbWon ? [{ key: 'kb2', m: 1, color: '#3659b3', title: 'K-뷰티론 2회차 대출금 입금', sub: '1억 3,200만 원 · 선정 완료 · 약정 후 실행', id: null as number | null }] : []),
    ...plans.map((p) => ({ key: `p${p.id}`, m: p.m, color: '#2f5bea', title: p.title, sub: `${p.dir === 'out' ? '나가는 돈' : '들어오는 돈'} ${won(p.amt)} · 직접 넣은 일정`, id: p.id as number | null })),
  ].sort((a, b) => a.m - b.m || (a.id ?? 0) - (b.id ?? 0));

  useEffect(() => {
    if (flash == null || !list.current) return;
    const k = rows.findIndex((r) => r.id === flash);
    if (k >= 0) list.current.scrollTo({ top: Math.max(0, k * 50 - 50), behavior: 'smooth' });
    const t = window.setTimeout(() => setFlash(null), 2400);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [flash]);

  const amtNum = Math.round(Number(form.amt.replace(/[^\d.]/g, '')) || 0);
  const canAdd = form.title.trim().length > 0 && amtNum > 0;
  const add = () => {
    if (!canAdd) return;
    const id = Date.now();
    const next = [...plans, { id, m: form.m, title: form.title.trim().slice(0, 30), amt: Math.min(amtNum, 990000), dir: form.dir }];
    save(next); setOpen(false); setFlash(id);
    const c = calc(next, n, kbWon);
    note(c.bal[c.low] < MIN
      ? `일정을 넣고 예측을 다시 계산했어요. ${MSHORT[c.low]} 잔액이 최소 운영자금보다 ${won(MIN - c.bal[c.low])} 모자라요.`
      : `일정을 넣고 예측을 다시 계산했어요. ${n}개월 동안 최소 운영자금을 지킬 수 있어요.`);
    setForm({ m: 3, title: '', amt: '', dir: 'out' });
  };
  const del = (id: number) => { save(plans.filter((p) => p.id !== id)); note('일정을 빼고 예측을 다시 계산했어요.'); };

  const c = calc(plans, n, kbWon);
  // 선정 완료면 대출금이 이미 잔액에 들어가 있으니 '반영 시' 점선은 그리지 않는다
  const loanLine = loanOn && kbScenario;
  const NI = Array.from({ length: n }, (_, i) => i);
  const has = plans.length > 0;
  const show = has || kbWon;
  const short = MIN - c.bal[c.low];

  // 그래프 눈금
  // 눈금은 K-뷰티론 선을 켜든 끄든 같게 둔다 (스위치를 바꿔도 점선만 나타나고 사라지게)
  const all = [...c.bal, ...(kbScenario ? c.loan : []), ...c.inn, ...c.out];
  const lo = Math.min(0, Math.floor(Math.min(...all) / 10000));
  const hi = Math.max(3, Math.ceil(Math.max(...all) / 10000));
  const OX = 381, OY = 688;
  const y = (v: number) => 942.3 - (v / 10000 - lo) * (220.1 / (hi - lo)) - OY;
  const step = hi - lo > 6 ? 2 : 1;
  const ticks: number[] = []; for (let t = lo; t <= hi; t += step) ticks.push(t);
  const slot = 900 / n;
  const px = (i: number) => (n === 6 ? CX[i] : 452.75 + slot * (i + 0.5)) - OX;
  const bw = n > 6 ? 11 : 17;
  const tipLeft = px(c.low) + 16 + 204 > 988 ? px(c.low) - 16 - 204 : px(c.low) + 16;
  const tipTop = Math.max(34, Math.min(y(c.bal[c.low]) - 56, 190));
  const added = (i: number) => plans.filter((p) => p.m === i);

  return (
    <>
      {/* 일정 추가 버튼 (그림 위 투명 누름 영역) */}
      <div role="button" aria-label="회사 일정 추가" onClick={() => setOpen(true)}
        style={{ position: 'absolute', left: 911, top: 1272, width: 446, height: 30, zIndex: 6, cursor: 'pointer', borderRadius: 8 }} />

      {/* 예측 기간 고르기: 3 · 6 · 12개월 (제목의 'N개월'도 같이 바뀐다) */}
      {n !== 6 && (
        <div style={{ position: 'absolute', left: 403, top: 621, width: 200, height: 28, zIndex: 7, background: '#fff', fontFamily: FONT, fontSize: 16, fontWeight: 700, lineHeight: '28px', color: '#1a1e1d', whiteSpace: 'nowrap', pointerEvents: 'none' }}>
          <span style={{ marginLeft: 1.75 }}>앞으로 {n}개월 자금 흐름</span>
        </div>
      )}
      <div role="radiogroup" aria-label="예측 기간" style={{ position: 'absolute', left: 612, top: 621, height: 28, zIndex: 7, display: 'flex', border: '1px solid #dfe2e8', borderRadius: 7, overflow: 'hidden', background: '#fff', fontFamily: FONT }}>
        {PERIODS.map((v, k) => (
          <div key={v} role="radio" aria-checked={n === v} onClick={() => pickN(v)}
            style={{ padding: '0 11px', fontSize: 12, lineHeight: '26px', cursor: 'pointer', fontWeight: n === v ? 700 : 400, color: n === v ? '#2f5bea' : '#5b6170', background: n === v ? '#eef2ff' : '#fff', borderLeft: k ? '1px solid #dfe2e8' : 'none' }}>{v}개월</div>
        ))}
      </div>

      {/* K-뷰티론 2회차 반영 스위치 */}
      {kbWon && (
        <div style={{ position: 'absolute', left: 1204, top: 622, width: 160, height: 32, zIndex: 8, background: '#fff', fontFamily: FONT, display: 'flex', alignItems: 'center', justifyContent: 'flex-end' }}>
          <span style={{ height: 22, padding: '0 9px', borderRadius: 6, background: '#e5f7ec', color: '#237e57', fontSize: 12, fontWeight: 700, lineHeight: '22px', whiteSpace: 'nowrap' }}>K-뷰티론 2회차 선정 · 반영됨</span>
        </div>
      )}
      <div role="switch" aria-checked={loanOn} aria-label="K-뷰티론 2회차 반영" onClick={toggleLoan}
        style={{ position: 'absolute', left: 1204, top: 622, width: 160, height: 32, zIndex: 7, cursor: 'pointer' }}>
        <div style={{ position: 'absolute', left: 115, top: 4, width: 40, height: 24, background: '#fff' }} />
        <div style={{ position: 'absolute', left: 117.5, top: 6, width: 35, height: 20, borderRadius: 10, background: loanOn ? '#6b4de7' : '#d9dde3', transition: 'background .15s' }}>
          <div style={{ position: 'absolute', top: 2, left: loanOn ? 17 : 2, width: 16, height: 16, borderRadius: '50%', background: '#fff', boxShadow: '0 1px 2px rgba(0,0,0,.2)', transition: 'left .15s' }} />
        </div>
      </div>
      {/* 스위치를 끄면 범례의 점선 항목도 흐리게 */}
      {!loanLine && <div style={{ position: 'absolute', left: 702, top: 977, width: 148, height: 24, zIndex: 7, background: kbScenario ? 'rgba(255,255,255,.68)' : '#fff', pointerEvents: 'none' }} />}
      {!kbScenario && !kbWon && <div style={{ position: 'absolute', left: 1204, top: 622, width: 160, height: 32, zIndex: 8, background: '#fff' }} />}

      {show && (
        <>
          {/* 상단 연동 줄: 반영된 회사 일정 수 */}
          {has && <div style={{ position: 'absolute', left: 835, top: 337, width: 100.5, height: 18, zIndex: 6, background: '#f4f6fa', fontFamily: FONT, fontSize: 13, lineHeight: '18px', color: '#25292e', whiteSpace: 'nowrap' }}>
            <span style={{ position: 'absolute', left: 1.5 }}>회사 일정 {3 + plans.length}건 반영</span>
          </div>}
          {/* AI 핵심 요약: 다시 계산한 문구 */}
          <div style={{ position: 'absolute', left: 404, top: 446, width: 672, height: 84, zIndex: 6, background: '#f8f6ff', fontFamily: FONT }}>
            <div style={{ position: 'absolute', left: 1, top: 2, fontSize: 20, fontWeight: 700, lineHeight: '30px', color: '#1f2329', whiteSpace: 'nowrap', letterSpacing: -0.2 }}>
              {short > 0 ? (
                <>{MNAME[c.low]}, 운영자금이 <span style={{ color: '#d22e20' }}>약 {won(short)} 부족</span>할 것으로 보여요</>
              ) : (
                <>앞으로 {n}개월, <span style={{ color: '#1a8a55' }}>최소 운영자금 1억 원을 지킬 수</span> 있어요</>
              )}
            </div>
            <div style={{ position: 'absolute', left: 1, top: 39, width: 660, fontSize: 13, lineHeight: '21px', color: '#3d4148' }}>
              {[kbWon ? '선정된 K-뷰티론 2회차 1억 3,200만 원(1월 입금)' : '', has ? `직접 넣은 일정 ${plans.length}건(${plans.slice(0, 2).map((p) => p.title).join(', ')}${plans.length > 2 ? ' 등' : ''})` : ''].filter(Boolean).join('과 ')}을 반영해 다시 계산했어요. OEM 대금 1억 3,200만 원과 3월 원금 상환은 그대로 들어 있고, {MSHORT[c.low]} 잔액이 {won(c.bal[c.low])}으로 가장 낮아요.
            </div>
          </div>
          <div style={{ position: 'absolute', left: 1095, top: 440, width: 190, height: 36, zIndex: 6, background: '#fff', fontFamily: FONT, display: 'flex', alignItems: 'baseline', gap: 14, whiteSpace: 'nowrap' }}>
            <span style={{ marginLeft: 2, fontSize: 26, fontWeight: 700, lineHeight: '35px', color: c.first < 0 ? '#1a8a55' : '#d22e20' }}>{c.first < 0 ? '여유' : c.first === 0 ? '이번 달' : `D-${DDAY[c.first]}`}</span>
            <span style={{ fontSize: 12, color: '#6a6c6d' }}>{c.first < 0 ? `${n}개월 안 공백 없음` : c.first === 0 ? '12월 중 예상' : `${MONTHS[c.first]}.01 예상`}</span>
          </div>

        </>
      )}

      {/* 앞으로 6개월 자금 흐름: 스위치를 켜든 끄든 늘 같은 그래프를 그려, 바뀌는 것(점선)만 바뀌게 한다 */}
      {(
        <>
          {/* 앞으로 6개월 자금 흐름: 다시 그린 그래프 */}
          <svg width={988} height={284} viewBox="6 0 988 284" style={{ position: 'absolute', left: OX + 6, top: OY, zIndex: 6, background: '#fff', fontFamily: FONT }}>
            {short > 0 && <rect x={px(c.low) - Math.min(68.5, slot / 2 - 6)} y={4} width={Math.min(137, slot - 12)} height={275} rx={8} fill="#ffefed" />}
            {ticks.map((t) => (
              <g key={t}>
                <line x1={72} x2={976} y1={y(t * 10000)} y2={y(t * 10000)} stroke={t === 0 ? '#d3d6dc' : '#eceef1'} strokeWidth={1} />
                <text x={62} y={y(t * 10000) + 4} textAnchor="end" fontSize={11} fill="#6c6e6f">{t === 0 ? '0' : `${t}억`}</text>
              </g>
            ))}
            {NI.map((i) => {
              const z = y(0);
              return (
                <g key={i}>
                  <rect x={px(i) - bw - 3.25} y={Math.min(y(c.inn[i]), z)} width={bw} height={Math.abs(z - y(c.inn[i]))} rx={2.5} fill="#99b7f9" />
                  <rect x={px(i) + 3.75} y={Math.min(y(c.out[i]), z)} width={bw} height={Math.abs(z - y(c.out[i]))} rx={2.5} fill="#f7a1a8" />
                </g>
              );
            })}
            <line x1={72} x2={976} y1={y(MIN)} y2={y(MIN)} stroke="#c9453a" strokeWidth={1.2} strokeDasharray="5 4" />
            {loanLine && <polyline points={c.loan.map((v, i) => `${px(i)},${y(v)}`).join(' ')} fill="none" stroke="#6b4fd0" strokeWidth={2} strokeDasharray="6 5" />}
            {loanLine && c.loan.map((v, i) => i > 0 && <circle key={i} cx={px(i)} cy={y(v)} r={3.2} fill="#6b4fd0" />)}
            <polyline points={c.bal.map((v, i) => `${px(i)},${y(v)}`).join(' ')} fill="none" stroke="#3b5fd9" strokeWidth={2.5} strokeLinejoin="round" />
            {c.bal.map((v, i) => <circle key={i} cx={px(i)} cy={y(v)} r={4.3} fill="#fff" stroke={v < MIN ? '#c9453a' : '#3b5fd9'} strokeWidth={2} />)}
            {NI.map((i) => {
              const b = BASE_CHIP[i]; const a = added(i);
              const row0 = n > 6 ? i % 2 : 0; // 12개월은 칸이 좁아 이웃 달 표시를 위아래로 엇갈린다
              const chips: [string, string, string][] = [];
              if (b) chips.push(b);
              if (kbWon && i === 1) chips.push(['K-뷰티론 입금', '#3659b3', '#e8effe']);
              if (a.length) chips.push([(a[0].title.length > 9 ? `${a[0].title.slice(0, 9)}…` : a[0].title) + (a.length > 1 ? ` 외 ${a.length - 1}` : ''), '#2f5bea', '#e8efff']);
              return chips.map((ch, k) => {
                const w = Math.max(46, [...ch[0]].reduce((a, ch1) => a + (ch1 === ' ' ? 2.8 : ch1 === '·' || ch1 === '…' ? 5 : ch1.charCodeAt(0) < 128 ? 6.6 : 10), 0) + 13);
                return (
                  <g key={`${i}-${k}`}>
                    <rect x={px(i) - w / 2} y={7 + (k + row0) * 23} width={w} height={21} rx={5} fill={ch[2]} />
                    <text x={px(i)} y={21.5 + (k + row0) * 23} textAnchor="middle" fontSize={10} fontWeight={700} fill={ch[1]}>{ch[0]}</text>
                  </g>
                );
              });
            })}
            {MLAB.slice(0, n).map((t, i) => (
              <text key={t} x={px(i)} y={275} textAnchor="middle" fontSize={12} fontWeight={short > 0 && i === c.low ? 700 : 400} fill={short > 0 && i === c.low ? '#b6372b' : '#6b6d6f'}>{t}</text>
            ))}
            <g>
              <rect x={tipLeft} y={tipTop} width={204} height={46} rx={8} fill="#303241" />
              <text x={tipLeft + 12} y={tipTop + 19} fontSize={12} fontWeight={700} fill="#fff">{MSHORT[c.low]} 예상 잔액 {won(c.bal[c.low])}</text>
              <text x={tipLeft + 12} y={tipTop + 36} fontSize={11} fill="#e3e5ea">{short > 0 ? `최소 운영자금 대비 ${won(short)} 부족` : `최소 운영자금보다 ${won(-short)} 여유`}</text>
            </g>
          </svg>
        </>
      )}

      {show && (
        <>
          {/* 회사 일정 목록: 넣은 일정이 날짜순으로 끼어든다 */}
          <div ref={list} className="djl-plan-list" style={{ position: 'absolute', left: 905, top: 1111, width: 458, height: 153, zIndex: 6, background: '#fff', overflowY: 'auto', fontFamily: FONT }}>
            {rows.map((r, k) => (
              <div key={r.key} style={{ position: 'relative', height: 50, boxSizing: 'border-box', borderBottom: k < rows.length - 1 ? '1px solid #f0eff4' : 'none', margin: '0 6px', background: r.id != null && flash === r.id ? '#eef3ff' : r.id != null ? '#f8faff' : '#fff', transition: 'background .6s' }}>
                <span style={{ position: 'absolute', left: 0, top: 11.5, width: 58.5, height: 22.5, borderRadius: 6, background: '#f4f6fa', color: r.color, fontSize: 11, fontWeight: 700, lineHeight: '22.5px', textAlign: 'center' }}>{MONTHS[r.m]}</span>
                <span style={{ position: 'absolute', left: 76, top: 5.5, right: r.id != null ? 34 : 0, fontSize: 13, fontWeight: 500, lineHeight: '19.5px', color: '#1c1e1e', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{r.title}</span>
                <span style={{ position: 'absolute', left: 76, top: 25.5, right: r.id != null ? 34 : 0, fontSize: 11, lineHeight: '16.5px', color: r.id != null ? '#2f5bea' : '#6c6e6f', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{r.sub}</span>
                {r.id != null && (
                  <button type="button" aria-label="일정 빼기" title="이 일정 빼기" onClick={() => del(r.id as number)}
                    style={{ position: 'absolute', right: 4, top: 13, width: 24, height: 24, border: 'none', borderRadius: 6, background: 'transparent', color: '#8b93a1', fontSize: 16, lineHeight: '24px', cursor: 'pointer', padding: 0 }}>×</button>
                )}
              </div>
            ))}
          </div>
        </>
      )}

      {open && createPortal(
        <div style={{ position: 'fixed', inset: 0, zIndex: 300, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT }} onMouseDown={(e) => { if (e.target === e.currentTarget) setOpen(false); }}>
          <div role="dialog" aria-label="회사 일정 추가" style={{ width: 440, boxSizing: 'border-box', background: '#fff', borderRadius: 14, border: '1px solid #dfe2e8', boxShadow: '0 16px 44px rgba(17,24,39,.22)', padding: '24px 24px 20px', color: '#1f2329' }}>
            <div style={{ fontSize: 18, fontWeight: 700 }}>회사 일정 추가</div>
            <div style={{ marginTop: 4, fontSize: 13, color: '#6c6e6f' }}>넣으면 자금 예측에 바로 반영돼요.</div>
            <div style={{ marginTop: 14, display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {PRESETS.map((p) => (
                <button key={p.label} type="button" aria-pressed={form.title === p.title} onClick={() => setForm(form.title === p.title ? { m: 3, title: '', amt: '', dir: 'out' } : { m: p.m, title: p.title, amt: String(p.amt), dir: p.dir })}
                  style={{ height: 30, padding: '0 11px', borderRadius: 999, border: '1px solid #dfe2e8', background: form.title === p.title ? '#e8efff' : '#fff', color: form.title === p.title ? '#2f5bea' : '#4a4f57', fontSize: 12.5, fontWeight: 500, cursor: 'pointer', fontFamily: 'inherit' }}>{p.label}</button>
              ))}
            </div>
            <label style={{ display: 'block', marginTop: 16, fontSize: 13, fontWeight: 700 }}>어떤 일정인가요?
              <input value={form.title} maxLength={30} placeholder="예: 생산 인력 2명 채용" onChange={(e) => setForm({ ...form, title: e.target.value })} autoFocus
                style={{ display: 'block', marginTop: 6, width: '100%', height: 40, boxSizing: 'border-box', padding: '0 12px', border: '1px solid #d0d5dd', borderRadius: 8, fontSize: 14, fontFamily: 'inherit', outline: 'none' }} />
            </label>
            <div style={{ marginTop: 14, display: 'flex', gap: 10 }}>
              <label style={{ flex: '0 0 130px', fontSize: 13, fontWeight: 700 }}>언제
                <select value={form.m} onChange={(e) => setForm({ ...form, m: Number(e.target.value) })}
                  style={{ display: 'block', marginTop: 6, width: '100%', height: 40, boxSizing: 'border-box', padding: '0 8px', border: '1px solid #d0d5dd', borderRadius: 8, fontSize: 14, fontFamily: 'inherit', background: '#fff', outline: 'none' }}>
                  {MONTHS.map((t, i) => <option key={t} value={i}>{t}</option>)}
                </select>
              </label>
              <label style={{ flex: 1, fontSize: 13, fontWeight: 700 }}>금액 (만 원)
                <input value={form.amt} inputMode="numeric" placeholder="예: 3000" onChange={(e) => setForm({ ...form, amt: e.target.value.replace(/[^\d]/g, '').slice(0, 6) })}
                  onKeyDown={(e) => { if (e.key === 'Enter') add(); }}
                  style={{ display: 'block', marginTop: 6, width: '100%', height: 40, boxSizing: 'border-box', padding: '0 12px', border: '1px solid #d0d5dd', borderRadius: 8, fontSize: 14, fontFamily: 'inherit', outline: 'none' }} />
              </label>
            </div>
            <div style={{ marginTop: 6, minHeight: 18, fontSize: 12, color: '#2f5bea', textAlign: 'right' }}>{amtNum > 0 ? won(amtNum) : ''}</div>
            <div style={{ marginTop: 4, display: 'flex', gap: 8 }}>
              {(['out', 'in'] as const).map((d) => (
                <button key={d} type="button" onClick={() => setForm({ ...form, dir: d })}
                  style={{ flex: 1, height: 38, borderRadius: 8, border: form.dir === d ? '1.5px solid #2f5bea' : '1px solid #d0d5dd', background: form.dir === d ? '#f2f6ff' : '#fff', color: form.dir === d ? '#2f5bea' : '#4a4f57', fontSize: 13.5, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' }}>{d === 'out' ? '나가는 돈' : '들어오는 돈'}</button>
              ))}
            </div>
            <div style={{ marginTop: 20, display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
              <button type="button" onClick={() => setOpen(false)} style={{ height: 40, padding: '0 18px', border: '1px solid #dfe2e8', borderRadius: 8, background: '#fff', fontSize: 14, cursor: 'pointer', fontFamily: 'inherit' }}>취소</button>
              <button type="button" onClick={add} disabled={!canAdd} style={{ height: 40, padding: '0 20px', border: 'none', borderRadius: 8, background: canAdd ? '#2f5bea' : '#c3cbe0', color: '#fff', fontSize: 14, fontWeight: 700, cursor: canAdd ? 'pointer' : 'default', fontFamily: 'inherit' }}>추가하고 반영</button>
            </div>
          </div>
        </div>,
        document.body,
      )}
    </>
  );
}
