import { useEffect, useRef } from 'react';

/**
 * 그림으로 된 화면 위에 같은 자리 · 같은 크기의 실제 글자를 깐다.
 * 글자는 투명해서 보이는 모습은 그대로이고, 드래그 · 복사 · 찾기(Ctrl+F)가 된다.
 * 좌표는 1440 틀 기준 (x, y, 폭, 높이). 폭은 글꼴을 불러온 뒤 실제로 재서 가로로 늘이거나 줄여 맞춘다.
 */
export type TextItem = { x: number; y: number; w: number; h: number; t: string; fs: number; fw?: string | number; ff?: string; m?: number };

const FF = "'Noto Sans KR', 'Apple SD Gothic Neo', 'Malgun Gothic', system-ui, sans-serif";
const show = () => /[?&]txt=show/.test(window.location.hash);

export default function TextLayer({ items, dy = 0 }: { items: TextItem[]; dy?: number }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let live = true;
    const fit = () => {
      if (!live || !box.current) return;
      box.current.querySelectorAll<HTMLSpanElement>('span[data-w]').forEach((s) => {
        const nat = s.offsetWidth, want = Number(s.dataset.w);
        if (nat > 0) s.style.transform = `scaleX(${want / nat})`;
      });
    };
    fit();
    document.fonts?.ready.then(fit);
    document.fonts?.addEventListener?.('loadingdone', fit);
    return () => { live = false; document.fonts?.removeEventListener?.('loadingdone', fit); };
  }, [items]);
  const color = show() ? 'rgba(255,0,0,.75)' : 'transparent';
  return (
    <div ref={box} className="djl-txt" style={{ position: 'absolute', left: 0, top: dy, width: 0, height: 0, zIndex: 4 }}>
      {items.map((it, i) => (
        <span key={i} data-w={it.m ? undefined : it.w} style={{
          position: 'absolute', left: it.x, top: it.y, height: it.h,
          ...(it.m
            ? { width: it.w, whiteSpace: 'normal', wordBreak: 'keep-all', lineHeight: `${it.h / Math.max(1, Math.round(it.h / (it.fs * 1.45)))}px` }
            : { lineHeight: `${it.h}px`, whiteSpace: 'pre' }),
          fontSize: it.fs, fontWeight: (it.fw ?? 400) as number, fontFamily: it.ff ?? FF, color,
          transformOrigin: '0 0', cursor: 'text', userSelect: 'text', WebkitUserSelect: 'text',
        }}>{it.t}</span>
      ))}
    </div>
  );
}
