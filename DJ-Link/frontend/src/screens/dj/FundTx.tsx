import { useState } from 'react';

/** 자금 비서 · 정책자금 거래내역(13-1): 확인 필요 거래의 [확인]/[제외] 고르기와 '확인 필요만' 거르기.
 *  표의 각 줄은 화면 이미지에서 그대로 잘라 쓰고, 상태 칸 · 숫자만 코드로 그린다. (좌표는 1440 틀 기준) */
const KEY = 'djlink.dj.tx';
const PENDING = [2, 7, 8]; // 제주패키징 · 글로벌특송 · 오피스몰
const ROW0 = 710;
const RH = 46;
const X0 = 405;
const X1 = 1357;
const CX = 322;
const CY = 122;

type Pick = 'ok' | 'out';
const load = (): Record<number, Pick> => {
  try { return JSON.parse(sessionStorage.getItem(KEY) || '{}'); } catch { return {}; }
};

export default function FundTx({ img, imgH, note, notice }: { img: string; imgH: number; note: (m: string) => void; notice: (k: string) => void }) {
  const [pick, setPick] = useState<Record<number, Pick>>(load);
  const [only, setOnly] = useState(false);
  const left = PENDING.filter((i) => !pick[i]).length;
  const rows = only ? PENDING.filter((i) => !pick[i]) : Array.from({ length: 9 }, (_, i) => i);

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
      {/* 확인 필요 카드 숫자 */}
      <div style={{ position: 'absolute', left: 1147, top: 503, width: 170, height: 54, zIndex: 6, background: '#fff', pointerEvents: 'none' }}>
        <div style={{ fontSize: 24, fontWeight: 800, color: left ? '#9a5a12' : '#16a34a', lineHeight: '32px', letterSpacing: -0.5 }}>{left}건</div>
        <div style={{ marginTop: 4, fontSize: 12.5, color: '#6b7280' }}>{left ? '꼬리표 추천을 확인해 주세요' : '모두 확인했어요'}</div>
      </div>
      {/* 확인 필요만 */}
      <div role="switch" aria-checked={only} onClick={() => setOnly((v) => !v)} style={{ position: 'absolute', left: 1212, top: 419, width: 166, height: 32, zIndex: 6, cursor: 'pointer' }}>
        <div style={{ position: 'absolute', left: 124, top: 6, width: 37, height: 21, borderRadius: 11, background: only ? '#2f5bea' : '#d9dde3', transition: 'background .15s' }}>
          <div style={{ position: 'absolute', top: 2, left: only ? 18 : 2, width: 17, height: 17, borderRadius: '50%', background: '#fff', boxShadow: '0 1px 2px rgba(0,0,0,.2)', transition: 'left .15s' }} />
        </div>
      </div>
      {/* 표 */}
      <div style={{ position: 'absolute', left: X0, top: ROW0, width: X1 - X0, height: RH * 9, zIndex: 6, background: '#fff' }}>
        {rows.length === 0 && (
          <div style={{ height: RH * 2, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#6b7280', fontSize: 14 }}>확인이 필요한 거래가 없어요.</div>
        )}
        {rows.map((i, k) => {
          const p = pick[i];
          const need = PENDING.includes(i);
          return (
            <div key={i} onClick={() => notice('tx')} style={{ position: 'absolute', left: 0, top: RH * k, width: X1 - X0, height: RH, cursor: 'pointer',
              backgroundImage: `url(${img})`, backgroundSize: `${1440 - CX}px ${imgH}px`, backgroundPosition: `${-(X0 - CX)}px ${-(ROW0 + RH * i - CY)}px`, backgroundRepeat: 'no-repeat' }}>
              {need && p === 'out' && <div style={{ position: 'absolute', left: 0, top: 0, width: 860, height: RH - 2, background: 'rgba(255,255,255,.55)' }} />}
              {need && (
                <div onClick={(e) => e.stopPropagation()} style={{ position: 'absolute', left: 1270 - X0, top: 0, width: X1 - 1270, height: RH - 2, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 4, cursor: 'default' }}>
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

/** 자금 비서(13) '2월 자금 공백에 맞는 정책자금': 이미 접수한 공고는 빼고 보여준다.
 *  카드 3장(K-뷰티론 2회차 · 중진공 신시장진출 · 제주 육성자금(접수 완료)) 중 남는 카드만 왼쪽부터 다시 놓는다. */
const REC_X = [404, 720, 1036];
const REC_Y = 1443;
const REC_W = 308;
const REC_H = 189;
const REC_TO = ['12', '03', '09'];
export function FundRec({ img, imgH, kbDone, go }: { img: string; imgH: number; kbDone: boolean; go: (c: string) => void }) {
  const cards = [kbDone ? -1 : 0, 1].filter((i) => i >= 0);
  return (
    <div style={{ position: 'absolute', left: REC_X[0], top: REC_Y, width: REC_X[2] + REC_W - REC_X[0], height: REC_H, zIndex: 6, background: '#fff' }}>
      {cards.map((i, k) => (
        <div key={i} role="button" onClick={() => go(REC_TO[i])} style={{ position: 'absolute', left: REC_X[k] - REC_X[0], top: 0, width: REC_W, height: REC_H, cursor: 'pointer',
          backgroundImage: `url(${img})`, backgroundSize: `${1440 - CX}px ${imgH}px`, backgroundPosition: `${-(REC_X[i] - CX)}px ${-(REC_Y - CY)}px`, backgroundRepeat: 'no-repeat' }} />
      ))}
    </div>
  );
}
