/**
 * DJ Bank 이용가이드 (피그마 12/08 '이용가이드 29장' 기준)
 * 왼쪽: 서비스 소개 · 시작하기 · 주요기능(계좌관리 · 자금조달·투자 · 지원사업) · 문의사항
 * 오른쪽: 한 장에 한 단계씩 (n/N, 그림 양옆 ‹ ›, 아래 [이전] [다음]으로 전체 항목을 차례로 넘긴다)
 */
import { useEffect, useMemo, useState } from 'react';
import { GADMIN, GFAQ, GFEAT, GIMG, GSTART, GSUP, GSVC, type GPage } from './guideData';

type Page = GPage | { kind: 'svc' } | { kind: 'faq' };
type Item = { key: string; label: string; sec: 'svc' | 'start' | 'feat' | 'faq'; group?: string; title: string; desc: string; pages: Page[] };

const toPages = (rows: [string, string[], string][]): GPage[] => rows.map(([h, b, im]) => ({ h, b, img: GIMG[im] }));
const ITEMS: Item[] = [
  { key: 'svc', label: '서비스 소개', sec: 'svc', title: '서비스 소개', desc: 'WEHAGO 안에서 은행 업무를 처리하는 All-in-One 뱅킹 서비스입니다.', pages: [{ kind: 'svc' }] },
  { key: 'start', label: 'DJ Bank 시작하기', sec: 'start', title: 'DJ Bank 시작하기', desc: 'DJ Bank를 처음 이용할 때 필요한 설정을 안내합니다.', pages: toPages(GSTART) },
  { key: 'admin', label: '관리자 가이드', sec: 'start', title: '관리자 가이드', desc: '회사관리자가 DJ Bank 서비스 관리자와 권한을 설정합니다.', pages: toPages(GADMIN) },
  ...GFEAT.map((f, i): Item => ({ key: 'f:' + f.k, label: f.n, sec: 'feat', group: i < 5 ? '계좌관리' : '자금조달 · 투자', title: f.n, desc: f.d, pages: f.p })),
  ...GSUP.map((f): Item => ({ key: 'sup:' + f.k, label: f.n, sec: 'feat', group: '지원사업', title: f.n, desc: f.d, pages: f.p })),
  { key: 'faq', label: '문의사항', sec: 'faq', title: '문의사항', desc: '자주 묻는 질문을 확인할 수 있습니다.', pages: [{ kind: 'faq' }] },
];
/** 처음 열 때 보여 줄 항목: 지원사업 › 공고 찾기 */
export const GUIDE_FIRST_SUPPORT = 'sup:' + GSUP[0].k;

const H = (html: string) => ({ dangerouslySetInnerHTML: { __html: html } });
const Arrow = ({ d }: { d: 'l' | 'r' }) => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#444" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={d === 'l' ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7'} /></svg>
);

export default function GuideModal({ start, onClose }: { start?: string; onClose: () => void }) {
  const [it, setIt] = useState(() => Math.max(0, ITEMS.findIndex((x) => x.key === start)));
  const [pg, setPg] = useState(0);
  const [z, setZ] = useState(1);
  const [open, setOpen] = useState<number | null>(null);
  useEffect(() => {
    const fit = () => setZ(Math.max(0.55, Math.min(window.innerWidth / 1440, (window.innerHeight - 24) / 796)));
    fit();
    window.addEventListener('resize', fit);
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', esc);
    document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('resize', fit); window.removeEventListener('keydown', esc); document.body.style.overflow = ''; };
  }, [onClose]);

  const item = ITEMS[it];
  const page = item.pages[pg];
  const n = item.pages.length;
  const isFirst = it === 0 && pg === 0, isLast = it === ITEMS.length - 1 && pg === n - 1;
  const pick = (k: number) => { setIt(k); setPg(0); setOpen(null); };
  const next = () => { if (pg < n - 1) setPg(pg + 1); else if (it < ITEMS.length - 1) pick(it + 1); else onClose(); };
  const prev = () => { if (pg > 0) setPg(pg - 1); else if (it > 0) { setIt(it - 1); setPg(ITEMS[it - 1].pages.length - 1); setOpen(null); } };

  const groups = useMemo(() => ['계좌관리', '자금조달 · 투자', '지원사업'].map((g) => ({ g, items: ITEMS.map((x, k) => ({ x, k })).filter(({ x }) => x.group === g) })), []);
  const navBtn = (k: number) => (
    <button type="button" key={ITEMS[k].key} className={'gsub' + (k === it ? ' on' : '')} onClick={() => pick(k)}>{ITEMS[k].label}</button>
  );

  return (
    <div className="djg" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <style>{CSS}</style>
      <div className="gmw" role="dialog" aria-modal="true" aria-label="DJ Bank 이용가이드" style={{ transform: `scale(${z})` }}>
        <button type="button" className="gmx" aria-label="이용가이드 닫기" onClick={onClose}>
          <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#333" strokeWidth="1.4" strokeLinecap="round"><path d="M5 5l14 14M19 5 5 19" /></svg>
        </button>
        <aside className="gmn">
          <img src={GIMG.djlogo} alt="DJ Bank" />
          <button type="button" className={'gsec' + (item.sec === 'svc' ? ' on' : '')} onClick={() => pick(0)}>서비스 소개</button>
          <button type="button" className={'gsec' + (item.sec === 'start' ? ' on' : '')} onClick={() => pick(1)}>시작하기</button>
          {navBtn(1)}{navBtn(2)}
          <button type="button" className={'gsec' + (item.sec === 'feat' ? ' on' : '')} onClick={() => pick(3)}>주요기능</button>
          {groups.map(({ g, items }) => (
            <div key={g}>
              <div className="ggrp">{g}</div>
              {items.map(({ k }) => navBtn(k))}
            </div>
          ))}
          <button type="button" className={'gsec' + (item.sec === 'faq' ? ' on' : '')} onClick={() => pick(ITEMS.length - 1)}>문의사항</button>
        </aside>
        <div className="gmc">
          <h2>{item.title}<small>{item.desc}</small></h2>
          <div className="gmp">
            {n > 1 && <span className="gcnt">{pg + 1}/{n}</span>}
            {'kind' in page && page.kind === 'svc' && (
              <div className="gsum">
                <div className="gsl">
                  {GSVC.map(([ic, t, d]) => (
                    <div className="gsi" key={ic}><span className="ico"><img src={GIMG[ic]} alt="" /></span><div><strong {...H(t)} /><span {...H(d)} /></div></div>
                  ))}
                </div>
              </div>
            )}
            {'kind' in page && page.kind === 'faq' && (
              <div className="gfaq">
                <p className="gfq-n">자주 묻는 질문 <b>{GFAQ.length}</b>건</p>
                {GFAQ.map(([q, a], k) => (
                  <details key={q} open={open === k} onToggle={(e) => { if ((e.currentTarget as HTMLDetailsElement).open) setOpen(k); }}>
                    <summary onClick={(e) => { e.preventDefault(); setOpen(open === k ? null : k); }}><i>Q</i>{q}</summary>
                    <p><i>A</i><span {...H(a)} /></p>
                  </details>
                ))}
              </div>
            )}
            {!('kind' in page) && (
              <div className="gstep" key={`${it}-${pg}`}>
                {page.img ? <div className="gshot"><img src={page.img} alt="" /></div> : null}
                <h3 {...H(page.h)} />
                <ul>{page.b.map((t) => <li key={t} {...H(t)} />)}</ul>
                {page.note && <p className="gnote2" {...H(page.note)} />}
              </div>
            )}
            {!isFirst && <button type="button" className="garr l" aria-label="이전" onClick={prev}><Arrow d="l" /></button>}
            {!isLast && <button type="button" className="garr r" aria-label="다음" onClick={next}><Arrow d="r" /></button>}
          </div>
          <div className="gmft">
            <button type="button" className="o" disabled={isFirst} onClick={prev}>이전</button>
            <button type="button" className="f" onClick={next}>{isLast ? '닫기' : '다음'}</button>
          </div>
        </div>
      </div>
    </div>
  );
}

const CSS = `
.djg{position:fixed;inset:0;z-index:1000;background:rgba(0,0,0,.45);display:flex;align-items:center;justify-content:center;font-family:'Pretendard','Noto Sans KR','Apple SD Gothic Neo','Malgun Gothic',system-ui,sans-serif;animation:djl-pop .16s ease-out}
.djg *{box-sizing:border-box}
.djg button{font-family:inherit}
.djg .gmw{position:relative;flex:none;width:864px;height:796px;background:#fff;border-radius:40px;display:grid;grid-template-columns:166px minmax(0,1fr);grid-template-rows:minmax(0,1fr);gap:30px;padding:38px 34px 30px 34px;transform-origin:center}
.djg .gmx{position:absolute;right:42px;top:24px;border:0;background:none;cursor:pointer;z-index:4;padding:4px}
.djg .gmn{display:flex;flex-direction:column;align-items:stretch;padding-top:2px;overflow:auto;scrollbar-width:none}
.djg .gmn::-webkit-scrollbar{display:none}
.djg .gmn img{height:23px;width:auto;margin:2px 0 26px;align-self:flex-start}
.djg .gmn .gsec{border:0;background:none;text-align:left;font-size:16px;font-weight:700;color:#222;padding:5px 0 5px 14px;margin:6px 0 2px;cursor:pointer;border-left:3px solid transparent;display:block;line-height:1.3}
.djg .gmn .gsec.on{color:#1f5cff;border-left-color:#1f5cff}
.djg .gmn .ggrp{font-size:15px;color:#333;padding:12px 0 3px 11px;font-weight:600}
.djg .gmn .gsub{border:0;background:none;text-align:left;font-size:14px;color:#444;padding:3.5px 0 3.5px 18px;cursor:pointer;display:block;line-height:1.35;width:100%}
.djg .gmn .gsub::before{content:"ㄴ ";color:#9aa0aa;font-size:11px}
.djg .gmn .gsub:hover{color:#1f5cff}
.djg .gmn .gsub.on{color:#1f5cff;font-weight:700}
.djg .gmc{display:flex;flex-direction:column;min-width:0;min-height:0}
.djg .gmc h2{margin:4px 0 16px;font-size:18px;font-weight:800;color:#222;display:flex;align-items:baseline;gap:9px;flex-wrap:wrap;padding-right:48px;line-height:1.35}
.djg .gmc h2 small{font-size:13px;font-weight:400;color:#777;letter-spacing:-.4px;white-space:nowrap}
.djg .gmp{position:relative;background:#f1f4fc;border-radius:24px;padding:23px 36px 24px;min-height:0;flex:1;display:flex;flex-direction:column}
.djg .gcnt{position:absolute;right:21px;top:17px;z-index:2;background:#8f97a8;color:#fff;font-size:13px;font-weight:700;border-radius:999px;padding:3px 10px}
.djg .gstep{display:flex;flex-direction:column;overflow:auto;min-height:0;animation:djg-in .18s ease-out}
@keyframes djg-in{from{opacity:.3}to{opacity:1}}
.djg .gstep .gshot{width:473px;max-width:100%;margin:0 auto;border-radius:6px;overflow:hidden;box-shadow:0 2px 8px rgba(30,40,80,.12);flex:none;background:#fff}
.djg .gstep .gshot img{width:100%;height:auto;display:block}
.djg .gstep h3{margin:22px 0 8px;font-size:15px;font-weight:800;color:#222;line-height:1.6}
.djg .gstep ul{margin:0;padding:0;list-style:none}
.djg .gstep li{position:relative;padding-left:12px;font-size:13px;line-height:1.7;color:#333}
.djg .gstep li::before{content:"·";position:absolute;left:0;color:#555}
.djg .gnote2{margin:10px 0 0;font-size:12.5px;line-height:1.6;color:#e5484d}
.djg .garr{position:absolute;top:316px;transform:translateY(-50%);width:40px;height:40px;border-radius:50%;border:0;background:#fff;box-shadow:0 2px 8px rgba(0,0,0,.12);display:inline-flex;align-items:center;justify-content:center;cursor:pointer;z-index:3}
.djg .garr.l{left:-20px}
.djg .garr.r{right:-20px}
.djg .gmft{display:flex;justify-content:flex-end;gap:9px;margin-top:14px}
.djg .gmft button{height:38px;padding:0 16px;border-radius:7px;font-size:15px;cursor:pointer}
.djg .gmft .o{background:#fff;border:1px solid #d6d9df;color:#333}
.djg .gmft .o:disabled{color:#bbb;cursor:default}
.djg .gmft .f{background:#1f5cff;border:1px solid #1f5cff;color:#fff;font-weight:700}
.djg .gsum{overflow:auto}
.djg .gsum .gsl{background:#fff;border-radius:14px;padding:22px 24px;display:flex;flex-direction:column;gap:16px;margin-top:22px}
.djg .gsi{display:flex;align-items:center;gap:16px}
.djg .gsi .ico{width:64px;height:64px;border-radius:50%;background:#f2f4f9;display:inline-flex;align-items:center;justify-content:center;flex:none}
.djg .gsi .ico img{width:58px;height:58px}
.djg .gsi div{display:flex;flex-direction:column;gap:3px}
.djg .gsi strong{font-size:14.5px;color:#222}
.djg .gsi strong small{font-weight:400;color:#888;font-size:12px}
.djg .gsi span{font-size:12.5px;color:#444;line-height:1.55}
.djg .gfaq{background:#fff;border-radius:14px;padding:6px 20px 10px;overflow:auto;margin-top:22px}
.djg .gfq-n{margin:12px 0 8px;font-size:13.5px;color:#333}
.djg .gfq-n b{color:#1f5cff}
.djg .gfaq details{border-top:1px solid #eceef2}
.djg .gfaq summary{list-style:none;cursor:pointer;padding:13px 26px 13px 0;font-size:13.5px;font-weight:700;color:#222;position:relative;display:flex;gap:8px}
.djg .gfaq summary::-webkit-details-marker{display:none}
.djg .gfaq summary::after{content:"";position:absolute;right:6px;top:50%;width:7px;height:7px;border-right:1.5px solid #888;border-bottom:1.5px solid #888;transform:translateY(-70%) rotate(45deg)}
.djg .gfaq details[open] summary::after{transform:translateY(-20%) rotate(-135deg)}
.djg .gfaq i{font-style:normal;color:#1f5cff;font-weight:800;flex:none}
.djg .gfaq details p{margin:0 0 12px;padding:12px 14px;background:#f6f7fa;border-radius:8px;font-size:13px;line-height:1.6;color:#333;display:flex;gap:8px}
.djg .gfaq details p i{color:#e5484d}
`;
