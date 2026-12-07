/**
 * 상단 종 아이콘을 누르면 열리는 DJ Bank 알림 창 (기존 DJ Bank 알림 모양).
 * 전체 / 정책자금 / 보조금 탭으로 목록이 바뀌고, 모두읽음 · 모두삭제 · 관심 공고 저장이 실제로 동작한다.
 */
import { useState } from 'react';

type Item = { id: string; old?: boolean; kind: '정책자금' | '보조금'; urgent?: string; meta: string; title: string; why: string; prog?: number; to: string };

const ITEMS: Item[] = [
  { id: 'n1', kind: '정책자금', urgent: 'D-9', meta: '정책자금 · 작성중', title: '2026년 중소기업 정책자금 K-뷰티론 지원계획 공고 (2회차)', why: '', prog: 60, to: '12' },
  { id: 'n2', kind: '정책자금', meta: '정책자금 지원 사업 · 12.05 등록', title: '2026년 하반기 중소기업육성자금 경영안정자금 융자', why: '제주 소재 제조기업, 운전자금 목적', to: '03' },
  { id: 'n3', kind: '보조금', meta: '보조금 지원 사업 · 09.22 등록', title: '[전북 · 제주] 2026년 소모성자재(MRO) 납품 중소기업 공공조달 입찰 컨설팅(전주 · 제주) 참여기업 모집 공고', why: '제주 지역 공고, 판로 개척 목적', to: '03' },
  { id: 'n4', old: true, kind: '보조금', meta: '보조금 지원 사업 · 07.28 등록', title: '혁신기술 제조창업 기업지원 수혜기업 추가모집 공고(혁신기술 제조창업 공유공장 구축사업)', why: '제조업 대상, 수출 · 해외 진출 목적', to: '03' },
  { id: 'n5', old: true, kind: '보조금', meta: '보조금 지원 사업 · 04.01 등록', title: '2026년 투자연계형 기술확보지원사업(기술검증지원) 참여기업 모집 공고', why: '지원 한도 최대 6,000만 원, 수출 · 해외 진출 목적', to: '03' },
];

const BLD = (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#555" strokeWidth="1.6" strokeLinejoin="round"><rect x="4" y="4" width="10" height="16" rx="1" /><path d="M14 9h6v11h-6M7 8h4M7 12h4M7 16h4" /></svg>
);
const BELL = <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" /><path d="M10 21a2 2 0 0 0 4 0" /></svg>;
const BM = <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinejoin="round"><path d="M6 3h12v18l-6-4-6 4z" /></svg>;

export const NOTICE_UNREAD = ITEMS.filter((x) => !x.old).length;

export default function NoticePanel({ onClose, go, toast, read, setRead }: { onClose: () => void; go: (c: string) => void; toast: (m: string) => void; read: boolean; setRead: (v: boolean) => void }) {
  const [tab, setTab] = useState<'all' | '정책자금' | '보조금'>('all');
  const [cleared, setCleared] = useState(false);
  const [saved, setSaved] = useState<Record<string, boolean>>({});
  const list = cleared ? [] : ITEMS.filter((x) => tab === 'all' || x.kind === tab);
  const cnt = (k: 'all' | '정책자금' | '보조금') => (cleared ? 0 : ITEMS.filter((x) => k === 'all' || x.kind === k).length);
  const unread = read || cleared ? 0 : NOTICE_UNREAD;

  return (
    <aside className="djn" role="dialog" aria-label="알림">
      <style>{CSS}</style>
      <div className="hd">
        <span className="ttl">{BLD}제주은행</span>
        <span className="ur">안읽은 알림 <b>{unread}</b></span>
        <span style={{ flex: 1 }} />
        <button type="button" className="nb" onClick={() => { setRead(true); toast('알림을 모두 읽음으로 표시했어요.'); }}>모두읽음</button>
        <button type="button" className="nb" onClick={() => { setCleared(true); setRead(true); toast('알림을 모두 삭제했어요.'); }}>모두삭제</button>
        <button type="button" className="xbtn" aria-label="알림 닫기" onClick={onClose}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#666" strokeWidth="2" strokeLinecap="round"><path d="M6 6l12 12M18 6 6 18" /></svg>
        </button>
      </div>
      <div className="tabs" role="tablist">
        {(['all', '정책자금', '보조금'] as const).map((k) => (
          <button key={k} type="button" role="tab" aria-selected={tab === k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>
            {k === 'all' ? '전체' : k} {cnt(k)}
          </button>
        ))}
      </div>
      <div className="bd">
        {list.length > 0 && <div className="mon">2026년 12월</div>}
        {list.map((x) => (
          <div key={x.id} className={'ni' + (read || x.old ? ' read' : '')}>
            <span className="ico" style={{ background: x.urgent ? '#e5484d' : '#c3c8d8' }}>{x.urgent ? BELL : BM}</span>
            <div className="nc">
              <div className="meta">{x.meta}</div>
              <div className="msg">
                {x.urgent ? <span className="bdg r">긴급 · {x.urgent}</span> : <span className="bdg g">적합</span>}{' '}
                <a role="button" onClick={() => { onClose(); go(x.to); }}>{x.title}</a>
              </div>
              {x.prog !== undefined ? (
                <div className="row">
                  <span className="meter"><i style={{ width: `${x.prog}%` }} /></span>
                  <span className="pg">작성 {x.prog}%</span>
                  <button type="button" className="btn r" onClick={() => { onClose(); go(x.to); }}>이어서 작성</button>
                </div>
              ) : (
                <div className="row">
                  <span className="why">{x.why}</span>
                  <button type="button" className={'btn' + (saved[x.id] ? ' on' : '')} onClick={() => { const v = !saved[x.id]; setSaved((m) => ({ ...m, [x.id]: v })); toast(v ? '관심 공고에 저장했어요.' : '관심 공고에서 뺐어요.'); }}>
                    {saved[x.id] ? '저장됨' : '관심 공고 저장'}
                  </button>
                </div>
              )}
            </div>
          </div>
        ))}
        {list.length === 0 && <div className="empty">{cleared ? '새 알림이 없어요.' : '이 구분의 알림이 없어요.'}</div>}
      </div>
      <div className="ft">
        <span className="ttl">{BLD}(주)탐라코스랩</span>
        <a role="button" onClick={() => { onClose(); go('09'); }}>신청 현황 보기</a>
      </div>
    </aside>
  );
}

const CSS = `
.djn{position:absolute;left:860px;top:58px;width:440px;max-height:720px;z-index:60;background:#fff;border:1px solid #d6d9df;border-radius:2px;box-shadow:0 8px 24px rgba(17,24,39,.14);display:flex;flex-direction:column;overflow:hidden;font-family:'Noto Sans KR','Apple SD Gothic Neo',system-ui,sans-serif;color:#1f2329;animation:djl-pop .14s ease-out}
.djn button{font-family:inherit;cursor:pointer}
.djn .hd{display:flex;align-items:center;gap:8px;padding:12px 14px 12px 18px;border-bottom:1px solid #e9eaee}
.djn .ttl{display:inline-flex;align-items:center;gap:6px;font-weight:700;font-size:15px;color:#222}
.djn .ur{font-size:13px;color:#777;padding-left:8px;border-left:1px solid #ddd}
.djn .ur b{color:#2f5bea}
.djn .nb{border:1px solid #d6d9df;background:#fff;font-size:12px;padding:3px 9px;color:#444}
.djn .nb:hover{background:#f5f6f8}
.djn .xbtn{width:28px;height:28px;border:0;background:none;display:inline-flex;align-items:center;justify-content:center}
.djn .tabs{display:flex;border-bottom:1px solid #eef0f3}
.djn .tabs button{flex:1;border:0;background:none;padding:10px 0;font-size:13px;color:#4b5563;border-bottom:2px solid transparent;margin-bottom:-1px}
.djn .tabs button.on{color:#2f5bea;font-weight:700;border-bottom-color:#2f5bea}
.djn .bd{overflow-y:auto;flex:1}
.djn .mon{background:#f5f6f8;padding:9px 18px;font-size:13px;color:#444;border-bottom:1px solid #eceef2}
.djn .ni{display:grid;grid-template-columns:40px minmax(0,1fr);gap:12px;padding:14px 18px;border-bottom:1px solid #f0f1f4}
.djn .ni.read{opacity:.55}
.djn .ico{width:40px;height:40px;border-radius:50%;display:flex;align-items:center;justify-content:center}
.djn .nc{display:flex;flex-direction:column;gap:6px;min-width:0}
.djn .meta{font-size:12px;color:#888}
.djn .msg{font-size:14px;line-height:1.5}
.djn .msg a{color:#2f5bea;cursor:pointer}
.djn .msg a:hover{text-decoration:underline}
.djn .bdg{display:inline-flex;font-size:12px;font-weight:700;border-radius:5px;padding:1px 7px;color:#fff;vertical-align:1px}
.djn .bdg.r{background:#d92d20}
.djn .bdg.g{background:#0e7a4f}
.djn .row{display:flex;align-items:center;gap:8px}
.djn .why{flex:1;font-size:13px;color:#4b5563;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.djn .meter{flex:1;height:6px;border-radius:999px;background:#f5d0cc;overflow:hidden}
.djn .meter i{display:block;height:100%;background:#d92d20}
.djn .pg{font-size:13px;color:#d92d20;font-weight:700;white-space:nowrap}
.djn .btn{border:1px solid #2f5bea;background:#fff;color:#2f5bea;font-size:12.5px;font-weight:700;border-radius:6px;padding:5px 10px;white-space:nowrap}
.djn .btn.on{background:#e8eefe}
.djn .btn.r{border-color:#d92d20;color:#d92d20}
.djn .empty{padding:60px 0;text-align:center;font-size:14px;color:#888}
.djn .ft{display:flex;justify-content:space-between;align-items:center;padding:10px 18px;border-top:1px solid #e9eaee}
.djn .ft a{font-size:13px;color:#2f5bea;cursor:pointer}
`;
