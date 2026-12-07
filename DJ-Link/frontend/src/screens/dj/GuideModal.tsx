/**
 * DJ Bank 이용가이드 (실제 DJ Bank 이용가이드 창 모양).
 * 왼쪽 목록의 항목을 누르면 그 항목의 첫 장이 열리고, 이전/다음·좌우 화살표로 넘긴다.
 */
import { useEffect, useState } from 'react';
import { GADMIN, GFAQ, GFEAT, GIMG, GSTART, GSUP, GSVC, type GPage } from './guideData';

type Item =
  | { key: 'intro'; title: string }
  | { key: 'start'; title: string; i: number; of: number; st?: [string, string[], string] }
  | { key: 'admin'; title: string; desc: string; i: number; of: number; st: [string, string[], string] }
  | { key: string; title: string; desc: string; i: number; of: number; fp: GPage }
  | { key: 'faq'; title: string; desc: string };

const GM: Item[] = [{ key: 'intro', title: 'DJ Bank?' }];
GM.push({ key: 'start', title: 'DJ Bank 시작하기', i: 0, of: 6 });
GSTART.forEach((st, k) => GM.push({ key: 'start', title: 'DJ Bank 시작하기', i: k + 1, of: 6, st }));
GADMIN.forEach((st, k) => GM.push({ key: 'admin', title: '관리자 가이드', desc: '사용자별 계좌 권한을 설정하고, 연동 계좌와 사용자 활동 내역을 관리할 수 있습니다.', i: k, of: 7, st }));
GFEAT.forEach((f) => f.p.forEach((fp, i) => GM.push({ key: 'f:' + f.k, title: f.n, desc: f.d, i, of: f.p.length, fp })));
GSUP.forEach((f) => f.p.forEach((fp, i) => GM.push({ key: 'sup:' + f.k, title: f.n, desc: f.d, i, of: f.p.length, fp })));
GM.push({ key: 'faq', title: '문의사항', desc: 'DJ Bank의 자주 묻는 질문 또는 이용가이드를 간편하고 쉽게 활용해보세요.' });
const first = (key: string) => GM.findIndex((g) => g.key === key);

export const GUIDE_FIRST_SUPPORT = 'sup:' + GSUP[0].k;

const BANK: [string, string][] = [['open', '비대면 계좌개설'], ['transfer', '계좌이체'], ['payroll', '급여이체'], ['result', '이체결과 조회'], ['inquiry', '계좌조회']];
const FUND: [string, string][] = [['loan', '비대면 대출신청'], ['progress', '금융업무 진행현황'], ['repay', '대출상환'], ['bond', '채권담보대출']];

const H = (html: string) => ({ dangerouslySetInnerHTML: { __html: html } });

function Body({ g }: { g: Item }) {
  const cnt = 'of' in g ? <span className="gcnt">{g.i + 1}/{g.of}</span> : null;
  if (g.key === 'intro')
    return (
      <div className="gmi">
        <p>
          DJ Bank는 중소기업을 위한 <b className="bl">차세대 디지털 기업금융 특화 All in ONE 플랫폼</b> 입니다.<br />
          더존비즈온의 WEHAGO와 신한금융그룹 계열사 제주은행의 뱅킹 서비스가 융합되어, 계좌 개설부터 이체, 조회,<br />
          대출 신청 및 상환까지 모든 금융 업무를 WEHAGO 내에서 원스톱으로 지원하는 <b className="bl">기업특화뱅킹서비스</b>입니다.
        </p>
        <div className="gmf">
          <span className="pl">DJ Bank만의 차별화된 기능</span>
          {GSVC.map((x) => (
            <div className="it" key={x[0]}>
              <span className="ico"><img src={GIMG[x[0]]} alt="" /></span>
              <div><strong {...H(x[1])} /><span {...H(x[2])} /></div>
            </div>
          ))}
        </div>
      </div>
    );
  if (g.key === 'faq')
    return (
      <div className="gfaq">
        <p className="gfq-n">질문 <b>{GFAQ.length}</b></p>
        {GFAQ.map((q) => (
          <details key={q[0]}>
            <summary><i>Q.</i>{q[0]}</summary>
            <p><i>A.</i>{q[1]}</p>
          </details>
        ))}
      </div>
    );
  if ('fp' in g)
    return (
      <div className="gstep">
        {cnt}
        {g.fp.img && <div className="gshot"><img src={g.fp.img} alt="" /></div>}
        <h3 {...H(g.fp.h)} />
        <ul>{g.fp.b.map((t) => <li key={t} {...H(t)} />)}</ul>
        {g.fp.note && <p className="gnote2" {...H(g.fp.note)} />}
      </div>
    );
  if ('st' in g && g.st)
    return (
      <div className="gstep">
        {cnt}
        <div className="gshot"><img src={GIMG[g.st[2]]} alt="" /></div>
        <h3 {...H(g.st[0])} />
        <ul>{g.st[1].map((t) => <li key={t} {...H(t)} />)}</ul>
      </div>
    );
  // 시작하기 요약
  const steps: [string, string, string][] = [
    ['g_dist', 'DJ Bank 서비스 배포 받기', '회사관리자가 DJ Bank를 이용할 사용자에게 서비스를 배포합니다.'],
    ['g_term', '이용약관 동의 및 법인 공동인증서 로그인', '이용약관에 동의한 후, 기업 계좌 및 서비스 가입 상태를 확인하기 위해 법인 공동인증서로 로그인합니다.'],
    ['g_bank', 'DJ Bank 이용하기', '계좌조회 · 이체 · 대출 신청 등 필요한 금융 업무를 이용합니다.'],
  ];
  return (
    <div className="gsum">
      {cnt}
      <div className="gsl">
        {steps.map((x, k) => (
          <div className="gsi" key={x[0]}>
            <span className="ico"><img src={GIMG[x[0]]} alt="" /></span>
            <div><strong><i>{k + 1}</i>{x[1]}</strong><span>{x[2]}</span></div>
          </div>
        ))}
      </div>
      <p className="gfree">DJ Bank는 정식 출시를 기념하여 현재 전 기능을 <b>한시적으로 무상 제공</b>하고 있습니다.<br />향후 유료 서비스로 전환될 경우 <b>사전에 별도로 안내</b>해 드릴 예정입니다.</p>
      <p className="gnote">※ 무료 이용 기간 및 유료 전환 시점은 <b>서비스 정책에 따라 변경될 수 있습니다.</b><br />※ <b>이용 대상</b> : Smart A 10 회계관리 또는 급여관리를 이용 중인 법인사업자</p>
    </div>
  );
}

export default function GuideModal({ start, onClose }: { start?: string; onClose: () => void }) {
  const [idx, setIdx] = useState(() => Math.max(0, start ? first(start) : 0));
  const [z, setZ] = useState(1);
  useEffect(() => {
    const fit = () => setZ(Math.max(0.6, Math.min((window.innerWidth * 0.6) / 760, (window.innerHeight - 40) / 700)));
    fit();
    window.addEventListener('resize', fit);
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', esc);
    document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('resize', fit); window.removeEventListener('keydown', esc); document.body.style.overflow = ''; };
  }, [onClose]);

  const g = GM[idx];
  const cur = g.key;
  const isFirst = idx === 0, isLast = idx === GM.length - 1;
  const inStart = cur === 'start' || cur === 'admin';
  const inFeat = cur.startsWith('sup:') || cur.startsWith('f:');
  const sub = (key: string, label: string) => (
    <button type="button" key={key} className={'gsub' + (cur === key ? ' on' : '')} onClick={() => setIdx(first(key))}>{label}</button>
  );
  const wide = 'st' in g || 'fp' in g || cur === 'start';
  const desc = 'desc' in g ? g.desc : '';

  return (
    <div className="djg" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <style>{CSS}</style>
      <div className="gmw" role="dialog" aria-modal="true" aria-label="DJ Bank 이용가이드" style={{ transform: `scale(${z})` }}>
        <button type="button" className="gmx" aria-label="이용가이드 닫기" onClick={onClose}>
          <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#555" strokeWidth="1.3" strokeLinecap="round"><path d="M5 5l14 14M19 5 5 19" /></svg>
        </button>
        <aside className="gmn">
          <img src={GIMG.djlogo} alt="DJ Bank" />
          <button type="button" className={'gsec' + (cur === 'intro' ? ' on' : '')} onClick={() => setIdx(0)}>서비스 소개</button>
          <button type="button" className={'gsec' + (inStart ? ' on' : '')} onClick={() => setIdx(first('start'))}>시작하기</button>
          {sub('start', 'DJ Bank 시작하기')}
          {sub('admin', '관리자 가이드')}
          <span className={'gsec off' + (inFeat ? ' on' : '')}>주요기능</span>
          <span className="ggrp">계좌관리</span>
          {BANK.map(([k, n]) => sub('f:' + k, n))}
          <span className="ggrp">자금조달 · 투자</span>
          {FUND.map(([k, n]) => sub('f:' + k, n))}
          <span className="ggrp">지원사업</span>
          {GSUP.map((f) => sub('sup:' + f.k, f.n))}
          <button type="button" className={'gsec' + (cur === 'faq' ? ' on' : '')} onClick={() => setIdx(first('faq'))}>문의사항</button>
        </aside>
        <div className="gmc">
          <h2>{g.title}{desc && <small>{desc}</small>}</h2>
          <div className={'gmp' + (wide ? ' wide' : '')}>
            <Body g={g} />
            {!isFirst && (
              <button type="button" className="garr l" aria-label="이전 페이지" onClick={() => setIdx(idx - 1)}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#666" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="m15 5-7 7 7 7" /></svg>
              </button>
            )}
            {!isLast && (
              <button type="button" className="garr r" aria-label="다음 페이지" onClick={() => setIdx(idx + 1)}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#666" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="m9 5 7 7-7 7" /></svg>
              </button>
            )}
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
.djg .gmp{position:relative;background:#f1f4fc;border-radius:16px;padding:20px 22px;min-height:0;flex:1}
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
.djg .gstep{display:flex;flex-direction:column;height:100%}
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
