/**
 * DJ Bank 지원사업 화면 목록 — Figma '통합본(11/20금~)' 12/07 수정본 기준.
 * 모든 화면은 피그마에서 내보낸 이미지 + 클릭 영역(Hot)으로 보여준다.
 * 이미지: src/assets/dj/v2/s<코드>.webp (09·13 화면은 본문·사이드 메뉴·푸터 이미지를 합친 것)
 */
import { EXTRA, CHROME_FIND } from './extras';

const img = (name: string) => new URL(`../../assets/dj/v2/${name}.webp`, import.meta.url).href;

/**
 * [x, y, w, h, 종류, 대상] — 프레임 기준 좌표
 * NAVIGATE: 화면 이동 / URL: 새 창 / SCROLL: 같은 화면 y 위치로 / NOTE: 짧은 안내 / CHAT: AI 챗봇 열기('kakao'면 카카오톡 채팅창) / MAIN: WEHAGO 메인
 * NOTICE: 상세 내용 창(notices.ts) / DENY: 권한 안내 창 / LOAD: 잠깐 불러오는 표시(+대상 y로 스크롤) / TOGGLE: '켜짐|꺼짐' 안내 번갈아 / CONFIRM: '질문|완료' 확인 창 / PROFILE: 내 정보 메뉴
 */
export type HotSpec = [number, number, number, number, 'NAVIGATE' | 'URL' | 'SCROLL' | 'NOTE' | 'CHAT' | 'MAIN' | 'NOTICE' | 'DENY' | 'LOAD' | 'TOGGLE' | 'CONFIRM' | 'PROFILE', string];

export type ScreenDef = {
  code: string;
  title: string;
  w: number;
  h: number;
  img: string;
  hot: HotSpec[];
  /** [ms, 코드] 일정 시간 뒤 자동 이동 (로딩 화면) */
  auto?: [number, string];
};

const N = (x: number, y: number, w: number, h: number, to: string): HotSpec => [x, y, w, h, 'NAVIGATE', to];

// ── 피그마에서 직접 그린 화면 (상단 헤더 57px + 사이드 메뉴 240px) ──
const HEADER: HotSpec[] = [
  [0, 0, 200, 56, 'MAIN', ''],
  N(966, 10, 36, 36, '00-a'), // 알림
  N(1082, 10, 36, 36, '00-g'), // 이용가이드
  [1196, 6, 46, 46, 'CHAT', ''], // AI 챗봇
];
const SIDE_HOME = N(12, 122, 215, 40, '00');
const SIDE_FIND: HotSpec[] = [N(12, 224, 215, 40, '01'), N(38, 268, 189, 40, '01')];
/** 신청 현황 · 자금 비서 · 관심 공고 (09·10·12·13 화면) */
const SIDE_B: HotSpec[] = [...HEADER, SIDE_HOME, ...SIDE_FIND, N(12, 311, 215, 40, '09'), N(38, 352, 189, 40, '13'), N(12, 393, 215, 40, '10')];
/** 신청 현황 · 관심 공고 (05·05-0 화면) */
const SIDE_A: HotSpec[] = [...HEADER, SIDE_HOME, ...SIDE_FIND, N(12, 311, 215, 40, '09'), N(12, 352, 215, 40, '10')];
/** 보조금 지원 사업 줄이 있는 사이드 (04·07 화면) */
const SIDE_C: HotSpec[] = [...HEADER, SIDE_HOME, ...SIDE_FIND, N(38, 311, 189, 40, '01'), N(12, 355, 215, 40, '09'), N(12, 395, 215, 40, '10')];
/** 1280 폭 AI 추천 결과 화면 */
const SIDE_1280: HotSpec[] = [[0, 0, 200, 52, 'MAIN', ''], N(20, 100, 179, 33, '00'), N(36, 205, 150, 30, '01'), N(20, 238, 179, 33, '09'), N(20, 270, 179, 33, '10')];

// 신청 현황 공통: 관심 공고 보기 · 탭 · 상태 카드
const APPLY_TOP: HotSpec[] = [N(1166, 111, 174, 44, '10'), N(340, 207, 74, 36, '09'), N(424, 207, 110, 36, '09-5')];
const STATUS = (skip: string): HotSpec[] =>
  (['09-1', '09-2', '09-3', '09-4'] as const).map((c, i) => N(340 + 253 * i, 267, 241, 95, c === skip ? '09' : c));
// 자금 비서 탭
const FUND_TABS: HotSpec[] = [N(1166, 111, 174, 44, '10'), N(397, 87, 50, 14, '09'), N(340, 207, 80, 40, '13'), N(440, 207, 175, 40, '13-1'), N(647, 207, 100, 40, '13-2')];

// ── 화면 캡처로 들어온 화면 (왼쪽 아이콘 줄 + DJ Bank 메뉴) ──
/** 00 홈 · 00-g · 03-2 · 03-3 (1440×778 캡처) */
const CAP_HOME: HotSpec[] = [
  [0, 0, 200, 44, 'MAIN', ''], N(1158, 6, 30, 32, '00-a'), N(1212, 6, 28, 32, '00-g'), [1276, 4, 36, 36, 'CHAT', ''],
  N(55, 60, 175, 36, '00'), N(55, 518, 175, 28, '01'), N(55, 546, 175, 28, '09'), N(55, 574, 175, 28, '10'),
];
/** 02 기업 정보 선택 */
const CAP_02: HotSpec[] = [
  [0, 0, 200, 44, 'MAIN', ''], N(1158, 6, 30, 32, '00-a'), N(1212, 6, 28, 32, '00-g'), [1276, 4, 36, 36, 'CHAT', ''],
  N(55, 105, 175, 32, '00'), N(55, 562, 175, 30, '01'), N(55, 592, 175, 28, '09'), N(55, 619, 175, 28, '10'),
];
/** 01·03 (정책자금 찾기 · 공고 상세 캡처) */
const CAP_FIND: HotSpec[] = [
  [0, 0, 220, 60, 'MAIN', ''], N(1064, 12, 38, 38, '00-a'), N(1141, 12, 32, 38, '00-g'), [1224, 8, 42, 42, 'CHAT', ''],
  N(78, 145, 230, 36, '00'), N(72, 752, 236, 34, '01'), N(72, 790, 236, 32, '09'), N(72, 826, 236, 32, '10'),
];
/** 01 계열 위쪽 버튼 (AI 맞춤 추천 · 신청 현황 · 관심 공고) */
const FIND_TOP: HotSpec[] = [N(387, 344, 131, 35, '02'), N(528, 344, 139, 35, '09'), N(677, 344, 115, 35, '10')];
const cards = (y0: number, dy: number): HotSpec[] =>
  [0, 1, 2].flatMap((r) => [360, 713, 1067].map((x) => N(x, y0 + dy * r, 336, 250, '03')));
/** 03·03-1 공고 상세 위쪽 */
const DETAIL_TOP: HotSpec[] = [
  [384, 320, 144, 40, 'NOTE', '관심 공고에 저장했어요.'], N(539, 320, 117, 40, '03-2'), N(500, 152, 100, 18, '01'),
];

export const SCREENS: ScreenDef[] = [
  { code: '00', title: '홈 메인 (첫 팝업)', w: 1440, h: 756, img: img('s00'), hot: [...CAP_HOME, N(308, 224, 112, 32, '02'), N(1055, 295, 95, 27, '00-g'), N(1158, 295, 66, 27, '00-g'), N(1175, 670, 245, 70, '03')] },
  { code: '00-a', title: '알림 (정책자금 통합)', w: 1440, h: 1300, img: img('s00_a'), hot: [[0, 0, 200, 56, 'MAIN', ''], N(1062, 12, 36, 36, '00'), [1225, 8, 40, 40, 'CHAT', ''], N(72, 140, 233, 46, '00'), N(72, 755, 233, 30, '01'), N(1255, 70, 30, 30, '00'), N(930, 250, 350, 45, '03'), N(930, 410, 350, 45, '03'), N(930, 570, 350, 45, '03'), [1176, 300, 105, 36, 'NOTE', '관심 공고에 저장했어요.'], [1176, 460, 105, 36, 'NOTE', '관심 공고에 저장했어요.'], [1176, 620, 105, 36, 'NOTE', '관심 공고에 저장했어요.'], N(1195, 680, 95, 26, '09'), N(660, 690, 80, 70, '01'), N(800, 690, 80, 70, '09'), N(915, 690, 95, 70, '02')] },
  { code: '00-g', title: '이용가이드 팝업', w: 1440, h: 778, img: img('s00_g'), hot: [N(1058, 32, 48, 42, '00'), N(1035, 698, 60, 36, '00'), N(968, 698, 60, 36, '00')] },
  { code: '01', title: '정책자금 찾기 · 카드형', w: 1440, h: 1838, img: img('s01'), hot: [...CAP_FIND, ...FIND_TOP, N(1287, 496, 84, 33, '01-2'), N(1323, 623, 75, 31, '01-1'), ...cards(673, 288), N(1147, 1765, 224, 46, '02')] },
  { code: '01-1', title: '정책자금 찾기 · 목록형', w: 1440, h: 1716, img: img('s01_1'), hot: [...CAP_FIND, ...FIND_TOP, N(1287, 496, 84, 33, '01-2'), N(1232, 621, 83, 35, '01'), ...Array.from({ length: 10 }, (_, i) => N(368, 715 + 68.6 * i, 1040, 66, '03')), N(1149, 1643, 219, 46, '02')] },
  { code: '01-2', title: '정책자금 찾기 · 상세검색', w: 1440, h: 2315, img: img('s01_2'), hot: [...CAP_FIND, ...FIND_TOP, N(1287, 496, 84, 33, '01'), N(1322, 1098, 80, 35, '01-1'), ...cards(1168, 288), N(1149, 2238, 219, 48, '02')] },
  { code: '02', title: 'AI 맞춤 추천 · 기업 정보 선택', w: 1440, h: 777, img: img('s02'), hot: [...CAP_02, N(465, 143, 70, 24, '04'), N(700, 143, 90, 24, '06'), N(465, 108, 160, 22, '01')] },
  { code: '03', title: '공고 상세', w: 1440, h: 2365, img: img('s03'), hot: [...CAP_FIND, ...DETAIL_TOP, N(811, 755, 138, 35, '04'), ...[400, 738, 1075].map((x) => N(x, 1870, 320, 230, '03'))] },
  { code: '03-1', title: '공고 상세 · 동의 후', w: 1440, h: 2377, img: img('s03_1'), hot: [...CAP_FIND, ...DETAIL_TOP] },
  { code: '03-2', title: '신청 준비 · 자격 확인 안내', w: 1440, h: 776, img: img('s03_2'), hot: [...CAP_HOME, N(645, 657, 45, 30, '03-3'), N(495, 660, 60, 25, '03-3')] },
  { code: '03-3', title: '신청 준비 · 접수 완료 안내', w: 1440, h: 776, img: img('s03_3'), hot: [...CAP_HOME, N(1080, 408, 53, 30, '09'), N(1031, 408, 42, 30, '03-2'), N(940, 412, 55, 22, '09'), N(905, 478, 110, 42, '09'), N(815, 482, 85, 34, '09')] },
  { code: '04', title: 'AI 추천 · 이용 동의', w: 1440, h: 1298, img: img('s04'), hot: [N(1188, 1062, 64, 44, '03'), N(381, 152, 50, 16, '01'), N(434, 152, 52, 16, '01')] },
  { code: '05-0', title: 'AI 추천 · ERP 정보 불러오는 중', w: 1440, h: 947, img: img('s05_0'), hot: [...SIDE_A], auto: [2500, '05'] },
  { code: '05', title: 'AI 추천 · 기업 정보', w: 1440, h: 1841, img: img('s05'), hot: [...SIDE_A, N(1114, 1599, 64, 44, '04'), N(1187, 1599, 153, 44, '06')] },
  { code: '06', title: 'AI 추천 결과 · 결과 공개', w: 1280, h: 1989, img: img('s06'), hot: [...SIDE_1280, N(295, 420, 282, 40, '07'), ...[674, 917, 1150, 1594].map((y) => N(1003, y, 188, 44, '03-1')), N(984, 1801, 118, 44, '05'), N(1113, 1801, 117, 44, '01')] },
  { code: '06-1', title: 'AI 추천 결과 · 블러', w: 1280, h: 1879, img: img('s06_1'), hot: [...SIDE_1280, N(295, 420, 282, 40, '07'), N(558, 811, 384, 48, '06'), N(984, 1691, 118, 44, '05'), N(1113, 1691, 117, 44, '01')] },
  { code: '07', title: '조건 시뮬레이터 (카카오톡 알림)', w: 1440, h: 1668, img: img('s07'), hot: [...SIDE_C, N(1124, 1426, 216, 44, '06')] },
  { code: '07-1', title: '조건 시뮬레이터 · 카카오톡 알림', w: 1440, h: 1024, img: img('s07_1'), hot: [...SIDE_C, N(1404, 878, 30, 30, '07'), [1080, 912, 360, 68, 'CHAT', 'kakao']] },
  { code: '09', title: '신청 현황', w: 1440, h: 1944, img: img('s09'), hot: [...SIDE_B, ...APPLY_TOP, ...STATUS(''), ...[565, 829, 1092, 1356].map((y) => N(1115, y, 89, 36, '12')), N(1127, 1619, 77, 36, '09-4')] },
  { code: '09-1', title: '신청 현황 · 작성중', w: 1440, h: 1615, img: img('s09_1'), hot: [...SIDE_B, ...APPLY_TOP, ...STATUS('09-1'), ...[565, 829, 1092, 1356].map((y) => N(1115, y, 89, 36, '12'))] },
  { code: '09-2', title: '신청 현황 · 접수 완료', w: 1440, h: 1351, img: img('s09_2'), hot: [...SIDE_B, ...APPLY_TOP, ...STATUS('09-2'), ...[565, 829, 1092].map((y) => N(1142, y, 62, 36, '09-3'))] },
  { code: '09-3', title: '신청 현황 · 심사중', w: 1440, h: 824, img: img('s09_3'), hot: [...SIDE_B, ...APPLY_TOP, ...STATUS('09-3'), N(1127, 565, 77, 36, '09-4')] },
  { code: '09-4', title: '신청 현황 · 선정 완료', w: 1440, h: 1944, img: img('s09_4'), hot: [...SIDE_B, ...APPLY_TOP, ...STATUS('09-4')] },
  { code: '09-5', title: '신청 현황 통계', w: 1440, h: 1659, img: img('s09_5'), hot: [...SIDE_B, ...APPLY_TOP, N(340, 84, 80, 18, '09'), N(1151, 491, 149, 38, '13'), N(1013, 434, 110, 24, '13'), N(1164, 1422, 155, 26, '13')] },
  { code: '10', title: '관심 공고', w: 1440, h: 1835, img: img('s10'), hot: [...SIDE_B, N(429, 1397, 600, 27, '03'), N(1105, 399, 210, 42, '12'), N(1105, 685, 210, 42, '09-1'), N(1105, 945, 210, 42, '09-3'), N(1105, 1205, 210, 42, '09-2'), N(1105, 1465, 210, 42, '09-1'), N(1221, 1593, 119, 44, '09')] },
  { code: '12', title: '신청 준비 · 이어서 작성', w: 1440, h: 1810, img: img('s12'), hot: [...SIDE_B, N(400, 86, 52, 16, '09'), N(1080, 1568, 119, 44, '09'), [365, 1438, 154, 44, 'URL', 'https://fanfandaero.kr/portal/v2/preSprtBizPbancDetail.do?sprtBizCd=202603011200&sprtBizTrgtYn=Y&groupNo=']] },
  { code: '13', title: '자금 비서 · 자금 예측', w: 1440, h: 1806, img: img('s13'), hot: [...SIDE_B, ...FUND_TABS, [1056, 414, 244, 34, 'SCROLL', '1290'], N(573, 1518, 77, 32, '12'), N(891, 1518, 76, 32, '03'), N(1177, 1518, 107, 32, '09')] },
  { code: '13-1', title: '자금 비서 · 정책자금 거래내역', w: 1440, h: 1368, img: img('s13_1'), hot: [...SIDE_B, ...FUND_TABS] },
  { code: '13-2', title: '자금 비서 · 사후 관리', w: 1440, h: 1492, img: img('s13_2'), hot: [...SIDE_B, ...FUND_TABS] },
];

// 실제 서비스처럼 모든 버튼이 반응하도록 extras.ts 의 클릭 영역을 합친다 (넓은 영역은 뒤, 작은 버튼은 앞)
for (const s of SCREENS) {
  const x = EXTRA[s.code];
  if (x) s.hot = [...(x.back ?? []), ...s.hot, ...(x.front ?? [])];
}

// ── 피그마 화면도 정책자금 찾기와 같은 WEHAGO 머리말·왼쪽 메뉴로 통일 ──
// 이미지는 본문만 오른쪽(+dx)·아래(+66)로 옮겨 WEHAGO 틀에 붙인 것. 옛 머리말·사이드 메뉴 클릭 영역은 버리고 WEHAGO 틀 영역을 넣는다.
const WCHROME: HotSpec[] = [...CHROME_FIND, ...CAP_FIND];
const RECHROME: Record<string, { dx: number; side: number }> = Object.fromEntries([
  ...['05-0', '05', '07', '07-1', '09', '09-1', '09-2', '09-3', '09-4', '09-5', '10', '12', '13', '13-1', '13-2'].map((c) => [c, { dx: 41, side: 240 }]),
  ...['06', '06-1'].map((c) => [c, { dx: 131, side: 220 }]),
]);
const DY = 66;
function byCodeRaw(c: string) { return SCREENS.find((s) => s.code === c)!; }
byCodeRaw('04').hot.unshift(...WCHROME);
for (const s of SCREENS) {
  const r = RECHROME[s.code];
  if (!r) continue;
  const mv = (h: HotSpec): HotSpec | null => {
    const [x, y, w, hh, k, d] = h;
    if (x + w / 2 < r.side || y + hh / 2 < 57) return null;
    const dest = (k === 'SCROLL' || k === 'LOAD') && d !== '' && !isNaN(Number(d)) ? String(Number(d) + DY) : d;
    return [x + r.dx, y + DY, w, hh, k, dest];
  };
  s.hot = [...WCHROME, ...s.hot.map(mv).filter((h): h is HotSpec => !!h)];
  s.w = 1440;
  s.h += DY;
  const x = EXTRA[s.code];
  if (x) {
    const r4 = (a: [number, number, number, number]): [number, number, number, number] => [a[0] + r.dx, a[1] + DY, a[2], a[3]];
    x.checks?.forEach((c) => { c.hit = r4(c.hit); c.box = [c.box[0] + r.dx, c.box[1] + DY, c.box[2]]; });
    x.radios?.forEach((g) => g.items.forEach((it) => { it.hit = r4(it.hit); it.box = [it.box[0] + r.dx, it.box[1] + DY, it.box[2]]; }));
    x.drops?.forEach((d) => { d.hit = r4(d.hit); d.value = r4(d.value); });
    x.fields?.forEach((f) => { f.hit = r4(f.hit); });
  }
}

export const byCode = Object.fromEntries(SCREENS.map((s) => [s.code, s])) as Record<string, ScreenDef>;

/** 겹쳐 띄우는 이미지 (첫 팝업 · 챗봇 · 카카오톡) */
export const OVERLAY = {
  launch: img('o_launch'), // 901×621
  chatHome: img('o_chat_home'), // 315×514
  chatAnswer: img('o_chat_answer'), // 634×1002
  kakaoToast: img('o_kakao_toast'), // 720×304 (2배)
  kakaoChat: img('o_kakao_chat'), // 504×824
};
