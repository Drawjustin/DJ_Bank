/**
 * 신청 현황 통계(09-5)의 AI 핵심 요약은 매일 오전 9시(한국 시간)에 새로 만든다.
 * 지금이 오전 9시 전이면 어제 09:00, 지나면 오늘 09:00 이 '기준' 시각이다.
 * 화면을 열어 둔 채 9시가 지나면 다음 9시에 맞춰 다시 그린다 (nextAiRefreshMs).
 */
const KST = 9 * 3600e3;
const HOUR = 9;

/** 가장 최근 갱신 시각 (한국 시간 기준 연 · 월 · 일) */
export function aiStampDate(now = Date.now()) {
  const k = new Date(now + KST); // UTC 필드를 한국 시간으로 읽는다
  if (k.getUTCHours() < HOUR) k.setUTCDate(k.getUTCDate() - 1);
  const y = k.getUTCFullYear(), m = String(k.getUTCMonth() + 1).padStart(2, '0'), d = String(k.getUTCDate()).padStart(2, '0');
  return { y, m, d };
}

/** 다음 오전 9시까지 남은 밀리초 */
export function nextAiRefreshMs(now = Date.now()) {
  const k = new Date(now + KST);
  const next = Date.UTC(k.getUTCFullYear(), k.getUTCMonth(), k.getUTCDate(), HOUR) - KST;
  return (next > now ? next : next + 864e5) - now + 1000;
}

/** 신청 현황 통계 그림 속 날짜 글자 → 오늘 기준 글자. 키는 '원래 글자@줄 높이' */
export function aiStampRepl(now = Date.now()): Record<string, string> {
  const { y, m, d } = aiStampDate(now);
  return {
    '12.06 09:00 기준@360': `${m}.${d} 09:00 기준`,
    '누적 2024.01 ~ 2026.12 · ERP 연계 2026.12.06 09:00 업데이트@281': `누적 2024.01 ~ ${y}.${m} · ERP 연계 ${y}.${m}.${d} 09:00 업데이트`,
  };
}
