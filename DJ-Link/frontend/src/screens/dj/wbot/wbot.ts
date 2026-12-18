/**
 * DJ Bank AI 챗봇 (피그마 12/08 수정본 · 참고 프로토타입 챗봇을 옮긴 것)
 * 홈(공지 · 인사 · 입력 · TOP 5 · 주제) / 상담(질문 → 1.5초 뒤 답변, 출처) / 설정.
 * 공고 상세(03 · 03-1)에서 열면 "이 공고 추천 질문"이 함께 나온다.
 */
import { GI } from './gi';
import { companyLines } from '../CompanyEdit';
import WE_CHAR from '../../../assets/dj/we/char.webp';
import WE_T0 from '../../../assets/dj/we/t0.webp';
import WE_T1 from '../../../assets/dj/we/t1.webp';
import WE_T2 from '../../../assets/dj/we/t2.webp';
import WE_T3 from '../../../assets/dj/we/t3.webp';
export { default as WE_HDR } from '../../../assets/dj/we/hdr.webp';

const esc = (s: unknown) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
const fmt = (n: number) => n.toLocaleString('ko-KR');
const AS_OF = '2026-11-14';
const CNT = { p: 228, s: 1096 };
/** 공고 PDF로 답하는 답변 서버 주소 (infra/deploy-chat.sh가 알려 준다). 비어 있으면 준비된 답변만 쓴다. */
const CHAT_URL: string = import.meta.env.VITE_DJ_CHAT_URL ?? '';
/** 답변 서버를 기다리는 시간. 넘으면 준비된 답변으로 돌아간다. */
const CHAT_WAIT = 30000;
/** 공고 상세 추천 질문 가운데 공고 PDF로 답할 수 있는 것 (나머지는 서비스 안내라서 준비된 답변을 쓴다) */
const AI_KEYS = ['!fit', '!age', '!pdoc'];
/** 대화에 올릴 수 있는 참조 파일 (답변 서버가 읽을 수 있는 형식만) */
const FILE_MAX = 3;
const FILE_BYTES = 3 * 1024 * 1024;
const FILE_ACCEPT = '.pdf,.png,.jpg,.jpeg,.webp,.gif,.txt,.csv,.md';
const FILE_EXT: Record<string, string> = { pdf: 'application/pdf', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp', gif: 'image/gif', txt: 'text/plain', csv: 'text/csv', md: 'text/markdown' };
/** 파일만 올리고 질문을 비워 두면 대신 보내는 질문 */
const FILE_Q = '첨부한 파일 내용을 정리해 주세요.';
type RefFile = { name: string; type: string; size: number; data: string };
const kb = (n: number) => (n < 1024 * 1024 ? Math.max(1, Math.round(n / 1024)) + 'KB' : (n / 1024 / 1024).toFixed(1) + 'MB');
const b64 = (buf: ArrayBuffer) => { const u = new Uint8Array(buf); let s = ''; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode(...u.subarray(i, i + 0x8000)); return btoa(s); };
/** 큰 사진은 긴 변 2000px JPEG로 줄여서 올린다 */
async function shrink(f: File): Promise<{ type: string; buf: ArrayBuffer } | null> {
  try {
    const bmp = await createImageBitmap(f);
    const r = Math.min(1, 2000 / Math.max(bmp.width, bmp.height));
    const c = document.createElement('canvas');
    c.width = Math.round(bmp.width * r); c.height = Math.round(bmp.height * r);
    c.getContext('2d')!.drawImage(bmp, 0, 0, c.width, c.height);
    const blob = await new Promise<Blob | null>((ok) => c.toBlob(ok, 'image/jpeg', 0.85));
    return blob ? { type: 'image/jpeg', buf: await blob.arrayBuffer() } : null;
  } catch { return null; }
}

const WB_FACE = (cls: string) => '<svg class="' + cls + '" viewBox="0 0 120 120" aria-hidden="true"><defs><linearGradient id="wbg' + cls + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e7eeff"/><stop offset="1" stop-color="#efe7ff"/></linearGradient></defs><circle cx="60" cy="60" r="56" fill="url(#wbg' + cls + ')"/><circle cx="60" cy="64" r="30" fill="#fff"/><path d="M31 64a29 29 0 0 1 58 0" fill="none" stroke="#2f5bea" stroke-width="6" stroke-linecap="round"/><rect x="23" y="58" width="12" height="20" rx="6" fill="#2f5bea"/><rect x="85" y="58" width="12" height="20" rx="6" fill="#2f5bea"/><path d="M91 78c0 10-8 15-20 15" fill="none" stroke="#2f5bea" stroke-width="5" stroke-linecap="round"/><circle cx="69" cy="93" r="4.5" fill="#2f5bea"/><circle cx="49" cy="64" r="4.4" fill="#1f2a44"/><circle cx="71" cy="64" r="4.4" fill="#1f2a44"/><path d="M51 75q9 7 18 0" fill="none" stroke="#1f2a44" stroke-width="3.6" stroke-linecap="round"/><path d="M96 12l3.6 11.4L111 27l-11.4 3.6L96 42l-3.6-11.4L81 27l11.4-3.6z" fill="#8b6cff"/><path d="M108 40l1.6 4.4 4.4 1.6-4.4 1.6-1.6 4.4-1.6-4.4-4.4-1.6 4.4-1.6z" fill="#7fb2ff"/></svg>';
export const BOT_FACE = WB_FACE;

const IC = {
  x: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M5 5l14 14M19 5L5 19"/></svg>',
  send: '<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M3.4 20.4l17.4-7.5a1 1 0 0 0 0-1.8L3.4 3.6a.7.7 0 0 0-.96.82L4.3 11H13v2H4.3l-1.86 6.58a.7.7 0 0 0 .96.82z"/></svg>',
  home: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M4 10.5L12 4l8 6.5V20a1 1 0 0 1-1 1h-4.5v-6h-5v6H5a1 1 0 0 1-1-1z"/></svg>',
  talk: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3.5c4.9 0 8.5 3.3 8.5 7.6s-3.6 7.6-8.5 7.6c-1 0-2-.1-2.9-.4L4.5 20l1.2-3.6c-1.4-1.4-2.2-3.2-2.2-5.3 0-4.3 3.6-7.6 8.5-7.6z"/><path d="M8.5 11.2h.01M12 11.2h.01M15.5 11.2h.01" stroke-width="2.4"/></svg>',
  gear: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M12 2.8l2 .4.6 2.2 1.9 1.1 2.2-.6 1.4 1.5-.6 2.2 1.1 1.9 2.2.6v2l-2.2.6-1.1 1.9.6 2.2-1.4 1.5-2.2-.6-1.9 1.1-.6 2.2-2 .4-2-.4-.6-2.2-1.9-1.1-2.2.6-1.4-1.5.6-2.2-1.1-1.9-2.2-.6v-2l2.2-.6 1.1-1.9-.6-2.2 1.4-1.5 2.2.6 1.9-1.1.6-2.2z"/></svg>',
  back: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12H5M11 5l-7 7 7 7"/></svg>',
  down: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>',
  up: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M6 15l6-6 6 6"/></svg>',
  mega: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M4 10v4h3l6 4V6L7 10z"/><path d="M16.5 9.5a3.5 3.5 0 0 1 0 5" stroke-linecap="round"/></svg>',
  rec: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M20 12a8 8 0 1 1-2.3-5.6"/><path d="M20 4v4h-4"/><circle cx="12" cy="12" r="2.2" fill="currentColor" stroke="none"/></svg>',
  doc: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h9l4 4v14H6z"/><path d="M9 11h7M9 15h5"/><path d="M17.5 14.5l.9 2 2 .9-2 .9-.9 2-.9-2-2-.9 2-.9z" fill="currentColor" stroke="none"/></svg>',
  info: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5h.01"/></svg>',
  spark: '<svg width="16" height="16" viewBox="0 0 24 24"><path d="M10 2l2 6.5L18.5 10 12 12l-2 6.5L8 12 1.5 10 8 8z" fill="#b9a2ff"/><path d="M18 14l1 3 3 1-3 1-1 3-1-3-3-1 3-1z" fill="#d6c8ff"/></svg>',
  plus: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
  clip: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20.5 11.5l-8.2 8.2a5 5 0 0 1-7.1-7.1l8.6-8.6a3.4 3.4 0 0 1 4.8 4.8l-8.6 8.6a1.7 1.7 0 0 1-2.4-2.4l7.9-7.9"/></svg>',
  file: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4"/></svg>',
  xs: '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
};
const TOPIC_GI: Record<string, string> = { find: 'q_find', ai: 'q_ai', status: 'q_status', consent: 'q_inquiry', acct: 'q_transfer' };
const ANN = ['※ 기업마당 공고 데이터 기준일: ' + AS_OF + ' ※', "※ AI 맞춤 추천 서비스 'DJ Bank AI' 오픈 안내 ※", '※ AI 추천에 쓰인 기업 정보는 대출 심사에 쓰이지 않아요 ※'];
const TOP = [['diff', '정책자금과 보조금은 뭐가 다른가요?'], ['ai', 'AI 맞춤 추천은 어떤 기업 정보로 판단하나요?'], ['due', '마감이 임박한 공고만 모아볼 수 있나요?'], ['docs', '정책자금 신청 서류는 어디서 확인하나요?'], ['status', '신청 중인 공고는 어디서 확인하나요?']];
const TOPICS = [['find', '공고 찾기', '공고 찾기에서 조건으로 거르는 방법을 알려주세요'], ['ai', 'AI 맞춤 추천', 'AI 맞춤 추천은 어떤 기업 정보로 판단하나요?'], ['status', '신청 현황', '신청 중인 공고는 어디서 확인하나요?'], ['consent', '동의 · 기업 정보', 'ERP 기업 정보 제공 동의는 어디서 확인하나요?'], ['acct', '계좌 · 이체', '계좌이체와 급여이체는 어디서 하나요?']];
const SUG = [['self', '보조금 사업도 자부담이 있나요?'], ['amt', '지원 금액으로 공고를 거를 수 있나요?'], ['region', '우리 지역 공고만 볼 수 있나요?'], ['interest', '관심 공고는 어디에 모이나요?']];
/** 공고 상세에서 보이는 "이 공고 추천 질문" (피그마) */
const CTX_Q = [['fit', '우리 회사는 이 공고에 신청할 자격이 되나요?'], ['age', '우리 회사 업력이 이 공고 조건에 맞나요?'], ['pdoc', '이 공고 서류를 WEHAGO로 뽑을 수 있나요?'], ['sim', '우리 회사에 더 잘 맞는 비슷한 공고가 있나요?']];
const TITLE: Record<string, string> = { diff: '정책자금 · 보조금 문의', ai: 'DJ Bank 정책자금 추천 문의', consent: '동의 · 기업 정보 문의', due: '마감 임박 공고 문의', status: '신청 현황 문의', prep: '신청 준비 문의', interest: '관심 공고 문의', docs: '신청 서류 문의', region: '지역별 공고 문의', acct: '계좌 · 이체 문의', self: '자부담 문의', amt: '지원 금액 문의', find: '공고 찾기 문의', p: '공고 문의', none: 'DJ Bank 문의' };

/** 홈 등 공고 상세 밖에서 여는 WEHAGO AI WE봇 (실제 WEHAGO 챗봇 모양) */
const WE_ANN = ['※ WEHAGO 서비스 이용 안내 ※', '※ WEHAGO QR 2차 인증 이용가이드 안내※'];
const WE_TOP = [['w2fa', '2차 인증을 사전 동의 없이 의무로 적용하는 기준은 뭔가요, 꼭 등록해야 하나요?'], ['wqr', '11월부터 QR 2차 인증을 매번 해야 하나요, 생략도 가능해요?'], ['wphone', '2차 인증을 휴대폰 2대로도 받을 수 있나요, 꼭 한 대만 써야 하나요?'], ['wip', '접속 허용 위치를 등록하면 2차 인증을 면제할 수 있나요?'], ['wco', '회사인증 방법 알려주세요.']];
const WE_TOPICS: [string, string, string, string][] = [['wintro', '도입문의', WE_T0, 'WEHAGO 도입 상담은 어떻게 받나요?'], ['wjoin', '회원가입 및 결제/환불', WE_T1, '회원가입과 결제 방법을 알려주세요.'], ['wqr', '회사설정/QR 및 2차 인증', WE_T2, 'QR 2차 인증 설정 방법을 알려주세요.'], ['wsa', 'Smart A 10', WE_T3, 'Smart A 10은 어디서 실행하나요?']];
const WE_SUG = [['w2fa', '2차 인증은 꼭 등록해야 하나요?'], ['wco', '회사인증 방법 알려주세요.'], ['wjoin', '결제 수단은 어디서 바꾸나요?'], ['djbank', 'DJ Bank는 어디서 실행하나요?']];
const WE_SRC: Src = { name: 'WEHAGO 이용가이드', url: '#we-guide' };
const WE_TITLE: Record<string, string> = { w2fa: '2차 인증 문의', wqr: 'QR 2차 인증 문의', wphone: '2차 인증 기기 문의', wip: '접속 허용 위치 문의', wco: '회사인증 문의', wintro: '도입 문의', wjoin: '회원가입 · 결제 문의', wsa: 'Smart A 10 문의', djbank: 'DJ Bank 문의' };
function weAnswer(k: string): Ans | null {
  const P = (t: string) => '<p>' + bold(t) + CI + '</p>';
  const L = (xs: string[]) => '<ul>' + xs.map((x) => '<li>' + bold(x) + '</li>').join('') + '</ul>';
  if (k === 'w2fa') return { html: P('2차 인증은 회사 보안 정책에 따라 **회사관리자가 의무 적용**을 설정할 수 있어요.') + L(['의무 적용된 회사는 로그인할 때 2차 인증 수단을 **꼭 등록**해야 해요.', '적용 여부는 **회사설정 › 보안설정**에서 확인할 수 있어요.']), src: WE_SRC };
  if (k === 'wqr') return { html: P('QR 2차 인증은 **회사관리자가 정한 주기**에 따라 요청돼요.') + L(['신뢰할 수 있는 기기로 등록하면 정해진 기간 동안 다시 묻지 않아요.', '생략 여부는 회사 보안 정책에 따라 달라요.']), src: WE_SRC };
  if (k === 'wphone') return { html: P('2차 인증 기기는 **여러 대 등록**할 수 있어요.') + L(['**내 정보 › 보안 › 2차 인증 기기**에서 추가하거나 삭제해요.', '분실한 기기는 바로 삭제해 주세요.']), src: WE_SRC };
  if (k === 'wip') return { html: P('회사관리자가 **접속 허용 위치(IP)**를 등록하면, 그 위치에서는 2차 인증을 생략하도록 설정할 수 있어요.') + L(['설정은 **회사설정 › 보안설정 › 접속 허용 위치**에서 해요.']), src: WE_SRC };
  if (k === 'wco') return { html: P('회사인증은 **회사설정 › 회사정보관리**에서 진행해요.') + L(['사업자등록번호를 입력하고 인증 방법을 선택해요.', '인증이 끝나면 ERP · DJ Bank 등 회사 서비스를 이용할 수 있어요.']), src: WE_SRC };
  if (k === 'wintro') return { html: P('WEHAGO 도입 상담은 **고객센터 › 도입문의**에서 신청할 수 있어요.') + L(['담당자가 회사 규모와 필요한 서비스에 맞춰 안내해 드려요.']), src: WE_SRC };
  if (k === 'wjoin') return { html: P('회원가입과 결제는 **회사설정 › 결제관리**에서 확인할 수 있어요.') + L(['결제 수단 변경, 이용 내역, 환불 신청을 한곳에서 할 수 있어요.']), src: WE_SRC };
  if (k === 'wsa') return { html: P('**Smart A 10**은 WEHAGO 메인의 **ERP** 묶음에서 실행해요.') + L(['회계관리 · 급여관리 등 ERP 서비스와 연결돼 있어요.']), src: WE_SRC };
  if (k === 'djbank') return { html: P('**DJ Bank**는 WEHAGO 메인의 **ERP** 묶음에서 실행해요.') + L(['계좌관리, 자금조달 · 투자, 정책자금 찾기 등 은행 업무를 WEHAGO 안에서 처리해요.', '정책자금 공고를 열고 질문하면 **DJ Bank AI**가 그 공고 기준으로 답해요.']), src: WE_SRC };
  return null;
}

const P_TITLE = '2026년 중소기업 K-뷰티론 정책자금 지원계획 공고';
const P_URL = 'https://www.bizinfo.go.kr/sii/siia/selectSIIA200Detail.do?pblancId=PBLN_000000000118786';

type Src = { name: string; url: string; ext?: boolean; plain?: boolean } | null;
type Ans = { html: string; src: Src; ai?: { text: string; inPdf: boolean } };
type AiRes = { ok: boolean; text?: string; inPdf?: boolean; inFile?: boolean; needConsent?: boolean; pages?: number[] };
type It = { k: string; sub?: string };
type Msg = { q: string; at: Date; it: It; ctx: boolean; a: Ans | null; aAt?: Date; stopped?: boolean; ai?: boolean; files?: { name: string; size: number }[]; notice?: boolean };

const bold = (t: string) => esc(t).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
const CI = '<span class="wb-ci">1</span>';
const A = (href: string, t: string) => '<a href="' + esc(href) + '">' + esc(t) + '</a>';
const GUIDE: Src = { name: 'DJ Bank 이용가이드', url: '#guide' };
const P_SRC: Src = { name: '기업마당 공고 원문', url: P_URL, ext: true };

function intent(q: string, ctx: boolean): It {
  const x = q;
  if (ctx) {
    if (/자격|신청할 수|대상|가능/.test(x)) return { k: 'p', sub: 'fit' };
    if (/업력|창업|년차/.test(x)) return { k: 'p', sub: 'age' };
    if (/서류|WEHAGO|위하고|발급|뽑/.test(x)) return { k: 'p', sub: 'pdoc' };
    if (/비슷|다른 공고|더 잘/.test(x)) return { k: 'p', sub: 'sim' };
    if (/금액|한도|얼마|최대/.test(x)) return { k: 'p', sub: 'amt' };
    if (/마감|기간|언제|기한/.test(x)) return { k: 'p', sub: 'due' };
  }
  if (/정책자금|보조금/.test(x) && /차이|다르|다른|구분|뭐/.test(x)) return { k: 'diff' };
  if (/동의|철회|개인정보|기업 ?정보 제공/.test(x)) return { k: 'consent' };
  if (/추천|맞춤|AI|ai/.test(x)) return { k: 'ai' };
  if (/마감|임박|기한/.test(x)) return { k: 'due' };
  if (/신청 ?준비|체크|접수를 마쳤/.test(x)) return { k: 'prep' };
  if (/신청 ?현황|진행|이어서|작성 중|작성중/.test(x)) return { k: 'status' };
  if (/관심|저장|북마크|즐겨/.test(x)) return { k: 'interest' };
  if (/서류|대출|융자|보증|제출/.test(x)) return { k: 'docs' };
  if (/지역|권역|시도|광주|제주|서울|부산|경기/.test(x)) return { k: 'region' };
  if (/계좌|이체|급여|조회/.test(x)) return { k: 'acct' };
  if (/자부담|부담금|정산/.test(x)) return { k: 'self' };
  if (/금액|한도|얼마/.test(x)) return { k: 'amt' };
  if (/찾기|검색|조건|필터|공고/.test(x)) return { k: 'find' };
  return { k: 'none' };
}

function ctxAnswer(sub: string, consented: boolean): Ans {
  const head = '<p>' + bold('**' + P_TITLE + '**') + '</p>';
  if (!consented) return { html: head + '<p>' + bold('이 질문은 우리 회사 정보로 답변해요. **AI 맞춤 추천 서비스 이용 동의** 후 ERP 기업 정보와 대조해 알려드려요.') + CI + '</p><p>' + A('#ai-p-consent', '서비스 이용 동의하기') + '</p>', src: GUIDE };
  if (sub === 'fit') return { html: head + '<p>판단: ' + bold('**조건 확인 후 가능**') + CI + '</p><ul><li>충족 · 지역: 전국 공고 · 우리 회사 제주특별자치도 제주시</li><li>충족 · 기업 규모: 상시근로자 8명 · 매출 14.2억 원으로 중소기업</li><li>충족 · 업종: 우리 회사 제조업 · 화장품</li><li>확인 필요 · 공고 대상: 발주(추천)서 또는 발주 증빙서류 보유</li></ul><p>최종 자격은 공고문과 소관기관 기준으로 확인해 주세요.</p>', src: P_SRC };
  if (sub === 'age') return { html: head + '<p>' + bold('이 공고는 **업력 제한이 없어요.**') + CI + '</p><ul><li>공고 대상: 「중소기업기본법」 제2조에 따른 중소기업</li><li>우리 회사 ERP 정보 기준 업력 조건은 충족이에요.</li></ul>', src: P_SRC };
  if (sub === 'pdoc') return { html: head + '<p>' + bold('공통 서류 일부는 **WEHAGO**에서 바로 뽑을 수 있어요.') + CI + '</p><ul><li>사업자등록증 사본 · 최근 결산 재무제표: WEHAGO 회계 메뉴</li><li>중소기업 확인서: 중소기업현황정보시스템(sminfo.mss.go.kr)</li><li>국세 · 지방세 완납 증명서: 홈택스 · 정부24</li><li>발주(추천)서 · 발주 증빙: 발주기업에서 받아야 해요</li></ul><p>' + A('#apply-118786', '신청 준비 바로가기') + '</p>', src: P_SRC };
  if (sub === 'sim') return { html: head + '<p>' + bold('AI 맞춤 추천 결과에서 우리 회사 조건에 맞는 공고를 **맞는 순서대로** 볼 수 있어요.') + CI + '</p><ul><li>2026년 중소기업정책자금 융자계획 변경 공고</li><li>2026년 지방중소기업 육성자금 지원 공고 (제주)</li><li>2026년 혁신성장지원자금 공고</li></ul><p>' + A('#ai-p-result', 'AI 추천 결과 보기') + '</p>', src: GUIDE };
  if (sub === 'amt') return { html: head + '<p>' + bold('공고에 적힌 기업당 최대 한도는 **3억 원**이에요.') + CI + '</p><ul><li>정책자금이라 갚아야 하는 융자 한도예요.</li><li>지원 형태: 융자 · 혁신성장지원자금 · 창업기반지원자금</li></ul>', src: P_SRC };
  return { html: head + '<p>신청 기간: 예산 소진시까지 (상시 접수)' + CI + '</p>', src: P_SRC };
}

/** 답변 서버가 준 글(굵게와 '- ' 목록만 씀)을 말풍선 HTML로 바꾼다. 받은 글은 모두 esc를 거친다. */
function aiHtml(text: string): string {
  let out = '';
  let list: string[] = [];
  const flush = () => { if (list.length) { out += '<ul>' + list.map((t) => '<li>' + bold(t) + '</li>').join('') + '</ul>'; list = []; } };
  text.split('\n').forEach((ln) => {
    const t = ln.trim();
    if (!t) return;
    const m = /^[-*]\s+(.*)$/.exec(t);
    if (m) { list.push(m[1]); return; }
    flush();
    out += '<p>' + bold(t.replace(/^#+\s*/, '')) + '</p>';
  });
  flush();
  return out;
}

/** 공고 PDF(와 참조 파일)를 읽고 온 답변. 근거가 없는 답이면 출처를 붙이지 않는다. */
function aiAnswer(r: AiRes, it: It, consented: boolean, notice = true, files: RefFile[] = []): Ans {
  const text = r.text ?? '';
  const inPdf = r.inPdf !== false;
  const fileSrc: Src = r.inFile && files.length ? { name: '첨부 파일: ' + files.map((f) => f.name).join(', '), url: '', plain: true } : null;
  let body = aiHtml(text);
  if (!notice) {
    if (fileSrc && inPdf) body = body.replace('</p>', CI + '</p>');
    return { html: body, src: inPdf ? fileSrc : null, ai: { text, inPdf } };
  }
  if (inPdf || fileSrc) body = body.replace('</p>', CI + '</p>');
  if (r.needConsent && !consented) body += '<p>' + A('#ai-p-consent', '서비스 이용 동의하기') + '</p>';
  if (it.k === 'p' && it.sub === 'pdoc') body += '<p>' + bold('**DJ Bank 이용 안내**: 사업자등록증 사본과 최근 결산 재무제표는 WEHAGO 회계 메뉴에서 바로 뽑을 수 있어요.') + '</p><p>' + A('#apply-118786', '신청 준비 바로가기') + '</p>';
  const pages = (r.pages ?? []).filter((n) => Number.isFinite(n));
  return {
    html: '<p>' + bold('**' + P_TITLE + '**') + '</p>' + body,
    src: inPdf ? { name: '기업마당 공고 원문 PDF' + (pages.length ? ' (' + pages.join(', ') + '쪽)' : '') + (fileSrc ? ' · 첨부 파일' : ''), url: P_URL, ext: true } : fileSrc,
    ai: { text, inPdf },
  };
}

/** 첨부 파일을 읽지 못했을 때 준비된 답변 앞에 붙이는 안내 */
const FILE_FAIL = '<p class="wb-fnote">' + bold('첨부하신 파일을 지금은 읽지 못했어요. 잠시 뒤 다시 물어봐 주세요.') + '</p>';

/** 이용 동의 전에 DJ Bank AI에 물으면 답 대신 보여 주는 안내 */
const NEED_CONSENT: Ans = {
  html: '<p>' + bold('**먼저 서비스 이용 동의가 필요해요.**') + '</p><p>DJ Bank AI는 AI 맞춤 추천 서비스 이용에 동의한 뒤에 공고 내용과 우리 회사 정보를 바탕으로 답변해 드려요. 동의는 한 번만 하면 돼요.</p><p>' + A('#ai-p-consent', '서비스 이용 동의하기') + '</p><p>동의를 마친 뒤 다시 질문해 주세요.</p>',
  src: null,
};

function answer(it: It, ctx: boolean, consented: boolean): Ans {
  const k = it.k;
  if (k === 'p' && ctx) return ctxAnswer(it.sub ?? 'fit', consented);
  if (k === 'diff') return { html: '<p>' + bold('**정책자금은 갚아야 하는 자금**이고, **보조금은 갚지 않는 대신 자부담 · 정산이 있는 자금**이에요.') + CI + '</p><ul><li>' + bold('**정책자금 ' + fmt(CNT.p) + '건**: 융자 · 보증 · 보험 · 투자') + '</li><li>' + bold('**보조금 지원 사업 ' + fmt(CNT.s) + '건**: 경영 · 기술 · 수출 · 인력 등 사업비 지원') + '</li></ul><p>' + bold('정책자금 찾기 화면의 **구분** 줄에서 둘을 나눠 볼 수 있어요.') + '</p><p>' + A('#policy', '정책자금 찾기 바로가기') + '</p>', src: GUIDE };
  if (k === 'ai') return { html: '<p>' + bold('**AI 맞춤 추천**은 WEHAGO ERP 기업 정보와 직접 고른 자금 목적을 공고 조건과 비교해, **맞는 항목이 많은 공고부터** 보여드려요.') + CI + '</p><ul><li>ERP 기업 정보: 지역 · 업종 · 기업 규모 · 매출</li><li>직접 고르는 정보: 자금 목적 · 특화 대상</li><li>순서: 이용 동의, 기업 정보 선택, AI 추천 결과</li></ul><p>' + bold('공유한 정보는 추천에만 쓰이고 **대출 심사에는 쓰이지 않아요.**') + '</p><p>' + A('#ai-p-consent', 'AI 맞춤 추천 시작하기') + '</p>', src: GUIDE };
  if (k === 'consent') return { html: '<p>' + bold('ERP 기업 정보 제공 동의는 **AI 맞춤 추천의 이용 동의** 화면에서 확인할 수 있어요.') + CI + '</p><ul><li>[필수] DJ Bank AI 서비스 이용약관</li><li>[필수] ERP 기업 정보 수집 · 이용 동의</li><li>[선택] 마감 · 새 공고 알림 수신 동의</li></ul><p>' + bold('제공하는 기업 정보 항목은 **기업 정보 선택** 화면에서 직접 고를 수 있어요.') + '</p><p>' + A('#ai-p-consent', '이용 동의 화면 보기') + '</p>', src: GUIDE };
  if (k === 'due') return { html: '<p>' + bold('정책자금 찾기에서 **마감임박순**으로 정렬하면 마감이 가까운 공고부터 볼 수 있어요.') + CI + '</p><ul><li>마감이 가까운 공고는 홈 화면 <b>알림</b>에도 떠요.</li></ul><p>' + A('#policy', '정책자금 찾기 바로가기') + '</p>', src: GUIDE };
  if (k === 'prep') return { html: '<p>' + bold('공고 상세에서 **신청 시작하기**를 누르면 신청 준비 화면으로 이동해요.') + CI + '</p><ul><li>' + bold('**자격 확인**: 공고 조건을 확인하고 체크해요') + '</li><li>' + bold('**필요 서류 준비**: 준비한 서류를 체크해요') + '</li><li>' + bold('**접수하기**: 접수 방법을 확인하고 접수처에서 신청해요') + '</li><li>' + bold('**접수를 마쳤어요**: 누르면 접수 완료로 바뀌어요') + '</li></ul><p>' + bold('신청 준비 화면에서는 단계마다 **안내**가 떠요.') + '</p><p>' + A('#policy', '정책자금 찾기 바로가기') + '</p>', src: GUIDE };
  if (k === 'status') return { html: '<p>' + bold('신청을 시작한 공고는 왼쪽 메뉴 **신청 현황**에서 작성률과 남은 기간을 확인할 수 있어요.') + CI + '</p><ul><li>' + bold('작성 중인 공고는 **이어서 작성**으로 계속 작성해요.') + '</li><li>' + bold('마감이 가까운 공고는 홈 화면 **알림**에도 떠요.') + '</li></ul><p>' + A('#status', '신청 현황 바로가기') + '</p>', src: GUIDE };
  if (k === 'interest') return { html: '<p>' + bold('공고 카드나 공고 상세의 **관심 공고 저장**을 누르면 왼쪽 메뉴 **관심 공고**에 모여요.') + CI + '</p><p>' + A('#interest', '관심 공고 바로가기') + '</p>', src: GUIDE };
  if (k === 'docs') return { html: '<p>' + bold('정책자금(융자 · 보증) 신청 서류는 **공고마다 달라요.**') + CI + '</p><ul><li>' + bold('공고 상세의 **신청 방법 · 서류**') + '</li><li>' + bold('AI 추천 요약의 **준비할 서류**') + '</li></ul><p>' + bold('접수와 심사는 공고를 낸 **소관기관**이 진행해요. 공고를 열고 이 창에서 다시 물어보면 그 공고 기준으로 알려드려요.') + '</p><p>' + A('#policy', '정책자금 찾기 바로가기') + '</p>', src: GUIDE };
  if (k === 'region') return { html: '<p>' + bold('정책자금 찾기의 **지역**에서 권역과 시도를 고를 수 있어요.') + CI + '</p><ul><li>수도권 · 강원권 · 충청권 · 호남권 · 영남권 · 제주권</li><li>전국 공고는 어느 지역을 골라도 함께 보여요.</li></ul><p>' + A('#policy', '정책자금 찾기 바로가기') + '</p>', src: GUIDE };
  if (k === 'acct') return { html: '<p>' + bold('계좌 업무는 왼쪽 메뉴 **계좌관리**에서 할 수 있어요.') + CI + '</p><ul><li>비대면계좌개설</li><li>계좌이체 · 급여이체</li><li>이체결과조회 · 계좌조회</li></ul>', src: GUIDE };
  if (k === 'self') return { html: '<p>' + bold('**보조금 지원 사업**은 대부분 사업비 일부를 기업이 부담해요(자부담). 비율은 공고마다 달라요.') + CI + '</p><ul><li>' + bold('정책자금은 자부담 대신 **상환 의무**가 있어요.') + '</li></ul>', src: GUIDE };
  if (k === 'amt') return { html: '<p>' + bold('정책자금 찾기의 **상세검색 › 지원 금액**에 최소 · 최대 금액을 넣으면 그 범위의 공고만 보여요.') + CI + '</p><ul><li>금액이 적히지 않은 공고도 함께 보여요.</li><li>공고 상세의 한눈에 보기에서 기업당 한도를 확인할 수 있어요.</li></ul><p>' + A('#policy', '정책자금 찾기 바로가기') + '</p>', src: GUIDE };
  if (k === 'find') return { html: '<p>' + bold('**정책자금 찾기**에서 검색어, 구분, 분야, 지역으로 공고를 거를 수 있어요.') + CI + '</p><ul><li>' + bold('**상세검색**: 기업 규모 · 특화 대상 · 업종 · 제조 분야 · 지원 금액') + '</li><li>' + bold('**정렬**: 조회순 · 마감임박순 · 최신순') + '</li><li>' + bold('**보기**: 카드형 · 목록형') + '</li></ul><p>' + A('#policy', '정책자금 찾기 바로가기') + '</p>', src: GUIDE };
  return { html: '<p>' + bold('질문을 조금 더 구체적으로 남겨 주세요.') + '</p><ul><li>정책자금과 보조금 차이</li><li>마감 임박 공고</li><li>AI 맞춤 추천 이용 방법</li><li>신청 현황 · 관심 공고</li></ul>', src: null };
}

const time = (d: Date) => { const h = d.getHours(), m = String(d.getMinutes()).padStart(2, '0'); return (h < 12 ? '오전 ' : '오후 ') + (h % 12 || 12) + ':' + m; };
const day = (d: Date) => d.getFullYear() + '년 ' + (d.getMonth() + 1) + '월 ' + d.getDate() + '일';

export type BotHost = {
  /** 'we': WEHAGO AI WE봇 (홈 등) · 'dj': 제주은행 DJ Bank AI (공고 상세) */
  mode: () => 'we' | 'dj';
  /** 공고 상세(K-뷰티론)에서 열렸는지 */
  ctx: () => boolean;
  consented: () => boolean;
  /** 챗봇 안 링크 (#policy 등) 처리 */
  link: (href: string) => void;
  close: () => void;
};

export class WBot {
  open = false;
  tab: 'home' | 'talk' | 'set' = 'home';
  ann = 0;
  annOpen = false;
  msgs: Msg[] = [];
  busy: number | null = null;
  /** 답변 서버에 보낸 요청을 끊는 손잡이 */
  abort: AbortController | null = null;
  srcOpen: Record<number, boolean> = {};
  big = false;
  /** 보내기 전에 입력창에 올려 둔 파일 */
  pending: RefFile[] = [];
  /** 이 대화에 올린 참조 파일 (상담 종료 전까지 질문마다 함께 보낸다) */
  refs: RefFile[] = [];
  fileNote = '';
  lastMode: 'we' | 'dj' | '' = '';
  el: HTMLElement | null = null;
  host: BotHost;

  constructor(host: BotHost) { this.host = host; }

  mount(el: HTMLElement) {
    this.el = el;
    el.addEventListener('click', this.onClick);
    el.addEventListener('submit', this.onSubmit);
    el.addEventListener('keydown', this.onKey);
    el.addEventListener('change', this.onChange);
    this.render();
  }
  unmount() {
    if (!this.el) return;
    this.el.removeEventListener('click', this.onClick);
    this.el.removeEventListener('submit', this.onSubmit);
    this.el.removeEventListener('keydown', this.onKey);
    this.el.removeEventListener('change', this.onChange);
    this.el = null;
  }
  $ = (s: string) => this.el?.querySelector(s) as HTMLInputElement | null;

  ask(q: string, key: string | null) {
    if (this.busy) return;
    // 입력창에 올려 둔 파일은 이 질문과 함께 대화의 참조 파일이 된다
    const sent = this.pending;
    this.pending = [];
    this.fileNote = '';
    sent.forEach((f) => { if (!this.refs.some((r) => r.name === f.name && r.size === f.size)) this.refs.push(f); });
    const files = sent.length ? sent.map((f) => ({ name: f.name, size: f.size })) : undefined;
    const ctx = this.host.ctx();
    let it: It = key ? (key.charAt(0) === '!' ? { k: 'p', sub: key.slice(1) } : { k: key }) : intent(q, ctx);
    if (!key && this.host.mode() === 'we') {
      if (/2차|인증|QR|qr/.test(q)) it = { k: /회사/.test(q) ? 'wco' : /위치|IP|ip/.test(q) ? 'wip' : /휴대폰|기기|2대/.test(q) ? 'wphone' : /QR|qr|매번|생략/.test(q) ? 'wqr' : 'w2fa' };
      else if (/도입|상담/.test(q)) it = { k: 'wintro' };
      else if (/가입|결제|환불/.test(q)) it = { k: 'wjoin' };
      else if (/Smart|스마트/.test(q)) it = { k: 'wsa' };
      else if (/DJ ?Bank|디제이|제주은행/.test(q) && !/공고|정책자금|보조금/.test(q)) it = { k: 'djbank' };
    }
    this.tab = 'talk';
    // 공고 상세의 DJ Bank AI는 이용 동의 전에는 답하지 않고, 먼저 동의하라고 안내한다
    if (this.host.mode() === 'dj' && !this.host.consented()) {
      this.msgs.push({ q, at: new Date(), it: { k: 'consent' }, ctx, a: null, files });
      const at = this.msgs.length - 1;
      this.busy = window.setTimeout(() => {
        this.busy = null;
        const m = this.msgs[at];
        if (m) { m.a = NEED_CONSENT; m.aAt = new Date(); }
        this.render();
      }, 900);
      this.render();
      return;
    }
    // 공고 상세의 DJ Bank AI: 직접 쓴 질문과 공고 내용 질문은 답변 서버(공고 PDF)에 묻는다
    // 참조 파일을 올린 대화에서는 어느 챗봇이든 직접 쓴 질문을 답변 서버에 묻는다
    const notice = ctx && this.host.mode() === 'dj';
    const refs = this.refs.slice();
    const ai = !!CHAT_URL && ((notice && (!key || AI_KEYS.includes(key))) || (!!refs.length && !key));
    this.msgs.push({ q, at: new Date(), it, ctx, a: null, ai, files, notice });
    const idx = this.msgs.length - 1;
    const prepared0 = () => weAnswer(it.k) ?? answer(it, ctx, this.host.consented());
    const prepared = (): Ans => { const a = prepared0(); return refs.length && !key ? { ...a, html: FILE_FAIL + a.html } : a; };
    if (ai) {
      const ac = new AbortController();
      const consented = this.host.consented();
      const history = this.msgs.slice(0, idx).filter((m) => m.a?.ai && !!m.notice === notice).slice(-3).map((m) => ({ q: m.q, a: m.a!.ai!.text, inPdf: m.a!.ai!.inPdf }));
      const t0 = Date.now();
      // 이 번호가 그대로면 아직 이 질문을 기다리는 중이다 (그만두기, 화면 바뀜이면 달라진다)
      const token = window.setTimeout(() => ac.abort(), CHAT_WAIT);
      this.busy = token;
      this.abort = ac;
      const show = (a: Ans) => {
        if (this.busy !== token) return;
        this.busy = null;
        this.abort = null;
        const m = this.msgs[idx];
        if (m) { m.a = a; m.aAt = new Date(); }
        this.render();
      };
      fetch(CHAT_URL, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ q, consented, company: consented ? companyLines() : [], history, notice, bot: this.host.mode(), files: refs.map((f) => ({ name: f.name, type: f.type, data: f.data })) }), signal: ac.signal })
        .then((r) => r.json() as Promise<AiRes>)
        .then((r) => (r && r.ok && r.text ? aiAnswer(r, it, consented, notice, refs) : prepared()))
        // 서버가 응답하지 않거나 오류면 준비된 답변으로 돌아간다
        .catch(() => prepared())
        .then((a) => { clearTimeout(token); window.setTimeout(() => show(a), Math.max(0, 1500 - (Date.now() - t0))); });
      this.render();
      return;
    }
    this.busy = window.setTimeout(() => {
      this.busy = null;
      const m = this.msgs[idx];
      if (m) { m.a = prepared(); m.aAt = new Date(); }
      this.render();
    }, 1500);
    this.render();
  }

  /** 입력창 위에 보이는 올려 둔 파일 (보내기 전) */
  chipsHtml() {
    return this.pending.length || this.fileNote ? '<div class="wb-files">' + this.pending.map((f, i) => '<span class="wb-fchip">' + IC.file + '<span class="n">' + esc(f.name) + '</span><span class="s">' + kb(f.size) + '</span><button type="button" data-b="unfile" data-v="' + i + '" aria-label="' + esc(f.name) + ' 빼기">' + IC.xs + '</button></span>').join('') + (this.fileNote ? '<span class="wb-fnote">' + esc(this.fileNote) + '</span>' : '') + '</div>' : '';
  }

  /** 홈의 첫 질문 입력창: 여기서도 참조 파일을 올릴 수 있다 */
  homeIn() {
    return '<div class="wb-in"><form id="wbHomeForm">' + this.chipsHtml() + '<div class="row"><input id="wbHomeIn" type="text" autocomplete="off" placeholder="업무 중 궁금한 내용을 편하게 입력해 주세요." aria-label="챗봇 질문 입력"><button type="button" class="att" data-b="attach" aria-label="참조 파일 첨부" title="참조 파일 첨부 (PDF · 이미지 · TXT · CSV, 파일당 3MB, 최대 ' + FILE_MAX + '개)">' + IC.clip + '</button><input type="file" id="wbFile" hidden multiple accept="' + FILE_ACCEPT + '"><button type="submit" class="wb-send" aria-label="보내기">' + IC.send + '</button></div></form></div>';
  }

  weHomeHtml() {
    const ann = this.annOpen ? '<ul>' + WE_ANN.map((t) => '<li>' + esc(t) + '</li>').join('') + '</ul>' : '';
    const a = this.ann % WE_ANN.length;
    return '<div class="wb-body wb-home"><div class="wb-ann"><button type="button" class="h" data-b="ann" aria-expanded="' + this.annOpen + '"><span class="ico">' + IC.mega + '</span><span class="t">' + esc(WE_ANN[a]) + '</span><span class="n"><b>' + (a + 1) + '</b>/' + WE_ANN.length + '</span>' + (this.annOpen ? IC.up : IC.down) + '</button>' + ann + '</div>' +
      '<div class="wb-hero we"><h2>안녕하세요.</h2><p>편리하고 빠른 AI WE봇입니다.<br>궁금하신 내용을 알려주시면<br>친절하게 안내해드릴게요.</p><img class="wechar" src="' + WE_CHAR + '" alt=""></div>' +
      this.homeIn() +
      '<div class="wb-sec"><h3>' + IC.rec + '최근 자주 묻는 질문 TOP 5</h3><ol class="wb-top">' + WE_TOP.map((x, i) => '<li><button type="button" data-b="ask" data-k="' + x[0] + '" data-q="' + esc(x[1]) + '"><span class="k">' + (i + 1) + '</span><span>' + esc(x[1]) + '</span></button></li>').join('') + '</ol></div>' +
      '<div class="wb-sec"><h3>' + IC.doc + '이런 주제가 궁금하신가요?</h3><div class="wb-topics we">' + WE_TOPICS.map((x) => '<button type="button" data-b="ask" data-k="' + x[0] + '" data-q="' + esc(x[3]) + '"><span class="ti"><img src="' + x[2] + '" alt=""></span><span class="tl">' + esc(x[1]) + '</span></button>').join('') + '</div></div></div>';
  }

  homeHtml() {
    if (this.host.mode() === 'we') return this.weHomeHtml();
    const ctx = this.host.ctx();
    const ann = this.annOpen ? '<ul>' + ANN.map((t) => '<li>' + esc(t) + '</li>').join('') + '</ul>' : '';
    const hero = ctx ? '궁금하신 내용을 내 기업 상황에 맞게<br>알려드릴게요.' : '편리하고 빠른 DJ Bank AI입니다.<br>궁금하신 내용을 알려주시면<br>친절하게 안내해드릴게요.';
    const ctxSec = ctx ? '<div class="wb-sec"><h3>' + IC.spark + '이 공고 추천 질문</h3><ol class="wb-top wb-ctxq">' + CTX_Q.map((x, i) => '<li><button type="button" data-b="ask" data-k="!' + x[0] + '" data-q="' + esc(x[1]) + '"><span class="k">' + (i + 1) + '</span><span>' + esc(x[1]) + '</span></button></li>').join('') + '</ol></div>' : '';
    return '<div class="wb-body wb-home"><div class="wb-ann"><button type="button" class="h" data-b="ann" aria-expanded="' + this.annOpen + '"><span class="ico">' + IC.mega + '</span><span class="t">' + esc(ANN[this.ann]) + '</span><span class="n"><b>' + (this.ann + 1) + '</b>/' + ANN.length + '</span>' + (this.annOpen ? IC.up : IC.down) + '</button>' + ann + '</div>' +
      '<div class="wb-hero"><h2>안녕하세요.</h2><p>' + hero + '</p>' + WB_FACE('art') + '</div>' +
      this.homeIn() +
      ctxSec +
      '<div class="wb-sec"><h3>' + IC.rec + '최근 자주 묻는 질문 TOP 5</h3><ol class="wb-top">' + TOP.map((x, i) => '<li><button type="button" data-b="ask" data-k="' + x[0] + '" data-q="' + esc(x[1]) + '"><span class="k">' + (i + 1) + '</span><span>' + esc(x[1]) + '</span></button></li>').join('') + '</ol></div>' +
      '<div class="wb-sec"><h3>' + IC.doc + '이런 주제가 궁금하신가요?</h3><div class="wb-topics">' + TOPICS.map((x) => '<button type="button" data-b="ask" data-k="' + x[0] + '" data-q="' + esc(x[2]) + '"><span class="ti">' + GI[TOPIC_GI[x[0]]] + '</span>' + esc(x[1]) + '</button>').join('') + '</div></div></div>';
  }

  talkHtml() {
    const ctx = this.host.ctx();
    const we = this.host.mode() === 'we';
    const sug = we ? WE_SUG : ctx ? CTX_Q.map((x) => ['!' + x[0], x[1]]) : SUG;
    const face = (cls: string) => (we ? '<img class="' + cls + ' weav" src="' + WE_CHAR + '" alt="">' : WB_FACE(cls));
    const off = !!this.busy;
    const chips = this.chipsHtml();
    const ta = '<div class="wb-ta' + (off ? ' off' : '') + '"><form id="wbTalkForm">' + chips + '<textarea id="wbTalkIn" rows="2" placeholder="' + (off ? '잠시만 기다려 주세요. 곧 이어서 안내해 드릴게요.' : '업무 중 궁금한 내용을 편하게 입력해 주세요.') + '" aria-label="챗봇 질문 입력"' + (off ? ' disabled' : '') + '></textarea><div class="tools"><button type="button" class="att" data-b="attach" aria-label="참조 파일 첨부" title="참조 파일 첨부 (PDF · 이미지 · TXT · CSV, 파일당 3MB, 최대 ' + FILE_MAX + '개)"' + (off ? ' disabled' : '') + '>' + IC.clip + '</button><input type="file" id="wbFile" hidden multiple accept="' + FILE_ACCEPT + '"><span class="fhint">' + (this.refs.length ? '참조 파일 ' + this.refs.length + '개를 보고 답해요' : '') + '</span><button type="submit" class="wb-send" aria-label="보내기"' + (off ? ' disabled' : '') + '>' + IC.send + '</button></div></form></div>';
    if (!this.msgs.length) {
      return '<div class="wb-hd"><button type="button" class="back" data-b="tab" data-v="home" aria-label="홈으로">' + IC.back + '</button><strong>새로운 상담</strong><span class="cv">' + IC.down + '</span></div>' +
        '<div class="wb-body"><div class="wb-intro">' + face('art') + '<strong>안내</strong><p>안녕하세요! ' + (we ? 'AI WE봇' : 'DJ Bank AI') + '입니다.</p><p style="margin-top:14px">궁금하신 내용을 알려주시면 친절하게 안내해드릴게요.</p></div>' +
        '<div class="wb-sec"><h3>' + IC.doc + '이런 내용을 찾고 계신가요?</h3><div class="wb-sug">' + sug.map((x) => '<button type="button" data-b="ask" data-k="' + x[0] + '" data-q="' + esc(x[1]) + '">' + IC.spark + '<span>' + esc(x[1]) + '</span></button>').join('') + '</div></div>' +
        '<div class="wb-sec" style="margin-bottom:0"><h3>' + IC.info + '다른 도움이 필요하신가요?</h3></div></div>' + ta;
    }
    const last = this.msgs[this.msgs.length - 1];
    const title = last.a || !off ? (last.ai ? (last.notice ? TITLE.p : '참조 파일 문의') : WE_TITLE[last.it.k] || TITLE[last.it.k] || TITLE.none) : '새로운 상담';
    let log = '<div class="wb-day">' + esc(day(this.msgs[0].at)) + '</div>';
    this.msgs.forEach((m, i) => {
      log += '<div class="wb-me">' + esc(m.q) + (m.files ? '<span class="wb-mfiles">' + m.files.map((f) => '<span class="wb-fchip">' + IC.file + '<span class="n">' + esc(f.name) + '</span><span class="s">' + kb(f.size) + '</span></span>').join('') + '</span>' : '') + '</div><div class="wb-tm r">' + time(m.at) + '</div>' + face('wb-av');
      if (m.a) {
        log += '<div class="wb-ans"><div class="svc">※ 문의주신 서비스: ' + (WE_TITLE[m.it.k] && m.it.k !== 'djbank' ? 'WEHAGO' : 'DJ Bank') + '</div>' + m.a.html + '<p>궁금하신 점이 해결되셨나요? 더 필요한 내용이 있으시면 아래에 이어서 문의를 남겨 주세요.</p></div>' +
          (m.a.src ? '<button type="button" class="wb-src" data-b="src" data-v="' + i + '" aria-expanded="' + !!this.srcOpen[i] + '">출처 1</button>' + (this.srcOpen[i] ? '<div class="wb-srcl">1. ' + (m.a.src.ext ? '<a href="' + esc(m.a.src.url) + '" target="_blank" rel="noopener">' + esc(m.a.src.name) + '</a>' : m.a.src === WE_SRC || m.a.src.plain ? esc(m.a.src.name) : '<a href="' + esc(m.a.src.url) + '">' + esc(m.a.src.name) + '</a>') + '</div>' : '') : '') +
          '<div class="wb-tm" style="margin:4px 0 14px">' + time(m.aAt!) + '</div>';
      } else if (m.stopped) {
        log += '<div class="wb-tm" style="margin:0 0 14px">' + time(m.at) + '</div>';
      } else {
        log += '<div class="wb-load" role="status"><div class="bar"><i></i></div><div class="lh"><span class="dots"><i></i><i></i><i></i></span>고객님의 문의 내용을 확인하고 있습니다.' + IC.down + '</div><div class="st">' + (m.ai && !m.notice ? '<b>첨부하신 파일을 확인하고 있습니다</b><span>참조 파일에서 문의하신 내용과 관련된 부분을 찾고 있어요</span>' : m.ai ? '<b>공고 원문 PDF를 확인하고 있습니다</b><span>공고 PDF' + (this.refs.length ? '와 첨부하신 파일' : '') + '에서 문의하신 내용과 관련된 부분을 찾고 있어요</span>' : '<b>고객님의 문의 내용을 확인하고 있습니다</b><span>문의하신 내용을 이해하고, 검색에 활용할 키워드를 만들고 있어요</span>') + '</div></div><div class="wb-tm" style="margin-top:6px">' + time(m.at) + '</div><button type="button" class="wb-stop" data-b="stop"><i></i>다른 질문할래요</button>';
      }
    });
    return '<div class="wb-hd"><button type="button" class="back" data-b="tab" data-v="home" aria-label="홈으로">' + IC.back + '</button><strong>' + esc(title) + '</strong><span class="cv">' + IC.down + '</span>' + (off ? '' : '<button type="button" class="end" data-b="end">상담 종료</button>') + '</div>' +
      '<div class="wb-body" id="wbLog"><div class="wb-log">' + log + '</div></div>' + ta;
  }

  setHtml() {
    return '<div class="wb-body wb-set"><h2>설정</h2><div class="row2"><div><div class="lb">답변 글자 크기</div><div class="ds">챗봇 창의 질문과 답변 글자 크기</div></div><div class="seg"><button type="button" data-b="big" data-v="0" class="' + (this.big ? '' : 'on') + '">보통</button><button type="button" data-b="big" data-v="1" class="' + (this.big ? 'on' : '') + '">크게</button></div></div>' +
      '<div class="row2"><div><div class="lb">대화 기록</div><div class="ds">지금까지 나눈 상담 ' + this.msgs.length + '건</div></div><button type="button" class="clr" data-b="end"' + (this.msgs.length && !this.busy ? '' : ' disabled') + '>지우기</button></div>' +
      '<div class="row2"><div><div class="lb">챗봇 여는 곳</div><div class="ds">화면 오른쪽 위, 내 이름 왼쪽의 챗봇 버튼</div></div></div></div>';
  }

  render() {
    const box = this.el;
    if (!box) return;
    const md = this.host.mode();
    if (md !== this.lastMode) {
      if (this.lastMode) { if (this.busy) { clearTimeout(this.busy); this.busy = null; this.abort?.abort(); this.abort = null; } this.msgs = []; this.srcOpen = {}; this.pending = []; this.refs = []; this.fileNote = ''; this.tab = 'home'; this.ann = 0; this.annOpen = false; }
      this.lastMode = md;
    }
    if (!this.open) { box.innerHTML = ''; return; }
    const keep = { h: this.$('#wbHomeIn')?.value ?? '', t: this.$('#wbTalkIn')?.value ?? '', f: (document.activeElement as HTMLElement | null)?.id };
    const body = this.tab === 'talk' ? this.talkHtml() : this.tab === 'set' ? this.setHtml() : this.homeHtml();
    box.innerHTML = '<div class="wb' + (this.big ? ' lg' : '') + '" role="dialog" aria-label="' + (this.host.mode() === 'we' ? 'AI WE봇' : 'DJ Bank AI 챗봇') + '"><button type="button" class="wb-x" data-b="close" aria-label="챗봇 닫기">' + IC.x + '</button>' + body +
      (this.tab === 'talk' ? '' : '<nav class="wb-nav" aria-label="챗봇 메뉴">' + ([['home', '홈', IC.home], ['talk', '상담', IC.talk], ['set', '설정', IC.gear]] as const).map((x) => '<button type="button" data-b="tab" data-v="' + x[0] + '" class="' + (this.tab === x[0] ? 'on' : '') + '">' + x[2] + x[1] + '</button>').join('') + '</nav>') + '</div>';
    const hi = this.$('#wbHomeIn'); if (hi) hi.value = keep.h;
    const ti = this.$('#wbTalkIn'); if (ti && !this.busy) ti.value = keep.t;
    const lg = this.$('#wbLog'); if (lg) lg.scrollTop = lg.scrollHeight;
    if (keep.f) { const f = this.$('#' + keep.f); if (f && !f.disabled) f.focus({ preventScroll: true }); }
  }

  setOpen(v: boolean) {
    this.open = v;
    if (v) this.tab = this.tab === 'set' ? 'home' : this.tab;
    this.render();
  }

  onClick = (e: Event) => {
    const t = e.target as HTMLElement;
    const a = t.closest('a') as HTMLAnchorElement | null;
    if (a && a.getAttribute('href')?.startsWith('#')) { e.preventDefault(); this.host.link(a.getAttribute('href')!); return; }
    const b = t.closest('[data-b]') as HTMLElement | null;
    if (!b) return;
    const k = b.dataset.b, v = b.dataset.v;
    if (k === 'close') { this.host.close(); return; }
    if (k === 'tab') { this.tab = v as 'home'; this.render(); return; }
    if (k === 'ann') { this.annOpen = !this.annOpen; if (!this.annOpen) this.ann = (this.ann + 1) % ANN.length; this.render(); return; }
    if (k === 'ask') { this.ask(b.dataset.q ?? '', b.dataset.k ?? null); return; }
    if (k === 'stop') { if (this.busy) { clearTimeout(this.busy); this.busy = null; this.abort?.abort(); this.abort = null; const m = this.msgs[this.msgs.length - 1]; if (m && !m.a) m.stopped = true; } this.render(); return; }
    if (k === 'end') { if (this.busy) return; this.msgs = []; this.srcOpen = {}; this.pending = []; this.refs = []; this.fileNote = ''; this.render(); return; }
    if (k === 'attach') { if (!this.busy) this.$('#wbFile')?.click(); return; }
    if (k === 'unfile') { this.pending.splice(Number(v), 1); this.fileNote = ''; this.render(); return; }
    if (k === 'src') { this.srcOpen[Number(v)] = !this.srcOpen[Number(v)]; this.render(); return; }
    if (k === 'big') { this.big = v === '1'; this.render(); return; }
  };
  onSubmit = (e: Event) => {
    e.preventDefault();
    const inp = (e.target as HTMLElement).id === 'wbHomeForm' ? this.$('#wbHomeIn') : this.$('#wbTalkIn');
    let q = inp ? inp.value.trim() : '';
    if (!q && this.pending.length) q = FILE_Q;
    if (!q || this.busy || !inp) return;
    inp.value = '';
    this.ask(q, null);
  };
  /** 파일을 고르면 형식과 크기를 보고 입력창에 올려 둔다 (보내기를 눌러야 질문과 함께 간다) */
  onChange = async (e: Event) => {
    const inp = e.target as HTMLInputElement;
    if (inp.id !== 'wbFile' || !inp.files) return;
    const picked = Array.from(inp.files);
    inp.value = '';
    const notes: string[] = [];
    for (const f of picked) {
      if (this.refs.length + this.pending.length >= FILE_MAX) { notes.push('참조 파일은 한 상담에 ' + FILE_MAX + '개까지 올릴 수 있어요.'); break; }
      const ext = (f.name.split('.').pop() || '').toLowerCase();
      let type = FILE_EXT[ext] ?? '';
      if (!type) { notes.push(f.name + ': PDF, 이미지, TXT, CSV 파일만 올릴 수 있어요.'); continue; }
      let buf: ArrayBuffer | null = null;
      if (type.startsWith('image/') && f.size > FILE_BYTES && type !== 'image/gif') { const r = await shrink(f); if (r) { type = r.type; buf = r.buf; } }
      if (!buf) { if (f.size > FILE_BYTES) { notes.push(f.name + ': 파일 하나는 3MB까지 올릴 수 있어요.'); continue; } buf = await f.arrayBuffer(); }
      if (buf.byteLength > FILE_BYTES) { notes.push(f.name + ': 파일 하나는 3MB까지 올릴 수 있어요.'); continue; }
      const size = buf.byteLength;
      if ([...this.refs, ...this.pending].some((x) => x.name === f.name && x.size === size)) continue;
      this.pending.push({ name: f.name, type, size, data: b64(buf) });
    }
    this.fileNote = notes[0] ?? (CHAT_URL ? '' : '지금은 답변 서버에 연결되지 않아 파일 내용을 읽지 못해요.');
    this.render();
    (this.$('#wbTalkIn') ?? this.$('#wbHomeIn'))?.focus({ preventScroll: true });
  };
  onKey = (e: KeyboardEvent) => {
    const t = e.target as HTMLTextAreaElement;
    if (e.key === 'Enter' && !e.shiftKey && t.id === 'wbTalkIn' && !e.isComposing) { e.preventDefault(); t.form?.requestSubmit(); }
    if (e.key === 'Escape') { e.stopPropagation(); this.host.close(); }
  };
}
