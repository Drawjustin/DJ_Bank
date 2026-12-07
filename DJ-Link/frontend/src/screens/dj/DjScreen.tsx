import DjEntryPopup from './DjEntryPopup';
import { CSSProperties, useEffect, useState } from 'react';
import { Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { HotSpec, OVERLAY, SCREENS, byCode } from './registry';
import { EXTRA, type Box } from './extras';
import { useServiceUI, type UIKind } from './ServiceUI';
import GuideModal, { GUIDE_FIRST_SUPPORT } from './GuideModal';

const NAV_KEY = 'djlink.nav';

/** 체크박스·라디오를 그림 위에 다시 그린다 (상태가 바뀐 것만) */
function Mark({ box, on, color, round }: { box: Box; on: boolean; color: string; round?: boolean }) {
  const [x, y, s] = box;
  return (
    <div style={{ position: 'absolute', left: x - 1, top: y - 1, width: s + 2, height: s + 2, zIndex: 6, pointerEvents: 'none', background: '#fff', borderRadius: round ? '50%' : 4 }}>
      <div style={{ position: 'absolute', left: 1, top: 1, width: s, height: s, boxSizing: 'border-box', borderRadius: round ? '50%' : 3, background: on && !round ? color : '#fff', border: on ? (round ? `${Math.round(s * 0.28)}px solid ${color}` : 'none') : '1.5px solid #c5c9d1' }}>
        {on && !round && (
          <svg viewBox="0 0 16 16" style={{ width: s, height: s }}><path d="M3.5 8.2 L6.6 11.2 L12.5 5" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
        )}
      </div>
    </div>
  );
}

/** 피그마 프레임 폭(1440 또는 1280)을 브라우저 폭에 맞춰 통째로 확대·축소 */
function useScale(w: number) {
  const [scale, setScale] = useState(() => window.innerWidth / w);
  useEffect(() => {
    const on = () => setScale(window.innerWidth / w);
    on();
    window.addEventListener('resize', on);
    return () => window.removeEventListener('resize', on);
  }, [w]);
  return scale;
}

/** DJ Bank 안내 팝업은 세션마다 한 번 (로그인 직후 WEHAGO 소식 팝업과 별개) */
const LAUNCH_SEEN = 'djlink.dj.entrySeen';
type Chat = null | 'home' | 'answer' | 'kakao';

/** 투명 클릭 영역 */
function Spot({ s, onClick }: { s: readonly number[]; onClick: () => void }) {
  const [x, y, w, h] = s;
  return <div role="button" onClick={onClick} style={{ position: 'absolute', left: x, top: y, width: w, height: h, zIndex: 5, cursor: 'pointer' }} />;
}

/** 화면에 고정해서 띄우는 이미지 (챗봇 · 카카오톡). 좌표는 이미지 기준, k = 표시 배율 */
function Floating({ src, w, h, k, style, spots }: { src: string; w: number; h: number; k: number; style: CSSProperties; spots: [number, number, number, number, () => void][] }) {
  return (
    <div style={{ position: 'fixed', zIndex: 9000, width: w * k, height: h * k, ...style }}>
      <img src={src} alt="" draggable={false} style={{ width: '100%', height: '100%', display: 'block' }} />
      {spots.map(([x, y, sw, sh, fn], i) => (
        <div key={i} role="button" onClick={fn} style={{ position: 'absolute', left: x * k, top: y * k, width: sw * k, height: sh * k, cursor: 'pointer' }} />
      ))}
    </div>
  );
}

export default function DjScreen() {
  const { code = '00' } = useParams();
  const def = byCode[code];
  const scale = useScale(def?.w ?? 1440);
  const [menu, setMenu] = useState(false);
  const [chat, setChat] = useState<Chat>(null);
  const [launch, setLaunch] = useState(false);
  const [kakaoToast, setKakaoToast] = useState(false);
  const [checks, setChecks] = useState<Record<number, boolean>>({});
  const [radios, setRadios] = useState<Record<number, number>>({});
  const [drops, setDrops] = useState<Record<number, string>>({});
  const [openDrop, setOpenDrop] = useState<number | null>(null);
  const [showNav, setShowNav] = useState(() => localStorage.getItem(NAV_KEY) === '1');
  const nav = useNavigate();
  const [params, setParams] = useSearchParams();
  const [guide, setGuide] = useState<string | null>(null);
  const sui = useServiceUI(scale);
  const extra = EXTRA[code] ?? {};

  // 시연용 화면 목록은 평소엔 숨기고 ` 키로 켜고 끈다
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if (e.key !== '`' || (e.target as HTMLElement)?.tagName === 'INPUT') return;
      setShowNav((v) => { localStorage.setItem(NAV_KEY, v ? '0' : '1'); return !v; });
    };
    window.addEventListener('keydown', on);
    return () => window.removeEventListener('keydown', on);
  }, []);

  // 이용가이드(00-g)는 화면을 바꾸지 않고 지금 화면 위에 창으로 연다
  const go = (c: string) => (c === '00-g' ? setGuide(GUIDE_FIRST_SUPPORT) : nav(`/dj/${c}`));

  // 화면이 바뀔 때: 맨 위로, 메뉴·챗봇 닫기, 화면별 동작
  useEffect(() => {
    window.scrollTo(0, 0);
    setMenu(false);
    setChat(null);
    setKakaoToast(false);
    setChecks({});
    setRadios({});
    setDrops({});
    setOpenDrop(null);
    setLaunch(code === '00' && !sessionStorage.getItem(LAUNCH_SEEN) && !params.get('guide'));
    if (params.get('guide')) { setGuide(GUIDE_FIRST_SUPPORT); setParams({}, { replace: true }); } else setGuide(null);
    const timers: number[] = [];
    if (def?.auto) timers.push(window.setTimeout(() => go(def.auto![1]), def.auto[0]));
    if (code === '07') timers.push(window.setTimeout(() => setKakaoToast(true), 3000));
    return () => timers.forEach((t) => window.clearTimeout(t));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [code]);

  if (code === '00-g') return <Navigate to="/dj/00?guide=1" replace />;
  if (!def) return <Navigate to="/dj/00" replace />;

  const onHot = ([, , , , type, dest]: HotSpec, i: number) => {
    if (type === 'NAVIGATE') go(dest);
    else if (type === 'URL') window.open(dest, '_blank', 'noopener');
    else if (type === 'SCROLL') window.scrollTo({ top: Number(dest) * scale, behavior: 'smooth' });
    else if (type === 'NOTE' || type === 'NOTICE' || type === 'DENY' || type === 'LOAD' || type === 'TOGGLE' || type === 'CONFIRM' || type === 'PROFILE') sui.run(type as UIKind, dest, `${code}:${i}`);
    else if (type === 'CHAT') setChat(dest === 'kakao' ? 'kakao' : 'home');
    else if (type === 'MAIN') nav('/main');
  };
  const closeLaunch = () => {
    sessionStorage.setItem(LAUNCH_SEEN, '1');
    setLaunch(false);
  };

  // 챗봇 패널은 프레임 기준 크기(315×514)를 화면 배율에 맞춰 오른쪽 위에 띄운다
  const ck = Math.max(scale, 0.75);

  return (
    <div style={{ width: '100%', height: def.h * scale, overflow: 'hidden', background: '#fff' }}>
      <div style={{ width: def.w, height: def.h, position: 'relative', transform: `scale(${scale})`, transformOrigin: '0 0' }}>
        <img src={def.img} alt={def.title} draggable={false} style={{ display: 'block', width: def.w, height: def.h }} />
        {def.hot.map((h, i) => (
          <Spot key={i} s={[h[0], h[1], h[2], h[3]]} onClick={() => onHot(h, i)} />
        ))}

        {/* 체크박스 · 라디오 · 선택 상자 · 입력칸: 누르면 실제처럼 바뀐다 */}
        {extra.checks?.map((c, i) => {
          const on = checks[i] ?? c.on;
          return (
            <div key={`c${i}`}>
              {on !== c.on && <Mark box={c.box} on={on} color={c.color} round={c.round} />}
              <Spot s={c.hit} onClick={() => setChecks((m) => {
                const v = !(m[i] ?? c.on);
                const g = extra.gate;
                if (g && g.all === i) return Object.fromEntries((extra.checks ?? []).map((_, k) => [k, v]));
                const next = { ...m, [i]: v };
                if (g && g.all !== undefined) next[g.all] = (extra.checks ?? []).every((cc, k) => k === g.all || (next[k] ?? cc.on));
                return next;
              })} />
            </div>
          );
        })}
        {extra.gate && (() => {
          const g = extra.gate;
          const ok = g.need.every((k) => checks[k] ?? extra.checks?.[k]?.on);
          const [x, y, w, h] = g.btn;
          return ok ? (
            <>
              {g.hide && <div style={{ position: 'absolute', left: g.hide[0], top: g.hide[1], width: g.hide[2], height: g.hide[3], background: '#fff', zIndex: 6 }} />}
              <div role="button" onClick={() => go(g.to)} style={{ position: 'absolute', left: x, top: y, width: w, height: h, zIndex: 7, background: '#2f5bea', color: '#fff', borderRadius: 6, fontSize: 15, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>{g.label}</div>
            </>
          ) : <Spot s={g.btn} onClick={() => sui.run('NOTE', g.msg)} />;
        })()}
        {extra.radios?.map((r, gi) => {
          const sel = radios[gi] ?? r.sel;
          return r.items.map((it, ii) => (
            <div key={`r${gi}-${ii}`}>
              {sel !== r.sel && <Mark box={it.box} on={sel === ii} color={r.color} round />}
              <Spot s={it.hit} onClick={() => setRadios((m) => ({ ...m, [gi]: ii }))} />
            </div>
          ));
        })}
        {extra.drops?.map((d, i) => (
          <div key={`d${i}`}>
            {drops[i] && (
              <div style={{ position: 'absolute', left: d.value[0], top: d.value[1], width: d.value[2], height: d.value[3], zIndex: 6, background: '#fff', fontSize: d.size ?? 14, color: '#1f2329', display: 'flex', alignItems: 'center', whiteSpace: 'nowrap', overflow: 'hidden', pointerEvents: 'none' }}>{drops[i]}</div>
            )}
            <Spot s={d.hit} onClick={() => setOpenDrop(openDrop === i ? null : i)} />
            {openDrop === i && (
              <div style={{ position: 'absolute', left: d.hit[0], top: d.hit[1] + d.hit[3] + 4, minWidth: d.hit[2], zIndex: 30, background: '#fff', border: '1px solid #dfe2e8', borderRadius: 8, boxShadow: '0 8px 24px rgba(0,0,0,0.12)', padding: 4 }}>
                {d.options.map((o) => (
                  <div key={o} role="button" onClick={() => { setDrops((m) => ({ ...m, [i]: o })); setOpenDrop(null); }} style={{ padding: '8px 12px', fontSize: 14, borderRadius: 6, cursor: 'pointer', whiteSpace: 'nowrap', background: (drops[i] ?? '') === o ? '#eef2ff' : undefined }}>{o}</div>
                ))}
              </div>
            )}
          </div>
        ))}
        {extra.fields?.map((f, i) => (
          <input
            key={`f${i}`}
            onKeyDown={(e) => { if (e.key === 'Enter' && f.enter) sui.run('LOAD', ''); }}
            onFocus={(e) => (e.currentTarget.style.background = '#fff')}
            onBlur={(e) => { if (!e.currentTarget.value) e.currentTarget.style.background = 'transparent'; }}
            style={{ position: 'absolute', left: f.hit[0], top: f.hit[1], width: f.hit[2], height: f.hit[3], zIndex: 6, border: 'none', outline: 'none', background: 'transparent', padding: '0 10px', fontSize: f.size ?? 14, color: '#1f2329', borderRadius: 6, fontFamily: 'inherit' }}
          />
        ))}

        {/* 00 홈: DJ Bank에 처음 들어올 때 안내 팝업 (실제 DJ Bank 출시 팝업 형식) */}
        {launch && (
          <div style={{ position: 'absolute', inset: 0, zIndex: 20, background: 'rgba(0,0,0,0.45)' }}>
            <div style={{ position: 'absolute', left: 240, top: 50 }}>
              <DjEntryPopup onClose={closeLaunch} onRecommend={() => { closeLaunch(); go('02'); }} onGuide={() => { closeLaunch(); go('00-g'); }} />
            </div>
          </div>
        )}
      </div>

      {/* AI 챗봇 (00-2 홈 → 00-4 답변) */}
      {chat === 'home' && (
        <Floating src={OVERLAY.chatHome} w={315} h={514} k={ck} style={{ right: 16, top: 56 * scale, borderRadius: 16, overflow: 'hidden', boxShadow: '0 8px 28px rgba(0,0,0,0.18)' }} spots={[
          [270, 2, 40, 40, () => setChat(null)],
          ...[293, 321, 348, 376, 404].map((y) => [10, y, 295, 26, () => setChat('answer')] as [number, number, number, number, () => void]),
        ]} />
      )}
      {chat === 'answer' && (
        <Floating src={OVERLAY.chatAnswer} w={634} h={1002} k={(315 / 634) * ck} style={{ right: 16, top: 56 * scale, borderRadius: 16, boxShadow: '0 8px 28px rgba(0,0,0,0.18)', overflow: 'hidden', background: '#fff' }} spots={[
          [10, 15, 60, 60, () => setChat('home')],
          [560, 15, 60, 55, () => setChat(null)],
          [20, 485, 280, 50, () => go('01')],
        ]} />
      )}

      {/* 07 조건 시뮬레이터: 카카오톡 알림 → 채팅창 */}
      {kakaoToast && chat !== 'kakao' && (
        <Floating src={OVERLAY.kakaoToast} w={360} h={152} k={ck} style={{ right: 0, bottom: 64, boxShadow: '0 6px 20px rgba(0,0,0,0.18)' }} spots={[
          [0, 40, 320, 112, () => { setKakaoToast(false); setChat('kakao'); }],
          [320, 4, 40, 34, () => setKakaoToast(false)],
        ]} />
      )}
      {chat === 'kakao' && (
        <Floating src={OVERLAY.kakaoChat} w={504} h={824} k={Math.min(ck, (window.innerHeight - 80) / 824)} style={{ right: 12, bottom: 60 }} spots={[[430, 20, 40, 36, () => setChat(null)]]} />
      )}

      {sui.ui}
      {guide && <GuideModal start={guide} onClose={() => setGuide(null)} />}

      {/* 시연용 화면 이동 메뉴 (피그마 프로토타입의 화면 목록 역할) */}
      {showNav && <div style={{ position: 'fixed', right: 16, bottom: 16, zIndex: 9999, fontSize: 13 }}>
        {menu && (
          <div style={{ marginBottom: 8, maxHeight: '70vh', overflowY: 'auto', background: '#fff', border: '1px solid #e5e7eb', borderRadius: 12, boxShadow: '0 8px 24px rgba(0,0,0,0.12)', padding: 6, width: 260 }}>
            {SCREENS.map((s) => (
              <div
                key={s.code}
                role="button"
                onClick={() => go(s.code)}
                style={{ padding: '7px 10px', borderRadius: 8, cursor: 'pointer', background: s.code === code ? '#e8eefe' : undefined, color: s.code === code ? '#2f5bea' : '#1f2329', display: 'flex', gap: 8 }}
              >
                <span style={{ width: 38, color: '#6b7280', flexShrink: 0 }}>{s.code}</span>
                <span>{s.title}</span>
              </div>
            ))}
            <div role="button" onClick={() => { sessionStorage.removeItem(LAUNCH_SEEN); go('00'); setLaunch(true); }} style={{ padding: '7px 10px', borderRadius: 8, cursor: 'pointer', color: '#6b7280', borderTop: '1px solid #eef0f3', marginTop: 4 }}>
              첫 팝업 다시 보기
            </div>
            <div role="button" onClick={() => nav('/main')} style={{ padding: '7px 10px', borderRadius: 8, cursor: 'pointer', color: '#6b7280' }}>
              ← WEHAGO 메인으로
            </div>
          </div>
        )}
        <div role="button" onClick={() => setMenu((m) => !m)} style={{ marginLeft: 'auto', width: 'fit-content', padding: '8px 14px', borderRadius: 20, background: '#2f5bea', color: '#fff', cursor: 'pointer', boxShadow: '0 4px 12px rgba(47,91,234,0.35)' }}>
          {menu ? '닫기' : `화면 목록 · ${code}`}
        </div>
      </div>}
    </div>
  );
}
