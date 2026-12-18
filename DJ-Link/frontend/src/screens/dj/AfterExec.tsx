import { useSyncExternalStore } from 'react';

/** 자금 비서 · 사후 관리(13-2): '관리 중인 사업'에서 고른 사업에 맞춰 아래 '사업비 집행 현황'이 바뀐다.
 *  수출물류(ex)는 화면 그림 그대로 두고, 다른 사업을 고르면 같은 자리에 같은 모양으로 직접 그린 판을 얹는다. (좌표는 1440 틀 기준)
 *  금액 · 날짜는 거래내역(13-1) · 챙겨야 할 일 · 안내 창의 숫자와 맞춘다. 시연 기준일은 2026-12-06. */

export type ProjKey = 'ex' | 'jq' | 'pp' | 'kb' | 'kb2' | 'jj';
/** 그림 속 '관리 중인 사업' 줄 순서 */
export const B_ORDER: ProjKey[] = ['ex', 'jq', 'pp', 'kb', 'jj'];

const SEL_KEY = 'djlink.dj.afterSel';
const subs = new Set<() => void>();
const read = (): ProjKey => (sessionStorage.getItem(SEL_KEY) as ProjKey) || 'ex';
export const setAfterSel = (k: ProjKey) => { sessionStorage.setItem(SEL_KEY, k); subs.forEach((f) => f()); };
export const useAfterSel = (won: boolean): ProjKey => {
  const v = useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f); }, read);
  return v === 'kb2' && !won ? 'ex' : v; // 2회차는 선정 완료일 때만 목록에 있다
};

const FONT = "'Noto Sans KR', 'Apple SD Gothic Neo', sans-serif";
const B_LEFT = 954, B_TOP = 596, ROWH = 54;

/** 고른 줄 표시: 그림 속 수출물류 줄의 분홍 상자와 같은 자리 · 색 (줄 기준 상대 좌표). multiply라 아래 글자 · 막대는 그대로 보인다 */
export function RowMark() {
  return <div style={{ position: 'absolute', left: 965 - B_LEFT, top: 4, width: 404, height: 50, boxSizing: 'border-box', border: '1px solid #f0c3bd', borderRadius: 8, background: '#ffefed', mixBlendMode: 'multiply', pointerEvents: 'none', zIndex: 3 }} />;
}

/** 고르지 않았을 때의 수출물류 줄 (그림의 분홍 상자를 덮는 흰 줄, 줄 기준 상대 좌표) */
export function ExPlain() {
  const L = (x: number) => x - B_LEFT;
  return (
    <div style={{ position: 'absolute', left: L(962), top: 2, width: 410, height: 52, background: '#fff', fontFamily: FONT, pointerEvents: 'none', zIndex: 5 }}>
      <span style={{ position: 'absolute', left: 976.75 - 962, top: 6, fontSize: 13, fontWeight: 500, lineHeight: '19.5px', color: '#1d1717', whiteSpace: 'nowrap' }}>[제주] 해외 수출물류 네트워크</span>
      <span style={{ position: 'absolute', left: 977 - 962, top: 28, height: 15, padding: '0 5px', borderRadius: 4, background: '#f0eefc', color: '#6454b7', fontSize: 10, fontWeight: 700, lineHeight: '15px' }}>보조금</span>
      <span style={{ position: 'absolute', left: 1022.5 - 962, top: 36, width: 111, height: 5, borderRadius: 3, background: '#eef0f4', overflow: 'hidden' }}>
        <span style={{ display: 'block', width: 12.5, height: 5, borderRadius: 3, background: '#de2c1d' }} />
      </span>
      <span style={{ position: 'absolute', left: 1140.75 - 962, top: 28, fontSize: 11, lineHeight: '16.5px', color: '#6f6e6e', whiteSpace: 'nowrap' }}>집행 11%</span>
      <span style={{ position: 'absolute', right: 1372 - 1356.5, top: 8, height: 20, padding: '0 4px', borderRadius: 4, background: '#ffefeb', color: '#cf3427', fontSize: 10, fontWeight: 700, lineHeight: '20px', whiteSpace: 'nowrap' }}>집행 마감 12.31 · D-25</span>
    </div>
  );
}

/** 선정 전(2회차 없음): 그림 속 다섯 줄 위에 고르기 · 표시를 얹는다 */
export function AfterPick() {
  const sel = useAfterSel(false);
  return (
    <>
      {B_ORDER.map((k, r) => (
        <div key={k} role="button" aria-label="이 사업의 사업비 집행 현황 보기" aria-pressed={sel === k}
          onClick={() => { if (!window.getSelection()?.toString()) setAfterSel(k); }}
          style={{ position: 'absolute', left: B_LEFT, top: B_TOP + ROWH * r, width: 426, height: ROWH, zIndex: 7, cursor: 'pointer' }}>
          {k === 'ex' && sel !== 'ex' && <ExPlain />}
        </div>
      ))}
      {/* 표시는 고르기 칸 밖에 따로 둔다 (z-index가 있는 칸 안에서는 multiply가 그림과 섞이지 않는다) */}
      {sel !== 'ex' && <div style={{ position: 'absolute', left: B_LEFT, top: B_TOP + ROWH * B_ORDER.indexOf(sel), width: 426, height: ROWH, zIndex: 7, pointerEvents: 'none', mixBlendMode: 'multiply' }}><RowMark /></div>}
    </>
  );
}

type Tone = 'green' | 'red' | 'grey' | 'blue' | 'amber';
const TONE: Record<Tone, [string, string]> = {
  green: ['#e5f6ec', '#1d8a4f'], red: ['#ffefeb', '#d1342b'], grey: ['#f2f3f5', '#4b5056'], blue: ['#e8effe', '#3659b3'], amber: ['#fff4e6', '#a25a10'],
};
type Row = { item: string; plan: string; done: string; pct: number; due: string; dueHot?: boolean; st: [string, Tone] };
type Proj = {
  name: string; pills: [string, Tone][]; desc: string; head: string[]; rows: Row[];
  total: { label: string; plan: string; done: string; pct: number; pctText?: string };
  alert: { tone: Tone; title: string; body: string; btn: string; act: Act };
  c1: { title: string; big: string; pct: number; sub: string };
  c2: { title: string; big: string; sub: string; btn: string; act: Act };
};
type Act = { notice?: string; note?: string; go?: string };

const P: Record<Exclude<ProjKey, 'ex'>, Proj> = {
  jq: {
    name: '[제주] JQ 인증 시험성적서 지원사업',
    pills: [['협약 사업비 130만 원', 'grey'], ['자부담 23% · 30만 원', 'amber'], ['정산 마감 2026.12.15 · D-9', 'red']],
    desc: 'ERP 매입·카드·계좌 거래를 협약 사업비 항목에 맞춰 보여줘요 · 정산 기한은 협약서 기준이에요',
    head: ['사업비 항목', '협약 예산', '집행액', '집행률', '집행 기한', '상태'],
    rows: [
      { item: '시험 · 분석비', plan: '65만 원', done: '65만 원', pct: 100, due: '11.30', st: ['완료', 'green'] },
      { item: '인증 심사 수수료', plan: '43만 원', done: '43만 원', pct: 100, due: '11.30', st: ['완료', 'green'] },
      { item: '시험성적서 추가 발급', plan: '22만 원', done: '22만 원', pct: 100, due: '11.30', st: ['완료', 'green'] },
    ],
    total: { label: '합계', plan: '130만 원', done: '130만 원', pct: 100 },
    alert: { tone: 'blue', title: '집행은 모두 끝났어요. 12.15까지 정산 서류만 내면 돼요', body: '시험성적서 사본 · 세금계산서는 준비됐어요. 이체 확인증과 정산 신청서 2건을 더 내면 지원금 정산이 마무리돼요.', btn: '서류 확인', act: { notice: 'docs-jq' } },
    c1: { title: '자부담 집행 확인', big: '30만 원 / 30만 원', pct: 100, sub: '자부담 30만 원이 사업비 계좌에서 나간 것을 확인했어요' },
    c2: { title: '정산 서류 패키지', big: '증빙 2 / 4건 준비', sub: '정산 서류 제출: 2026.12.15까지', btn: '정산 서류 확인', act: { notice: 'docs-jq' } },
  },
  pp: {
    name: '판판셀러 지원사업 (온라인 판로 현물 지원)',
    pills: [['현물 지원 510만 원', 'grey'], ['자부담 · 66만 원', 'amber'], ['결과 보고 2026.12.31 · D-25', 'amber']],
    desc: '현물로 받은 서비스 이용 실적과 자부담 운영비를 함께 보여줘요 · 결과 보고는 협약서 기준이에요',
    head: ['지원 항목', '지원 규모', '이용액', '이용률', '이용 기한', '상태'],
    rows: [
      { item: '판판셀러 시스템 이용권', plan: '360만 원', done: '300만 원', pct: 83, due: '12.31', dueHot: true, st: ['이용 중', 'blue'] },
      { item: '상세페이지 제작 지원', plan: '150만 원', done: '150만 원', pct: 100, due: '10.31', st: ['완료', 'green'] },
      { item: '자부담 운영비 (이용료)', plan: '66만 원', done: '33만 원', pct: 50, due: '12.31', dueHot: true, st: ['정상', 'green'] },
    ],
    total: { label: '합계', plan: '576만 원', done: '483만 원', pct: 84 },
    alert: { tone: 'amber', title: '12.31까지 결과 보고서를 내야 현물 지원이 마무리돼요', body: 'ERP 매출·이용 실적으로 보고서 초안을 만들어 두었어요. 온라인 매출 1억 2,300만 원(+38%), 신규 판로 3곳이 들어가 있어요.', btn: '보고서 초안', act: { notice: 'report' } },
    c1: { title: '자부담 집행 확인', big: '33만 원 / 66만 원', pct: 50, sub: '11.10 판판셀러 이용료 33만 원 출금을 확인했어요' },
    c2: { title: '결과 보고 패키지', big: '보고서 초안 준비됨', sub: '결과 보고 제출: 2026.12.31까지', btn: '보고서 초안 보기', act: { notice: 'report' } },
  },
  kb: {
    name: 'K-뷰티론 1회차 (중소벤처기업진흥공단 융자)',
    pills: [['대출 7,000만 원', 'grey'], ['이자 매월 25일', 'blue'], ['용도: OEM 대금 · 용기', 'grey']],
    desc: '대출금이 약정한 용도대로 쓰였는지 ERP 거래로 맞춰 보여줘요 · 용도 외 사용은 회수 대상이에요',
    head: ['자금 용도', '사용 계획', '사용액', '사용률', '사용 기한', '상태'],
    rows: [
      { item: '위탁생산(OEM) 대금', plan: '5,000만 원', done: '3,500만 원', pct: 70, due: '2027.02', st: ['정상', 'green'] },
      { item: '용기 · 단상자', plan: '1,500만 원', done: '0원', pct: 0, due: '2027.02', st: ['확인 필요', 'amber'] },
      { item: '운전자금 (기타)', plan: '500만 원', done: '0원', pct: 0, due: '2027.02', st: ['사용 전', 'grey'] },
    ],
    total: { label: '합계', plan: '7,000만 원', done: '3,500만 원', pct: 50 },
    alert: { tone: 'blue', title: '용기 · 단상자 거래 880만 원이 아직 확인 전이에요', body: '거래내역에서 제주패키징 거래를 확인하면 사용액에 들어가요. 정책자금은 약정한 용도 밖으로 쓰면 회수될 수 있어요.', btn: '거래내역 보기', act: { go: '13-1' } },
    c1: { title: '이번 달 이자', big: '14만 6천 원', pct: 0, sub: '12.25 DJ Bank 사업비 계좌에서 자동이체돼요 (연 2.5%)' },
    c2: { title: '용도 증빙', big: '증빙 1 / 2건 연결', sub: 'OEM 대금 세금계산서 연결됨 · 용기 거래 확인 필요', btn: '거래내역 보기', act: { go: '13-1' } },
  },
  kb2: {
    name: 'K-뷰티론 2회차 (중소벤처기업진흥공단 융자)',
    pills: [['대출 1억 3,200만 원', 'grey'], ['약정 · 실행 대기', 'blue'], ['약정 12.22 · D-16', 'amber']],
    desc: '대출이 실행되면 약정한 용도대로 쓰였는지 ERP 거래로 맞춰 보여줘요 · 지금은 사용 계획만 있어요',
    head: ['자금 용도', '사용 계획', '사용액', '사용률', '사용 기한', '상태'],
    rows: [
      { item: '위탁생산(OEM) 대금', plan: '9,000만 원', done: '0원', pct: 0, due: '2027.06', st: ['실행 전', 'grey'] },
      { item: '용기 · 단상자', plan: '3,000만 원', done: '0원', pct: 0, due: '2027.06', st: ['실행 전', 'grey'] },
      { item: '해외 인증 · 마케팅', plan: '1,200만 원', done: '0원', pct: 0, due: '2027.06', st: ['실행 전', 'grey'] },
    ],
    total: { label: '합계', plan: '1.32억 원', done: '0원', pct: 0 },
    alert: { tone: 'blue', title: '12.22까지 대출 약정을 맺으면 대출금이 실행돼요', body: '실행되면 거래내역 · 자금 예측에 입금으로 바로 반영되고, 이 표에서 용도별 사용액을 챙겨 드려요.', btn: '약정 안내', act: { note: '12.22까지 중소벤처기업진흥공단과 대출 약정을 맺으면 대출금이 실행되고, 실행되면 거래내역과 자금 예측에 바로 반영돼요.' } },
    c1: { title: '약정 · 실행', big: '12.22 약정 예정', pct: 0, sub: '약정서 · 대표자 신분증 · 법인 인감을 준비해 주세요' },
    c2: { title: '용도 증빙', big: '실행 후 자동 연결', sub: 'ERP 매입 거래가 들어오면 용도별로 붙여 드려요', btn: '약정 안내', act: { note: '약정 · 실행 뒤에는 ERP 매입 거래가 들어오는 대로 용도별 증빙에 자동으로 연결돼요.' } },
  },
  jj: {
    name: '제주 육성자금 (2024 경영안정자금 · 제주은행)',
    pills: [['대출 2억 4,000만 원', 'grey'], ['거치 15개월 · 이자 매월 5일', 'blue'], ['원금 상환 2027.03 ~ 2029.12', 'grey']],
    desc: '이자 납부와 원금 상환 일정을 사업비 계좌 거래로 맞춰 보여줘요 · 상환 일정은 자금 예측에도 반영돼요',
    head: ['상환 항목', '약정 금액', '낸 금액', '진행률', '기한', '상태'],
    rows: [
      { item: '대출금 (2025.12 실행)', plan: '2.4억 원', done: '2.4억 원', pct: 100, due: '2025.12', st: ['받음', 'green'] },
      { item: '거치 기간 이자 (매월)', plan: '1,860만 원', done: '1,488만 원', pct: 80, due: '2027.02', st: ['정상', 'green'] },
      { item: '원금 분할상환 (분기)', plan: '2.4억 원', done: '0원', pct: 0, due: '2029.12', st: ['3월 시작', 'grey'] },
    ],
    total: { label: '대출 기간', plan: '48개월', done: '12개월', pct: 25, pctText: '25%' },
    alert: { tone: 'blue', title: '2027년 3월부터 분기마다 원금 2,000만 원이 나가요', body: '그달 잔액이 모자라지 않게 자금 예측에서 미리 확인해 보세요. 여유가 생기면 중도상환으로 이자를 줄일 수 있어요.', btn: '자금 예측 보기', act: { go: '13' } },
    c1: { title: '다음 이자 납부', big: '1.05 · 124만 원', pct: 0, sub: 'DJ Bank 사업비 계좌에서 자동이체돼요' },
    c2: { title: '상환 계획', big: '분기 2,000만 원 × 12회', sub: '2027.03 ~ 2029.12 · 자금 예측에 반영됨', btn: '상환 계획 보기', act: { notice: 'repay' } },
  },
};

const pill = (t: Tone, fs = 11, h = 21): React.CSSProperties => ({ display: 'inline-block', height: h, padding: '0 8px', borderRadius: 4, background: TONE[t][0], color: TONE[t][1], fontSize: fs, fontWeight: 700, lineHeight: `${h}px`, whiteSpace: 'nowrap' });
const ALERT: Record<Tone, [string, string, string]> = { // 바탕 · 제목 · 단추
  red: ['#fff0ee', '#d6302a', '#e23a2a'], amber: ['#fff6ea', '#a85a0c', '#e07b12'], blue: ['#eef3fe', '#2a4fc0', '#2e5cea'], green: ['#ebf7f0', '#1d7a4f', '#1d8a4f'], grey: ['#f3f4f6', '#33373b', '#4b5056'],
};

/** 고른 사업의 사업비 집행 현황 판 (수출물류면 그림 그대로라 아무것도 그리지 않는다) */
export function AfterExec({ won, notice, note, go }: { won: boolean; notice: (k: string) => void; note: (m: string) => void; go: (c: string) => void }) {
  const sel = useAfterSel(won);
  if (sel === 'ex') return null;
  const p = P[sel];
  const run = (a: Act) => { if (a.notice) notice(a.notice); else if (a.note) note(a.note); else if (a.go) go(a.go); };
  const fit = (v: string): React.CSSProperties => (v.length >= 10 ? { fontSize: 12, letterSpacing: -0.4 } : {});
  const abs = (left: number, top: number, s: React.CSSProperties = {}): React.CSSProperties => ({ position: 'absolute', left: left - 382, top: top - 905, ...s });
  const COL = [417, 555, 637, 715, 875, 953];
  const al = ALERT[p.alert.tone];
  return (
    <div key={sel} className="djl-after-exec" style={{ position: 'absolute', left: 382, top: 905, width: 997, height: 453, zIndex: 8, background: '#fff', borderRadius: 14, fontFamily: FONT, color: '#1d1e1f', animation: 'djlAfterIn .18s ease-out' }}>
      <style>{'@keyframes djlAfterIn{from{opacity:0}to{opacity:1}}'}</style>
      <div style={abs(405, 923, { fontSize: 16, fontWeight: 700, lineHeight: '24px', whiteSpace: 'nowrap' })}>사업비 집행 현황</div>
      <div style={abs(531, 925.5, { width: 360, fontSize: 13, fontWeight: 500, lineHeight: '19.5px', color: '#2f5bd5', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' })}>{p.name}</div>
      <div style={{ position: 'absolute', right: 1380 - 1357, top: 923 - 905, display: 'flex', gap: 8 }}>
        {p.pills.map(([t, tone]) => <span key={t} style={pill(tone, 12, 24)}>{t}</span>)}
      </div>
      <div style={abs(405, 950, { fontSize: 12, lineHeight: '18px', color: '#6f7172', whiteSpace: 'nowrap' })}>{p.desc}</div>
      {/* 표 */}
      <div style={abs(405, 988, { width: 640, height: 32, borderRadius: 6, background: '#f4f5f7' })} />
      {p.head.map((h, i) => <div key={h} style={abs(COL[i], 994, { fontSize: 12, lineHeight: '18px', color: '#707375', whiteSpace: 'nowrap' })}>{h}</div>)}
      {p.rows.map((r, i) => {
        const y = 1020 + 44 * i;
        return (
          <div key={r.item}>
            <div style={abs(COL[0], y + 10, { width: 135, fontSize: 13, lineHeight: '19.5px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' })} title={r.item}>{r.item}</div>
            <div style={abs(COL[1], y + 10, { fontSize: 13, lineHeight: '19.5px', whiteSpace: 'nowrap', ...fit(r.plan) })}>{r.plan}</div>
            <div style={abs(COL[2], y + 10, { fontSize: 13, fontWeight: 700, lineHeight: '19.5px', whiteSpace: 'nowrap', ...fit(r.done) })}>{r.done}</div>
            <div style={abs(COL[3], y + 17, { width: 108, height: 7, borderRadius: 4, background: '#eef0f4', overflow: 'hidden' })}>
              <div style={{ width: `${r.pct}%`, height: 7, borderRadius: 4, background: r.pct >= 100 ? '#1d8a4f' : '#2e5cea' }} />
            </div>
            <div style={abs(831, y + 10, { fontSize: 13, fontWeight: 700, lineHeight: '19.5px', color: r.pct === 0 && r.st[1] !== 'grey' ? '#d1342b' : '#1d1e1f' })}>{r.pct}%</div>
            <div style={abs(COL[4], y + 10, { fontSize: 13, lineHeight: '19.5px', color: r.dueHot ? '#d1342b' : '#3b3e40', whiteSpace: 'nowrap' })}>{r.due}</div>
            <div style={abs(COL[5], y + 9.5)}><span style={pill(r.st[1])}>{r.st[0]}</span></div>
            <div style={abs(405, y + 43, { width: 632, height: 1, background: '#eeeff0' })} />
          </div>
        );
      })}
      {(() => {
        const y = 1020 + 44 * p.rows.length;
        return (
          <>
            <div style={abs(405, y - 1, { width: 640, height: 1, background: '#dfe1e4' })} />
            <div style={abs(COL[0], y + 10, { fontSize: 13, fontWeight: 700, lineHeight: '19.5px' })}>{p.total.label}</div>
            <div style={abs(COL[1], y + 10, { fontSize: 13, fontWeight: 700, lineHeight: '19.5px', whiteSpace: 'nowrap', ...fit(p.total.plan) })}>{p.total.plan}</div>
            <div style={abs(COL[2], y + 10, { fontSize: 13, fontWeight: 700, lineHeight: '19.5px', color: '#2e5cea', whiteSpace: 'nowrap', ...fit(p.total.done) })}>{p.total.done}</div>
            <div style={abs(831, y + 10, { fontSize: 13, fontWeight: 700, lineHeight: '19.5px', color: p.total.pct >= 100 ? '#1d8a4f' : '#2e5cea' })}>{p.total.pctText ?? `${p.total.pct}%`}</div>
          </>
        );
      })()}
      {/* 알림 상자 */}
      <div style={abs(405, 1020 + 44 * (p.rows.length + 1) + 3, { width: 640, height: 96, borderRadius: 10, background: al[0] })}>
        <div style={{ position: 'absolute', left: 14, top: 9, right: 14, fontSize: 13, fontWeight: 700, lineHeight: '19.5px', color: al[1], whiteSpace: 'nowrap' }}>{p.alert.title}</div>
        <div style={{ position: 'absolute', left: 14, top: 34, width: 500, fontSize: 12, lineHeight: '16px', color: '#3b3e40', wordBreak: 'keep-all' }}>{p.alert.body}</div>
        <div role="button" onClick={() => run(p.alert.act)} style={{ position: 'absolute', right: 14, top: 31, height: 32, padding: '0 14px', borderRadius: 6, background: al[2], color: '#fff', fontSize: 12, fontWeight: 700, lineHeight: '32px', cursor: 'pointer', whiteSpace: 'nowrap' }}>{p.alert.btn}</div>
      </div>
      {/* 오른쪽 카드 두 장 */}
      <div style={abs(1069, 988, { width: 287, height: 123, borderRadius: 10, background: '#fff6ea' })}>
        <div style={{ position: 'absolute', left: 16, top: 11, fontSize: 14, fontWeight: 700, lineHeight: '21px', color: '#b4610d' }}>{p.c1.title}</div>
        <div style={{ position: 'absolute', left: 16, top: 35, fontSize: 18, fontWeight: 700, lineHeight: '27px', whiteSpace: 'nowrap' }}>{p.c1.big}</div>
        {p.c1.pct > 0 && <div style={{ position: 'absolute', left: 16, top: 70, width: 255, height: 7, borderRadius: 4, background: '#f5e3cc', overflow: 'hidden' }}><div style={{ width: `${p.c1.pct}%`, height: 7, borderRadius: 4, background: '#ef8a1f' }} /></div>}
        <div style={{ position: 'absolute', left: 16, top: p.c1.pct > 0 ? 86 : 72, width: 255, fontSize: 11, lineHeight: '15.5px', color: '#6b6e6f', wordBreak: 'keep-all' }}>{p.c1.sub}</div>
      </div>
      <div style={abs(1069, 1125, { width: 287, height: 140, boxSizing: 'border-box', borderRadius: 10, border: '1px solid #e3e5f3', background: '#f8f8fd' })}>
        <div style={{ position: 'absolute', left: 15, top: 10, fontSize: 14, fontWeight: 700, lineHeight: '21px', color: '#3540a8' }}>{p.c2.title}</div>
        <div style={{ position: 'absolute', left: 15, top: 34, fontSize: 18, fontWeight: 700, lineHeight: '27px', whiteSpace: 'nowrap' }}>{p.c2.big}</div>
        <div style={{ position: 'absolute', left: 15, top: 64, width: 255, fontSize: 11, lineHeight: '16.5px', color: '#6b6e6f', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{p.c2.sub}</div>
        <div role="button" onClick={() => run(p.c2.act)} style={{ position: 'absolute', left: 15, top: 94, height: 30, padding: '0 14px', borderRadius: 6, background: '#2e5cea', color: '#fff', fontSize: 12, fontWeight: 700, lineHeight: '30px', cursor: 'pointer', whiteSpace: 'nowrap' }}>{p.c2.btn}</div>
      </div>
    </div>
  );
}
