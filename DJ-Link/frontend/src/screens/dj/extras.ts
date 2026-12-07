/**
 * 화면 이미지 위의 "모든 버튼이 실제처럼 반응"하도록 덧붙이는 클릭 영역.
 * registry.ts 의 기본 이동(hot) 앞뒤로 합쳐진다: back(카드 전체 등 넓은 영역) → hot → front(작은 버튼).
 * 좌표는 프레임(1440 또는 1280) 기준.
 */
import type { HotSpec } from './registry';

export type Box = [number, number, number]; // x, y, 한 변
export type Check = { hit: [number, number, number, number]; box: Box; on: boolean; color: string; round?: boolean };
export type Radio = { items: { hit: [number, number, number, number]; box: Box }[]; sel: number; color: string };
export type Drop = { hit: [number, number, number, number]; options: string[]; value: [number, number, number, number]; size?: number };
export type Field = { hit: [number, number, number, number]; placeholder: string; size?: number; enter?: 'LOAD' };
/** 필수 체크가 모두 켜져야 눌리는 버튼 (all: 전체 선택 체크 번호, hide: 켜지면 가릴 안내 문구 영역) */
export type Gate = { all?: number; need: number[]; btn: [number, number, number, number]; label: string; to: string; msg: string; hide?: [number, number, number, number] };
export type Extra = { back?: HotSpec[]; front?: HotSpec[]; checks?: Check[]; radios?: Radio[]; drops?: Drop[]; fields?: Field[]; gate?: Gate };

const N = (x: number, y: number, w: number, h: number, to: string): HotSpec => [x, y, w, h, 'NAVIGATE', to];
const T = (x: number, y: number, w: number, h: number, msg: string): HotSpec => [x, y, w, h, 'NOTE', msg];
const I = (x: number, y: number, w: number, h: number, key: string): HotSpec => [x, y, w, h, 'NOTICE', key];
const D = (x: number, y: number, w: number, h: number, menu: string): HotSpec => [x, y, w, h, 'DENY', menu];
const L = (x: number, y: number, w: number, h: number, scrollTo = ''): HotSpec => [x, y, w, h, 'LOAD', scrollTo];
const BM = (x: number, y: number, w = 36, h = 36): HotSpec => [x, y, w, h, 'TOGGLE', '관심 공고에 저장했어요.|관심 공고에서 뺐어요.'];
const DEL = (x: number, y: number, w = 100, h = 36): HotSpec => [x, y, w, h, 'CONFIRM', '이 공고를 신청 현황 목록에서 삭제할까요?|목록에서 삭제했어요.'];

const BANK = ['비대면계좌개설', '계좌이체', '급여이체', '이체결과조회', '계좌조회'];
const FUND = ['비대면대출신청', '금융업무진행현황', '대출상환', '채권담보대출', '기업금융상품'];
/** 계좌관리 · 자금조달 메뉴 (이번 범위 밖 → 권한 안내) */
const bankMenus = (x: number, w: number, h: number, bankY: number[], fundY: number[]): HotSpec[] => [
  ...bankY.map((y, i) => D(x, y, w, h, BANK[i])),
  ...fundY.map((y, i) => D(x, y, w, h, FUND[i])),
];
const footer = (x: number, y: number): HotSpec[] => [I(x, y, 52, 22, 'terms'), I(x + 66, y, 110, 22, 'privacy')];
const pager = (x: number, y: number, w: number, h: number, listTop: number): HotSpec[] => [L(x, y, w, h, String(listTop))];

// ── 공통 머리말 ──
/** 01·01-1·01-2·03·03-1·00-a (캡처형, 왼쪽 아이콘 줄 있음) */
export const CHROME_FIND: HotSpec[] = [
  D(0, 62, 55, 740, 'WEHAGO 앱'),
  ...bankMenus(72, 236, 30, [255, 292, 330, 367, 405], [505, 543, 580, 618, 655]),
  N(72, 715, 236, 30, '01'),
  [955, 17, 92, 30, 'CHAT', ''], I(1103, 17, 30, 30, 'points'), I(1180, 17, 30, 30, 'org'), [1280, 12, 140, 40, 'PROFILE', ''],
];
/** 00 · 00-g · 03-2 · 03-3 (1440×778 캡처) */
const chromeHome = (bankY: number[], fundY: number[]): HotSpec[] => [
  D(0, 55, 44, 600, 'WEHAGO 앱'),
  ...bankMenus(55, 175, 26, bankY, fundY),
  [1075, 10, 72, 26, 'CHAT', ''], I(1189, 10, 22, 26, 'points'), I(1245, 10, 22, 26, 'org'), [1320, 6, 110, 32, 'PROFILE', ''],
];
/** 04~13 (피그마 1440, 머리말 57px) */
const HDR: HotSpec[] = [[850, 12, 93, 32, 'CHAT', ''], I(1028, 12, 26, 30, 'points'), I(1145, 12, 26, 30, 'org'), [1255, 8, 175, 40, 'PROFILE', '']];
const SIDE_A_X: HotSpec[] = [N(12, 190, 215, 30, '01'), ...bankMenus(12, 215, 34, [460, 500, 540, 580, 620], [725, 765, 805, 845, 885])];
const SIDE_B_X: HotSpec[] = [N(12, 190, 215, 30, '01'), ...bankMenus(12, 215, 34, [500, 540, 580, 620, 660], [765, 805, 845, 885, 925])];
const SIDE_C_X: HotSpec[] = [N(12, 190, 215, 30, '01'), ...bankMenus(12, 215, 34, [502, 542, 582, 622, 663], [767, 808, 848, 888, 928])];
const HDR_1280: HotSpec[] = [
  [1047, 14, 82, 28, 'CHAT', ''], [1140, 10, 130, 36, 'PROFILE', ''],
  N(20, 145, 100, 26, '01'), N(20, 175, 179, 28, '01'),
  ...bankMenus(20, 180, 28, [345, 378, 410, 443, 476], [548, 580, 613, 646, 680]),
];
const svc = (y: number, x = 12): HotSpec => D(x, y, 150, 30, '서비스 관리');

// ── 정책자금 찾기 공통 ──
const FIND_FILTER = (y0: number): HotSpec[] => [L(1165, y0, 60, 30), L(1232, y0, 48, 30)]; // 초기화 · 조회
const FIND_DROPS = (y: number): Drop[] => [
  { hit: [443, y, 200, 32], value: [452, y + 3, 140, 26], options: ['전체', '정책자금', '보조금 지원 사업'] },
  { hit: [715, y, 198, 32], value: [740, y + 3, 120, 26], options: ['전체', '금융', '기술', '인력', '수출', '내수', '창업', '경영'] },
  { hit: [985, y, 190, 32], value: [993, y + 3, 130, 26], options: ['전국', '제주', '서울', '부산', '대구', '경북', '전북', '대전'] },
];
const LIST_TOOLS = (y: number, listTop: number): HotSpec[] => [L(1125, y, 96, 32, String(listTop))];
const LIST_CHECKS = (y: number): Check[] => [
  { hit: [873, y - 3, 128, 24], box: [876, y, 16], on: true, color: '#2f6bf0' },
  { hit: [1003, y - 3, 116, 24], box: [1006, y, 16], on: false, color: '#2f6bf0' },
];
const cardBookmarks = (y0: number, dy: number): HotSpec[] =>
  [0, 1, 2].flatMap((r) => [642, 995, 1349].map((x) => BM(x, y0 + dy * r + 17, 34, 34)));

export const EXTRA: Record<string, Extra> = {
  '00': {
    back: [...chromeHome([145, 173, 201, 229, 257], [333, 361, 389, 417, 445]), svc(738, 55)],
    front: [
      N(55, 491, 175, 27, '01'), N(55, 521, 175, 27, '01'), N(55, 548, 175, 27, '09'), N(55, 576, 175, 27, '10'),
      ...[35, 62, 89, 116].map((y) => N(1040, y, 320, 26, '03')),
      L(1295, 381, 48, 26), L(1348, 381, 40, 26), L(292, 419, 28, 28), L(1361, 419, 28, 28),
      I(1081, 515, 145, 16, 'cal-4'), I(455, 569, 145, 16, 'cal-7'), I(925, 569, 145, 16, 'cal-10'), I(1081, 569, 145, 16, 'cal-11'),
      I(768, 623, 145, 16, 'cal-16'), I(1081, 623, 145, 16, 'cal-18'),
    ],
  },
  '00-a': {
    back: [...CHROME_FIND, N(862, 60, 440, 660, '00-a')],
    front: [
      T(1112, 72, 65, 26, '알림을 모두 읽음으로 표시했어요.'), [1185, 72, 65, 26, 'CONFIRM', '알림을 모두 삭제할까요?|알림을 모두 삭제했어요.'],
      L(870, 115, 135, 35), L(1005, 115, 145, 35), L(1150, 115, 140, 35),
      D(400, 600, 100, 80, '계좌이체'), D(540, 600, 100, 80, '급여이체'), D(680, 600, 100, 80, '계좌조회'), D(820, 600, 40, 80, '이체결과조회'),
      D(400, 690, 100, 80, '비대면대출신청'), D(540, 690, 100, 80, '채권담보대출'),
      N(410, 1070, 150, 42, '02'), N(1087, 1129, 128, 34, '00-g'), N(1223, 1129, 88, 34, '00-g'),
      I(1300, 595, 50, 22, 'notices'),
      ...[795, 833, 870, 905].map((y) => N(1080, y - 12, 260, 26, '03')),
      L(1243, 1243, 55, 34), L(1303, 1243, 68, 34),
    ],
  },
  '00-g': { back: [N(0, 0, 1440, 778, '00'), ...chromeHome([142, 170, 199, 227, 256], [333, 361, 390, 418, 446])], front: [L(512, 372, 36, 36), L(1076, 372, 36, 36)] },
  '01': {
    back: CHROME_FIND,
    front: [...FIND_FILTER(500), N(1232, 624, 82, 32, '01'), ...LIST_TOOLS(624, 640), ...cardBookmarks(673, 288), ...pager(695, 1538, 373, 37, 640), ...footer(380, 1718)],
    checks: LIST_CHECKS(630), drops: FIND_DROPS(545), fields: [{ hit: [455, 498, 668, 32], placeholder: '', enter: 'LOAD' }],
  },
  '01-1': {
    back: CHROME_FIND,
    front: [...FIND_FILTER(500), ...LIST_TOOLS(624, 640), ...pager(695, 1416, 373, 37, 640), ...footer(380, 1598)],
    checks: LIST_CHECKS(630), drops: FIND_DROPS(545), fields: [{ hit: [455, 498, 668, 32], placeholder: '', enter: 'LOAD' }],
  },
  '01-2': {
    back: CHROME_FIND,
    front: [
      ...FIND_FILTER(500), N(1232, 1103, 82, 32, '01'), ...LIST_TOOLS(1104, 1110), ...cardBookmarks(1168, 288),
      L(585, 795, 790, 60), L(585, 885, 790, 65), L(585, 975, 790, 65),
      ...pager(695, 2015, 373, 37, 1110), ...footer(380, 2195),
    ],
    checks: LIST_CHECKS(1107), drops: [...FIND_DROPS(545), { hit: [585, 735, 220, 36], value: [592, 740, 150, 26], options: ['전체', '소상공인', '소기업', '중소기업', '중견기업'] }],
    fields: [{ hit: [455, 498, 668, 32], placeholder: '', enter: 'LOAD' }, { hit: [586, 606, 130, 38], placeholder: '' }, { hit: [771, 606, 130, 38], placeholder: '' }],
  },
  '02': {
    back: [...chromeHome([187, 215, 243, 271, 299], [375, 403, 431, 459, 487]), N(55, 534, 175, 26, '01')],
    front: [N(466, 112, 40, 16, '00'), N(510, 112, 40, 16, '01')],
    checks: [
      ...[312, 349, 385, 422, 458, 495].map((y): Check => ({ hit: [485, y - 6, 260, 28], box: [487, y, 14], on: false, color: '#5b3fd6' })),
      ...([[496, true], [661, false], [781, false], [899, true], [1019, false]] as [number, boolean][]).map(([x, on]): Check => ({ hit: [x - 10, 657, 150, 30], box: [x, 665, 13], on, color: '#3b5bdb' })),
    ],
    drops: [{ hit: [485, 728, 195, 34], value: [493, 733, 150, 24], options: ['5천만 원 미만', '5천만 원 ~ 1억 원', '1억 원 ~ 3억 원', '3억 원 이상'] }],
  },
  '03': {
    back: CHROME_FIND,
    front: [N(380, 152, 40, 18, '00'), N(443, 152, 48, 18, '01'), [668, 320, 182, 40, 'URL', 'https://www.sbiz24.kr/'],
      ...[650, 988, 1326].map((x) => BM(x, 1873, 34, 30)), ...pager(753, 2137, 255, 36, 1800), ...footer(380, 2245)],
  },
  '03-1': {
    back: [...CHROME_FIND, ...[382, 720, 1058].map((x) => N(x, 1863, 322, 272, '03'))],
    front: [N(380, 152, 40, 18, '00'), N(443, 152, 48, 18, '01'), [668, 320, 182, 40, 'URL', 'https://www.sbiz24.kr/'],
      ...[652, 990, 1328].map((x) => BM(x, 1882, 34, 30)), ...pager(753, 2150, 255, 36, 1810), ...footer(380, 2257)],
  },
  '03-2': {
    back: chromeHome([142, 170, 199, 227, 256], [333, 361, 390, 418, 446]),
    front: [T(600, 660, 36, 25, '첫 번째 안내예요.')],
    checks: [317, 371, 424, 478].map((y): Check => ({ hit: [485, y - 6, 280, 28], box: [487, y, 15], on: false, color: '#2f6bf0' })),
  },
  '03-3': { back: chromeHome([142, 170, 199, 227, 256], [333, 361, 390, 418, 446]) },
  '04': {
    front: [
      I(1224, 782, 74, 36, 'terms-ai'), I(1224, 867, 74, 36, 'terms-erp'), I(1224, 952, 74, 36, 'terms-alarm'),
      I(1306, 783, 34, 34, 'terms-ai'), I(1306, 868, 34, 34, 'terms-erp'), I(1306, 953, 34, 34, 'terms-alarm'),
      ...footer(380, 1178),
    ],
    checks: [
      { hit: [406, 693, 950, 47], box: [420, 702, 20], on: false, color: '#2f5bea' },
      ...[790, 875, 960].map((y): Check => ({ hit: [410, y - 14, 800, 48], box: [424, y, 20], on: false, color: '#2f5bea' })),
    ],
    gate: { all: 0, need: [1, 2], btn: [1262, 1062, 119, 44], label: '동의하고 다음', to: '05-0', msg: '필수 항목에 동의해 주세요.', hide: [1000, 1066, 180, 36] },
  },
  '05-0': { back: [...HDR, ...SIDE_A_X] },
  '05': {
    back: [...HDR, ...SIDE_A_X, svc(1795)],
    front: [N(340, 86, 45, 16, '00'), N(390, 86, 45, 16, '01'), ...footer(335, 1712)],
    checks: [
      ...([[301, true], [370, true], [439, true], [508, true], [577, false], [646, true], [715, false], [784, false]] as [number, boolean][]).map(([y, on]): Check => ({ hit: [365, y - 12, 300, 44], box: [369, y, 18], on, color: '#5b3fd6' })),
      ...([[380, true], [599, false], [756, false], [914, true], [1071, false], [1198, false]] as [number, boolean][]).map(([x, on]): Check => ({ hit: [x - 15, 1010, 150, 40], box: [x, 1022, 16], on, color: '#5b3fd6' })),
    ],
    radios: [{ items: [{ hit: [362, 1213, 140, 30], box: [365, 1219, 18] }, { hit: [362, 1268, 100, 30], box: [365, 1274, 18] }], sel: 0, color: '#5b3fd6' }],
    drops: [{ hit: [527, 1223, 260, 44], value: [535, 1231, 200, 28], size: 16, options: ['5천만 원 미만', '5천만 원 ~ 1억 원', '1억 원 ~ 3억 원', '3억 원 이상'] }],
    fields: [{ hit: [365, 1098, 640, 42], placeholder: '' }],
  },
  '06': {
    back: [...[548, 790, 1033, 1253, 1475].map((y) => N(270, y, 960, 225, '03-1'))],
    front: [
      ...HDR_1280, L(950, 500, 63, 32), L(1020, 500, 65, 32), L(1093, 500, 65, 32), L(1165, 500, 65, 32),
      ...[572, 813, 1055, 1277, 1500].map((y) => BM(923, y, 44, 44)),
      T(1003, 1367, 188, 44, '접수가 시작되면 알림으로 알려드릴게요.'),
      ...pager(627, 1707, 245, 36, 490), ...footer(270, 1878),
    ],
  },
  '06-1': { back: [T(270, 500, 960, 1170, '개인 정보 수집·이용에 동의하면 추천 결과를 볼 수 있어요.')], front: [...HDR_1280, ...footer(270, 1768)] },
  '07': {
    back: [...HDR, ...SIDE_C_X, svc(1618)],
    front: [
      L(340, 216, 130, 36), T(680, 315, 120, 28, '벤처기업 인증을 받으면 8건이 새로 열려요.'), L(787, 403, 92, 32), L(887, 403, 92, 32),
      T(897, 463, 62, 36, '이미 적용된 조건이에요.'),
      ...[645, 827, 1010, 1192].map((y) => L(870, y, 89, 36)),
      ...[580, 658, 835, 935, 1015, 1095, 1195].map((y) => N(1025, y, 290, 66, '03')),
      ...pager(537, 1366, 245, 36, 400), ...footer(335, 1540),
      N(340, 86, 45, 16, '00'),
    ],
  },
  '07-1': {
    back: [...HDR, ...SIDE_C_X],
    front: [L(340, 216, 130, 36), T(680, 315, 120, 28, '벤처기업 인증을 받으면 8건이 새로 열려요.'), L(787, 403, 92, 32), L(887, 403, 92, 32), ...[645, 827].map((y) => L(870, y, 89, 36)), ...[580, 658, 735].map((y) => N(1025, y, 290, 66, '03'))],
  },
  '09': {
    back: [...HDR, ...SIDE_B_X, svc(1893), ...[387, 650, 914, 1177, 1441].map((y) => N(340, y, 1000, 240, '03'))],
    front: [...[565, 829, 1092, 1356, 1619].map((y) => DEL(1215, y)), ...pager(645, 1693, 390, 34, 380), ...footer(335, 1817), N(340, 86, 45, 16, '00')],
  },
  '09-1': { back: [...HDR, ...SIDE_B_X, ...[387, 650, 914, 1177].map((y) => N(340, y, 1000, 240, '03'))], front: [...[565, 829, 1092, 1356].map((y) => DEL(1215, y)), N(340, 86, 45, 16, '00')] },
  '09-2': { back: [...HDR, ...SIDE_B_X, ...[387, 650, 914].map((y) => N(340, y, 1000, 240, '03'))], front: [...[565, 829, 1092].map((y) => DEL(1215, y)), N(340, 86, 45, 16, '00')] },
  '09-3': { back: [...HDR, ...SIDE_B_X, N(340, 387, 1000, 240, '03')], front: [DEL(1215, 565), N(340, 86, 45, 16, '00')] },
  '09-4': { back: [...HDR, ...SIDE_B_X, ...[387, 650, 914, 1177, 1441].map((y) => N(340, y, 1000, 240, '03'))], front: [...[565, 829, 1092, 1356, 1619].map((y) => DEL(1215, y)), N(340, 86, 45, 16, '00')] },
  '09-5': {
    back: [...HDR, ...SIDE_B_X, svc(1610)],
    front: [[382, 437, 95, 18, 'SCROLL', '740'], [698, 437, 100, 18, 'SCROLL', '1100'], T(855, 802, 112, 22, '진행 중인 8건은 결과가 나오면 추이에 반영돼요.'),
      ...[1180, 1246, 1312, 1378].map((y) => N(1028, y, 290, 55, '13-2')), N(340, 86, 45, 16, '00'), ...footer(335, 1530)],
  },
  '10': {
    back: [...HDR, ...SIDE_B_X, svc(1800), ...[258, 545, 805, 1065, 1325].map((y) => N(340, y, 1000, 262, '03'))],
    front: [L(340, 198, 68, 36), L(1220, 198, 120, 36), ...[281, 567, 827, 1088, 1348].map((y) => BM(1045, y, 40, 40)), N(340, 86, 45, 16, '00'), ...footer(335, 1707)],
    fields: [{ hit: [945, 200, 250, 32], placeholder: '', enter: 'LOAD', size: 14 }],
  },
  '12': {
    back: [...HDR, ...SIDE_B_X, svc(1772)],
    front: [N(450, 208, 115, 18, '03'), N(340, 86, 45, 16, '00'), T(1208, 1568, 132, 44, '자격 확인과 서류 준비를 모두 체크하면 누를 수 있어요.'), ...footer(335, 1680)],
    checks: [
      ...[476, 548, 619, 691].map((y): Check => ({ hit: [365, y - 8, 600, 36], box: [369, y, 20], on: true, color: '#2f5bea' })),
      ...([[907, true], [955, false], [1028, false], [1099, false], [1171, false]] as [number, boolean][]).map(([y, on]): Check => ({ hit: [365, y - 8, 500, 36], box: [369, y, 20], on, color: '#2f5bea' })),
    ],
  },
  '13': {
    back: [...HDR, ...SIDE_B_X, svc(1771), N(365, 1378, 302, 186, '12'), N(681, 1378, 302, 186, '03'), N(997, 1378, 302, 186, '09')],
    front: [I(1243, 272, 82, 18, 'accounts'), I(1056, 452, 244, 30, 'loan'), T(1278, 560, 40, 24, 'K-뷰티론 2회차를 반영한 예측이에요.'), I(870, 1207, 446, 30, 'add-schedule'), I(508, 1573, 140, 20, 'loan'), N(340, 86, 45, 16, '00'), ...footer(335, 1678)],
  },
  '13-1': {
    back: [...HDR, ...SIDE_B_X, svc(1318), ...Array.from({ length: 9 }, (_, i) => I(365, 638 + 46 * i, 950, 46, 'tx'))],
    front: [
      I(1243, 272, 82, 18, 'accounts'), I(1062, 272, 175, 18, 'accounts'),
      L(340, 318, 52, 34), L(402, 318, 122, 34), L(534, 318, 142, 34), L(686, 318, 84, 34), L(780, 318, 90, 34), L(880, 318, 116, 34),
      L(1302, 358, 40, 24),
      T(1265, 738, 46, 28, '꼬리표를 확인했어요.'), T(1263, 1015, 48, 28, '정책자금 거래에서 제외했어요.'),
      T(1102, 1125, 90, 30, '정책자금 거래내역_2026-12.xlsx 파일을 내려받았어요.'), T(1202, 1125, 118, 30, '정산 장부로 9건을 보냈어요.'),
      N(340, 86, 45, 16, '00'), ...footer(335, 1240),
    ],
    drops: [{ hit: [1115, 355, 88, 30], value: [1120, 359, 70, 22], size: 13, options: ['최근 1개월', '최근 3개월', '최근 6개월', '올해'] }],
  },
  '13-2': {
    back: [...HDR, ...SIDE_B_X, svc(1442), ...[532, 586, 640, 694, 748].map((y) => N(925, y, 400, 52, '13-1'))],
    front: [
      I(1243, 272, 82, 18, 'accounts'),
      I(803, 540, 72, 28, 'docs-jq'), I(803, 594, 72, 28, 'extend'), I(793, 648, 82, 28, 'report'), T(827, 702, 48, 28, '청년 4명 고용 유지를 확인했어요.'), I(803, 756, 72, 28, 'repay'),
      T(1044, 1154, 140, 30, '집행내역 초안을 만들었어요. 정산 서류 패키지에 추가했어요.'), I(894, 1208, 96, 32, 'extend'),
      N(340, 86, 45, 16, '00'), ...footer(335, 1364),
    ],
  },
};
