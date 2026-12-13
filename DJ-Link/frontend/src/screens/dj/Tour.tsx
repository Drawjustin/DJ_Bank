/**
 * 단계 안내 (피그마 12/08: AI 맞춤 추천 안내 6단계 · 신청 준비 안내 4단계)
 * 화면을 어둡게 하고 볼 곳만 밝게 띄운 뒤, 카드로 [안내 끝내기] [이전] [다음]을 보여준다.
 * 좌표는 프레임(1440) 기준. 본문 배율 레이어 안에 그린다.
 */
import { useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

/** fab: 화면 오른쪽 아래 DJ Bank AI 챗봇 아이콘을 비춘다 (rect는 쓰지 않음) */
export type TourStep = { screen: string; rect: [number, number, number, number]; msg: string; fab?: boolean };
export type TourKind = '03' | '03-1' | '04' | '05' | '06' | '12';

/** 화면별 안내: 각 화면 안에서만 움직인다 */
export const TOURS: Record<TourKind, TourStep[]> = {
  '03': [
    { screen: '03', rect: [381, 317, 289, 44], msg: '관심 공고로 저장하거나, 바로 신청 준비를 시작할 수 있어요.' },
    { screen: '03', rect: [381, 414, 1000, 528], msg: '우리 회사 기준 AI 요약이 들어갈 자리예요.\n지금은 흐리게 가려져 있어요.' },
    { screen: '03', rect: [811, 755, 141, 36], msg: '서비스 이용에 동의하면 우리 회사 기준 AI 요약을 볼 수 있어요.' },
    { screen: '03', rect: [0, 0, 0, 0], fab: true, msg: '궁금한 점은 오른쪽 아래 DJ Bank AI 챗봇에 물어보세요.\n이 공고에 맞춘 추천 질문으로 우리 회사 기준 답을 바로 받을 수 있어요.' },
  ],
  '04': [
    { screen: '04', rect: [406, 693, 950, 47], msg: '약관을 확인하고 전체동의를 체크하세요.' },
    { screen: '04', rect: [1262, 1062, 119, 44], msg: '체크한 뒤 [동의하고 다음]을 누르면 동의가 끝나요.' },
  ],
  '05': [
    { screen: '05', rect: [381, 243, 1000, 516], msg: 'AI가 쓸 ERP 기업 정보를 고르세요.\n빼고 싶은 정보는 체크를 풀면 돼요.' },
    { screen: '05', rect: [381, 783, 1000, 462], msg: '자금이 필요한 이유와 금액, 회사 상황을 적으면\n추천 순위가 더 정확해져요.' },
    { screen: '05', rect: [1228, 1269, 153, 44], msg: '[AI 맞춤 추천 받기]를 누르면 우리 회사 맞춤 결과가 나와요.' },
  ],
  '06': [
    { screen: '06', rect: [381, 243, 1000, 149], msg: '우리 회사에 맞는 공고 수와, 어떤 조건으로 걸러졌는지 보여드려요.' },
    { screen: '06', rect: [381, 416, 1000, 88], msg: '조건을 하나 바꾸면 새로 받을 수 있는 공고를 시뮬레이터에서 계산해 볼 수 있어요.' },
    { screen: '06', rect: [381, 601, 1000, 268], msg: '추천 이유와 함께 맞는 공고를 확인하고, 바로 신청을 시작하세요.' },
  ],
  '03-1': [
    { screen: '03-1', rect: [381, 414, 1000, 716], msg: '동의 후 열린 우리 회사 기준 AI 요약이에요.\n조건별로 충족 여부를 확인하세요.' },
    { screen: '03-1', rect: [381, 317, 289, 44], msg: '준비가 됐으면 [신청 시작하기]로 신청 준비를 시작하세요.' },
    { screen: '03-1', rect: [0, 0, 0, 0], fab: true, msg: '궁금한 점은 오른쪽 아래 DJ Bank AI 챗봇에 물어보세요.\n이 공고에 맞춘 추천 질문으로 우리 회사 기준 답을 바로 받을 수 있어요.' },
  ],
  '12': [
    { screen: '12', rect: [381, 431, 1000, 407], msg: '공고의 조건을 확인하고 맞는 항목을 체크하세요.' },
    { screen: '12', rect: [381, 863, 1000, 456], msg: '준비한 서류를 체크하세요.' },
    { screen: '12', rect: [381, 1343, 1000, 241], msg: '접수 방법을 확인하고 접수처에서 접수하세요.' },
    { screen: '12', rect: [1249, 1608, 132, 44], msg: '모두 체크하고 접수했으면 누르세요. 신청 준비가 끝나요.' },
  ],
};

const CARD_W = 340;
const PAD = 8, GAP = 14;

export function TourLayer({ kind, step, scale, oy = 0, head: headPx, ck = 1, frameH, onPrev, onNext, onEnd }: {
  /** scale: 본문 배율 · oy: 본문 프레임 위쪽 자리(px) · head: 머리말에 가리는 높이(px) */
  kind: TourKind; step: number; scale: number; oy?: number; head?: number; ck?: number; frameH: number;
  onPrev: () => void; onNext: () => void; onEnd: () => void;
}) {
  const steps = TOURS[kind];
  const s = steps[step];
  const card = useRef<HTMLDivElement>(null);
  const [ch, setCh] = useState(170);
  const [x, y, w, h] = s.rect;

  useLayoutEffect(() => { if (card.current) setCh(card.current.offsetHeight); }, [kind, step]);

  const below = y + h + PAD + GAP;
  const top = below + ch < frameH - 12 ? below : Math.max(130, y - PAD - GAP - ch);
  const left = Math.max(336, Math.min(x, 1440 - CARD_W - 24));

  // 볼 곳과 안내 카드가 함께 보이도록 스크롤 (너무 크면 볼 곳 위쪽부터)
  // 화면이 바뀌어 새로 뜰 때는 그리기 전에 바로 맞추고, 같은 화면 안에서는 부드럽게 옮긴다
  const first = useRef(true);
  useLayoutEffect(() => {
    if (s.fab) return;
    if (card.current && card.current.offsetHeight !== ch) return; // 카드 높이를 잰 뒤 한 번에 맞춘다
    const vh = window.innerHeight, head = headPx ?? 130 * scale;
    const t0 = Math.min(y - PAD, top) * scale + oy, t1 = Math.max(y + h + PAD, top + ch) * scale + oy;
    const want = t1 - t0 < vh - head - 20 ? t0 - head - (vh - head - (t1 - t0)) / 2 : top > y ? t1 - vh + 12 : (y - PAD) * scale + oy - head - 10;
    window.scrollTo({ top: Math.max(0, want), behavior: first.current ? 'auto' : 'smooth' });
    first.current = false;
  }, [kind, step, scale, oy, headPx, y, h, top, ch, s.fab]);
  const last = step === steps.length - 1;
  const btn = { height: 40, padding: '0 16px', border: 0, borderRadius: 12, fontSize: 14, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' } as const;

  const inner = (
      <>
          <div style={{ fontSize: 13, fontWeight: 700, color: '#3b6ff0' }}>안내 {step + 1}/{steps.length}</div>
          <p style={{ margin: '8px 0 18px', fontSize: 15, lineHeight: 1.6, color: '#1f2329', whiteSpace: 'pre-line' }}>{s.msg}</p>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <button type="button" onClick={onEnd} style={{ marginRight: 'auto', border: 0, background: 'none', padding: 0, color: '#8b93a1', fontSize: 14, textDecoration: 'underline', textUnderlineOffset: 3, cursor: 'pointer', fontFamily: 'inherit' }}>안내 끝내기</button>
            <button type="button" onClick={onPrev} disabled={step === 0} style={{ ...btn, background: '#f1f3f6', color: '#4b5563', opacity: step === 0 ? 0.45 : 1, cursor: step === 0 ? 'default' : 'pointer' }}>이전</button>
            <button type="button" onClick={onNext} style={{ ...btn, background: '#3b6ff0', color: '#fff' }}>{last ? '끝내기' : '다음'}</button>
          </div>
      </>
  );
  // 챗봇 아이콘은 화면에 고정돼 있어서, 이 단계만 화면 기준으로 그린다
  if (s.fab) {
    const r = 28 * ck, d = 96 * ck;
    return createPortal(
      <>
        <div style={{ position: 'fixed', right: r - PAD, bottom: r - PAD, width: d + PAD * 2, height: d + PAD * 2, zIndex: 57, borderRadius: '50%', pointerEvents: 'none', boxShadow: '0 0 0 4px #4a86f0, 0 0 0 9999px rgba(31,36,48,.55)' }} />
        <div style={{ position: 'fixed', inset: 0, zIndex: 56 }} />
        <div ref={card} role="dialog" aria-label="이 화면 안내" style={{ position: 'fixed', right: r, bottom: r + d + PAD + GAP, width: CARD_W, zIndex: 59, background: '#fff', borderRadius: 20, padding: '22px 22px 18px', boxShadow: '0 12px 32px rgba(17,24,39,.2)', boxSizing: 'border-box', transform: `scale(${ck})`, transformOrigin: '100% 100%' }}>
          {inner}
        </div>
      </>,
      document.body,
    );
  }
  return (
    <>
      <div style={{ position: 'absolute', left: x - PAD, top: y - PAD, width: w + PAD * 2, height: h + PAD * 2, zIndex: 40, borderRadius: 16, pointerEvents: 'none', boxShadow: '0 0 0 4px #4a86f0, 0 0 0 9999px rgba(31,36,48,.55)', transition: 'all .25s ease' }} />
      <div ref={card} role="dialog" aria-label="이 화면 안내" style={{ position: 'absolute', left, top, width: CARD_W, zIndex: 41, background: '#fff', borderRadius: 20, padding: '22px 22px 18px', boxShadow: '0 12px 32px rgba(17,24,39,.2)', boxSizing: 'border-box', transition: 'top .25s ease, left .25s ease' }}>
        {inner}
      </div>
    </>
  );
}
