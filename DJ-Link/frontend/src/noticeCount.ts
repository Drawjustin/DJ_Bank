// 기업마당 최신 공고 건수: vite.config가 빌드 때 public/ref/policy.html의 공고 데이터에서 센다
declare const __NOTICE_COUNT__: number;
export const NOTICE_COUNT = __NOTICE_COUNT__;
export const NOTICE_COUNT_TEXT = NOTICE_COUNT.toLocaleString('ko-KR');
