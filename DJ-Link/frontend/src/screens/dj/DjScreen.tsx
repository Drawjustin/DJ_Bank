import DjEntryPopup from './DjEntryPopup';
import { CSSProperties, useEffect, useRef, useState } from 'react';
import { Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { HotSpec, OVERLAY, SCREENS, byCode } from './registry';
import { BANNER, BANNER_HOT, HOME_BASE, HOME_VIEWS } from './home';
import NoticePanel from './NoticePanel';
import TOP from '../../assets/dj/chrome/top.webp';
import S_HOME from '../../assets/dj/chrome/side_home.webp';
import S_POLICY from '../../assets/dj/chrome/side_policy.webp';
import S_STATUS from '../../assets/dj/chrome/side_status.webp';
import S_FUND from '../../assets/dj/chrome/side_fund.webp';
import S_INTEREST from '../../assets/dj/chrome/side_interest.webp';
import { EXTRA, type Box, type Check } from './extras';
import { contentScale, useServiceUI, type UIKind } from './ServiceUI';
import GuideModal, { GUIDE_FIRST_SUPPORT } from './GuideModal';
import { TOURS, TourLayer, type TourKind } from './Tour';
import { BOT_FACE, WBot, WE_HDR } from './wbot/wbot';
import './wbot/wb.css';
import AppStatus, { KB2 } from './AppStatus';
import FundTx, { AfterDoc, FundAfter, FundRec } from './FundTx';
import { AfterPick, AfterExec } from './AfterExec';
import { NoticePdf } from './NoticePdf';
import CompanyEdit from './CompanyEdit';
import FundPlan from './FundPlan';
import { aiStampRepl, nextAiRefreshMs } from './AiStamp';
import TextLayer, { type TextItem } from './TextLayer';
/** 그림 화면마다 깔아 둘 실제 글자 (text/<이미지 이름>.json) */
const TEXT = Object.fromEntries(Object.entries(import.meta.glob<TextItem[]>('./text/*.json', { eager: true, import: 'default' })).map(([k, v]) => [k.replace(/^.*\/|\.json$/g, ''), v]));
const imgKey = (src: string) => (src.split('/').pop() ?? '').replace(/(-[\w-]{8})?\.webp$/, '');
import KakaoChat from './KakaoChat';
import S10_NOKB from '../../assets/dj/c/s10_nokb.webp';

/** AI 맞춤 추천 이용 동의 (이번 접속 동안 유지) */
const CONSENT = 'djlink.dj.consent';
const consented = () => sessionStorage.getItem(CONSENT) === '1';
const FROM_DETAIL = 'djlink.dj.consentFrom03';
/** 정책자금 찾기 안의 다른 공고 상세에서 동의하러 왔을 때, 돌아갈 공고 (#p-번호) */
const FROM_REF = 'djlink.dj.consentFromRef';
/** K-뷰티론 관심 공고 저장 (처음엔 저장 안 됨). 끼워 넣은 공고 목록(public/ref)도 같은 값을 본다 */
const KBS = 'djlink.dj.kbSave';
const kbSaved = () => sessionStorage.getItem(KBS) === '1';
/** 관심 공고(10)에서 K-뷰티론 카드(프레임 y 870~1131)를 뺀 그림 */
const KB10 = { top: 870, cut: 260.5 };
/** 홈 달력 영역이 시작하는 높이 (이 위는 모든 달력 화면이 같다) */
const CAL_TOP = 1175;
/** 관심 공고(10) 카드: 그림 속 자리(top · 높이)와 정렬 값(등록일 · 조회수). 그림은 마감일순 */
const FAV_CARDS = [
  { id: 'tokyo', en: '2026-11-19', badge: [726, 356] as [number, number], q: '2027년 일본 도쿄 뷰티월드 재팬 전시회 beautyworld Japan Tokyo 2027 한국관 참가기업 모집 공고 대한무역투자진흥공사 KOTRA 해외 전시 보조금 지원 사업 부스 장치비', p: '127706', title: [[72, 597, 30.8], [98, 194, 27.8]] as [number, number, number][], top: 324, h: 270, rg: '2026-11-05', v: 4298, kb: false },
  { id: 'export', en: '2026-11-20', badge: [726, 645] as [number, number], q: '2026년 K-뷰티 수출 거점 육성사업 참여기업 모집 공고 경북IT융합산업기술원 판로 지원 보조금 지원 사업 팝업 스토어 수출상담회', p: '127678', title: [[72.25, 406, 27]] as [number, number, number][], top: 610, h: 244, rg: '2026-11-04', v: 4657, kb: false },
  { id: 'kb', en: '', badge: null as [number, number] | null, q: '2026년 중소기업 K-뷰티론 정책자금 지원계획 공고 중소벤처기업진흥공단 융자 발주서 생산 자금', p: '118786', title: [[72, 381, 27]] as [number, number, number][], top: 870, h: 244, rg: '2026-02-24', v: 30929, kb: true },
  { id: 'loan', en: '', badge: null as [number, number] | null, q: '2026년 중소기업 정책자금 융자계획 변경 공고 중소벤처기업진흥공단 융자 이차보전', p: '126927', title: [[72, 346, 27]] as [number, number, number][], top: 1130, h: 244, rg: '2026-10-01', v: 15670, kb: false },
  { id: 'jeju', en: '', badge: null as [number, number] | null, q: '[제주] 2026년 중소기업육성자금 융자지원계획 변경 공고 제주특별자치도경제통상진흥원 정책자금 융자 이차보전 시설 경영안정자금 금리', p: '125335', title: [[72, 427, 27]] as [number, number, number][], top: 1390, h: 244, rg: '2026-08-11', v: 10727, kb: false },
];
/** 오늘 (정책자금 찾기와 같은 기준: 공고 데이터 기준일보다 이르면 그날로) */
const FAV_TODAY = (() => { const d = new Date(); const t = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; return t < '2026-11-14' ? '2026-11-14' : t; })();
/** 신청 현황 통계(09-5): K-뷰티론 2회차의 실제 신청 상태에 따라 바뀌는 글자. 키는 '원래 글자@줄 높이' */
const statsRepl = (st: string | null): Record<string, string> => {
  if (st === 'won') return {
    '8,500만 원 확보@444': '2억 1,700만 원 확보', '6건 중 5건 선정 · 선정률 83%@480': '7건 중 6건 선정 · 선정률 86%',
    'K-뷰티론 2회차@444': '신시장진출지원자금', '남은 한도 2억 3,000만 원 · OEM 발주서로 신청 가능@479': '중진공 · 수출 첫걸음 기업 · 최대 10억 원',
    '4억 원@700': '5억 3,200만 원', '올해 7,000만 원 · 융자 · 보증 4건@749': '올해 2억 200만 원 · 융자 · 보증 5건',
    '80% 15건 중 12건@703': '81%|16건 중 13건', '15건 중 12건 선정 · 올해 83%@750': '16건 중 13건 선정 · 올해 86%',
    '80%@939': '81%', '12건 · 52%@1051': '13건 · 54%', '8건 · 35%@1099': '8건 · 33%', '8,500만@1012': '',
    '정책자금 4 / 4 · 100%@1187': '정책자금 5 / 5 · 100%', '3 / 3건@1288': '4 / 4건',
    '(주)탐라코스랩의 신청 이력 23건을 분석했어요@358': '(주)탐라코스랩의 신청 이력 24건을 분석했어요', '2024~2026 총 23건 · 미선정 포함@856': '2024~2026 총 24건 · 미선정 포함',
  };
  if (st === 'draft' || st === 'done' || st === 'review') return {
    '8건@700': '9건', '작성 4 · 접수 3 · 심사 1@750': st === 'draft' ? '작성 5 · 접수 3 · 심사 1' : st === 'done' ? '작성 4 · 접수 4 · 심사 1' : '작성 4 · 접수 3 · 심사 2',
    '진행 중 8건 결과 대기@870': '진행 중 9건 결과 대기', '12건 · 52%@1051': '12건 · 50%', '8건 · 35%@1099': '9건 · 38%', '100% 2건@1288': '100% 3건', '(주)탐라코스랩의 신청 이력 23건을 분석했어요@358': '(주)탐라코스랩의 신청 이력 24건을 분석했어요', '2024~2026 총 23건 · 미선정 포함@856': '2024~2026 총 24건 · 미선정 포함',
    '남은 한도 2억 3,000만 원 · OEM 발주서로 신청 가능@479': st === 'draft' ? '신청서 작성 중 · 신청 준비에서 이어서 작성해요' : st === 'done' ? '접수 완료 · 심사 결과를 기다리고 있어요' : '심사 중 · 결과가 나오면 자금 비서에 반영돼요',
  };
  return {};
};
const FAV_SORTS = [['d', '마감일순'], ['r', '최신순'], ['v', '조회순']] as const;
type FavSort = (typeof FAV_SORTS)[number][0];
const FAV_BTN = [1260, 265, 121, 33] as const;
/** 챗봇 안 링크(참고 프로토타입 주소) → 이 앱 화면 */
const BOT_LINK: [RegExp, string][] = [[/^#policy/, '01'], [/^#status/, '09'], [/^#interest/, '10'], [/^#ai-p-consent/, '04'], [/^#ai-p-result/, '06'], [/^#apply-/, '12'], [/^#p-/, '03']];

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

/** 선택 칩 (자금이 필요한 이유 등): 그림의 칩을 덮고, 처음부터 골라진 칩과 누른 칩을 똑같은 모양으로 그린다 */
function Chip({ c, on }: { c: Check; on: boolean }) {
  const [x, y, w, h] = c.hit;
  const [bx, by, bs] = c.box;
  return (
    <div style={{ position: 'absolute', left: x - 1, top: y - 1, width: w + 2, height: h + 2, zIndex: 6, pointerEvents: 'none', background: '#fff' }}>
      <div style={{ position: 'absolute', left: 1, top: 1, width: w, height: h, boxSizing: 'border-box', borderRadius: 6, border: `1px solid ${on ? '#3f5aad' : '#e2e5ea'}`, background: on ? '#e8efff' : '#fff' }} />
      <div style={{ position: 'absolute', left: bx - x + 1, top: by - y + 1, width: bs, height: bs, boxSizing: 'border-box', borderRadius: 3, background: on ? '#2e5be7' : '#fff', border: on ? 'none' : '1.5px solid #777' }}>
        {on && <svg viewBox="0 0 16 16" style={{ width: bs, height: bs, display: 'block' }}><path d="M3.5 8.2 L6.6 11.2 L12.5 5" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>}
      </div>
      <div style={{ position: 'absolute', left: bx - x + bs + 9, top: 1, height: h, lineHeight: `${h}px`, fontSize: 14, whiteSpace: 'nowrap', letterSpacing: '-0.2px', color: on ? '#3a5cb9' : '#1f2021', fontFamily: "'Noto Sans KR', 'Apple SD Gothic Neo', 'Malgun Gothic', system-ui, sans-serif" }}>{c.chip}</div>
    </div>
  );
}

/** 피그마 프레임 폭(1440 또는 1280)을 브라우저 폭에 맞춰 통째로 확대·축소 */
// 1440 프레임을 화면 폭에 꽉 채우면 노트북에서 확대된 느낌이라, 실제 서비스처럼 조금 작게(최대 0.9배) 그리고 남는 폭은 오른쪽 여백으로 둔다
// 브라우저를 확대(⌘ +)해도 머리말 · 왼쪽 메뉴는 화면에서 같은 크기로 남도록, 확대 중에는 창 폭 기준 배율을 확대 배율로 나눠 쓴다
const fitScale = (w: number) => {
  const z = zoomOf();
  return z === 1 ? Math.min(window.innerWidth / (w * 7 / 6), 0.9) : Math.min(window.outerWidth / (w * 7 / 6), 0.9) / z;
};
/** 브라우저 확대 배율. 창 폭(outerWidth)은 확대해도 그대로라 안쪽 폭과 견주면 알 수 있다. 알려진 확대 단계에 가까울 때만 쓴다 */
const ZSTEPS = [1.1, 1.15, 1.2, 1.25, 1.33, 1.5, 1.7, 1.75, 2, 2.4, 2.5, 3];
/** 확대가 아닐 때의 화소 배율(레티나 2 등). 창 옆에 패널이 붙어 폭만 다른 경우를 확대로 잘못 보지 않게 견줘 본다 */
const DPR0 = /Mac/i.test(navigator.platform || '') ? [1, 2, 3] : [1, 1.25, 1.5, 1.75, 2, 2.5, 3];
/** 사파리는 확대해도 화소 배율이 그대로라 이 방법으로 견줄 수 없다 */
const DPR_FIXED = /^((?!chrome|chromium|android|crios|fxios|edg).)*safari/i.test(navigator.userAgent || '');
function zoomOf() {
  const r = window.outerWidth / Math.max(1, window.innerWidth);
  let best = 1;
  ZSTEPS.forEach((v) => { if (Math.abs(r / v - 1) < 0.02 && Math.abs(r / v - 1) < Math.abs(r / best - 1)) best = v; });
  if (best !== 1 && !DPR_FIXED) {
    const base = (window.devicePixelRatio || 1) / best;
    if (!DPR0.some((b) => Math.abs(base / b - 1) < 0.04)) return 1;
  }
  return best;
}
function useZoom() {
  const [z, setZ] = useState(zoomOf);
  useEffect(() => {
    const on = () => setZ(zoomOf());
    on();
    window.addEventListener('resize', on);
    return () => window.removeEventListener('resize', on);
  }, []);
  return z;
}
function useScale(w: number) {
  const [scale, setScale] = useState(() => fitScale(w));
  useEffect(() => {
    const on = () => setScale(fitScale(w));
    on();
    window.addEventListener('resize', on);
    return () => window.removeEventListener('resize', on);
  }, [w]);
  return scale;
}

/** DJ Bank 안내 팝업은 세션마다 한 번 (로그인 직후 WEHAGO 소식 팝업과 별개) */
const LAUNCH_SEEN = 'djlink.dj.entrySeen';
type Chat = null | 'home' | 'kakao';

/** 투명 클릭 영역 */
function Spot({ s, onClick, link }: { s: readonly number[]; onClick: () => void; link?: boolean }) {
  const [x, y, w, h] = s;
  return <div role={link ? 'link' : 'button'} className={link ? 'djl-fav-title' : undefined} onClick={onClick} style={{ position: 'absolute', left: x, top: y, width: w, height: h, zIndex: 5, cursor: 'pointer' }} />;
}

/** 화면에 고정해서 띄우는 이미지 (챗봇 · 카카오톡). 좌표는 이미지 기준, k = 표시 배율 */
function Floating({ src, w, h, k, style, spots, className }: { src: string; w: number; h: number; k: number; style: CSSProperties; spots: [number, number, number, number, () => void][]; className?: string }) {
  return (
    <div className={className} style={{ position: 'fixed', zIndex: 9000, width: w * k, height: h * k, ...style }}>
      <img src={src} alt="" draggable={false} style={{ width: '100%', height: '100%', display: 'block' }} />
      {spots.map(([x, y, sw, sh, fn], i) => (
        <div key={i} role="button" onClick={fn} style={{ position: 'absolute', left: x * k, top: y * k, width: sw * k, height: sh * k, cursor: 'pointer' }} />
      ))}
    </div>
  );
}

/** 없어진 화면 코드 → 지금 쓰는 화면 (예전 링크 호환) */
const ALIAS: Record<string, string> = { '02': '04', '03-2': '12', '03-3': '12', '01-1': '01', '01-2': '01' };
/** 정책자금 찾기는 실제로 검색 · 필터 · 페이지가 되는 공고 목록(public/ref/policy.html)을 본문에 끼워 넣는다 */
// policy.html 내용 해시(vite.config의 __REF_V__)를 붙여 브라우저가 예전 policy.html을 쓰지 않게 한다 (ref/*는 1년 캐시로 올라감)
declare const __REF_V__: string;
const REF_V = __REF_V__;
/** 실제로 동작하는 참고 프로토타입(iframe)을 끼워 넣는 화면 */
const LIVE = new Set(['01', '07']);
const POLICY_SRC = `${import.meta.env.BASE_URL}ref/policy.html?v=${REF_V}`;
const REF_NAV: [RegExp, string][] = [[/^#(home)?$/, '00'], [/^#status/, '09'], [/^#interest/, '10'], [/^#sim/, '07'], [/^#ai-[ps]-consent/, '04'], [/^#ai-[ps]-company/, '05'], [/^#ai-[ps]-result/, '06'], [/^#p-118786$/, '03'], [/^#apply-118786$/, '12'], [/^#p-/, '03'], [/^#apply-/, '12']];
type SideKey = 'home' | 'policy' | 'status' | 'fund' | 'interest';
const SIDE_IMG: Record<SideKey, string> = { home: S_HOME, policy: S_POLICY, status: S_STATUS, fund: S_FUND, interest: S_INTEREST };
const sideOf = (c: string): SideKey => (c === '00' ? 'home' : c.startsWith('13') ? 'fund' : c.startsWith('09') || c === '12' ? 'status' : c === '10' ? 'interest' : 'policy');

/** WEHAGO 머리말 · 왼쪽 메뉴 크기 (프레임 기준). 본문 그림은 (CX, CY)부터 */
const CX = 322, CY = 122, SIDE_H = 938;
const RAIL = '#2f3647';
/** 머리말 클릭 영역 */
const TOP_HOT: HotSpec[] = [
  [0, 0, 58, 64, 'DENY', 'WEHAGO 앱'], [78, 8, 140, 46, 'MAIN', ''],
  [950, 14, 102, 36, 'CHAT', ''], [1062, 14, 36, 36, 'BELL', ''], [1100, 14, 36, 36, 'NOTICE', 'points'], [1138, 14, 36, 36, 'GUIDE', ''],
  [1176, 14, 36, 36, 'NOTICE', 'org'], [1224, 11, 42, 42, 'CHAT', ''], [1276, 11, 142, 42, 'PROFILE', ''],
];
/** 왼쪽 메뉴 클릭 영역 (메뉴 그림 기준, 위쪽 122를 뺀 좌표) */
const BANK = ['비대면계좌개설', '계좌이체', '급여이체', '이체결과조회', '계좌조회'];
const FUND = ['비대면대출신청', '금융업무진행현황', '대출상환', '채권담보대출', '기업금융상품'];
const SIDE_HOT: HotSpec[] = [
  [0, 0, 58, SIDE_H, 'DENY', 'WEHAGO 앱'],
  [72, 18, 235, 46, 'NAVIGATE', '00'],
  ...BANK.map((m, i): HotSpec => [72, [128, 165, 203, 240, 277][i], 235, 37, 'DENY', m]),
  ...FUND.map((m, i): HotSpec => [72, [379, 416, 453, 490, 527][i], 235, 37, 'DENY', m]),
  [72, 586, 235, 44, 'NAVIGATE', '01'],
  [72, 629, 235, 37, 'NAVIGATE', '01'], [72, 666, 235, 37, 'NAVIGATE', '09'], [72, 704, 235, 37, 'NAVIGATE', '13'], [72, 741, 235, 37, 'NAVIGATE', '10'],
];

/** 모든 본문 그림을 미리 받아 둔다 (화면 바꿀 때 빈 화면이 보이지 않게) */
const ALL_IMGS = [...SCREENS.map((s) => s.img), ...Object.values(HOME_VIEWS).map((v) => v.img), ...BANNER.imgs.filter(Boolean), TOP, ...Object.values(SIDE_IMG)];
const ready = new Map<string, Promise<void>>();
const kept: HTMLImageElement[] = [];
function load(src: string) {
  let p = ready.get(src);
  if (!p) {
    const im = new Image();
    im.decoding = 'sync';
    im.src = src;
    kept.push(im); // 받아 둔 그림을 버리지 않아야 바꿔 그릴 때 다시 풀지 않는다
    p = (im.decode ? im.decode() : Promise.resolve()).catch(() => undefined);
    ready.set(src, p);
  }
  return p;
}

export default function DjScreen() {
  const { code = '00' } = useParams();
  const scale = useScale(1440);
  const scaleRef = useRef(scale);
  scaleRef.current = scale;
  const zoom = useZoom();
  /** 본문 배율 (확대 100%에서는 scale과 같다) */
  const csRef = useRef(scale);
  const nav = useNavigate();
  const [params, setParams] = useSearchParams();
  // 지금 보여주는 화면: 새 화면 그림이 다 그려질 준비가 되면 바꾼다
  const [shown, setShown] = useState(code);
  const [view, setView] = useState('');
  const [calFade, setCalFade] = useState<{ img: string; h: number; k: number } | null>(null);
  const [layer, setLayer] = useState(0);
  const [fade, setFade] = useState(1);
  const [menu, setMenu] = useState(false);
  const [chat, setChat] = useState<Chat>(null);
  const [launch, setLaunch] = useState(false);
  const [kakaoToast, setKakaoToast] = useState(false);
  const [bell, setBell] = useState(false);
  const [bellRead, setBellRead] = useState(false);
  const [checks, setChecks] = useState<Record<number, boolean>>({});
  const [radios, setRadios] = useState<Record<number, number>>({});
  const [drops, setDrops] = useState<Record<number, string>>({});
  const [dropText, setDropText] = useState<Record<number, string>>({});
  // 신청 현황 통계 AI 핵심 요약: 매일 오전 9시(한국 시간)에 갱신. 열어 둔 채 9시가 지나도 기준 시각이 바뀐다
  const [aiNow, setAiNow] = useState(() => Date.now());
  useEffect(() => {
    const t = window.setTimeout(() => setAiNow(Date.now()), nextAiRefreshMs(aiNow));
    return () => window.clearTimeout(t);
  }, [aiNow]);
  const [openDrop, setOpenDrop] = useState<number | null>(null);
  const [favSort, setFavSort] = useState<FavSort>('d');
  const [favOpen, setFavOpen] = useState(false);
  const [favQ, setFavQ] = useState('');
  const [showNav, setShowNav] = useState(() => localStorage.getItem(NAV_KEY) === '1');
  const [guide, setGuide] = useState<string | null>(null);
  const [tour, setTour] = useState<{ kind: TourKind; i: number } | null>(null);
  /** 그림을 다 받아 화면을 바꾼 뒤의 화면 코드 (안내는 그 다음에 띄운다) */
  const [readyCode, setReadyCode] = useState('');
  /** 끼워 넣은 정책자금 찾기의 높이 (프레임 기준, 0이면 아직 준비 전) */
  const [refH, setRefH] = useState(0);
  /** 정책자금 찾기를 이 공고 상세(#p-번호)로 바로 연다 (동의를 마치고 돌아올 때) */
  const [refStart, setRefStart] = useState('');
  const refHash = useRef('');
  const refFrame = useRef<HTMLIFrameElement>(null);
  /** 끼워 넣은 정책자금 찾기에서 다른 공고의 상세를 보고 있는지 (오른쪽 아래 AI 아이콘을 띄운다) */
  const [refDetail, setRefDetail] = useState(false);
  const refDetailRef = useRef(false);
  refDetailRef.current = refDetail;
  // 정책자금 찾기를 벗어나면 잊는다: 다음에 들어올 때는 목록부터
  useEffect(() => { if (!code.startsWith('01')) setRefStart(''); }, [code]);
  const [kbOn, setKbOn] = useState(kbSaved);
  /** 코드로 그린 신청 현황의 높이 */
  const [statusH, setStatusH] = useState(0);
  const [resetAsk, setResetAsk] = useState(false);
  const tourRef = useRef(tour);
  tourRef.current = tour;
  const shownRef = useRef(shown);
  shownRef.current = shown;
  const goRef = useRef<(c: string) => void>(() => undefined);
  const botBox = useRef<HTMLDivElement>(null);
  const bot = useRef<WBot | null>(null);
  /** 챗봇을 연 곳: 머리말 버튼(hdr)은 늘 AI WE봇, 공고 상세 오른쪽 아래 아이콘(fab)만 DJ Bank AI */
  const botSrc = useRef('hdr');
  if (!bot.current) {
    bot.current = new WBot({
      ctx: () => botSrc.current === 'fab' && (shownRef.current === '03' || shownRef.current === '03-1'),
      mode: () => (botSrc.current === 'fab' && (shownRef.current === '03' || shownRef.current === '03-1' || (shownRef.current.startsWith('01') && refDetailRef.current)) ? 'dj' : 'we'),
      consented,
      link: (h) => {
        if (h === '#guide') { setChat(null); setGuide(GUIDE_FIRST_SUPPORT); return; }
        // 다른 공고 상세에서 챗봇의 동의 링크를 누르면, 동의 뒤 그 공고로 돌아온다
        if (/^#ai-p-consent/.test(h) && shownRef.current.startsWith('01') && /^#p-[0-9]+$/.test(refHash.current)) sessionStorage.setItem(FROM_REF, refHash.current);
        const m = BOT_LINK.find(([re]) => re.test(h));
        if (m) goRef.current(m[1]);
      },
      close: () => setChat(null),
    });
  }
  const sui = useServiceUI(scale);

  useEffect(() => { ALL_IMGS.forEach(load); }, []);

  // 시연용 화면 목록은 평소엔 숨기고 ` 키로 켜고 끈다
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if (e.key !== '`' || (e.target as HTMLElement)?.tagName === 'INPUT') return;
      setShowNav((v) => { localStorage.setItem(NAV_KEY, v ? '0' : '1'); return !v; });
    };
    window.addEventListener('keydown', on);
    return () => window.removeEventListener('keydown', on);
  }, []);

  /** 관심 공고 제목 → 공고 상세 (K-뷰티론은 앱의 공고 상세, 나머지는 정책자금 찾기의 공고 상세) */
  const openFav = (id: string, p: string) => {
    if (id === 'kb') return go('03');
    setRefStart(`#p-${p}`);
    nav('/dj/01');
  };
  // 이용가이드 · 알림은 화면을 바꾸지 않고 지금 화면 위에 연다
  const go = (c: string) => {
    if (c === '00-g') return setGuide(GUIDE_FIRST_SUPPORT);
    if (c === '00-a') { setChat((v) => (v === 'home' ? null : v)); return setBell(true); }
    const backTo = sessionStorage.getItem(FROM_REF) || '';
    sessionStorage.removeItem(FROM_REF);
    if (refStart) setRefStart('');
    if (c === '05-0' && shownRef.current === '04' && /^#p-[0-9]+$/.test(backTo)) {
      sessionStorage.setItem(CONSENT, '1');
      sui.run('NOTE', '서비스 이용 동의가 끝났어요. 우리 회사 기준 AI 추천 요약을 확인해 보세요.');
      setRefStart(backTo);
      nav('/dj/01');
      return;
    }
    // 공고 상세의 [AI 추천 요약]에서 동의하러 왔으면, 동의 후 그 공고의 AI 요약으로 돌아간다
    if (c === '04' && (shownRef.current === '03' || shownRef.current === '03-1')) sessionStorage.setItem(FROM_DETAIL, '1');
    else if (c !== '04' && c !== '05-0' && shownRef.current !== '04') sessionStorage.removeItem(FROM_DETAIL);
    if (c === '05-0' && shownRef.current === '04' && sessionStorage.getItem(FROM_DETAIL) === '1') {
      sessionStorage.removeItem(FROM_DETAIL);
      sessionStorage.setItem(CONSENT, '1');
      sui.run('NOTE', '서비스 이용 동의가 끝났어요. 우리 회사 기준 AI 추천 요약을 확인해 보세요.');
      nav('/dj/03-1');
      return;
    }
    if (c === '05-0' || c === '05') sessionStorage.setItem(CONSENT, '1');
    // 신청 현황: K-뷰티론 2회차는 신청 준비에 들어가면 작성중, 접수를 마치면 접수 완료
    if (c === '12' && !sessionStorage.getItem(KB2)) sessionStorage.setItem(KB2, 'draft');
    if (c === '09-2' && shownRef.current === '12' && sessionStorage.getItem(KB2) !== 'done') {
      // 접수 뒤의 상태(심사중 · 선정 완료)는 신청 현황 카드의 버튼으로 바꾼다
      sessionStorage.setItem(KB2, 'done');
    }
    let to = ALIAS[c] ?? c;
    if (to === '03' && consented()) to = '03-1';
    // 이용 동의는 한 번 하면 다시 묻지 않는다 (기업 정보 화면의 [이전]으로 돌아갈 때만 보여준다)
    if (to === '04' && consented() && (shownRef.current === '03' || shownRef.current === '03-1')) { sessionStorage.removeItem(FROM_DETAIL); to = '03-1'; }
    else if (to === '04' && consented() && shownRef.current !== '05') to = '05-0';
    if (to === shown && to === code) { window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
    nav(`/dj/${to}`);
  };
  goRef.current = go;

  // 끼워 넣은 정책자금 찾기에서 오는 신호: 높이 · 스크롤 · 다른 화면으로 이동
  useEffect(() => {
    const on = (e: MessageEvent) => {
      const d = e.data as { djl?: number; h?: number; scroll?: number; nav?: string; hash?: string };
      if (!d || d.djl !== 1 || e.origin !== window.location.origin) return;
      if (typeof d.hash === 'string') { refHash.current = d.hash; setRefDetail(/^#p-[0-9]+$/.test(d.hash)); }
      // 높이는 지금 끼워 둔 화면에서 온 것만 (바로 전 화면의 늦은 신호로 빈 화면이 먼저 보이지 않게)
      if (typeof d.h === 'number' && d.h > 400 && e.source === refFrame.current?.contentWindow) setRefH((v) => (Math.abs(v - d.h!) > 2 ? d.h! : v));
      if (typeof d.scroll === 'number') window.scrollTo({ top: Math.max(0, (d.scroll - CY) * csRef.current - 8 * scaleRef.current), behavior: 'smooth' });
      if (typeof d.nav === 'string') {
        if (d.nav === '#guide') { setGuide(GUIDE_FIRST_SUPPORT); return; }
        const m = REF_NAV.find(([re]) => re.test(d.nav!));
        if (m) goRef.current(m[1]);
        if (m && m[1] === '04' && /^#p-[0-9]+$/.test(refHash.current)) sessionStorage.setItem(FROM_REF, refHash.current);
      }
    };
    window.addEventListener('message', on);
    return () => window.removeEventListener('message', on);
  }, []);

  // 챗봇: 처음 한 번 붙이고, 열림 · 화면이 바뀌면 다시 그린다
  useEffect(() => {
    const b = bot.current!;
    if (botBox.current) b.mount(botBox.current);
    return () => b.unmount();
  }, []);
  useEffect(() => { bot.current!.setOpen(chat === 'home'); }, [chat]);
  useEffect(() => { bot.current!.render(); }, [shown]);

  /** 안내를 닫는다. AI 추천 결과(06) 안내가 끝나면 카카오톡 알림이 진짜 온 것처럼 오른쪽 아래에 뜬다 */
  const endTour = () => {
    const t = tourRef.current;
    setTour(null);
    if (t?.kind === '06') window.setTimeout(() => setKakaoToast(true), 900);
  };
  const tourNext = () => {
    const t = tourRef.current;
    if (!t) return;
    const st = TOURS[t.kind];
    if (t.i >= st.length - 1) return endTour();
    setTour({ kind: t.kind, i: t.i + 1 });
  };
  const tourPrev = () => {
    const t = tourRef.current;
    if (!t || t.i === 0) return;
    setTour({ kind: t.kind, i: t.i - 1 });
  };

  // 주소가 바뀌면: 새 그림을 준비한 뒤 한 번에 바꾸고 맨 위로
  useEffect(() => {
    const def = byCode[code];
    if (!def) return;
    if (code === '03' && consented()) { nav('/dj/03-1', { replace: true }); return; }
    let alive = true;
    if (!code.startsWith('01')) setRefDetail(false);
    setMenu(false);
    setChat((v) => (v === 'home' ? v : null));
    setBell(false);
    setKakaoToast(false);
    setKbOn(kbSaved());
    setRefH(0);
    load(def.img).then(() => {
      if (!alive) return;
      // 단계 안내 중에는 어두운 막 아래에서 바로 바꾸고, 스크롤은 안내가 맞춘다 (번쩍임 · 맨 위로 튐 방지)
      const tt = tourRef.current;
      const touring = !!tt && TOURS[tt.kind][tt.i]?.screen === code;
      if (!touring) setFade(0);
      setRefH(0);
      setShown(code);
      setView('');
      setLayer(0);
      setChecks({});
      setRadios({});
      setDrops({});
      setDropText({});
      setOpenDrop(null);
      if (!touring) window.scrollTo(0, 0);
      setReadyCode(code);
      // 정책자금 찾기 · 조건 시뮬레이터는 끼워 넣은 실제 화면이 준비(높이 신호)된 뒤에 보여준다 (옛 그림이 잠깐 보였다 바뀌는 번쩍임 방지)
      if (!touring && !LIVE.has(code)) requestAnimationFrame(() => requestAnimationFrame(() => alive && setFade(1)));
    });
    setLaunch(code === '00' && !sessionStorage.getItem(LAUNCH_SEEN) && !params.get('guide') && !params.get('notice'));
    if (params.get('guide')) { setGuide(GUIDE_FIRST_SUPPORT); setParams({}, { replace: true }); } else setGuide(null);
    if (params.get('notice')) { setBell(true); setParams({}, { replace: true }); }
    const timers: number[] = [];
    if (def.auto) timers.push(window.setTimeout(() => nav(`/dj/${def.auto![1]}`), def.auto[0]));
    // 단계 안내: 화면마다 그 화면만 안내한다 (다른 화면으로 넘어가지 않음). 이번 접속에서 처음 들어온 화면에서 한 번 자동으로 띄운다
    const tk = 'djlink.dj.tour.' + code;
    // 공고 상세(03)에서 안내를 이미 봤으면, 이용 동의 뒤 열리는 상세(03-1)에서는 안내를 다시 띄우지 않는다
    if (code === '03-1' && sessionStorage.getItem('djlink.dj.tour.03')) sessionStorage.setItem(tk, '1');
    if (code in TOURS && !sessionStorage.getItem(tk) && !(code === '03' && consented())) {
      sessionStorage.setItem(tk, '1');
      setTour({ kind: code as TourKind, i: 0 });
    } else {
      setTour(null);
      // AI 추천 결과(06)에 들어올 때마다 카카오톡 알림이 온다 (처음에는 단계 안내가 끝난 뒤에 뜬다)
      if (code === '06') timers.push(window.setTimeout(() => setKakaoToast(true), 1200));
    }
    return () => { alive = false; timers.forEach((t) => window.clearTimeout(t)); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [code]);

  // 홈 배너는 5초마다 넘어간다
  useEffect(() => {
    if (shown !== '00') return;
    const t = window.setInterval(() => setLayer((l) => (l + 1) % BANNER.imgs.length), BANNER.every);
    return () => window.clearInterval(t);
  }, [shown, layer]);

  if (code === '00-g') return <Navigate to="/dj/00?guide=1" replace />;
  if (code === '00-a') return <Navigate to="/dj/00?notice=1" replace />;
  if (ALIAS[code]) return <Navigate to={`/dj/${ALIAS[code]}`} replace />;
  if (!byCode[code]) return <Navigate to="/dj/00" replace />;

  const def = byCode[shown] ?? byCode['00'];
  const coded = /^09(-[1-4])?$/.test(def.code);
  const extra0 = coded ? {} : EXTRA[def.code] ?? {};
  // 신청 준비(12): 서비스 이용 동의 전에는 회사 정보로 미리 체크해 둘 수 없으니 모든 칸을 비워 둔다
  const extra = def.code === '12' && !consented() && extra0.checks ? { ...extra0, checks: extra0.checks.map((c) => ({ ...c, on: false })) } : extra0;
  const hv = def.code === '00' ? (view ? HOME_VIEWS[view] ?? HOME_BASE : HOME_BASE) : null;
  const kbGone = def.code === '10' && !kbOn;
  // K-뷰티론 2회차 신청: 작성중이면 이어서 작성, 접수 완료면 신청 현황
  const kb2raw = sessionStorage.getItem(KB2);
  const kb2 = kb2raw === 'review' || kb2raw === 'won' ? 'done' : kb2raw;
  const img = hv ? hv.img : kbGone ? S10_NOKB : def.img;
  // 정책자금 찾기(01) · 조건 시뮬레이터(07)는 실제로 동작하는 참고 프로토타입을 끼워 넣는다
  const live = LIVE.has(def.code);
  const H = hv ? hv.h : live && refH ? refH : coded && statusH ? statusH : kbGone ? def.h - KB10.cut : def.h;
  // 머리말 · 왼쪽 메뉴 자리에 있던 옛 클릭 영역은 쓰지 않는다 (공통 틀이 맡음)
  const hot = (live && refH || coded ? [] : hv ? [...hv.hot, ...BANNER_HOT[layer]] : kbGone
    ? def.hot.filter(([, y, , h]) => y + h / 2 < KB10.top || y + h / 2 >= KB10.top + KB10.cut).map((t): HotSpec => (t[1] >= KB10.top + KB10.cut ? [t[0], t[1] - KB10.cut, t[2], t[3], t[4], t[5]] : t))
    : def.hot).filter(([x, y, w, h]) => x + w / 2 >= CX && y + h / 2 >= CY);
  // 관심 공고 정렬: 카드 그림을 잘라 새 순서로 쌓고, 글자 · 버튼 자리도 같이 옮긴다. 번호는 새 순서로 다시 매긴다
  const fav = def.code === '10' ? (() => {
    let gone = 0;
    const cards = FAV_CARDS.filter((c) => { if (kbGone && c.kb) { gone = KB10.cut - 0.5; return false; } return true; })
      .map((c, i, a) => ({ ...c, top: gone && i >= a.findIndex((x) => x.top > KB10.top) && c.top > KB10.top ? c.top - gone : c.top }));
    // 검색어: 띄어쓰기로 나눈 말이 모두 들어 있는 공고만 남긴다 (공고명 · 기관명 · 분야)
    const words = favQ.toLowerCase().split(/\s+/).filter(Boolean);
    const shown = cards.map((c) => words.every((w) => c.q.toLowerCase().includes(w)));
    const order = cards.map((_, i) => i).filter((i) => shown[i]);
    // 마감일순: 남은 날이 적은 순 → 상시 접수 → 이미 마감된 공고
    const dkey = (c: typeof cards[number]) => (!c.en ? '8' : c.en < FAV_TODAY ? '9' + c.en : '0' + c.en);
    if (favSort === 'd') order.sort((a, b) => (dkey(cards[a]) < dkey(cards[b]) ? -1 : dkey(cards[a]) > dkey(cards[b]) ? 1 : a - b));
    if (favSort === 'r') order.sort((a, b) => (cards[b].rg > cards[a].rg ? 1 : cards[b].rg < cards[a].rg ? -1 : 0));
    if (favSort === 'v') order.sort((a, b) => cards[b].v - cards[a].v);
    const at: number[] = [], rank: number[] = [];
    let cur = cards[0].top;
    order.forEach((ci, k) => { at[ci] = cur; rank[ci] = k + 1; cur += cards[ci].h + 16; });
    const lastEnd = cards[cards.length - 1].top + cards[cards.length - 1].h + 16;
    const which = (y: number) => cards.findIndex((c) => y >= c.top - 8 && y < c.top + c.h + 8);
    const mv = (y: number, h = 0) => { const ci = which(y + h / 2); return ci < 0 ? y : y - cards[ci].top + at[ci]; };
    const hiddenAt = (y: number) => { const ci = which(y); return ci >= 0 && !shown[ci]; };
    const closed = cards.map((c) => !!c.en && c.en < FAV_TODAY);
    return { cards, at, rank, shown, closed, hiddenAt, none: order.length === 0, moved: order.length < cards.length || order.some((ci, k) => ci !== k), mv, which, end: Math.max(cur, order.length < cards.length ? lastEnd : cur) };
  })() : null;
  const hotShown = fav ? hot.filter((t) => !fav.hiddenAt(t[1] + t[3] / 2) && !(t[0] > 1100 && t[0] < 1200 && (() => { const ci = fav.which(t[1] + t[3] / 2); return ci >= 0 && fav.closed[ci]; })())).map((t): HotSpec => [t[0], fav.mv(t[1], t[3]), t[2], t[3], t[4], t[5]]) : hot;
  const sRepl = def.code === '09-5' ? { ...statsRepl(kb2raw), ...aiStampRepl(aiNow) } : {};
  const sKey = (it: TextItem) => `${it.t}@${Math.round(it.y)}`;
  const sItems = def.code === '09-5' && TEXT[imgKey(img)] ? TEXT[imgKey(img)].filter((it) => sKey(it) in sRepl) : [];
  const textItems0 = def.code === '09-5' && TEXT[imgKey(img)] ? TEXT[imgKey(img)].filter((it) => !(sKey(it) in sRepl)) : TEXT[imgKey(img)] && def.code === '12' && !consented() ? TEXT[imgKey(img)].filter((it) => !it.t.startsWith('AI 맞춤 추천에서도')) : TEXT[imgKey(img)];
  const textItems = textItems0 && fav ? TEXT[imgKey(img)].filter((it) => {
    // 원래 자리로 먼저 거른다: 검색에서 빠진 카드 · 상태와 버튼 글자(실제 신청 상태에 맞춰 따로 그림)
    const ci = fav.which(it.y + it.h / 2);
    if (ci >= 0 && !fav.shown[ci]) return false;
    if (/^마감 D-\d+$/.test(it.t)) return false; // 마감 D-day는 오늘 날짜로 다시 계산해 그린다
    if (ci >= 0 && fav.closed[ci] && it.t === '신청 시작') return false; // 마감된 공고는 [마감] 버튼으로 바꿔 그린다
    return !(ci >= 0 && (fav.cards[ci].id === 'kb' || fav.cards[ci].id === 'loan') && ['심사중', '접수 완료', '신청 현황 보기'].includes(it.t));
  }).map((it) => {
    const ci = fav.which(it.y + it.h / 2);
    if (ci >= 0 && /^\d$/.test(it.t) && it.x < 440 && it.y - fav.cards[ci].top < 40) return { ...it, t: String(fav.rank[ci]), y: fav.at[ci] + 27.4, h: 25.5, w: 11, fw: 700, c: '#ffffff', bg: '#6b4de7' };
    return ci >= 0 ? { ...it, y: fav.mv(it.y, it.h) } : it;
  }) : textItems0;
  /** 관심 공고 카드의 신청 상태: K-뷰티론 2회차는 신청 준비 · 신청 현황에서 바꾼 상태를 따라가고, 신청하지 않은 공고에는 상태를 붙이지 않는다 */
  const favState = kb2raw === 'won' ? '선정 완료' : kb2raw === 'review' ? '심사중' : kb2raw === 'done' ? '접수 완료' : kb2raw === 'draft' ? '작성중' : '';
  const favBtn = !kb2raw ? '신청 시작' : kb2raw === 'draft' ? '이어서 작성' : '신청 현황 보기';
  const setKb = (on: boolean) => {
    sessionStorage.setItem(KBS, on ? '1' : '0');
    try {
      const raw = localStorage.getItem('djb2:saved');
      const arr: string[] | null = raw ? JSON.parse(raw) : null;
      if (Array.isArray(arr)) {
        const id = 'PBLN_000000000118786';
        const next = arr.filter((x) => !/118786$/.test(x));
        if (on) next.unshift(id);
        localStorage.setItem('djb2:saved', JSON.stringify(next));
      }
    } catch { /* storage off */ }
    setKbOn(on);
    sui.run('NOTE', on ? '관심 공고에 저장했어요.' : '관심 공고에서 뺐어요.');
  };

  const onHot = ([, , , , type, dest]: HotSpec, i: number) => {
    if (type === 'KBSAVE') return setKb(!kbOn);
    // AI 추천 결과의 공고 제목 → 그 공고 상세 (K-뷰티론은 앱의 공고 상세, 나머지는 정책자금 찾기의 공고 상세)
    if (type === 'DETAIL') return openFav(dest === 'kb' ? 'kb' : '', dest);
    if (type === 'APPLY') return go(kb2raw === 'won' ? '09-4' : kb2raw === 'review' ? '09-3' : kb2 === 'done' ? '09-2' : '12');
    if (type === 'NAVIGATE') go(dest);
    else if (type === 'URL') window.open(dest, '_blank', 'noopener');
    else if (type === 'SCROLL') window.scrollTo({ top: Number(dest) * csRef.current, behavior: 'smooth' });
    else if (type === 'NOTE' || type === 'NOTICE' || type === 'DENY' || type === 'LOAD' || type === 'TOGGLE' || type === 'CONFIRM' || type === 'PROFILE') sui.run(type as UIKind, dest, `${def.code}:${i}`);
    else if (type === 'CHAT') { setBell(false); setChat((v) => { if (dest !== 'kakao' && v !== 'home') botSrc.current = 'hdr'; return dest === 'kakao' ? 'kakao' : v === 'home' ? null : 'home'; }); }
    else if (type === 'MAIN') nav('/main');
    else if (type === 'GUIDE') setGuide(GUIDE_FIRST_SUPPORT);
    else if (type === 'BELL') { setChat((v) => (v === 'home' ? null : v)); setBell((b) => !b); }
    else if (type === 'LAYER') setLayer(Number(dest));
    else if (type === 'VIEW') {
      const v = HOME_VIEWS[dest] ? dest : '';
      if (v === view) return;
      const from = hv ? { img: hv.img, h: hv.h, k: Date.now() } : null;
      load(v ? HOME_VIEWS[v].img : HOME_BASE.img).then(() => {
        // 달력 아래만 바뀌므로, 바뀌기 전 그림을 그 부분만 잠깐 위에 얹어 부드럽게 사라지게 한다 (빈 틈 · 번쩍임 없이)
        if (from) { setCalFade(from); window.setTimeout(() => setCalFade((f) => (f && f.k === from.k ? null : f)), 260); }
        setView(v);
      });
    }
  };
  // 끼워 넣은 화면: 준비 신호가 오면 그때 나타낸다. 신호가 늦으면 1.5초 뒤에는 그대로 보여준다
  useEffect(() => {
    if (!LIVE.has(shown) || fade) return;
    if (refH) { const r = requestAnimationFrame(() => requestAnimationFrame(() => setFade(1))); return () => cancelAnimationFrame(r); }
    const t = window.setTimeout(() => setFade(1), 1500);
    return () => window.clearTimeout(t);
  }, [shown, refH, fade]);
  /** 시연 상태를 모두 지우고 홈으로 (로그인과 DJ Bank 첫 팝업 본 기록은 남긴다) */
  const resetAll = () => {
    Object.keys(sessionStorage).filter((k) => k.startsWith('djlink.dj.') && k !== LAUNCH_SEEN).forEach((k) => sessionStorage.removeItem(k));
    Object.keys(localStorage).filter((k) => k.startsWith('djb2:')).forEach((k) => localStorage.removeItem(k));
    setResetAsk(false);
    setTour(null);
    setChecks({});
    setRefH(0);
    setStatusH(0);
    if (code === '00') window.scrollTo(0, 0); else nav('/dj/00');
    sui.run('NOTE', '초기 설정으로 되돌렸어요.');
  };
  const closeLaunch = () => {
    sessionStorage.setItem(LAUNCH_SEEN, '1');
    setLaunch(false);
  };

  // 챗봇 패널은 프레임 기준 크기(315×514)를 화면 배율에 맞춰 오른쪽 위에 띄운다
  const ck = Math.max(scale, 0.75);
  /** 지금 화면 폭을 프레임 좌표로 (1440보다 넓으면 머리말 오른쪽 아이콘을 오른쪽 끝에 붙인다) */
  const FW = Math.max(1440, window.innerWidth / scale);
  const DX = FW - 1440;
  /** 넓은 화면: 본문은 왼쪽 메뉴 오른쪽 빈자리 가운데에 둔다 (화면 px) */
  const OXC = (DX / 2) * scale;
  // 브라우저를 확대하면 본문만 그만큼 키운다. 본문 내용 폭(zx0~zx1)이 왼쪽 메뉴 오른쪽 빈자리에 들어가는 데까지만 커진다
  const [zx0, zx1] = def.code.startsWith('00') || def.code.startsWith('01') ? [CX, 1440] : [357, 1405];
  const avail = window.innerWidth - CX * scale;
  const cs = Math.max(scale, Math.min((window.innerWidth * zoom) / 1680, 0.9, avail / (zx1 - zx0)));
  /** 본문 프레임의 왼쪽·위쪽 자리 (화면 px). 본문 그림은 빈자리 가운데, 위쪽은 머리말 바로 아래에 맞춘다 */
  const ox = cs === scale ? OXC : CX * scale + (avail - (1440 - CX) * cs) / 2 - CX * cs;
  const oy = CY * (scale - cs);
  csRef.current = cs;
  contentScale.v = cs;
  const side = sideOf(def.code);
  const sideH = SIDE_H * scale;

  return (
    <div style={{ width: '100%', minHeight: '100vh', height: CY * scale + (H - CY + (def.code.startsWith('01') ? 84 : 0)) * cs, overflow: 'hidden', background: '#fff' }}>
      {/* 본문 (머리말 · 왼쪽 메뉴 자리를 비워 둔 프레임) */}
      <div style={{ width: 1440, height: H, position: 'relative', marginLeft: ox, marginTop: oy, transform: `scale(${cs})`, transformOrigin: '0 0' }}>
        <div style={{ position: 'absolute', left: 0, top: 0, width: 1440, height: H, opacity: fade, transition: fade ? 'opacity .18s ease-out' : 'none' }}>
        {/* 05-0 ERP 불러오는 중: 그림 대신 실제 글자로 그려 화질이 깨지지 않게 (아래 머리글·푸터 위치는 그림과 같다) */}
        {def.code === '05-0' && (
          <div style={{ position: 'absolute', left: CX, top: CY, width: 1440 - CX, height: 708, background: '#fff', zIndex: 5, fontFamily: "'Noto Sans KR', 'Apple SD Gothic Neo', sans-serif", color: '#1f2329' }}>
            <div style={{ position: 'absolute', left: 57, top: 27, fontSize: 13, lineHeight: '20px', color: '#5f6672' }}>지원사업 › 정책자금 › AI 맞춤형 추천</div>
            <div style={{ position: 'absolute', left: 57, top: 70, height: 24, display: 'flex', alignItems: 'center', fontSize: 14 }}>
              <span style={{ width: 23, height: 23, borderRadius: '50%', background: '#efecff', color: '#5b41d5', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700 }}>✓</span>
              <span style={{ marginLeft: 8, color: '#5f6672' }}>이용 동의</span>
              <span style={{ width: 35, height: 1, background: '#e3e5e9', margin: '0 10px' }} />
              <span style={{ width: 23, height: 23, borderRadius: '50%', background: '#5b41d5', color: '#fff', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 700 }}>2</span>
              <span style={{ marginLeft: 8, color: '#5b41d5', fontWeight: 700 }}>기업 정보 선택</span>
              <span style={{ width: 35, height: 1, background: '#e3e5e9', margin: '0 10px' }} />
              <span style={{ width: 23, height: 23, boxSizing: 'border-box', borderRadius: '50%', border: '1px solid #d9dce1', color: '#5f6672', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 13 }}>3</span>
              <span style={{ marginLeft: 8, color: '#5f6672' }}>AI 추천 결과</span>
            </div>
            <div style={{ position: 'absolute', left: 57, top: 117, width: 964, height: 558, boxSizing: 'border-box', border: '1px solid #e5e7eb', borderRadius: 12, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 30 }}>
              <div className="djl-spin" style={{ width: 55, height: 55, boxSizing: 'border-box', borderRadius: '50%', border: '4.5px solid #ece9ff', borderTopColor: '#5b41d5', borderRightColor: '#5b41d5', borderBottomColor: '#5b41d5' }} />
              <p style={{ margin: 0, fontSize: 24, fontWeight: 700, lineHeight: 1.4, letterSpacing: '-0.01em' }}>ERP에서 정보를 가져오는 중이에요</p>
            </div>
          </div>
        )}
        {coded && <AppStatus code={def.code} go={go} note={(m) => sui.run('NOTE', m)} notice={(k) => sui.run('NOTICE', k)} onHeight={setStatusH} openRef={(h) => { setRefStart(h); nav('/dj/01'); }} />}
        {!(live && refH) && !coded && <img src={img} alt={def.title} draggable={false} decoding="sync" style={{ position: 'absolute', left: CX, top: CY, display: 'block', width: 1440 - CX, height: (live ? def.h : H) - CY }} />}
        {/* 신청 현황 통계: K-뷰티론 2회차 상태에 맞춰 숫자 · 문구를 바꿔 그린다 */}
        {def.code === '09-5' && kb2raw === 'won' && (
          // 2026 막대: 정책자금 7,000만 + 2회차 1억 3,200만, 보조금 1,500만 (1억 = 60.6px)
          <div style={{ position: 'absolute', left: 884, top: 932, width: 64, height: 157, zIndex: 5, pointerEvents: 'none' }}>
            <div style={{ position: 'absolute', left: -8, top: 0, width: 80, textAlign: 'center', fontSize: 15, fontWeight: 700, lineHeight: '22px', color: '#131517', background: '#fff' }}>2억 1,700만</div>
            <div style={{ position: 'absolute', left: 0, top: 25.5, width: 64, height: 9.1, background: '#694ee6', borderRadius: '4px 4px 0 0' }} />
            <div style={{ position: 'absolute', left: 0, top: 34.6, width: 64, height: 122.4, background: '#2e5ce9' }} />
          </div>
        )}
        {sItems.map((it) => {
          const v = sRepl[sKey(it)];
          if (!v) return null; // 막대가 새로 덮는 자리
          const [a, b] = v.split('|');
          const fg = (it as TextItem & { c2?: string }).c2 || it.c || '#1d1e1f', bg = (it as TextItem & { bg2?: string }).bg2 || it.bg || '#fff';
          return (
            <div key={sKey(it)} style={{ position: 'absolute', left: it.x - 2, top: it.y, minWidth: it.w + 6, height: it.h, zIndex: 5, background: bg, color: fg, fontSize: it.fs, fontWeight: (it.fw ?? 400) as number, lineHeight: `${it.h}px`, whiteSpace: 'nowrap', paddingLeft: 2, paddingRight: 4, boxSizing: 'border-box', fontFamily: "'Noto Sans KR', 'Apple SD Gothic Neo', sans-serif", userSelect: 'text' }}>
              {a}{b && <span style={{ marginLeft: 8, fontSize: 13, fontWeight: 400, color: '#6b6e6f' }}>{b}</span>}
            </div>
          );
        })}
        {def.code === '09-5' && (
          // AI 핵심 요약 기준 시각 옆: 언제 다시 만드는지 알려 준다
          <div title="펀드핏 AI가 매일 오전 9시에 신청 이력과 ERP 자료를 다시 읽고 요약을 새로 만들어요" style={{ position: 'absolute', left: 660, top: 359.9, height: 17.2, lineHeight: '17.2px', zIndex: 5, fontSize: 11.5, color: '#7b7f8a', whiteSpace: 'nowrap', fontFamily: "'Noto Sans KR', 'Apple SD Gothic Neo', sans-serif", display: 'flex', alignItems: 'center', gap: 4 }}>
            <svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true"><path d="M13 8a5 5 0 1 1-1.46-3.54M13 3v2.5h-2.5" fill="none" stroke="#8b8f99" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
            매일 오전 9시 자동 갱신
          </div>
        )}
        {def.code === '12' && !consented() && (
          // 동의 전에는 AI 맞춤 추천 결과가 없으니 '우리 회사에 맞는 공고로 나왔어요' 문구를 감춘다
          <div style={{ position: 'absolute', left: 620, top: 489, width: 330, height: 24, zIndex: 5, background: '#fff', pointerEvents: 'none' }} />
        )}
        {fav?.moved && (
          <>
            <div style={{ position: 'absolute', left: CX, top: fav.cards[0].top - 4, width: 1440 - CX, height: fav.end - fav.cards[0].top, zIndex: 1, background: '#fff' }} />
            {fav.none && (
              <div style={{ position: 'absolute', left: 381, top: fav.cards[0].top, width: 1000, height: 120, zIndex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid #e8e9ec', borderRadius: 12, boxSizing: 'border-box', fontSize: 15, color: '#6b7280', background: '#fff' }}>
                ‘{favQ}’에 맞는 관심 공고가 없어요. 다른 말로 찾아보세요.
              </div>
            )}
            {fav.cards.map((c, i) => fav.shown[i] && (
              <div key={`fav${i}`} style={{ position: 'absolute', left: CX, top: fav.at[i] - 3, width: 1440 - CX, height: c.h + 6, overflow: 'hidden', zIndex: 1 }}>
                <img src={img} alt="" draggable={false} style={{ position: 'absolute', left: 0, top: -(c.top - 3 - CY), width: 1440 - CX, height: H - CY, maxWidth: 'none' }} />
              </div>
            ))}
          </>
        )}
        {!(live && refH) && !coded && textItems && <TextLayer key={imgKey(img)} items={textItems} />}
        {fav && fav.cards.map((c, i) => {
          if (!fav.shown[i]) return null;
          const dy = fav.at[i] - c.top;
          return (
            <div key={`ti${c.id}`}>
              {/* 북마크는 관심 공고 목록에서는 보이지 않게 (저장 · 빼기는 공고 상세에서) */}
              <div style={{ position: 'absolute', left: 1080, top: c.top + 17 + dy, width: 52, height: 52, zIndex: 6, background: '#fff', pointerEvents: 'none' }} />
              {c.badge && (() => {
                // 마감 배지: 공고 마감일과 오늘로 계산 (지나면 '마감', 7일 안이면 주황, 그 밖은 회색)
                const d = Math.round((Date.parse(c.en) - Date.parse(FAV_TODAY)) / 864e5);
                const t = d < 0 ? '마감' : d === 0 ? '오늘 마감' : `마감 D-${d}`;
                const hot = d >= 0 && d <= 7;
                return (
                  <div style={{ position: 'absolute', left: c.badge[0] - 9, top: c.badge[1] - 4 + dy, width: 82, height: 26, zIndex: 6, background: '#fff', pointerEvents: 'none' }}>
                    <span style={{ position: 'absolute', left: 2, top: 2, height: 22, lineHeight: '22px', padding: '0 7px', borderRadius: 4, background: hot ? '#fff4e6' : '#f2f3f7', color: hot ? '#844a10' : '#6b7280', fontSize: 12, fontWeight: 700, whiteSpace: 'nowrap', userSelect: 'text' }}>{t}</span>
                  </div>
                );
              })()}
              {fav.closed[i] && (
                <>
                  {/* 마감된 공고: 신청 버튼 대신 눌리지 않는 [마감] */}
                  <div aria-disabled="true" title="접수가 끝난 공고예요" style={{ position: 'absolute', left: 1146, top: c.top + 141 + dy, width: 210, height: 42, zIndex: 6, borderRadius: 8, background: '#e9ebef', color: '#9aa1ab', fontSize: 14, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 0 0 1px #fff', cursor: 'not-allowed' }}>마감</div>
                </>
              )}
              {/* 공고 제목: 누르면 그 공고 상세로 */}
              {c.title.map(([oy, w, h], k) => (
                <div key={k} role="link" aria-label={`${c.id === 'kb' ? 'K-뷰티론' : ''} 공고 상세 보기`} className="djl-fav-title" onClick={() => openFav(c.id, c.p)}
                  style={{ position: 'absolute', left: 468, top: c.top + oy + dy - 2, width: w + 4, height: h + 2, zIndex: 6, cursor: 'pointer' }} />
              ))}
            </div>
          );
        })}
        {fav && fav.cards.map((c, i) => {
          if ((c.id !== 'kb' && c.id !== 'loan') || !fav.shown[i]) return null;
          const dy = fav.at[i] - c.top;
          const bx = c.id === 'kb' ? 657 : 708, state = c.id === 'kb' ? favState : '', btn = c.id === 'kb' ? favBtn : '신청 시작';
          return (
            <div key={`st${c.id}`} style={{ pointerEvents: 'none' }}>
              <div style={{ position: 'absolute', left: bx - 2, top: c.top + 29 + dy, width: 70, height: 27, zIndex: 6, background: '#fff' }}>
                {state && <span style={{ position: 'absolute', left: 2, top: 2.5, height: 22.5, padding: '0 9px', borderRadius: 6, background: '#f2f3f7', color: '#393e47', fontSize: 12, fontWeight: 700, lineHeight: '22.5px', whiteSpace: 'nowrap', userSelect: 'text' }}>{state}</span>}
              </div>
              <div style={{ position: 'absolute', left: 1146, top: c.top + 141 + dy, width: 210, height: 42, zIndex: 6, borderRadius: 8, background: '#6b4de7', color: '#fff', fontSize: 14, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 0 0 1px #fff' }}>{btn}</div>
            </div>
          );
        })}
        {fav && (
          // 관심 공고 검색: 입력하는 대로 카드를 거른다
          <input value={favQ} onChange={(e) => setFavQ(e.target.value)} aria-label="관심 공고 검색 (공고명이나 기관명)" spellCheck={false}
            onKeyDown={(e) => { if (e.key === 'Escape') setFavQ(''); }}
            style={{ position: 'absolute', left: 986, top: 266, width: 250, height: 32, zIndex: 6, border: 'none', outline: 'none', boxSizing: 'border-box', padding: '0 10px 0 4px', borderRadius: 6, fontSize: 13, color: '#1f2329', fontFamily: 'inherit', background: favQ ? '#f4f6fa' : 'transparent' }} />
        )}
        {fav && (
          <div style={{ position: 'absolute', left: FAV_BTN[0], top: FAV_BTN[1], width: FAV_BTN[2], zIndex: 8 }}>
            <div role="button" aria-haspopup="listbox" aria-expanded={favOpen} onClick={() => setFavOpen((o) => !o)} style={{ height: FAV_BTN[3], boxSizing: 'border-box', border: '1px solid #e3e4e6', borderRadius: 8, background: '#fff', boxShadow: '0 0 0 2px #fff', display: 'flex', alignItems: 'center', gap: 6, padding: '0 12px 0 16px', fontSize: 14, color: '#232323', cursor: 'pointer', whiteSpace: 'nowrap' }}>
              <svg width="12" height="13" viewBox="0 0 12 13" aria-hidden="true"><path d="M3.5 1.5v10M1 4l2.5-2.5L6 4M8.5 11.5v-10M6 9l2.5 2.5L11 9" fill="none" stroke="#445d99" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" /></svg>
              <span style={{ flex: 1 }}>{FAV_SORTS.find((x) => x[0] === favSort)![1]}</span>
              <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true" style={{ transform: favOpen ? 'rotate(180deg)' : undefined }}><path d="M1.5 3.5 5 7l3.5-3.5" fill="none" stroke="#555" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </div>
            {favOpen && (
              <div role="listbox" aria-label="정렬" style={{ marginTop: 4, background: '#fff', border: '1px solid #dfe2e8', borderRadius: 8, boxShadow: '0 8px 24px rgba(0,0,0,0.12)', padding: 4 }}>
                {FAV_SORTS.map(([k, label]) => (
                  <div key={k} role="option" aria-selected={favSort === k} onClick={() => { setFavSort(k); setFavOpen(false); }} style={{ padding: '8px 12px', fontSize: 14, borderRadius: 6, cursor: 'pointer', whiteSpace: 'nowrap', color: favSort === k ? '#2f5bea' : '#1f2329', fontWeight: favSort === k ? 700 : 400, background: favSort === k ? '#eef2ff' : undefined }}>{label}</div>
                ))}
              </div>
            )}
          </div>
        )}
        {def.code === '05' && <CompanyEdit on={[0, 1, 2, 3, 4, 5].map((k) => checks[k] ?? !!extra.checks?.[k]?.on)} />}
        {def.code === '13' && <FundRec img={img} imgH={H - CY} kbDone={kb2 === 'done'} go={go} />}
        {def.code === '13' && <FundPlan note={(m) => sui.run('NOTE', m)} kbWon={kb2raw === 'won'} kbApplied={kb2raw === 'done' || kb2raw === 'review'} />}
        {def.code === '13-2' && kb2raw === 'won' && <FundAfter img={img} imgH={H - CY} notice={(k) => sui.run('NOTICE', k)} note={(m) => sui.run('NOTE', m)} />}
        {def.code === '13-2' && kb2raw !== 'won' && <AfterPick />}
        {def.code === '13-2' && <AfterExec won={kb2raw === 'won'} notice={(k) => sui.run('NOTICE', k)} note={(m) => sui.run('NOTE', m)} go={go} />}
        {def.code === '13-2' && <AfterDoc note={(m) => sui.run('NOTE', m)} />}
        {def.code === '13-1' && <FundTx img={img} imgH={H - CY} note={(m) => sui.run('NOTE', m)} notice={(k) => sui.run('NOTICE', k)} kbWon={kb2raw === 'won'} />}
        {live && (
          <div style={{ position: 'absolute', left: CX, top: CY, width: 1440 - CX, height: (refH || def.h) - CY, overflow: 'hidden', zIndex: 3, opacity: refH ? 1 : 0 }}>
            <iframe ref={refFrame} key={def.code + refStart} title={def.title} src={def.code === '07' ? `${POLICY_SRC}#sim` : `${POLICY_SRC}${refStart}`} scrolling="no" style={{ position: 'absolute', left: -CX, top: -CY, width: 1440, height: refH || def.h, border: 0, display: 'block' }} />
          </div>
        )}
        {/* K-뷰티론 관심 공고: 저장 안 된 모습 (그림의 '저장됨' 단추를 덮는다) */}
        {!kbOn && (def.code === '03' || def.code === '03-1') && (
          <div style={{ position: 'absolute', left: 381, top: 317, width: 160, height: 44, zIndex: 5, boxSizing: 'border-box', borderRadius: 10, background: '#fff', border: '1.5px solid #2e5cea', color: '#2e5cea', fontSize: 15, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, pointerEvents: 'none', boxShadow: '0 0 0 3px #fff' }}>
            <svg width="12" height="15" viewBox="0 0 12 15"><path d="M1.2 1.2h9.6v12.2L6 10.3l-4.8 3.1z" fill="none" stroke="#2e5cea" strokeWidth="1.8" strokeLinejoin="round" /></svg>관심 공고 저장
          </div>
        )}
        {!kbOn && def.code === '06' && (
          <div style={{ position: 'absolute', left: 1226, top: 622, width: 132, height: 36, zIndex: 5, boxSizing: 'border-box', borderRadius: 8, background: '#fff', border: '1px solid #d0d5dd', color: '#374151', fontSize: 15, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', pointerEvents: 'none', boxShadow: '0 0 0 3px #fff' }}>관심 공고 저장</div>
        )}
        {(def.code === '03' || def.code === '03-1') && <NoticePdf key={def.code} code={def.code} />}
        {kb2 && (def.code === '03' || def.code === '03-1') && (
          <div style={{ position: 'absolute', left: 551, top: 317, width: 119, height: 44, zIndex: 5, boxSizing: 'border-box', borderRadius: 10, background: kb2 === 'done' ? '#fff' : '#2e5cea', border: kb2 === 'done' ? '1.5px solid #2e5cea' : 0, color: kb2 === 'done' ? '#2e5cea' : '#fff', fontSize: 14.5, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', pointerEvents: 'none', boxShadow: '0 0 0 3px #fff', letterSpacing: -0.3 }}>{kb2 === 'done' ? '신청 현황 보기' : '이어서 작성하기'}</div>
        )}
        {kb2 && def.code === '06' && (
          <div style={{ position: 'absolute', left: 1226, top: 666, width: 132, height: 36, zIndex: 5, boxSizing: 'border-box', borderRadius: 8, background: kb2 === 'done' ? '#fff' : '#2e5cea', border: kb2 === 'done' ? '1px solid #2e5cea' : 0, color: kb2 === 'done' ? '#2e5cea' : '#fff', fontSize: 15, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', pointerEvents: 'none', boxShadow: '0 0 0 3px #fff' }}>{kb2raw === 'won' ? '선정 완료' : kb2raw === 'review' ? '심사중' : kb2 === 'done' ? '접수 완료' : '이어서 작성'}</div>
        )}
        {kbGone && (
          <>
            <div style={{ position: 'absolute', left: 510, top: 184, width: 11, height: 20, zIndex: 5, background: '#f1effd', color: '#584b9f', fontSize: 15, fontWeight: 700, lineHeight: '20px', textAlign: 'center', pointerEvents: 'none' }}>4</div>
            <div style={{ position: 'absolute', left: 423.5, top: 271, width: 10, height: 21, zIndex: 5, background: '#202329', color: '#fff', fontSize: 15, fontWeight: 700, lineHeight: '21px', textAlign: 'center', pointerEvents: 'none' }}>4</div>
          </>
        )}
        {hv && calFade && (
          <div key={calFade.k} style={{ position: 'absolute', left: CX, top: CAL_TOP, width: 1440 - CX, height: Math.max(calFade.h, H) - CAL_TOP, overflow: 'hidden', zIndex: 4, pointerEvents: 'none', background: calFade.h < H ? undefined : '#fff', animation: 'djl-calfade .24s ease-out forwards' }}>
            <img src={calFade.img} alt="" draggable={false} decoding="sync" style={{ position: 'absolute', left: 0, top: -(CAL_TOP - CY), width: 1440 - CX, height: calFade.h - CY, maxWidth: 'none' }} />
          </div>
        )}
        {hv && layer > 0 && (
          <img src={BANNER.imgs[layer]} alt="" draggable={false} style={{ position: 'absolute', left: BANNER.rect[0], top: BANNER.rect[1], width: BANNER.rect[2], height: BANNER.rect[3], zIndex: 2 }} />
        )}
        {hotShown.map((h, i) => (
          <Spot key={`${def.code}${view}${layer}-${i}`} s={[h[0], h[1], h[2], h[3]]} onClick={() => onHot(h, i)} link={h[4] === 'DETAIL'} />
        ))}
        {/* 체크박스 · 라디오 · 선택 상자 · 입력칸: 누르면 실제처럼 바뀐다 */}
        {!(live && refH) && extra.checks?.map((c, i) => {
          const on = checks[i] ?? c.on;
          return (
            <div key={`c${i}`}>
              {c.chip ? <Chip c={c} on={on} /> : (c.draw ? on : on !== c.on) && <Mark box={c.box} on={on} color={c.color} round={c.round} />}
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
        {!(live && refH) && extra.drops?.map((d, i) => (
          <div key={`d${i}`}>
            {drops[i] && !(d.custom && drops[i] === d.custom.label) && (
              <div style={{ position: 'absolute', left: d.value[0], top: d.value[1], width: d.value[2], height: d.value[3], zIndex: 6, background: '#fff', fontSize: d.size ?? 14, color: '#1f2329', display: 'flex', alignItems: 'center', whiteSpace: 'nowrap', overflow: 'hidden', pointerEvents: 'none' }}>{drops[i]}</div>
            )}
            {d.custom && drops[i] === d.custom.label && (
              <div style={{ position: 'absolute', left: d.value[0], top: d.value[1], width: d.value[2], height: d.value[3], zIndex: 7, background: '#fff', display: 'flex', alignItems: 'center', gap: 6, fontSize: d.size ?? 14, color: '#1f2329' }}>
                <input
                  autoFocus
                  inputMode="numeric"
                  aria-label="필요한 금액 직접 입력 (만 원)"
                  placeholder={d.custom.placeholder}
                  value={dropText[i] ?? ''}
                  onChange={(e) => { const n = e.target.value.replace(/[^0-9]/g, '').replace(/^0+/, '').slice(0, 9); setDropText((m) => ({ ...m, [i]: n ? Number(n).toLocaleString('ko-KR') : '' })); }}
                  size={8} style={{ flex: '0 1 auto', width: 110, minWidth: 0, height: '100%', border: 'none', outline: 'none', background: 'transparent', padding: 0, fontSize: 'inherit', color: 'inherit', fontFamily: 'inherit' }}
                />
                <span style={{ flex: 'none' }}>{d.custom.unit}</span>
              </div>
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
        {!(live && refH) && extra.fields?.map((f, i) => (
          <input
            key={`f${i}`}
            onKeyDown={(e) => { if (e.key === 'Enter' && f.enter) sui.run('LOAD', ''); }}
            onFocus={(e) => (e.currentTarget.style.background = '#fff')}
            onBlur={(e) => { if (!e.currentTarget.value) e.currentTarget.style.background = 'transparent'; }}
            style={{ position: 'absolute', left: f.hit[0], top: f.hit[1], width: f.hit[2], height: f.hit[3], zIndex: 6, border: 'none', outline: 'none', background: 'transparent', padding: '0 10px', fontSize: f.size ?? 14, color: '#1f2329', borderRadius: 6, fontFamily: 'inherit' }}
          />
        ))}
        {/* 12 신청 준비: 진행률은 체크한 만큼 바뀐다 */}
        {def.code === '12' && (() => {
          const n = extra.checks?.length ?? 9;
          const done = (extra.checks ?? []).filter((c, k) => checks[k] ?? c.on).length;
          const pct = Math.round((done / n) * 100);
          return (
            <div style={{ position: 'absolute', left: 381, top: 317, width: 1000, height: 90, zIndex: 6, background: '#f4f6fa', borderRadius: 16, pointerEvents: 'none' }}>
              <div style={{ position: 'absolute', left: 24, top: 20, fontSize: 18, fontWeight: 700, color: '#1f2329', lineHeight: '28px' }}>신청 준비 {pct}%</div>
              <div style={{ position: 'absolute', right: 24, top: 21, fontSize: 15, color: '#6b7280', lineHeight: '26px' }}>{done} / {n} 완료</div>
              <div style={{ position: 'absolute', left: 24, right: 24, top: 58, height: 8, borderRadius: 4, background: '#e5e7eb', overflow: 'hidden' }}>
                <div style={{ width: `${pct}%`, height: '100%', background: '#2f5bea', borderRadius: 4, transition: 'width .3s ease' }} />
              </div>
            </div>
          );
        })()}
        {tour && readyCode === def.code && TOURS[tour.kind][tour.i].screen === def.code && (
          <TourLayer kind={tour.kind} step={tour.i} scale={cs} oy={oy} head={130 * scale} ck={ck} frameH={H} onPrev={tourPrev} onNext={tourNext} onEnd={endTour} />
        )}
        </div>
      </div>
      {/* 안내 중 화면을 넘기는 사이에도 막을 걷지 않는다 */}
      {tour && !(readyCode === def.code && TOURS[tour.kind][tour.i].screen === def.code) && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 52, background: 'rgba(31,36,48,.55)', pointerEvents: 'none' }} />
      )}
      {/* 안내 중에는 머리말 · 왼쪽 메뉴도 어둡게 */}
      {tour && readyCode === def.code && TOURS[tour.kind][tour.i].screen === def.code && (
        <>
          <div style={{ position: 'fixed', left: 0, top: 0, right: 0, height: CY * scale, zIndex: 52, background: 'rgba(31,36,48,.55)', pointerEvents: 'none' }} />
          <div style={{ position: 'fixed', left: 0, top: CY * scale, bottom: 0, width: CX * scale, zIndex: 52, background: 'rgba(31,36,48,.55)', pointerEvents: 'none' }} />
        </>
      )}

      {/* WEHAGO 머리말 (모든 화면 공통, 위에 고정) */}
      <div style={{ position: 'fixed', left: 0, top: 0, width: FW, height: CY, transform: `scale(${scale})`, transformOrigin: '0 0', zIndex: 50 }}>
        {/* 왼쪽(로고) · 가운데(빈 띠, 늘림) · 오른쪽(아이콘 · 프로필, 오른쪽 끝에 붙임) */}
        <div style={{ position: 'absolute', left: 0, top: 0, width: 900, height: CY, overflow: 'hidden' }}>
          <img src={TOP} alt="WEHAGO" draggable={false} style={{ display: 'block', width: 1440, maxWidth: 'none', height: CY }} />
          {TEXT.top && <TextLayer items={TEXT.top.filter((t) => t.x < 900)} />}
        </div>
        {DX > 0 && (
          <div style={{ position: 'absolute', left: 900, top: 0, width: DX + 2, height: CY, background: '#fff', boxSizing: 'border-box', borderBottom: '1px solid #ebebed' }}>
            <div style={{ position: 'absolute', left: 0, right: 0, top: 63, height: 1, background: '#ebebed' }} />
          </div>
        )}
        <div style={{ position: 'absolute', left: DX, top: 0, width: 1440, height: CY, clipPath: 'inset(0 0 0 900px)' }}>
          <img src={TOP} alt="" draggable={false} style={{ display: 'block', width: 1440, height: CY }} />
          {TEXT.top && <TextLayer items={TEXT.top.filter((t) => t.x >= 900)} />}
          {(bellRead) && <div style={{ position: 'absolute', left: 1082, top: 12, width: 18, height: 18, borderRadius: '50%', background: '#fff' }} />}
          {/* 머리말 챗봇 버튼은 어느 화면에서나 WEHAGO AI WE봇 */}
          {(
            <div style={{ position: 'absolute', left: 1222, top: 9, width: 46, height: 46, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', pointerEvents: 'none' }}>
              <img src={WE_HDR} alt="AI WE봇" style={{ width: 38, height: 38 }} />
            </div>
          )}
          {TOP_HOT.map((h, i) => h[0] >= 900 && <Spot key={`t${i}`} s={[h[0], h[1], h[2], h[3]]} onClick={() => onHot(h, i)} />)}
        </div>
        {TOP_HOT.map((h, i) => h[0] < 900 && <Spot key={`l${i}`} s={[h[0], h[1], h[2], h[3]]} onClick={() => onHot(h, i)} />)}
      </div>
      {/* 왼쪽 메뉴 (모든 화면 공통, 왼쪽에 고정) */}
      <div style={{ position: 'fixed', left: 0, top: Math.round(CY * scale * (window.devicePixelRatio || 1)) / (window.devicePixelRatio || 1), bottom: 0, width: CX * scale, zIndex: 49, overflowY: 'auto', overflowX: 'hidden', background: `linear-gradient(to right, ${RAIL} 0 ${58 * scale}px, #fff ${58 * scale}px)`, borderRight: '1px solid #ededf2', boxSizing: 'border-box' }}>
        <div style={{ position: 'relative', width: CX * scale, height: sideH }}>
          <div style={{ position: 'absolute', left: 0, top: 0, width: CX, height: SIDE_H, transform: `scale(${scale})`, transformOrigin: '0 0' }}>
            <img src={SIDE_IMG[side]} alt="DJ Bank 메뉴" draggable={false} style={{ display: 'block', width: CX, height: SIDE_H }} />
            {TEXT[`side_${side}`] && <TextLayer items={TEXT[`side_${side}`]} />}
            {SIDE_HOT.map((h, i) => <Spot key={`s${i}`} s={[h[0], h[1], h[2], h[3]]} onClick={() => onHot(h, i)} />)}
            {/* 관심 공고 아래: 시연을 처음 상태로 되돌린다 (작은 글씨) */}
            <div role="button" onClick={() => setResetAsk(true)} title="동의 · 신청 진행 상황을 처음 상태로 되돌려요"
              style={{ position: 'absolute', left: 82, top: 812, height: 24, display: 'flex', alignItems: 'center', gap: 5, cursor: 'pointer', fontFamily: "'Noto Sans KR', sans-serif", fontSize: 12.5, color: '#8b93a1' }}
              onMouseEnter={(e) => { e.currentTarget.style.textDecoration = 'underline'; }} onMouseLeave={(e) => { e.currentTarget.style.textDecoration = 'none'; }}>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7" /><path d="M3 4v5h5" /></svg>
              초기 설정으로 초기화
            </div>
          </div>
        </div>
      </div>

      {/* 알림 창 */}
      {bell && (
        <>
          <div onClick={() => setBell(false)} style={{ position: 'fixed', inset: 0, zIndex: 55 }} />
          <div style={{ position: 'fixed', left: DX * scale, top: 0, width: 1440, height: 0, transform: `scale(${scale})`, transformOrigin: '0 0', zIndex: 56 }}>
            <NoticePanel onClose={() => setBell(false)} go={go} toast={(m) => sui.run('NOTE', m)} read={bellRead} setRead={setBellRead} />
          </div>
        </>
      )}

      {/* 홈: DJ Bank에 처음 들어올 때 안내 팝업 (실제 DJ Bank 출시 팝업 형식) */}
      {launch && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 900, background: 'rgba(0,0,0,0.45)', display: 'flex', alignItems: 'center', justifyContent: 'center' }} onClick={(e) => { if (e.target === e.currentTarget) closeLaunch(); }}>
          <div style={{ width: 960 * Math.min(scale, (window.innerHeight - 40) / 660), height: 660 * Math.min(scale, (window.innerHeight - 40) / 660) }}>
            <div style={{ transform: `scale(${Math.min(scale, (window.innerHeight - 40) / 660)})`, transformOrigin: '0 0' }}>
              <DjEntryPopup onClose={closeLaunch} onRecommend={() => { closeLaunch(); go('04'); }} onGuide={() => { closeLaunch(); setGuide(GUIDE_FIRST_SUPPORT); }} />
            </div>
          </div>
        </div>
      )}
      {/* 정책자금 찾기: AI 맞춤 추천 바는 화면 아래에 늘 떠 있다 (참고 프로토타입 aidock) */}
      {def.code.startsWith('01') && (
        <div style={{ position: 'fixed', left: ox, bottom: 0, width: 1440, height: 0, transform: `scale(${cs})`, transformOrigin: '0 100%', zIndex: 45, pointerEvents: 'none' }}>
          <section className="djl-aidock" aria-label="AI 맞춤 추천" style={{ position: 'absolute', left: 381, bottom: 16, width: 1000, boxSizing: 'border-box', pointerEvents: 'auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, borderRadius: 999, padding: '10px 10px 10px 26px', background: '#fff', border: '1px solid #e5e7eb', boxShadow: '0 8px 24px rgba(17,24,39,.12)' }}>
            <p style={{ margin: 0, fontSize: 15, lineHeight: 1.5, color: '#1f2329' }}><em style={{ fontStyle: 'normal', fontWeight: 700, color: '#2f5bea' }}>945개</em>의 정책자금 · 보조금 공고를 지금 확인해 보세요!</p>
            <a href="#/dj/04" onClick={(e) => { e.preventDefault(); go('04'); }} style={{ background: '#2f5bea', color: '#fff', borderRadius: 999, minHeight: 44, padding: '0 20px 0 8px', fontWeight: 700, fontSize: 14, textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: 8, whiteSpace: 'nowrap' }}>
              <span aria-hidden="true" style={{ width: 28, height: 28, borderRadius: '50%', background: 'rgba(255,255,255,.22)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
                <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l2.6 7.4L22 12l-7.4 2.6L12 22l-2.6-7.4L2 12l7.4-2.6z" /></svg>
              </span>
              AI 맞춤형 정책자금 추천받기
            </a>
          </section>
        </div>
      )}
      {/* DJ Bank AI 챗봇 (머리말 챗봇 버튼 · 공고 상세 오른쪽 아래 아이콘) */}
      <div ref={botBox} style={{ position: 'fixed', right: 12, top: 72 * scale, width: 420, height: (window.innerHeight - 80 * scale) / ck, maxHeight: 760, transform: `scale(${ck})`, transformOrigin: 'top right', zIndex: 60, display: chat === 'home' ? 'block' : 'none' }} />
      {(def.code === '03' || def.code === '03-1' || (def.code.startsWith('01') && refDetail)) && chat !== 'home' && (
        <div role="button" aria-label="DJ Bank AI 챗봇 열기" onClick={() => { botSrc.current = 'fab'; if (tourRef.current) setTour(null); setBell(false); setChat('home'); }}
          style={{ position: 'fixed', right: 28 * ck, bottom: (def.code.startsWith('01') ? 96 * cs : 0) + 28 * ck, width: 96 * ck, height: 96 * ck, borderRadius: '50%', background: 'linear-gradient(140deg,#e9f0ff,#f1ebff)', border: '1px solid #dfe5f5', boxShadow: '0 8px 24px rgba(47,91,234,.28)', cursor: 'pointer', zIndex: 58, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          dangerouslySetInnerHTML={{ __html: BOT_FACE('wbfab').replace('<svg', `<svg width="${78 * ck}" height="${78 * ck}"`) }} />
      )}

      {/* 07 조건 시뮬레이터: 카카오톡 알림 → 채팅창 */}
      {kakaoToast && chat !== 'kakao' && code !== '05' && (
        <Floating className="djl-kakao-in" src={OVERLAY.kakaoToast} w={360} h={152} k={ck} style={{ right: 16, bottom: 16, boxShadow: '0 6px 20px rgba(0,0,0,0.18)' }} spots={[
          [0, 40, 320, 112, () => { setKakaoToast(false); setChat('kakao'); }],
          [320, 4, 40, 34, () => setKakaoToast(false)],
        ]} />
      )}
      {chat === 'kakao' && (
        <KakaoChat k={ck} onClose={() => setChat(null)} onDetail={() => { window.open(`${window.location.pathname}#/dj/${consented() ? '03-1' : '03'}`, '_blank'); }} />
      )}

      {resetAsk && (
        <div onClick={(e) => { if (e.target === e.currentTarget) setResetAsk(false); }} style={{ position: 'fixed', inset: 0, zIndex: 950, background: 'rgba(17,24,39,.45)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ width: 420, background: '#fff', borderRadius: 16, padding: '26px 24px 20px', boxShadow: '0 12px 32px rgba(0,0,0,.2)', fontFamily: "'Noto Sans KR', sans-serif", transform: `scale(${Math.max(scale, 0.8)})` }}>
            <div style={{ fontSize: 17, fontWeight: 700, color: '#1f2329' }}>초기 설정으로 되돌릴까요?</div>
            <p style={{ margin: '10px 0 20px', fontSize: 14, lineHeight: 1.6, color: '#4b5563' }}>AI 추천 동의, 신청 현황의 진행 상황, 정책자금 찾기 검색 조건이 처음 상태로 돌아가요. 회사 정보는 (주)탐라코스랩 기본값으로 다시 채워져요.</p>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
              <button type="button" onClick={() => setResetAsk(false)} style={{ height: 38, padding: '0 16px', border: '1px solid #dfe2e8', borderRadius: 8, background: '#fff', fontSize: 14, cursor: 'pointer', fontFamily: 'inherit' }}>취소</button>
              <button type="button" onClick={resetAll} style={{ height: 38, padding: '0 16px', border: 0, borderRadius: 8, background: '#2f5bea', color: '#fff', fontSize: 14, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' }}>초기화</button>
            </div>
          </div>
        </div>
      )}
      <style>{'@keyframes djlSpin{to{transform:rotate(360deg)}}.djl-spin{animation:djlSpin .9s linear infinite}@keyframes djlKakao{from{transform:translateY(24px);opacity:0}to{transform:none;opacity:1}}.djl-kakao-in{animation:djlKakao .35s ease-out}'}</style>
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
