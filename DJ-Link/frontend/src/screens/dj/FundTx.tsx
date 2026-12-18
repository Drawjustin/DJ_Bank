import { useState } from 'react';
import { createPortal } from 'react-dom';
import TextLayer, { type TextItem } from './TextLayer';
import recText from './text/s13.json';
import rowText from './text/s13_1.json';
import afterText from './text/s13_2.json';
import { useAfterSel, setAfterSel, RowMark, ExPlain, type ProjKey } from './AfterExec';

/** 자금 비서 · 정책자금 거래내역(13-1): 확인 필요 거래의 [확인]/[제외] 고르기와 '확인 필요만' 거르기.
 *  표의 각 줄은 바탕만 화면 이미지에서 잘라 쓰고, 글자는 줄마다 실제 글자(TextLayer, text/s13_1.json의 g: row0~8)로 그린다. (좌표는 1440 틀 기준) */
/** 글자를 드래그해 고르는 중이면 줄 · 카드를 누른 것으로 치지 않는다 */
const picking = () => !!window.getSelection()?.toString();
const KEY = 'djlink.dj.tx';
const PENDING = [2, 7, 8]; // 제주패키징 · 글로벌특송 · 오피스몰
const ROW0 = 710;
const RH = 46;
const X0 = 405;
const X1 = 1357;
const CX = 322;
const CY = 122;

/** 위쪽 묶음 칩: 사업별로 골라 본다. x · w는 그림 속 칩 자리, rows는 그 사업의 거래 줄, 금액 단위는 만 원 */
type Group = { k: string; label: string; x: number; w: number; dot: string; rows: number[]; inn: number; out: number; outN: number; innSub: string; leftSub: string };
const GROUPS: Group[] = [
  { k: 'all', label: '전체', x: 381, w: 52.5, dot: '', rows: [0, 1, 2, 3, 4, 5, 6, 7, 8], inn: 7100, out: 4644, outN: 6, innSub: '', leftSub: '' },
  { k: 'kb', label: 'K-뷰티론 1회차', x: 441, w: 126, dot: '#345aef', rows: [0, 1, 2], inn: 7000, out: 4380, outN: 2, innSub: 'K-뷰티론 1회차 대출금 1건', leftSub: '1~2월 OEM 대금에 쓸 예정' },
  { k: 'ex', label: '수출물류 네트워크', x: 575, w: 142, dot: '#924e05', rows: [7], inn: 0, out: 42, outN: 1, innSub: '지원금은 사후 정산으로 들어와요', leftSub: '증빙을 내면 정산돼요' },
  { k: 'jq', label: 'JQ 인증', x: 725, w: 87, dot: '#138e57', rows: [3, 4], inn: 100, out: 65, outN: 1, innSub: 'JQ 인증 지원금 1건', leftSub: '인증 갱신 비용에 쓸 예정' },
  { k: 'pp', label: '판판셀러', x: 820, w: 91, dot: '#664ee6', rows: [5], inn: 0, out: 33, outN: 1, innSub: '이용료 지원 사업이에요', leftSub: '입금된 지원금이 없어요' },
  { k: 'jj', label: '제주 육성자금', x: 919, w: 118, dot: '#007e88', rows: [6], inn: 0, out: 124, outN: 1, innSub: '대출금은 2025년에 받았어요', leftSub: '이자만 나가고 있어요' },
];
/** 표의 거래 9건 (그림과 같은 내용). 엑셀 내려받기에 쓴다. 금액 단위는 원 */
const TX: { d: string; who: string; tag: string; acct: string; inn: number; out: number; st: string }[] = [
  { d: '2026-11-28', who: '국내 화장품 OEM사 (가상)', tag: 'K-뷰티론 · 위탁생산 대금', acct: 'DJ Bank 사업비 계좌', inn: 0, out: 35000000, st: '자동' },
  { d: '2026-11-25', who: '중소벤처기업진흥공단', tag: 'K-뷰티론 · 대출금 입금', acct: 'DJ Bank 사업비 계좌', inn: 70000000, out: 0, st: '자동' },
  { d: '2026-11-21', who: '제주패키징 (가상)', tag: 'K-뷰티론 · 용기·단상자', acct: '국민은행 · ERP 연동', inn: 0, out: 8800000, st: '' },
  { d: '2026-11-18', who: '시험인증기관 (가상)', tag: 'JQ 인증 · 시험성적서', acct: '법인카드 (신한)', inn: 0, out: 650000, st: '자동' },
  { d: '2026-11-12', who: '제주특별자치도경제통상진흥원', tag: 'JQ 인증 · 지원금 입금', acct: 'DJ Bank 사업비 계좌', inn: 1000000, out: 0, st: '자동' },
  { d: '2026-11-10', who: '판판셀러 시스템 이용료', tag: '판판셀러 · 운영비', acct: 'DJ Bank 사업비 계좌', inn: 0, out: 330000, st: '확인함' },
  { d: '2026-11-05', who: '제주은행 대출이자', tag: '육성자금 · 이자 납부', acct: 'DJ Bank 사업비 계좌', inn: 0, out: 1240000, st: '자동' },
  { d: '2026-10-30', who: '글로벌특송(주) (가상)', tag: '수출물류 · 샘플 국제특송', acct: '법인카드 (신한)', inn: 0, out: 420000, st: '' },
  { d: '2026-10-21', who: '오피스몰 (가상)', tag: '', acct: '법인카드 (신한)', inn: 0, out: 214000, st: '' },
];
/** 지금 보이는 거래를 엑셀에서 바로 열리는 CSV(UTF-8 BOM)로 내려받는다 */
const download = (ids: number[], pick: Record<number, Pick>, label: string, man: Manual[] = []) => {
  const q = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;
  const head = ['날짜', '내용', '꼬리표 (사업 · 항목)', '계좌·카드', '입금', '출금', '상태'];
  const body = ids.map((i) => {
    const t = TX[i]; const p = pick[i];
    const st = PENDING.includes(i) ? (p === 'ok' ? '확인함' : p === 'out' ? '제외함' : '확인 필요') : t.st;
    return [t.d, t.who, t.tag || (i === 8 ? '(꼬리표 제외 추천)' : ''), t.acct, t.inn || '', t.out || '', st].map(q).join(',');
  }).concat(man.map((m) => [m.d, m.who, `${SHORT[m.gk]?.[0] ?? ''} · ${m.item}`, m.acct, m.inn || '', m.out || '', '수동 추가'].map(q).join(',')));
  const csv = '\uFEFF' + [head.map(q).join(','), ...body].join('\r\n');
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url; a.download = `정책자금 거래내역_2026-12${label ? `_${label}` : ''}.csv`;
  document.body.appendChild(a); a.click(); a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  return a.download;
};
const manW = (v: number) => (v ? `${Math.round(v).toLocaleString()}만 원` : '0원');
const man = (v: number) => (v ? `${v.toLocaleString()}만 원` : '0원');

type Pick = 'ok' | 'out';
/** 정산 장부로 보내기: 자동 꼬리표가 놓친 거래를 직접 사업 · 항목에 붙여 정책자금 거래로 넣는다 (금액 단위는 원) */
export type Manual = { id: number; d: string; who: string; item: string; acct: string; inn: number; out: number; gk: string };
export const MANUAL_KEY = 'djlink.dj.txManual';
export const loadManual = (): Manual[] => { try { const v = JSON.parse(sessionStorage.getItem(MANUAL_KEY) || '[]'); return Array.isArray(v) ? v : []; } catch { return []; } };
/** ERP에서 가져왔지만 꼬리표가 안 붙은 거래 (정산 장부로 보낼 후보). rec: 추천 사업 · 항목 */
const UNTAGGED = [
  { id: 101, d: '2026-11-26', who: '(주)제주항운 (가상)', acct: '국민은행 · ERP 연동', inn: 0, out: 1320000, rec: ['ex', '국내 운송비'], why: '수출 샘플을 제주항까지 옮긴 운송비예요' },
  { id: 102, d: '2026-11-14', who: '한국화학융합시험연구원 (가상)', acct: 'DJ Bank 사업비 계좌', inn: 0, out: 220000, rec: ['jq', '시험성적서 추가 발급'], why: 'JQ 인증 시험성적서를 한 부 더 받은 비용이에요' },
  { id: 103, d: '2026-11-07', who: '디자인스튜디오 온 (가상)', acct: '법인카드 (신한)', inn: 0, out: 880000, rec: ['kb', '용기·단상자 디자인'], why: '단상자 디자인 수정 비용이에요' },
];
/** 꼬리표 칩: 이름 · 글자색 · 바탕색 · 점 색 (그림 속 자동 꼬리표와 같은 색) */
const SHORT: Record<string, [string, string, string, string]> = {
  kb: ['K-뷰티론', '#375ab6', '#e7f0fd', '#2d5be7'], kb2: ['K-뷰티론 2회차', '#375ab6', '#e7f0fd', '#7b93f2'], ex: ['수출물류', '#844c11', '#fff4e6', '#984804'],
  jq: ['JQ 인증', '#1d7a4f', '#e5f7ec', '#138e57'], pp: ['판판셀러', '#5a43c9', '#f1effd', '#664ee6'], jj: ['육성자금', '#0c6f77', '#e0f5f5', '#007e88'],
};
const load = (): Record<number, Pick> => {
  try { return JSON.parse(sessionStorage.getItem(KEY) || '{}'); } catch { return {}; }
};

/** 선정 완료된 K-뷰티론 2회차: 아직 거래는 없지만 사업 묶음 칩은 선정되는 순간 생긴다 */
const KB2_GROUP: Group = { k: 'kb2', label: 'K-뷰티론 2회차', x: 0, w: 126, dot: '#7b93f2', rows: [], inn: 0, out: 0, outN: 0, innSub: '선정 완료 · 대출금 실행 전이에요', leftSub: '실행되면 거래가 여기에 모여요' };
export default function FundTx({ img, imgH, note, notice, kbWon = false }: { img: string; imgH: number; note: (m: string) => void; notice: (k: string) => void; kbWon?: boolean }) {
  // 칩 줄: 2회차가 선정되면 1회차 바로 뒤에 끼우고, 뒤 칩들은 옆으로 민다
  const GS: Group[] = kbWon ? (() => { const a = [...GROUPS.slice(0, 2), KB2_GROUP, ...GROUPS.slice(2)].map((c) => ({ ...c })); a.forEach((c) => { c.w = Math.round(c.w * 0.93); }); for (let i = 1; i < a.length; i++) a[i].x = a[i - 1].x + a[i - 1].w + 6; return a; })() : GROUPS;
  const [pick, setPick] = useState<Record<number, Pick>>(load);
  const [only, setOnly] = useState(false);
  const [gk, setGk] = useState('all');
  const g = GS.find((x) => x.k === gk) || GS[0];
  const all = g.k === 'all';
  const left = PENDING.filter((i) => !pick[i]).length;
  const gLeft = PENDING.filter((i) => g.rows.includes(i) && !pick[i]).length;
  const rows = g.rows.filter((i) => !only || (PENDING.includes(i) && !pick[i]));
  const [man, setMan] = useState<Manual[]>(loadManual);
  const saveMan = (n: Manual[]) => { setMan(n); sessionStorage.setItem(MANUAL_KEY, JSON.stringify(n)); };
  const gMan = only ? [] : man.filter((m) => all || m.gk === g.k);
  const [ledger, setLedger] = useState(false);
  // 표 순서: 그림 속 거래와 직접 넣은 거래를 날짜 최신순으로 섞는다
  const slots = [...rows.map((i) => ({ k: `r${i}`, d: TX[i].d, i, m: null as Manual | null })), ...gMan.map((m) => ({ k: `m${m.id}`, d: m.d, i: -1, m }))]
    .sort((a, b) => (a.d < b.d ? 1 : a.d > b.d ? -1 : 0));
  const slotOf = (k: string) => slots.findIndex((x) => x.k === k);

  const choose = (i: number, v: Pick) => {
    const next = { ...pick, [i]: v };
    setPick(next);
    sessionStorage.setItem(KEY, JSON.stringify(next));
    const n = PENDING.filter((k) => !next[k]).length;
    note((v === 'ok' ? '꼬리표를 확인했어요.' : '정책자금 거래에서 제외했어요.') + (n ? ` 확인할 거래가 ${n}건 남았어요.` : ' 확인할 거래를 모두 처리했어요.'));
  };

  const btn = (primary: boolean): React.CSSProperties => ({
    width: 40, height: 28, boxSizing: 'border-box', borderRadius: 6, fontSize: 12.5, fontWeight: 700, cursor: 'pointer',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    background: primary ? '#2f5bea' : '#fff', color: primary ? '#fff' : '#374151', border: primary ? 0 : '1px solid #d0d5dd',
  });
  const chip = (p: Pick): React.CSSProperties => ({
    height: 24, padding: '0 9px', borderRadius: 4, fontSize: 12.5, fontWeight: 700, display: 'inline-flex', alignItems: 'center', cursor: 'pointer',
    background: p === 'out' ? '#f2f4f7' : '#eef1f5', color: p === 'out' ? '#98a2b3' : '#596474',
  });

  return (
    <>
      {/* 탭의 '확인 N' 배지 */}
      <div style={{ position: 'absolute', left: 611, top: 281, width: 43, height: 20, zIndex: 6, background: '#fff', pointerEvents: 'none', display: 'flex', alignItems: 'center' }}>
        {left > 0 && <span style={{ marginLeft: 1.5, height: 17, padding: '0 5px', borderRadius: 4, background: '#fff3d6', color: '#8e4e18', fontSize: 11.5, fontWeight: 700, display: 'inline-flex', alignItems: 'center' }}>확인 {left}</span>}
      </div>
      {/* 사업 묶음 칩: 누르면 그 사업의 거래만 보여준다 */}
      {/* 칩이 늘면 '최근 3개월' 앞까지만 쓰고(글자 · 칩을 조금 줄임) 그 선택 상자는 건드리지 않는다 */}
      <div style={{ position: 'absolute', left: 376, top: 380, width: kbWon ? GS[GS.length - 1].x + GS[GS.length - 1].w - 376 + 4 : 670, height: 42, zIndex: 6, background: '#fff' }}>
        {GS.map((c) => {
          const on = c.k === g.k;
          return (
            <div key={c.k} role="button" aria-pressed={on} onClick={() => { if (!on) { setGk(c.k); note(c.k === 'all' ? '모든 정책자금 거래를 보여드려요.' : (c.rows.length ? `${c.label} 거래 ${c.rows.length}건만 모았어요.` : `${c.label}은 선정됐지만 아직 거래가 없어요.`)); } }}
              style={{ position: 'absolute', left: c.x - 376, top: 4, width: c.w, height: 34, boxSizing: 'border-box', borderRadius: 17, cursor: 'pointer', whiteSpace: 'nowrap',
                background: on ? '#202329' : '#fff', border: on ? 0 : '1px solid #e0e3e2', color: on ? '#fff' : '#1c1d1d', fontSize: kbWon ? 12.5 : 13, fontWeight: on ? 700 : 500,
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, transition: 'background .15s, color .15s' }}>
              {c.dot && <span style={{ width: 6.5, height: 6.5, borderRadius: '50%', background: c.dot, flex: 'none' }} />}
              {c.label}
            </div>
          );
        })}
      </div>
      {/* 사업을 고르면 요약 카드도 그 사업 숫자로 바뀐다 */}
      {!all && (() => { const mi = gMan.reduce((a, m) => a + m.inn, 0) / 1e4, mo = gMan.reduce((a, m) => a + m.out, 0) / 1e4; return [
        { x: 398, v: manW(g.inn + mi), c: g.inn + mi ? '#2e5ad5' : '#98a2b3', s: g.innSub },
        { x: 651, v: manW(g.out + mo), c: '#1a1d1e', s: `꼬리표 붙은 출금 ${g.outN + gMan.filter((m) => m.out).length}건` },
        { x: 904, v: g.inn ? manW(g.inn + mi - g.out - mo) : '-', c: g.inn ? '#178957' : '#98a2b3', s: g.leftSub },
      ]; })().map((b) => (
        <div key={b.x} style={{ position: 'absolute', left: b.x, top: 502, width: 216, height: 58, zIndex: 6, background: '#fff', pointerEvents: 'none', whiteSpace: 'nowrap' }}>
          <div style={{ position: 'absolute', left: 1, top: 2, fontSize: 22, fontWeight: 700, lineHeight: '33px', color: b.c }}>{b.v}</div>
          <div style={{ position: 'absolute', left: 1, top: 38, fontSize: 11, lineHeight: '16.5px', color: '#6c6e6f' }}>{b.s}</div>
        </div>
      ))}
      {/* 확인 필요 카드 숫자 */}
      <div style={{ position: 'absolute', left: 1157, top: 502, width: 190, height: 58, zIndex: 6, background: '#fff', pointerEvents: 'none', whiteSpace: 'nowrap' }}>
        <div style={{ position: 'absolute', left: 1, top: 2, fontSize: 22, fontWeight: 700, lineHeight: '33px', color: gLeft ? '#924b07' : '#178957' }}>{gLeft}건</div>
        <div style={{ position: 'absolute', left: 1, top: 38, fontSize: 11, lineHeight: '16.5px', color: '#6c6e6f' }}>{gLeft ? '꼬리표 추천을 확인해 주세요' : all ? '모두 확인했어요' : '확인할 거래가 없어요'}</div>
      </div>
      {/* 표 아래 건수 */}
      {!all && (
        <div style={{ position: 'absolute', left: 1040, top: 1126, width: 318, height: 22, zIndex: 6, background: '#fff', pointerEvents: 'none', textAlign: 'right', fontSize: 12, fontWeight: 500, lineHeight: '22px', color: '#3c5ba4', whiteSpace: 'nowrap' }}>
          정책자금 관련 {9 + man.length}건 중 {g.label} {g.rows.length + gMan.length}건
        </div>
      )}
      {/* 확인 필요만 */}
      <div role="switch" aria-checked={only} onClick={() => setOnly((v) => !v)} style={{ position: 'absolute', left: 1212, top: 419, width: 172, height: 32, zIndex: 6, cursor: 'pointer' }}>
        <div style={{ position: 'absolute', left: 131, top: 5, width: 39, height: 24, background: '#fff' }} />
        <div style={{ position: 'absolute', left: 133.5, top: 7, width: 35, height: 20, borderRadius: 10, background: only ? '#2f5bea' : '#d2d6db', transition: 'background .15s' }}>
          <div style={{ position: 'absolute', top: 2, left: only ? 17 : 2, width: 16, height: 16, borderRadius: '50%', background: '#fff', boxShadow: '0 1px 2px rgba(0,0,0,.2)', transition: 'left .15s' }} />
        </div>
      </div>
      {/* 엑셀 내려받기: 지금 보고 있는 거래(사업 묶음 · 확인할 거래만 보기 반영)를 파일로 */}
      <div role="button" aria-label="정산 장부로 보내기" onClick={() => setLedger(true)} style={{ position: 'absolute', left: 1243, top: 1191, width: 118, height: 30, zIndex: 7, cursor: 'pointer' }} />
      {ledger && <LedgerDialog groups={GS.filter((x) => x.k !== 'all')} used={man.map((m) => m.id)} onClose={() => setLedger(false)}
        onAdd={(m) => { saveMan([...man, m]); setLedger(false); note(`정산 장부에 1건을 추가했어요. '${SHORT[m.gk]?.[0] ?? ''} · ${m.item}' 꼬리표로 정책자금 거래에 들어갔어요.`); }} />}
      {/* 직접 넣은 거래가 있으면 전체 요약 숫자 · 표 아래 건수도 다시 센다 */}
      {man.length > 0 && all && [
        { x: 398, v: manW(7100 + man.reduce((a, m) => a + m.inn, 0) / 1e4), c: '#2e5ad5', s: 'K-뷰티론 대출금 · JQ 지원금 2건' },
        { x: 651, v: manW(4644 + man.reduce((a, m) => a + m.out, 0) / 1e4), c: '#1a1d1e', s: `꼬리표 붙은 출금 ${6 + man.filter((m) => m.out).length}건` },
        { x: 904, v: manW(7100 - 4644 + man.reduce((a, m) => a + m.inn - m.out, 0) / 1e4), c: '#178957', s: '1~2월 OEM 대금에 쓸 예정' },
      ].map((b) => (
        <div key={`m${b.x}`} style={{ position: 'absolute', left: b.x, top: 502, width: 216, height: 58, zIndex: 6, background: '#fff', pointerEvents: 'none', whiteSpace: 'nowrap' }}>
          <div style={{ position: 'absolute', left: 1, top: 2, fontSize: 22, fontWeight: 700, lineHeight: '33px', color: b.c }}>{b.v}</div>
          <div style={{ position: 'absolute', left: 1, top: 38, fontSize: 11, lineHeight: '16.5px', color: '#6c6e6f' }}>{b.s}</div>
        </div>
      ))}
      {man.length > 0 && all && (
        <div style={{ position: 'absolute', left: 1040, top: 1133, width: 318, height: 28, zIndex: 6, background: '#fff', pointerEvents: 'none', textAlign: 'right', fontSize: 12, lineHeight: '22px', color: '#6c6e6f', whiteSpace: 'nowrap' }}>
          최근 3개월 거래 52건 중 정책자금 관련 {9 + man.length}건 (직접 추가 {man.length}건)
        </div>
      )}
      <div role="button" aria-label="엑셀 내려받기" onClick={() => { const f = download(rows, pick, all ? '' : g.label, gMan); note(`${f} 파일을 내려받았어요. (${rows.length + gMan.length}건)`); }}
        style={{ position: 'absolute', left: 1143, top: 1191, width: 90, height: 30, zIndex: 7, cursor: 'pointer' }} />
      {/* 표 */}
      <div className="djl-plan-list" style={{ position: 'absolute', left: X0, top: ROW0, width: X1 - X0, height: RH * 9, zIndex: 6, background: '#fff', overflowY: rows.length + gMan.length > 9 ? 'auto' : 'hidden' }}>
        <div style={{ height: RH * (rows.length + gMan.length) }} />
        {gMan.map((m) => {
          const [gl, c, bg, dot] = SHORT[m.gk] ?? ['', '#596474', '#eef1f5', '#98a2b3'];
          const amt = (v: number, sign: string) => (v ? `${sign}${v.toLocaleString()}` : '');
          return (
            <div key={`m${m.id}`} style={{ position: 'absolute', left: 0, top: RH * slotOf(`m${m.id}`), width: X1 - X0, height: RH, boxSizing: 'border-box', borderBottom: '1px solid #f0f1f3', background: '#fff', fontFamily: "'Noto Sans KR', 'Apple SD Gothic Neo', sans-serif", whiteSpace: 'nowrap' }}>
              <span style={{ position: 'absolute', left: 417 - X0, top: 7, lineHeight: '20px', fontSize: 13.5, color: '#686b6b' }}>{m.d.slice(5).replace('-', '.')}</span>
              <span style={{ position: 'absolute', left: 475 - X0, top: 7, lineHeight: '20px', fontSize: 13, fontWeight: 500, color: '#1b1d1d', maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis' }}>{m.who}</span>
              <span style={{ position: 'absolute', left: 675 - X0, top: 6, height: 22, boxSizing: 'border-box', padding: '0 8.5px 0 8px', borderRadius: 6, background: bg, color: c, fontSize: 11.5, fontWeight: 500, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <span style={{ width: 7, height: 7, borderRadius: '50%', background: dot, flex: 'none' }} />{gl} · {m.item}
              </span>
              <span style={{ position: 'absolute', left: 915 - X0, top: 8, lineHeight: '18px', fontSize: 12, color: '#1d1d1d' }}>{m.acct}</span>
              <span style={{ position: 'absolute', right: X1 - 1180, top: 7, lineHeight: '20px', fontSize: 13.5, fontWeight: 700, color: '#2e5ad5' }}>{amt(m.inn, '+')}</span>
              <span style={{ position: 'absolute', right: X1 - 1266, top: 7, lineHeight: '20px', fontSize: 13.5, fontWeight: 700, color: '#1a1c1c' }}>{amt(m.out, '-')}</span>
              <span style={{ position: 'absolute', left: 1279 - X0, top: 7.5, height: 19, padding: '0 6px', borderRadius: 4, background: '#eef1f5', color: '#596474', fontSize: 10.5, fontWeight: 700, lineHeight: '19px' }}>수동</span>
              <span role="button" title="정산 장부에서 빼기" onClick={() => { saveMan(man.filter((x) => x.id !== m.id)); note('직접 넣은 거래를 정산 장부에서 뺐어요.'); }}
                style={{ position: 'absolute', left: 1318 - X0, top: 6, width: 22, height: 22, borderRadius: 6, border: '1px solid #d0d5dd', boxSizing: 'border-box', textAlign: 'center', lineHeight: '20px', fontSize: 13, color: '#6b7280', cursor: 'pointer', background: '#fff' }}>×</span>
            </div>
          );
        })}
        {rows.length + gMan.length === 0 && (
          <div style={{ height: RH * 2, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#6b7280', fontSize: 14 }}>{g.k === 'kb2' ? 'K-뷰티론 2회차는 아직 거래가 없어요. 대출금이 실행되면 여기에 모여요.' : all ? '확인이 필요한 거래가 없어요.' : `${g.label}에는 확인이 필요한 거래가 없어요.`}</div>
        )}
        {rows.map((i, k) => {
          const p = pick[i];
          const need = PENDING.includes(i);
          return (
            <div key={i} onClick={() => { if (!picking()) notice('tx'); }} style={{ position: 'absolute', left: 0, top: RH * slotOf(`r${i}`), width: X1 - X0, height: RH, cursor: 'pointer',
              backgroundImage: `url(${img})`, backgroundSize: `${1440 - CX}px ${imgH}px`, backgroundPosition: `${-(X0 - CX)}px ${-(ROW0 + RH * i - CY)}px`, backgroundRepeat: 'no-repeat' }}>
              <TextLayer items={rowText as TextItem[]} g={`row${i}`} dx={-X0} dy={-(ROW0 + RH * i)} />
              {need && p === 'out' && <div style={{ position: 'absolute', left: 0, top: 0, width: 860, height: RH - 2, zIndex: 5, background: 'rgba(255,255,255,.55)' }} />}
              {need && (
                <div onClick={(e) => e.stopPropagation()} style={{ position: 'absolute', left: 1270 - X0, top: 0, width: X1 - 1270, height: RH - 2, zIndex: 5, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 4, cursor: 'default' }}>
                  {!p ? (
                    <>
                      <div role="button" style={btn(true)} onClick={() => choose(i, 'ok')}>확인</div>
                      <div role="button" style={btn(false)} onClick={() => choose(i, 'out')}>제외</div>
                    </>
                  ) : (
                    <span style={chip(p)} title="다시 고르기" onClick={() => { const n = { ...pick }; delete n[i]; setPick(n); sessionStorage.setItem(KEY, JSON.stringify(n)); }}>{p === 'ok' ? '확인함' : '제외함'}</span>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </>
  );
}

/** 자금 비서(13) '2월 자금 공백에 맞는 정책자금': 이미 접수한 공고는 빼고 보여준다. 위쪽 '맞는 정책자금 N건 보기' 버튼의 N도 여기서 맞춘다.
 *  카드 3장(K-뷰티론 2회차 · 중진공 신시장진출 · 제주 육성자금(접수 완료)) 중 남는 카드만 왼쪽부터 다시 놓는다.
 *  카드 바탕은 화면 이미지에서 잘라 쓰고, 글자는 실제 글자(text/s13.json의 g: rec0~2)로 그린다. */
const REC_X = [404, 720, 1036];
const REC_Y = 1443;
const REC_W = 308;
const REC_H = 189;
const REC_TO = ['12', '03', '09'];
export function FundRec({ img, imgH, kbDone, go }: { img: string; imgH: number; kbDone: boolean; go: (c: string) => void }) {
  const cards = [kbDone ? -1 : 0, 1].filter((i) => i >= 0);
  return (
    <>
    {/* 위쪽 버튼 글자: 아래에 실제로 보이는 카드 수와 같게 */}
    <div style={{ position: 'absolute', left: 1120, top: 486, width: 198, height: 24, zIndex: 6, background: '#2e5cea', pointerEvents: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 13, fontWeight: 700, whiteSpace: 'nowrap' }}>맞는 정책자금 {cards.length}건 보기</div>
    <div style={{ position: 'absolute', left: REC_X[0], top: REC_Y, width: REC_X[2] + REC_W - REC_X[0], height: REC_H, zIndex: 6, background: '#fff' }}>
      {cards.map((i, k) => (
        <div key={i} role="button" onClick={() => { if (!picking()) go(REC_TO[i]); }} style={{ position: 'absolute', left: REC_X[k] - REC_X[0], top: 0, width: REC_W, height: REC_H, cursor: 'pointer',
          backgroundImage: `url(${img})`, backgroundSize: `${1440 - CX}px ${imgH}px`, backgroundPosition: `${-(REC_X[i] - CX)}px ${-(REC_Y - CY)}px`, backgroundRepeat: 'no-repeat' }}>
          <TextLayer items={recText as TextItem[]} g={`rec${i}`} dx={-REC_X[i]} dy={-REC_Y} />
        </div>
      ))}
    </div>
    </>
  );
}

/** 자금 비서(13-2) 사후 관리: K-뷰티론 2회차가 선정 완료되면 '챙겨야 할 일'과 '관리 중인 사업'에 새 줄이 날짜 · 사업 순서에 맞게 끼어든다.
 *  원래 줄은 그림을 잘라 그대로 옮기고, 새 줄만 직접 그린다. 다섯 줄 높이를 넘으면 목록 안에서 스크롤한다. */
const A_TOP = 594, B_TOP = 600, ROWH = 54;
export function FundAfter({ img, imgH, notice, note }: { img: string; imgH: number; notice: (k: string) => void; note: (m: string) => void }) {
  const sel = useAfterSel(true);
  const B_KEY: ProjKey[] = ['ex', 'jq', 'pp', 'kb', 'jj'];
  const pickB = (k: ProjKey) => { if (!window.getSelection()?.toString()) setAfterSel(k); };
  // 옮긴 줄 위의 버튼도 원래처럼 동작한다 (챙겨야 할 일: 오른쪽 버튼, 관리 중인 사업: 줄 → 그 사업의 사업비 집행 현황)
  const aAct: (() => void)[] = [() => notice('docs-jq'), () => notice('extend'), () => notice('report'), () => note('청년 4명 고용 유지를 확인했어요.'), () => notice('repay')];
  const slice = (x: number, w: number, top: number, h: number): React.CSSProperties => ({
    position: 'relative', width: w, height: h, flex: 'none',
    backgroundImage: `url(${img})`, backgroundSize: `${1440 - CX}px ${imgH}px`, backgroundPosition: `${-(x - CX)}px ${-(top - CY)}px`, backgroundRepeat: 'no-repeat',
  });
  /** 그림에서 옮겨 온 줄에도 같은 자리의 실제 글자를 얹는다 (드래그 · 복사) */
  const rowTx = (x0: number, x1: number, top: number) => {
    const items = (afterText as TextItem[]).filter((it) => !it.g && it.x >= x0 && it.x < x1 && it.y + it.h / 2 >= top && it.y + it.h / 2 < top + ROWH);
    return items.length ? <TextLayer items={items} dx={-x0} dy={-top} /> : null;
  };
  const pill = (c: string, bg: string, fs = 12): React.CSSProperties => ({ display: 'inline-block', height: fs === 12 ? 18 : 15, padding: '0 5px', borderRadius: 4, background: bg, color: c, fontSize: fs === 12 ? 12 : 10, fontWeight: 700, lineHeight: fs === 12 ? '18px' : '15px', whiteSpace: 'nowrap' });
  const kpi = (left: number, big: string, sub: string) => (
    <div style={{ position: 'absolute', left, top: 419, width: 200, height: 66, zIndex: 6, background: '#fff', fontFamily: FONT_T, pointerEvents: 'none' }}>
      <div style={{ fontSize: 26, fontWeight: 700, lineHeight: '39px', color: '#1d1e1f', marginTop: 2 }}>{big}</div>
      {sub && <div style={{ fontSize: 12, lineHeight: '18px', color: '#6b6e6f', marginTop: 4 }}>{sub}</div>}
    </div>
  );
  // 챙겨야 할 일: 원래 5줄 (D-9 12.15 다음에 새 줄)
  const aRows = [0, 'new', 1, 2, 3, 4] as const;
  // 관리 중인 사업: K-뷰티론 1회차 다음에 2회차
  const bRows = [0, 1, 2, 3, 'new', 4] as const;
  return (
    <>
      {kpi(399, '6건', '보조금 2 · 현물 1 · 융자 3')}
      <div style={{ position: 'absolute', left: 652, top: 419, width: 60, height: 41, zIndex: 6, background: '#fff', fontFamily: FONT_T, fontSize: 26, fontWeight: 700, lineHeight: '39px', color: '#1b1e1e', pointerEvents: 'none' }}><div style={{ marginTop: 2 }}>4건</div></div>
      {/* 챙겨야 할 일 */}
      <div className="djl-plan-list" style={{ position: 'absolute', left: 382, top: A_TOP, width: 571, height: ROWH * 5, zIndex: 6, background: '#fff', overflowY: 'auto', overflowX: 'hidden', fontFamily: FONT_T }}>
        {aRows.map((r) => r === 'new' ? (
          <div key="new" style={{ position: 'relative', height: ROWH, flex: 'none', borderBottom: '1px solid #eeeff0', boxSizing: 'border-box', margin: '0 18px', background: '#fff' }}>
            <span style={{ ...pill('#844a10', '#fff4e6'), position: 'absolute', left: 413 - 400, top: 15 }}>D-16</span>
            <span style={{ position: 'absolute', left: 465 - 400, top: 13, fontSize: 12, lineHeight: '18px', color: '#6c6e6f' }}>12.22</span>
            <span style={{ position: 'absolute', left: 509 - 400, top: 6, fontSize: 13, fontWeight: 500, lineHeight: '19.5px', color: '#1a1d1c', whiteSpace: 'nowrap' }}>K-뷰티론 2회차 대출 약정 · 실행</span>
            <span style={{ position: 'absolute', left: 509 - 400, top: 27, fontSize: 11, lineHeight: '16.5px', color: '#6c6e6f', whiteSpace: 'nowrap' }}>중소벤처기업진흥공단 · 1억 3,200만 원 · 실행되면 자금 예측에 입금 반영</span>
            <span role="button" onClick={() => note('12.22까지 중소벤처기업진흥공단과 대출 약정을 맺으면 대출금이 실행되고, 실행되면 거래내역과 자금 예측에 바로 반영돼요.')} style={{ cursor: 'pointer', position: 'absolute', left: 844 - 400, top: 12, height: 27, boxSizing: 'border-box', padding: '0 12px', border: '1px solid #e4e4e4', borderRadius: 6, fontSize: 12, fontWeight: 500, lineHeight: '25px', color: '#1d1f1e', whiteSpace: 'nowrap' }}>약정 안내</span>
          </div>
        ) : <div key={r} style={slice(382, 571, A_TOP + ROWH * r, ROWH)}>{rowTx(382, 953, A_TOP + ROWH * r)}<div role="button" onClick={aAct[r]} style={{ position: 'absolute', left: 834 - 382, top: 12, width: 100, height: 28, zIndex: 5, cursor: 'pointer' }} /></div>)}
      </div>
      {/* 관리 중인 사업 */}
      <div className="djl-plan-list" style={{ position: 'absolute', left: 954, top: B_TOP - 4, width: 426, height: ROWH * 5, zIndex: 6, background: '#fff', overflowY: 'auto', overflowX: 'hidden', fontFamily: FONT_T }}>
        {bRows.map((r) => r === 'new' ? (
          <div key="new" role="button" aria-pressed={sel === 'kb2'} onClick={() => pickB('kb2')} style={{ position: 'relative', height: ROWH, flex: 'none', background: '#fff', cursor: 'pointer' }}>
            {sel === 'kb2' && <RowMark />}
            <span style={{ position: 'absolute', left: 977 - 954, top: 8, fontSize: 13, fontWeight: 500, lineHeight: '19.5px', color: '#1c1e1d', whiteSpace: 'nowrap' }}>K-뷰티론 2회차 (1억 3,200만)</span>
            <span style={{ ...pill('#3659b3', '#e8effe', 10), position: 'absolute', left: 982 - 954 - 5, top: 30 }}>융자</span>
            <span style={{ position: 'absolute', left: 1141 - 954, top: 30, fontSize: 11, lineHeight: '16.5px', color: '#6c6e6f', whiteSpace: 'nowrap' }}>약정 · 실행 대기</span>
            <span style={{ ...pill('#7f4b14', '#fff4e8', 10), position: 'absolute', right: 1381 - 1356, top: 10 }}>약정 12.22 · D-16</span>
          </div>
        ) : <div key={r} role="button" aria-pressed={sel === B_KEY[r]} onClick={() => pickB(B_KEY[r])} style={{ ...slice(954, 426, B_TOP - 4 + ROWH * r, ROWH), cursor: 'pointer' }}>{rowTx(954, 1380, B_TOP - 4 + ROWH * r)}{r === 0 && sel !== 'ex' && <ExPlain />}{r !== 0 && sel === B_KEY[r] && <RowMark />}</div>)}
      </div>
    </>
  );
}
const FONT_T = "'Noto Sans KR', 'Apple SD Gothic Neo', sans-serif";

/** 사후 관리(13-2) [집행내역서 초안 만들기]: 수출물류 지원사업의 협약 정보 · 항목별 집행 · 증빙 상태를 엑셀에서 바로 열리는 CSV로 내려받는다 */
export function AfterDoc({ note }: { note: (m: string) => void }) {
  const make = () => {
    const q = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;
    const row = (...c: (string | number)[]) => c.map(q).join(',');
    const lines = [
      row('사업비 집행내역서 (초안)'),
      row('작성일', '2026-12-06', '작성', 'DJ Bank 자금 비서 · ERP 거래 기준 자동 작성'),
      '',
      row('사업명', '[제주] 2026년 해외 수출물류 네트워크 지원사업'),
      row('수행기관', '제주특별자치도경제통상진흥원'),
      row('기업명', '(주)탐라코스랩'),
      row('협약 사업비', 20000000, '보조금', 14000000, '자부담 (30%)', 6000000),
      row('집행 기한', '2026-12-31', '사업 기간 연장(협약 변경) 검토 중'),
      '',
      row('사업비 항목', '협약 예산', '집행액', '집행률', '잔액', '집행 기한', '상태'),
      row('국제특송비 (샘플)', 3000000, 2100000, '70%', 900000, '2026-12-31', '정상'),
      row('해외 창고료 (미국)', 9000000, 0, '0%', 9000000, '2026-12-31', '미집행'),
      row('국제 운임비', 6000000, 0, '0%', 6000000, '2026-12-31', '미집행'),
      row('수출 선적 물류비', 2000000, 0, '0%', 2000000, '2026-12-31', '미집행'),
      row('합계', 20000000, 2100000, '11%', 17900000, '', ''),
      '',
      row('집행 상세 (ERP 연동 거래)'),
      row('날짜', '거래처', '항목', '금액', '결제 수단', '증빙', '비고'),
      row('2026-10-30', '글로벌특송(주) (가상)', '국제특송비 (샘플)', 420000, '법인카드 (신한)', '카드 매출전표', '꼬리표 확인 필요'),
      row('', '그 외 집행분', '국제특송비 (샘플)', 1680000, '', '확인 필요', 'ERP 매입 거래에서 증빙을 연결해 주세요'),
      // 정산 장부로 보내기로 직접 넣은 수출물류 거래
      ...loadManual().filter((m) => m.gk === 'ex').map((m) => row(m.d, m.who, m.item, m.out || -m.inn, m.acct, '확인 필요', '정산 장부로 직접 추가 · 사업비 항목 확인')),
      '',
      row('자부담 집행 확인', '630,000원 / 6,000,000원', '집행액의 30%가 자부담으로 쓰였는지 계좌 출금으로 확인'),
      row('정산 서류', '증빙 2 / 2건 준비', '사업 종료 후 협약서 기한 내 제출'),
      row('유의 사항', '12.31까지 1,790만 원을 쓰지 못하면 미집행분 보조금(약 1,253만 원)은 반납 대상'),
      row('', '이 파일은 초안이에요. 제출 전에 수행기관 양식과 금액 · 증빙을 꼭 맞춰 보세요.'),
    ];
    const url = URL.createObjectURL(new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url; a.download = '집행내역서 초안_수출물류 네트워크_2026-12.csv';
    document.body.appendChild(a); a.click(); a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    note(`${a.download} 파일을 내려받았어요. 엑셀에서 열어 금액 · 증빙을 확인해 주세요.`);
  };
  return <div role="button" aria-label="집행내역서 초안 만들기" onClick={make} style={{ position: 'absolute', left: 1085, top: 1220, width: 140, height: 30, zIndex: 7, cursor: 'pointer' }} />;
}

/** [정산 장부로 보내기] 창: 꼬리표가 안 붙은 ERP 거래를 고르거나 직접 입력해서, 어느 사업의 어떤 항목인지 붙여 정산 장부(정책자금 거래)로 넣는다 */
function LedgerDialog({ groups, used, onClose, onAdd }: { groups: Group[]; used: number[]; onClose: () => void; onAdd: (m: Manual) => void }) {
  const cands = UNTAGGED.filter((c) => !used.includes(c.id));
  const [sel, setSel] = useState<number | 'new'>(cands[0]?.id ?? 'new');
  const c0 = cands.find((c) => c.id === sel);
  const [gk, setGk] = useState(c0?.rec[0] ?? groups[0]?.k ?? 'kb');
  const [item, setItem] = useState(c0?.rec[1] ?? '');
  const [f, setF] = useState({ d: '2026-12-05', who: '', acct: 'DJ Bank 사업비 계좌', amt: '', dir: 'out' as 'out' | 'in' });
  const pickC = (id: number | 'new') => { setSel(id); const c = cands.find((x) => x.id === id); if (c) { setGk(c.rec[0]); setItem(c.rec[1]); } else setItem(''); };
  const amt = Number(f.amt.replace(/[^\d]/g, '')) || 0;
  const ok = item.trim() && (sel !== 'new' || (f.who.trim() && amt > 0 && /^\d{4}-\d{2}-\d{2}$/.test(f.d)));
  const send = () => {
    if (!ok) return;
    if (sel === 'new') onAdd({ id: Date.now(), d: f.d, who: f.who.trim().slice(0, 30), item: item.trim().slice(0, 16), acct: f.acct, inn: f.dir === 'in' ? amt : 0, out: f.dir === 'out' ? amt : 0, gk });
    else if (c0) onAdd({ id: c0.id, d: c0.d, who: c0.who, item: item.trim().slice(0, 16), acct: c0.acct, inn: c0.inn, out: c0.out, gk });
  };
  const FONT = "'Noto Sans KR', 'Apple SD Gothic Neo', sans-serif";
  const inp: React.CSSProperties = { display: 'block', marginTop: 5, width: '100%', height: 36, boxSizing: 'border-box', padding: '0 10px', border: '1px solid #d0d5dd', borderRadius: 8, fontSize: 13.5, fontFamily: 'inherit', outline: 'none', background: '#fff' };
  const lab: React.CSSProperties = { fontSize: 12.5, fontWeight: 700, color: '#374151' };
  return createPortal(
    <div style={{ position: 'fixed', inset: 0, zIndex: 300, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(17,24,39,.25)', fontFamily: FONT }} onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div role="dialog" aria-label="정산 장부로 보내기" style={{ width: 520, maxHeight: '86vh', overflowY: 'auto', boxSizing: 'border-box', background: '#fff', borderRadius: 14, border: '1px solid #dfe2e8', boxShadow: '0 16px 44px rgba(17,24,39,.22)', padding: '22px 24px 18px', color: '#1f2329' }}>
        <div style={{ fontSize: 18, fontWeight: 700 }}>정산 장부로 보내기</div>
        <div style={{ marginTop: 4, fontSize: 13, color: '#6c6e6f', lineHeight: 1.5 }}>자동 꼬리표가 놓친 거래를 골라 사업과 항목을 붙여 주세요. 정책자금 거래내역과 정산 장부에 함께 들어가요.</div>
        <div style={{ marginTop: 14, ...lab }}>꼬리표가 없는 ERP 거래 {cands.length}건</div>
        <div style={{ marginTop: 6, display: 'flex', flexDirection: 'column', gap: 6 }}>
          {[...cands.map((c) => ({ k: c.id as number | 'new', t: c.who, s: `${c.d.slice(5).replace('-', '.')} · ${c.acct} · ${c.why}`, a: `-${c.out.toLocaleString()}원` })), { k: 'new' as const, t: '목록에 없는 거래 직접 입력', s: '현금 · 다른 계좌로 낸 비용도 넣을 수 있어요', a: '' }].map((r) => {
            const on = sel === r.k;
            return (
              <div key={String(r.k)} role="radio" aria-checked={on} onClick={() => pickC(r.k)} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px', borderRadius: 10, cursor: 'pointer', border: on ? '1.5px solid #2f5bea' : '1px solid #e4e7ec', background: on ? '#f5f8ff' : '#fff' }}>
                <span style={{ flex: 'none', width: 16, height: 16, borderRadius: '50%', boxSizing: 'border-box', border: on ? '5px solid #2f5bea' : '1.5px solid #c5c9d1', background: '#fff' }} />
                <span style={{ flex: 1, minWidth: 0 }}>
                  <span style={{ display: 'block', fontSize: 13.5, fontWeight: 700 }}>{r.t}</span>
                  <span style={{ display: 'block', marginTop: 2, fontSize: 12, color: '#6b7280', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{r.s}</span>
                </span>
                {r.a && <span style={{ flex: 'none', fontSize: 13.5, fontWeight: 700 }}>{r.a}</span>}
              </div>
            );
          })}
        </div>
        {sel === 'new' && (
          <div style={{ marginTop: 12, display: 'grid', gridTemplateColumns: '130px 1fr', gap: 10 }}>
            <label style={lab}>날짜<input type="date" value={f.d} onChange={(e) => setF({ ...f, d: e.target.value })} style={inp} /></label>
            <label style={lab}>거래처 · 내용<input value={f.who} maxLength={30} placeholder="예: 제주항운 운송비" onChange={(e) => setF({ ...f, who: e.target.value })} style={inp} /></label>
            <label style={lab}>금액 (원)<input value={f.amt} inputMode="numeric" placeholder="예: 330000" onChange={(e) => setF({ ...f, amt: e.target.value.replace(/[^\d]/g, '').slice(0, 11) })} style={inp} /></label>
            <label style={lab}>계좌 · 카드<select value={f.acct} onChange={(e) => setF({ ...f, acct: e.target.value })} style={inp}>{['DJ Bank 사업비 계좌', '국민은행 · ERP 연동', '법인카드 (신한)', '현금'].map((a) => <option key={a}>{a}</option>)}</select></label>
            <div style={{ gridColumn: '1 / 3', display: 'flex', gap: 8 }}>
              {(['out', 'in'] as const).map((d) => (
                <div key={d} role="radio" aria-checked={f.dir === d} onClick={() => setF({ ...f, dir: d })} style={{ flex: 1, height: 34, borderRadius: 8, border: f.dir === d ? '1.5px solid #2f5bea' : '1px solid #d0d5dd', background: f.dir === d ? '#f2f6ff' : '#fff', color: f.dir === d ? '#2f5bea' : '#4a4f57', fontSize: 13, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>{d === 'out' ? '출금 (사용)' : '입금 (지원금)'}</div>
              ))}
            </div>
          </div>
        )}
        <div style={{ marginTop: 14, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          <label style={lab}>어느 사업인가요?<select value={gk} onChange={(e) => setGk(e.target.value)} style={inp}>{groups.map((x) => <option key={x.k} value={x.k}>{x.label}</option>)}</select></label>
          <label style={lab}>항목<input value={item} maxLength={16} placeholder="예: 국내 운송비" onChange={(e) => setItem(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') send(); }} style={inp} /></label>
        </div>
        {c0 && <div style={{ marginTop: 6, fontSize: 12, color: '#2f5bea' }}>AI 추천: {groups.find((x) => x.k === c0.rec[0])?.label} · {c0.rec[1]}</div>}
        <div style={{ marginTop: 18, display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
          <button type="button" onClick={onClose} style={{ height: 40, padding: '0 18px', border: '1px solid #dfe2e8', borderRadius: 8, background: '#fff', fontSize: 14, cursor: 'pointer', fontFamily: 'inherit' }}>취소</button>
          <button type="button" onClick={send} disabled={!ok} style={{ height: 40, padding: '0 20px', border: 'none', borderRadius: 8, background: ok ? '#2f5bea' : '#c3cbe0', color: '#fff', fontSize: 14, fontWeight: 700, cursor: ok ? 'pointer' : 'default', fontFamily: 'inherit' }}>정산 장부로 보내기</button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
