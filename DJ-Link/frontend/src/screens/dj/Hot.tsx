import { CSSProperties } from 'react';
import { useNavigate } from 'react-router-dom';

/** 시연 범위 밖 기능을 누르면 화면 아래에 짧게 안내를 띄운다 (DjScreen 이 표시) */
export function toast(msg: string) {
  window.dispatchEvent(new CustomEvent('dj-toast', { detail: msg }));
}

const NOTE: Record<string, string> = {
  '13': '공지사항은 시연 범위 밖이에요.',
  '14': '이용가이드는 시연 범위 밖이에요.',
  '15': '이 메뉴는 시연 범위 밖이에요.',
};

/**
 * Figma '프로토타입 링크' 영역(투명 버튼).
 * to: 이동할 화면 코드(예: "05") / href: 외부 링크(새 창) / note: 시연 범위 밖 안내 / scrollY: 같은 화면 안 위치로 스크롤
 */
export function Hot({ to, href, note, scrollY, style }: { to?: string; href?: string; note?: string; scrollY?: number; style: CSSProperties }) {
  const nav = useNavigate();
  const onClick = () => {
    if (to) nav(`/dj/${to}`);
    else if (href) window.open(href, '_blank', 'noopener');
    else if (scrollY !== undefined) window.dispatchEvent(new CustomEvent('dj-scroll', { detail: scrollY }));
    else toast(NOTE[note ?? ''] ?? '이 기능은 시연 범위 밖이에요.');
  };
  return <div role="button" aria-label={to ? `${to} 화면으로 이동` : '링크'} onClick={onClick} style={{ position: 'absolute', zIndex: 5, cursor: 'pointer', ...style }} />;
}
