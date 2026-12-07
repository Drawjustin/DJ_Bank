/**
 * DJ Bank 홈(00): 기존 DJ Bank 홈 화면을 1440 폭으로 다시 찍은 본문 그림 + 클릭 영역.
 * 달력 날짜·캘린더/목록 전환은 view(다른 본문 그림)로, 배너 5장은 layer(겹쳐 그린 그림)로 바꾼다.
 */
import type { HotSpec } from './registry';

const c = (n: string) => new URL(`../../assets/dj/c/${n}.webp`, import.meta.url).href;
const N = (x: number, y: number, w: number, h: number, to: string): HotSpec => [x, y, w, h, 'NAVIGATE', to];
const D = (x: number, y: number, w: number, h: number, m: string): HotSpec => [x, y, w, h, 'DENY', m];
const U = (x: number, y: number, w: number, h: number, u: string): HotSpec => [x, y, w, h, 'URL', u];
const V = (x: number, y: number, w: number, h: number, v: string): HotSpec => [x, y, w, h, 'VIEW', v];
const T = (x: number, y: number, w: number, h: number, m: string): HotSpec => [x, y, w, h, 'NOTE', m];
const I = (x: number, y: number, w: number, h: number, k: string): HotSpec => [x, y, w, h, 'NOTICE', k];

/** 바로가기 아이콘 · 공지사항 · 이용가이드 (달력 위쪽은 모든 view 공통) */
const TOP: HotSpec[] = [
  D(376, 590, 127, 72, '계좌이체'), D(507, 590, 127, 72, '급여이체'), D(638, 590, 127, 72, '계좌조회'), D(768, 590, 127, 72, '이체결과조회'), D(899, 590, 127, 72, '비대면계좌개설'),
  D(376, 686, 127, 72, '비대면대출신청'), D(507, 686, 127, 72, '채권담보대출'), N(638, 686, 127, 72, '01'), N(768, 686, 127, 72, '09'), N(899, 686, 127, 72, '04'),
  I(1316, 595, 53, 22, 'notices'), I(1083, 714, 286, 24, 'ai-open'),
  ...[750, 786, 822, 858, 894].map((y) => N(1083, y, 286, 24, '03')),
  [1086, 1129, 129, 34, 'GUIDE', ''], [1223, 1129, 88, 34, 'GUIDE', ''],
  ...[0, 1, 2, 3, 4].map((i): HotSpec => [933 + 16 * i, 822, 16, 17, 'LAYER', String(i)]),
];
/** 배너별 버튼 (layer 번호 순) */
export const BANNER_HOT: HotSpec[][] = [
  [N(410, 1070, 150, 42, '04')],
  [D(410, 1070, 113, 42, '기업금융상품')],
  [D(410, 1070, 155, 42, '계좌이체')],
  [D(410, 1070, 127, 42, '비대면계좌개설'), D(547, 1070, 161, 42, '기업금융상품')],
  [D(410, 1070, 210, 42, '채권담보대출')],
];
export const BANNER = { rect: [366, 803, 671, 350] as [number, number, number, number], imgs: ['', c('h_bnr1'), c('h_bnr2'), c('h_bnr3'), c('h_bnr4')], every: 5000 };

const EV_DAYS = ['04', '07', '10', '11', '16', '18'];
const CAL_GRID: HotSpec[] = Array.from({ length: 31 }, (_, i) => {
  const d = i + 1, cell = d + 1; // 12월 1일은 화요일(둘째 칸)
  const col = cell % 7, row = Math.floor(cell / 7);
  const dd = String(d).padStart(2, '0');
  const x = [392, 532, 672, 812, 951, 1091, 1231][col], y = 1377 + 72 * row;
  return EV_DAYS.includes(dd) ? V(x, y, 140, 72, dd === '07' ? '' : dd) : T(x, y, 140, 72, `12월 ${d}일에는 열리는 교육 · 설명회가 없어요.`);
});
const MONTH: HotSpec[] = [T(391, 1294, 36, 36, '11월 교육 · 설명회는 모두 끝났어요.'), T(1335, 1294, 36, 36, '1월 일정은 기업마당에 올라오면 바로 보여드려요.')];
const CAL_TOOLS: HotSpec[] = [V(1243, 1242, 68, 36, ''), V(1315, 1242, 56, 36, 'list'), ...MONTH, ...CAL_GRID];
const CAL_TOOLS_LIST: HotSpec[] = [V(1243, 1242, 68, 36, ''), V(1315, 1242, 56, 36, 'list')];
const common = (h: number): HotSpec[] => [...TOP, I(358, h - 120, 52, 24, 'terms'), I(420, h - 120, 110, 24, 'privacy')];

export type HomeView = { img: string; h: number; hot: HotSpec[] };
export const HOME_BASE: HomeView = { img: c('h_base'), h: 2124, hot: [...common(2124), ...CAL_TOOLS, U(391,1770,980,70,'https://www.bizinfo.go.kr/web/lay1/bbs/S1T122C127/AX/210/view.do?eventInfoId=EVEN_000000000069833'), U(391,1840,980,70,'https://www.bizinfo.go.kr/web/lay1/bbs/S1T122C127/AX/210/view.do?eventInfoId=EVEN_000000000069702')] };
export const HOME_VIEWS: Record<string, HomeView> = {
  '04': { img: c('h_cal_04'), h: 2054, hot: [...common(2054), ...CAL_TOOLS, U(391,1770,980,70,'https://www.bizinfo.go.kr/web/lay1/bbs/S1T122C127/AX/210/view.do?eventInfoId=EVEN_000000000069834')] },
  '10': { img: c('h_cal_10'), h: 2123, hot: [...common(2123), ...CAL_TOOLS, U(391,1770,980,70,'https://www.bizinfo.go.kr/web/lay1/bbs/S1T122C127/AX/210/view.do?eventInfoId=EVEN_000000000069789'), U(391,1840,980,70,'https://www.bizinfo.go.kr/web/lay1/bbs/S1T122C127/AX/210/view.do?eventInfoId=EVEN_000000000069757')] },
  '11': { img: c('h_cal_11'), h: 2054, hot: [...common(2054), ...CAL_TOOLS, U(391,1770,980,70,'https://www.bizinfo.go.kr/web/lay1/bbs/S1T122C127/AX/210/view.do?eventInfoId=EVEN_000000000069787')] },
  '16': { img: c('h_cal_16'), h: 2054, hot: [...common(2054), ...CAL_TOOLS, U(391,1770,980,70,'https://www.bizinfo.go.kr/web/lay1/bbs/S1T122C127/AX/210/view.do?eventInfoId=EVEN_000000000069824')] },
  '18': { img: c('h_cal_18'), h: 2123, hot: [...common(2123), ...CAL_TOOLS, U(391,1770,980,70,'https://www.bizinfo.go.kr/web/lay1/bbs/S1T122C127/AX/210/view.do?eventInfoId=EVEN_000000000069700'), U(391,1840,980,70,'https://www.bizinfo.go.kr/web/lay1/bbs/S1T122C127/AX/210/view.do?eventInfoId=EVEN_000000000069698')] },
  'list': { img: c('h_cal_list'), h: 1927, hot: [...common(1927), ...CAL_TOOLS_LIST, U(391,1294,980,70,'https://www.bizinfo.go.kr/web/lay1/bbs/S1T122C127/AX/210/view.do?eventInfoId=EVEN_000000000069833'), U(391,1364,980,70,'https://www.bizinfo.go.kr/web/lay1/bbs/S1T122C127/AX/210/view.do?eventInfoId=EVEN_000000000069702'), U(391,1434,980,70,'https://www.bizinfo.go.kr/web/lay1/bbs/S1T122C127/AX/210/view.do?eventInfoId=EVEN_000000000069789'), U(391,1504,980,70,'https://www.bizinfo.go.kr/web/lay1/bbs/S1T122C127/AX/210/view.do?eventInfoId=EVEN_000000000069757'), U(391,1573,980,70,'https://www.bizinfo.go.kr/web/lay1/bbs/S1T122C127/AX/210/view.do?eventInfoId=EVEN_000000000069787'), U(391,1643,980,70,'https://www.bizinfo.go.kr/web/lay1/bbs/S1T122C127/AX/210/view.do?eventInfoId=EVEN_000000000069824')] },
};
