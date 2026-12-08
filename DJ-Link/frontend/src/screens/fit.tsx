import { useEffect, useState } from 'react';

/**
 * 화면 배율 공통 규칙 (DJ Bank 화면과 같은 밀도).
 * 넓은 모니터에서는 1배까지만 키우고 가운데에 둔다. 창이 좁으면 폭에 맞춰 줄인다.
 * 양옆 빈자리는 캡처의 맨 왼쪽 · 오른쪽 한 줄을 늘여 채워 이어진 화면처럼 보이게 한다.
 */
/** 실제 화면을 캡처한 페이지(랜딩 · 로그인 · WEHAGO 홈)는 1배를 넘겨 키우지 않는다 */
const fitOf = (W: number) => Math.min(window.innerWidth / W, window.innerWidth / 1512, 1);

export function useFit(W: number) {
  const [scale, setScale] = useState(() => fitOf(W));
  const [vw, setVw] = useState(() => window.innerWidth);
  useEffect(() => {
    const on = () => { setScale(fitOf(W)); setVw(window.innerWidth); };
    window.addEventListener('resize', on);
    return () => window.removeEventListener('resize', on);
  }, [W]);
  return { scale, ox: Math.max(0, (vw - W * scale) / 2) };
}

const edgeCache: Record<string, [string, string]> = {};

/** 캡처 이미지의 양끝 한 줄을 늘여 좌우 빈자리를 채운다 (바깥 상자는 position: relative) */
export function EdgeFill({ src, H, scale, ox, leftOnly }: { src: string; H: number; scale: number; ox: number; leftOnly?: boolean }) {
  const [edges, setEdges] = useState<[string, string] | null>(() => edgeCache[src + (leftOnly ? '#l' : '')] ?? null);
  useEffect(() => {
    const key = src + (leftOnly ? '#l' : '');
    if (edgeCache[key]) { setEdges(edgeCache[key]); return; }
    let live = true;
    const im = new Image();
    im.onload = () => {
      const nh = im.naturalHeight, nw = im.naturalWidth;
      const col = (sx: number) => {
        const c = document.createElement('canvas');
        c.width = 1; c.height = nh;
        c.getContext('2d')!.drawImage(im, sx, 0, 1, nh, 0, 0, 1, nh);
        return c.toDataURL('image/png');
      };
      try {
        edgeCache[key] = [col(1), leftOnly ? col(1) : col(nw - 2)];
        if (live) setEdges(edgeCache[key]);
      } catch { /* 그리지 못하면 바탕색 그대로 */ }
    };
    im.src = src;
    return () => { live = false; };
  }, [src, leftOnly]);
  if (!edges || ox < 1) return null;
  const st = (side: 'left' | 'right'): React.CSSProperties => ({ position: 'absolute', top: 0, [side]: 0, width: Math.ceil(ox) + 1, maxWidth: 'none', height: H * scale, pointerEvents: 'none' });
  return (
    <>
      <img src={edges[0]} alt="" aria-hidden draggable={false} style={st('left')} />
      <img src={edges[1]} alt="" aria-hidden draggable={false} style={st('right')} />
    </>
  );
}
