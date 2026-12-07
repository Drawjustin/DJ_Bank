/**
 * DJ Bank 이용가이드 — 지원사업 항목만 보여 준다.
 * 왼쪽 목록에서 항목을 누르면 그 항목의 안내가 처음부터 끝까지 한 화면에 모두 펼쳐진다(스크롤).
 */
import { useEffect, useRef, useState } from 'react';
import { GIMG, GSUP } from './guideData';

export const GUIDE_FIRST_SUPPORT = 'sup:' + GSUP[0].k;

const H = (html: string) => ({ dangerouslySetInnerHTML: { __html: html } });

export default function GuideModal({ start, onClose }: { start?: string; onClose: () => void }) {
  const [idx, setIdx] = useState(() => Math.max(0, GSUP.findIndex((f) => 'sup:' + f.k === start)));
  const [z, setZ] = useState(1);
  const body = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const fit = () => setZ(Math.max(0.6, Math.min((window.innerWidth * 0.6) / 760, (window.innerHeight - 40) / 700)));
    fit();
    window.addEventListener('resize', fit);
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', esc);
    document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('resize', fit); window.removeEventListener('keydown', esc); document.body.style.overflow = ''; };
  }, [onClose]);
  useEffect(() => { body.current?.scrollTo(0, 0); }, [idx]);

  const f = GSUP[idx];
  const isFirst = idx === 0, isLast = idx === GSUP.length - 1;

  return (
    <div className="djg" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <style>{CSS}</style>
      <div className="gmw" role="dialog" aria-modal="true" aria-label="DJ Bank 이용가이드" style={{ transform: `scale(${z})` }}>
        <button type="button" className="gmx" aria-label="이용가이드 닫기" onClick={onClose}>
          <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#555" strokeWidth="1.3" strokeLinecap="round"><path d="M5 5l14 14M19 5 5 19" /></svg>
        </button>
        <aside className="gmn">
          <img src={GIMG.djlogo} alt="DJ Bank" />
          <span className="gsec off on">지원사업</span>
          {GSUP.map((x, k) => (
            <button type="button" key={x.k} className={'gsub' + (k === idx ? ' on' : '')} onClick={() => setIdx(k)}>{x.n}</button>
          ))}
        </aside>
        <div className="gmc">
          <h2>{f.n}<small>{f.d}</small></h2>
          <div className="gmp wide">
            <div className="gall" ref={body}>
              {f.p.map((fp, i) => (
                <section className="gstep" key={i}>
                  {fp.img && <div className="gshot"><img src={fp.img} alt="" /></div>}
                  <h3 {...H(fp.h)} />
                  <ul>{fp.b.map((t) => <li key={t} {...H(t)} />)}</ul>
                  {fp.note && <p className="gnote2" {...H(fp.note)} />}
                </section>
              ))}
            </div>
          </div>
          <div className="gmft">
            <button type="button" className="o" disabled={isFirst} onClick={() => setIdx(Math.max(0, idx - 1))}>이전</button>
            <button type="button" className="f" onClick={() => (isLast ? onClose() : setIdx(idx + 1))}>{isLast ? '닫기' : '다음'}</button>
          </div>
        </div>
      </div>
    </div>
  );
}

const CSS = `
.djg{position:fixed;inset:0;z-index:1000;background:rgba(0,0,0,.45);display:flex;align-items:center;justify-content:center;font-family:'Noto Sans KR','Apple SD Gothic Neo','Malgun Gothic',system-ui,sans-serif;animation:djl-pop .16s ease-out}
.djg *{box-sizing:border-box}
.djg button{font-family:inherit}
.djg .gmw{position:relative;flex:none;width:760px;height:700px;background:#fff;border-radius:26px;display:grid;grid-template-columns:150px minmax(0,1fr);grid-template-rows:minmax(0,1fr);gap:22px;padding:32px 30px 26px 30px;overflow:hidden;transform-origin:center}
.djg .gmx{position:absolute;right:20px;top:18px;border:0;background:none;cursor:pointer;z-index:4}
.djg .gmn{display:flex;flex-direction:column;align-items:flex-start;gap:0;padding-top:2px;overflow:auto}
.djg .gmn img{height:20px;width:auto;margin:0 0 16px}
.djg .gmn .gsec{border:0;background:none;text-align:left;font-size:14.5px;font-weight:700;color:#444;padding:4px 0 4px 10px;margin:5px 0 1px;cursor:pointer;border-left:3px solid transparent;display:block;line-height:1.3}
.djg .gmn .gsec.on{color:#1f5cff;border-left-color:#1f5cff}
.djg .gmn .gsec.off{cursor:default}
.djg .gmn .ggrp{font-size:13px;color:#444;padding:6px 0 1px 10px;font-weight:500}
.djg .gmn .gsub{border:0;background:none;text-align:left;font-size:12.5px;color:#555;padding:2.5px 0 2.5px 14px;cursor:pointer;display:block;line-height:1.35}
.djg .gmn .gsub::before{content:"ㄴ ";color:#aaa;font-size:11px}
.djg .gmn .gsub:hover{color:#1f5cff}
.djg .gmn .gsub.on{color:#1f5cff}
.djg .gmc{display:flex;flex-direction:column;min-width:0;min-height:0}
.djg .gmc h2{margin:2px 0 12px;font-size:16px;font-weight:800;color:#222;display:flex;align-items:baseline;gap:8px;flex-wrap:wrap;padding-right:36px}
.djg .gmc h2 small{font-size:11.5px;font-weight:400;color:#888}
.djg .gmp{position:relative;background:#f1f4fc;border-radius:16px;padding:20px 22px;min-height:0;flex:1;display:flex;flex-direction:column}\n.djg .gmp>.gall{flex:1;min-height:0}
.djg .gmp>.gstep,.djg .gmp>.gsum,.djg .gmp>.gmi,.djg .gmp>.gfaq{max-height:100%;overflow:auto}
.djg .gmi p{margin:0;font-size:12.5px;line-height:1.65;color:#333}
.djg .gmi .bl{color:#2f5bea}
.djg .gmf{position:relative;margin-top:22px;background:#fff;border-radius:12px;padding:26px 22px 14px;display:flex;flex-direction:column;gap:10px}
.djg .gmf .pl{position:absolute;top:-14px;left:50%;transform:translateX(-50%);background:#2f5bea;color:#fff;font-weight:700;font-size:13px;padding:5px 16px;border-radius:999px;white-space:nowrap}
.djg .gmf .it{display:flex;gap:14px;align-items:center}
.djg .gmf .it .ico{width:50px;height:50px;border-radius:50%;background:#f2f4f9;display:inline-flex;align-items:center;justify-content:center;flex:none}
.djg .gmf .it .ico img{width:44px;height:44px}
.djg .gmf .it div{display:flex;flex-direction:column;gap:3px}
.djg .gmf .it strong{font-size:13.5px;color:#222}
.djg .gmf .it small{font-weight:400;color:#888;font-size:11px}
.djg .gmf .it span{font-size:11.5px;color:#333}
.djg .gcnt{position:absolute;right:18px;top:14px;z-index:2;background:#8f97a8;color:#fff;font-size:11.5px;font-weight:700;border-radius:999px;padding:2px 9px}
.djg .gall{max-height:100%;overflow:auto;padding-right:4px}\n.djg .gstep{display:flex;flex-direction:column}\n.djg .gall .gstep+.gstep{margin-top:22px;padding-top:22px;border-top:1px solid #dde3f0}
.djg .gstep .gshot{width:86%;margin:0 auto;border-radius:6px;overflow:hidden;box-shadow:0 2px 8px rgba(30,40,80,.12);flex:none}
.djg .gstep .gshot img{width:100%;height:auto;display:block}
.djg .gstep h3{margin:16px 0 6px;padding:0 2%;font-size:13.5px;font-weight:800;color:#222}
.djg .gstep ul{margin:0;padding:0 2%;list-style:none}
.djg .gstep li{position:relative;padding-left:10px;font-size:11.5px;line-height:1.65;color:#333}
.djg .gstep li::before{content:"·";position:absolute;left:0;color:#555}
.djg .gnote2{margin:8px 0 0;padding:0 2%;font-size:11px;line-height:1.6;color:#e5484d}
.djg .gsum .gsl{background:#fff;border-radius:12px;padding:20px 22px;display:flex;flex-direction:column;gap:14px;margin-top:6px}
.djg .gsi{display:flex;align-items:center;gap:16px}
.djg .gsi .ico{width:64px;height:64px;border-radius:50%;background:#f2f4f9;display:inline-flex;align-items:center;justify-content:center;flex:none}
.djg .gsi .ico img{width:58px;height:58px}
.djg .gsi div{display:flex;flex-direction:column;gap:3px}
.djg .gsi strong{font-size:13.5px;color:#222;display:flex;align-items:center;gap:6px}
.djg .gsi strong i{font-style:normal;width:16px;height:16px;border-radius:50%;background:#a7aebd;color:#fff;font-size:10.5px;display:inline-flex;align-items:center;justify-content:center}
.djg .gsi span{font-size:11.5px;color:#444}
.djg .gfree{margin:16px 0 0;font-size:12px;line-height:1.7;color:#222}
.djg .gnote{margin:8px 0 0;font-size:11.5px;line-height:1.7;color:#777}
.djg .gnote b{color:#666}
.djg .garr{position:absolute;top:50%;transform:translateY(-50%);width:34px;height:34px;border-radius:50%;border:0;background:#fff;box-shadow:0 2px 8px rgba(0,0,0,.12);display:inline-flex;align-items:center;justify-content:center;cursor:pointer;z-index:3}
.djg .garr.l{left:-17px}
.djg .garr.r{right:-17px}
.djg .gmft{display:flex;justify-content:flex-end;gap:8px;margin-top:12px}
.djg .gmft button{height:34px;padding:0 14px;border-radius:6px;font-size:13.5px;cursor:pointer}
.djg .gmft .o{background:#fff;border:1px solid #d6d9df;color:#333}
.djg .gmft .o:disabled{color:#bbb;cursor:default}
.djg .gmft .f{background:#1f5cff;border:1px solid #1f5cff;color:#fff;font-weight:700}
.djg .gfaq{background:#fff;border-radius:12px;padding:6px 18px 10px}
.djg .gfq-n{margin:10px 0 6px;font-size:12.5px;color:#333}
.djg .gfq-n b{color:#1f5cff}
.djg .gfaq details{border-top:1px solid #eceef2}
.djg .gfaq summary{list-style:none;cursor:pointer;padding:12px 26px 12px 0;font-size:12.5px;font-weight:700;color:#222;position:relative;display:flex;gap:8px}
.djg .gfaq summary::-webkit-details-marker{display:none}
.djg .gfaq summary::after{content:"";position:absolute;right:6px;top:50%;width:7px;height:7px;border-right:1.5px solid #888;border-bottom:1.5px solid #888;transform:translateY(-70%) rotate(45deg)}
.djg .gfaq details[open] summary::after{transform:translateY(-20%) rotate(-135deg)}
.djg .gfaq i{font-style:normal;color:#1f5cff;font-weight:800;flex:none}
.djg .gfaq details p{margin:0 0 12px;padding:12px 14px;background:#f6f7fa;border-radius:8px;font-size:12px;line-height:1.6;color:#333;display:flex;gap:8px}
.djg .gfaq details p i{color:#e5484d}
`;
