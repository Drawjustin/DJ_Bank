import { useRef, useState, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { NOTICES } from './notices';

/**
 * 실제 서비스처럼 보이게 하는 공용 반응: 상세 창 · 권한 안내 · 확인 창 · 내 정보 메뉴 · 불러오는 중 · 완료 메시지.
 * DJ Bank 화면(DjScreen)과 WEHAGO 메인(DashboardV2)이 함께 쓴다.
 */
const FONT = "Pretendard, 'Apple SD Gothic Neo', 'Noto Sans KR', sans-serif";
export type UIKind = 'NOTE' | 'NOTICE' | 'DENY' | 'LOAD' | 'TOGGLE' | 'CONFIRM' | 'PROFILE';

type Modal =
  | { t: 'notice'; key: string }
  | { t: 'deny'; menu: string }
  | { t: 'confirm'; q: string; done: string }
  | { t: 'profile' }
  | null;

function Dim({ children, onClose }: { children: ReactNode; onClose: () => void }) {
  return (
    <div onClick={onClose} style={{ position: 'fixed', inset: 0, zIndex: 9500, background: 'rgba(15,18,25,0.45)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, letterSpacing: -0.3 }}>
      <div onClick={(e) => e.stopPropagation()} style={{ width: 520, maxWidth: 'calc(100vw - 32px)', maxHeight: 'calc(100vh - 64px)', overflowY: 'auto', background: '#fff', borderRadius: 14, boxShadow: '0 16px 48px rgba(0,0,0,0.25)', animation: 'djl-pop .16s ease-out' }}>
        {children}
      </div>
    </div>
  );
}

const btn = (primary: boolean) => ({
  height: 40, padding: '0 18px', borderRadius: 8, fontSize: 14, fontWeight: 600, cursor: 'pointer',
  border: primary ? 'none' : '1px solid #d7dbe2', background: primary ? '#2f5bea' : '#fff', color: primary ? '#fff' : '#333',
});

/** 본문 배율 (브라우저 확대 때 머리말 배율과 다를 수 있다). DjScreen이 채운다 */
export const contentScale = { v: 0 };

export function useServiceUI(scale = 1) {
  const nav = useNavigate();
  const [modal, setModal] = useState<Modal>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const toggles = useRef<Record<string, boolean>>({});

  const toast = (m: string) => {
    setMsg(m);
    window.setTimeout(() => setMsg((cur) => (cur === m ? null : cur)), 2200);
  };
  const go = (to: string) => nav(to.startsWith('/') ? to : `/dj/${to}`);

  /** 클릭 처리. id 는 TOGGLE 상태를 기억할 고유 키 */
  const run = (kind: UIKind, dest: string, id = dest) => {
    if (kind === 'NOTE') { if (dest) toast(dest); }
    else if (kind === 'NOTICE') setModal({ t: 'notice', key: dest });
    else if (kind === 'DENY') setModal({ t: 'deny', menu: dest });
    else if (kind === 'PROFILE') setModal({ t: 'profile' });
    else if (kind === 'CONFIRM') { const [q, done] = dest.split('|'); setModal({ t: 'confirm', q, done }); }
    else if (kind === 'TOGGLE') {
      const [on, off] = dest.split('|');
      const next = !toggles.current[id];
      toggles.current[id] = next;
      toast(next ? on : off);
    } else if (kind === 'LOAD') {
      setLoading(true);
      window.setTimeout(() => {
        setLoading(false);
        if (dest) window.scrollTo({ top: Number(dest) * (contentScale.v || scale), behavior: 'smooth' });
      }, 550);
    }
  };

  const close = () => setModal(null);
  let body: ReactNode = null;
  if (modal?.t === 'notice') {
    const n = NOTICES[modal.key];
    if (n) {
      body = (
        <Dim onClose={close}>
          <div style={{ padding: '24px 26px 8px' }}>
            <div style={{ fontSize: 18, fontWeight: 700, color: '#1f2329', lineHeight: '26px' }}>{n.title}</div>
            {n.meta && <div style={{ marginTop: 6, fontSize: 13, color: '#8a8f98' }}>{n.meta}</div>}
          </div>
          <div style={{ padding: '10px 26px 4px', fontSize: 14, color: '#333', lineHeight: '22px' }}>
            {n.rows && (
              <div style={{ border: '1px solid #eceef2', borderRadius: 10, overflow: 'hidden', marginBottom: 12 }}>
                {n.rows.map(([a, b], i) => {
                  const link = n.links?.[i];
                  return (
                    <div key={i} role={link ? 'button' : undefined} onClick={link ? () => setModal({ t: 'notice', key: link }) : undefined}
                      style={{ display: 'flex', gap: 14, padding: '11px 14px', borderTop: i ? '1px solid #eceef2' : 'none', cursor: link ? 'pointer' : 'default', background: '#fff' }}>
                      <div style={{ width: link ? 44 : 130, flexShrink: 0, color: '#6b7280' }}>{a}</div>
                      <div style={{ flex: 1, color: '#1f2329', fontWeight: link ? 500 : 400 }}>{b}</div>
                      {link && <div style={{ color: '#b0b5bd' }}>›</div>}
                    </div>
                  );
                })}
              </div>
            )}
            {n.body?.map((p, i) => <p key={i} style={{ margin: '0 0 10px' }}>{p}</p>)}
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, padding: '8px 26px 22px' }}>
            {n.action ? (
              <>
                <button style={btn(false)} onClick={close}>닫기</button>
                <button style={btn(true)} onClick={() => { close(); go(n.action!.to); }}>{n.action.label}</button>
              </>
            ) : (
              <button style={btn(true)} onClick={close}>확인</button>
            )}
          </div>
        </Dim>
      );
    }
  } else if (modal?.t === 'deny') {
    body = (
      <Dim onClose={close}>
        <div style={{ padding: '30px 28px 10px', textAlign: 'center' }}>
          <div style={{ width: 48, height: 48, margin: '0 auto 14px', borderRadius: 24, background: '#eef2ff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#2f5bea" strokeWidth="2"><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></svg>
          </div>
          <div style={{ fontSize: 18, fontWeight: 700, color: '#1f2329' }}>{modal.menu} 권한이 필요해요</div>
          <div style={{ marginTop: 10, fontSize: 14, color: '#555', lineHeight: '22px' }}>
            이 메뉴는 회사 관리자가 권한을 준 사용자만 쓸 수 있어요.<br />관리자에게 [{modal.menu}] 권한을 요청해 주세요.
          </div>
        </div>
        <div style={{ display: 'flex', justifyContent: 'center', gap: 8, padding: '16px 28px 26px' }}>
          <button style={btn(false)} onClick={close}>닫기</button>
          <button style={btn(true)} onClick={() => { close(); toast('회사 관리자에게 권한을 요청했어요.'); }}>권한 요청</button>
        </div>
      </Dim>
    );
  } else if (modal?.t === 'confirm') {
    body = (
      <Dim onClose={close}>
        <div style={{ padding: '30px 28px 8px', fontSize: 16, fontWeight: 600, color: '#1f2329', textAlign: 'center', lineHeight: '24px' }}>{modal.q}</div>
        <div style={{ display: 'flex', justifyContent: 'center', gap: 8, padding: '18px 28px 26px' }}>
          <button style={btn(false)} onClick={close}>취소</button>
          <button style={btn(true)} onClick={() => { const d = modal.done; close(); toast(d); }}>확인</button>
        </div>
      </Dim>
    );
  } else if (modal?.t === 'profile') {
    body = (
      <div onClick={close} style={{ position: 'fixed', inset: 0, zIndex: 9500, fontFamily: FONT }}>
        <div onClick={(e) => e.stopPropagation()} style={{ position: 'absolute', right: 16, top: 52 * scale, width: 260, background: '#fff', borderRadius: 12, boxShadow: '0 10px 32px rgba(0,0,0,0.18)', border: '1px solid #eceef2', overflow: 'hidden', animation: 'djl-pop .14s ease-out' }}>
          <div style={{ padding: '16px 18px', borderBottom: '1px solid #eceef2' }}>
            <div style={{ fontSize: 15, fontWeight: 700 }}>김하늘 대표</div>
            <div style={{ fontSize: 12.5, color: '#8a8f98', marginTop: 3 }}>(주)탐라코스랩 · 제주은행 거래 기업</div>
          </div>
          {[['내 정보', () => setModal({ t: 'notice', key: 'org' })], ['회사 정보', () => setModal({ t: 'notice', key: 'org' })], ['WEHAGO 포인트', () => setModal({ t: 'notice', key: 'points' })]].map(([l, f]) => (
            <div key={l as string} role="button" onClick={f as () => void} style={{ padding: '11px 18px', fontSize: 14, cursor: 'pointer' }}>{l as string}</div>
          ))}
          <div role="button" onClick={() => { close(); nav('/'); }} style={{ padding: '11px 18px', fontSize: 14, cursor: 'pointer', borderTop: '1px solid #eceef2', color: '#e5484d' }}>로그아웃</div>
        </div>
      </div>
    );
  }

  const ui = (
    <>
      {body}
      {loading && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 9400, background: 'rgba(255,255,255,0.55)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ width: 38, height: 38, borderRadius: 19, border: '4px solid #dfe5fb', borderTopColor: '#2f5bea', animation: 'djl-spin .7s linear infinite' }} />
        </div>
      )}
      {msg && (
        <div style={{ position: 'fixed', left: '50%', bottom: 48, transform: 'translateX(-50%)', zIndex: 9998, padding: '11px 20px', borderRadius: 10, background: 'rgba(17,17,17,0.85)', color: '#fff', fontSize: 14, fontFamily: FONT, whiteSpace: 'nowrap' }}>
          {msg}
        </div>
      )}
    </>
  );
  return { run, toast, ui };
}
