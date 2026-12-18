import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import pdfUrl from '../../assets/dj/files/kbeauty-notice.pdf?url';

/**
 * K-뷰티론 공고 상세(03 · 03-1): 공고문 PDF 보기 · 내려받기.
 * - 위 단추 줄의 [공고문 PDF] → 화면 안 PDF 뷰어
 * - 신청 방법 · 서류 칸의 첨부파일 줄 → [보기] / [다운로드]
 * 파일은 기업마당에 올라온 공고문 원본(10쪽).
 */
const FILE_NAME = '2026년_중소기업_K-뷰티론_정책자금_지원계획_공고.pdf';
const FILE_TITLE = '2026년 중소기업 K-뷰티론 정책자금 지원계획 공고';
const FILE_META = 'PDF · 594KB · 10쪽';
const FONT = "Pretendard, 'Apple SD Gothic Neo', 'Noto Sans KR', sans-serif";

/** 신청 방법 · 서류 칸 위치 (03 기준, 03-1은 188 아래) */
const BOX_Y = { '03': 1531, '03-1': 1719 } as const;

function PdfIcon({ size = 30 }: { size?: number }) {
  return (
    <svg width={size} height={size * 1.2} viewBox="0 0 30 36" aria-hidden="true">
      <path d="M3 2.5A2.5 2.5 0 0 1 5.5 0H20l10 10v23.5a2.5 2.5 0 0 1-2.5 2.5h-22A2.5 2.5 0 0 1 3 33.5z" fill="#fff" stroke="#e3e6eb" />
      <path d="M20 0v7.5a2.5 2.5 0 0 0 2.5 2.5H30z" fill="#e3e6eb" />
      <rect x="0" y="17" width="22" height="12" rx="2.5" fill="#e5484d" />
      <text x="11" y="26" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#fff" fontFamily={FONT}>PDF</text>
    </svg>
  );
}

const DownIcon = ({ c = 'currentColor' }: { c?: string }) => (
  <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M7 1.5v7.5M3.8 6 7 9.2 10.2 6M2 12.2h10" fill="none" stroke={c} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
);
const EyeIcon = () => (
  <svg width="15" height="15" viewBox="0 0 16 16" aria-hidden="true"><path d="M1.2 8S3.8 3.2 8 3.2 14.8 8 14.8 8 12.2 12.8 8 12.8 1.2 8 1.2 8z" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" /><circle cx="8" cy="8" r="2.2" fill="none" stroke="currentColor" strokeWidth="1.5" /></svg>
);

const small = (primary: boolean) => ({
  height: 34, padding: '0 13px', borderRadius: 8, fontSize: 13.5, fontWeight: 600, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 6,
  border: primary ? 'none' : '1px solid #d5d9e0', background: primary ? '#2e5cea' : '#fff', color: primary ? '#fff' : '#2b3038', textDecoration: 'none', fontFamily: FONT, whiteSpace: 'nowrap' as const, boxSizing: 'border-box' as const,
});

function Viewer({ onClose }: { onClose: () => void }) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', k);
    const o = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', k); document.body.style.overflow = o; };
  }, [onClose]);
  return createPortal(
    <div onClick={onClose} style={{ position: 'fixed', inset: 0, zIndex: 9600, background: 'rgba(15,18,25,0.55)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, letterSpacing: -0.3 }}>
      <div role="dialog" aria-modal="true" aria-label="공고문 보기" onClick={(e) => e.stopPropagation()}
        style={{ width: 'min(980px, calc(100vw - 32px))', height: 'calc(100vh - 48px)', background: '#fff', borderRadius: 14, boxShadow: '0 16px 48px rgba(0,0,0,0.3)', display: 'flex', flexDirection: 'column', overflow: 'hidden', animation: 'djl-pop .16s ease-out' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 14px 12px 18px', borderBottom: '1px solid #eceef2' }}>
          <PdfIcon size={22} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 15, fontWeight: 700, color: '#1f2329', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{FILE_TITLE}</div>
            <div style={{ fontSize: 12.5, color: '#8a909a', marginTop: 2 }}>공고문 원본 · {FILE_META} · 중소벤처기업부 · 중소벤처기업진흥공단</div>
          </div>
          <a href={pdfUrl} download={FILE_NAME} style={small(true)}><DownIcon />다운로드</a>
          <a href={pdfUrl} target="_blank" rel="noopener" style={small(false)}>새 창에서 열기</a>
          <button type="button" aria-label="닫기" onClick={onClose} style={{ width: 34, height: 34, border: 0, background: 'transparent', cursor: 'pointer', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 3l10 10M13 3 3 13" stroke="#555" strokeWidth="1.7" strokeLinecap="round" /></svg>
          </button>
        </div>
        <iframe title="공고문 PDF" src={`${pdfUrl}#view=FitH`} style={{ flex: 1, width: '100%', border: 0, background: '#525659' }} />
      </div>
    </div>,
    document.body,
  );
}

export function NoticePdf({ code }: { code: '03' | '03-1' }) {
  const [open, setOpen] = useState(false);
  const y = BOX_Y[code];
  return (
    <>
      {/* 위 단추 줄: 온라인 신청 바로가기 오른쪽 */}
      <button type="button" onClick={() => setOpen(true)} aria-label="공고문 PDF 보기"
        style={{ position: 'absolute', left: 876, top: 317, width: 150, height: 44, zIndex: 6, boxSizing: 'border-box', borderRadius: 10, background: '#fff', border: '1px solid #d5d9e0', color: '#1f2329', fontSize: 15, fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7, cursor: 'pointer', fontFamily: FONT, letterSpacing: -0.3 }}>
        <PdfIcon size={15} />공고문 PDF
      </button>
      {/* 신청 방법 · 서류 칸: 첨부파일 */}
      <div style={{ position: 'absolute', left: 776, top: y, width: 574, height: 58, zIndex: 6, boxSizing: 'border-box', border: '1px solid #e3e6eb', borderRadius: 10, background: '#f8f9fb', display: 'flex', alignItems: 'center', gap: 11, padding: '0 10px 0 14px', fontFamily: FONT, letterSpacing: -0.3 }}>
        <PdfIcon size={22} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div title={FILE_NAME} style={{ fontSize: 13.5, fontWeight: 600, color: '#1f2329', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{FILE_TITLE}.pdf</div>
          <div style={{ fontSize: 12, color: '#8a909a', marginTop: 2 }}>공고문 첨부파일 · {FILE_META}</div>
        </div>
        <button type="button" onClick={() => setOpen(true)} style={small(false)}><EyeIcon />보기</button>
        <a href={pdfUrl} download={FILE_NAME} style={small(false)}><DownIcon c="#2e5cea" /><span style={{ color: '#2e5cea' }}>다운로드</span></a>
      </div>
      {open && <Viewer onClose={() => setOpen(false)} />}
    </>
  );
}
