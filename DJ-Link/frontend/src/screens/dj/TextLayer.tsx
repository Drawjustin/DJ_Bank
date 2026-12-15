import { useLayoutEffect, useMemo, useRef, useState } from 'react';

/**
 * 그림으로 된 화면 위에 같은 자리 · 같은 크기의 실제 글자를 깐다. 드래그 · 복사 · 찾기(Ctrl+F)가 된다.
 * c(글자색) · bg(바탕색)가 있는 항목은 그림 글자를 바탕색으로 덮고 실제 글자를 보이게 그린다 (확대해도 선명).
 * c가 없는 항목(바탕이 고르지 않거나 그림과 맞지 않는 곳)은 투명 글자로만 둔다.
 * 좌표는 1440 틀 기준 (x, y, 폭, 높이). 폭은 글꼴을 불러온 뒤 실제로 재서 가로로 늘이거나 줄여 맞춘다.
 * g(묶음 이름)가 붙은 항목은 자리를 옮겨 그리는 조각(추천 카드 · 표의 줄)의 글자라서, 같은 g를 준 TextLayer만 그린다.
 */
export type TextItem = { x: number; y: number; w: number; h: number; t: string; fs: number; fw?: string | number; ff?: string; m?: number; c?: string; bg?: string; sp?: number; g?: string };

const FF = "'Noto Sans KR', 'Apple SD Gothic Neo', 'Malgun Gothic', system-ui, sans-serif";
const show = () => /[?&]txt=show/.test(window.location.hash);
const off = () => /[?&]txt=off/.test(window.location.hash);

export default function TextLayer({ items: all, dy = 0, dx = 0, g = '' }: { items: TextItem[]; dy?: number; dx?: number; g?: string }) {
  const items = useMemo(() => all.filter((it) => (it.g ?? '') === g), [all, g]);
  const box = useRef<HTMLDivElement>(null);
  // 글꼴을 다 불러온 뒤에만 보이는 글자로 바꾼다 (그 전에는 그림 글자가 그대로 보임 → 깜빡임 없음)
  const [vis, setVis] = useState(false);
  // 화면에 그리기 전에 맞춰 둔다 (그림을 바꿀 때 덜 맞춘 글자가 한 번 보이는 깜빡임 방지)
  useLayoutEffect(() => {
    let live = true;
    const fit = () => {
      if (!live || !box.current) return;
      box.current.querySelectorAll<HTMLSpanElement>('span[data-w]').forEach((s) => {
        s.style.transform = 'none';
        const nat = s.getBoundingClientRect().width / (box.current!.getBoundingClientRect().width || 1), want = Number(s.dataset.w);
        if (nat > 0) s.style.transform = `scaleX(${want / nat})`;
      });
      if (!document.fonts || document.fonts.status === 'loaded') setVis(true);
    };
    fit();
    document.fonts?.ready.then(fit);
    document.fonts?.addEventListener?.('loadingdone', fit);
    return () => { live = false; document.fonts?.removeEventListener?.('loadingdone', fit); };
  }, [items]);
  const color = show() ? 'rgba(255,0,0,.75)' : 'transparent';
  return (
    <div ref={box} className="djl-txt" style={{ position: 'absolute', left: dx, top: dy, width: 1, height: 0, zIndex: 4 }}>
      {items.map((it, i) => (
        <span key={i} data-w={it.m ? undefined : it.w} style={{
          position: 'absolute', left: it.x, top: it.y, height: it.h,
          ...(it.m
            ? { width: it.w, whiteSpace: 'normal', wordBreak: 'keep-all', lineHeight: `${it.h / Math.max(1, Math.round(it.h / (it.fs * 1.45)))}px` }
            : { lineHeight: `${it.h}px`, whiteSpace: 'pre' }),
          fontSize: it.fs, fontWeight: (it.fw ?? 400) as number, fontFamily: it.ff ?? FF, color: it.c && vis && !show() && !off() ? it.c : color,
          ...(it.c && it.bg && vis && !show() && !off() ? { background: it.bg, boxShadow: `0 0 0 ${it.sp ?? 1.5}px ${it.bg}` } : {}),
          transformOrigin: '0 0', cursor: 'text', userSelect: 'text', WebkitUserSelect: 'text',
        }}>{it.t}</span>
      ))}
    </div>
  );
}
