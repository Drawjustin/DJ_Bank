import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import landing from '../assets/wehago-landing.png';
import heroVideo from '../assets/wehago-hero@2x.mp4';

/**
 * 01 WEHAGO 랜딩 (2026-12 개편된 메인 화면 캡처 기준).
 * 캡처 이미지 + 클릭 영역. 회원가입·로그인·도입안내는 모두 02 로그인 시연 화면으로 이동하고, 실제 가입·로그인은 없다.
 */
const W = 1886;
const H = 8000;
/** [x, y, w, h] — 캡처 이미지 기준 좌표 */
const TO_LOGIN: [number, number, number, number][] = [
  [1502, 21, 96, 44], // 회원가입
  [1607, 21, 80, 44], // 로그인
  [809, 905, 269, 92], // 도입안내 (첫 화면)
  [1004, 7476, 188, 72], // 도입안내 (아래쪽)
];

/** 첫 화면 AI 입력창에 사람이 치듯 자동으로 입력되는 문구 (순서대로 반복) */
const PROMPTS = [
  '퇴사자 연차수당은 어떻게 계산해?',
  '매일 9시에 전일 자금과 매출·매입 현황 알려줘',
  'PC 1대를 사려고 해. 품의서 초안 작성해줘',
  '우리 회사가 받을 수 있는 지원사업 찾아줘',
];
/** 첫 화면 배경이 움직이는 영상이 덮는 영역 (캡처 이미지 기준). 위하고 화면 녹화에서 잘라 정방향·역방향으로 이어 붙여 끊김 없이 반복된다. */
const HERO = { top: 84, height: 816 };
/** 입력창 글자 시작 위치 (캡처 이미지 기준) */
const PROMPT_X = 654;
const PROMPT_Y = 793;

const CHO = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';
/** 한 글자를 자판으로 칠 때 화면에 보이는 단계로 나눈다. 예: 품 → ㅍ, 푸, 품 */
function strokes(ch: string): string[] {
  const c = ch.charCodeAt(0) - 0xac00;
  if (c < 0 || c > 11171) return [ch];
  const jong = c % 28;
  const base = String.fromCharCode(0xac00 + c - jong);
  const out = [CHO[Math.floor(c / 588)], base];
  if (jong) out.push(ch);
  return out;
}
/** 문구 전체를 입력 순서대로 화면에 보일 문자열 목록으로 만든다. */
function typingFrames(text: string): string[] {
  const frames: string[] = [];
  let done = '';
  for (const ch of text) {
    for (const s of strokes(ch)) frames.push(done + s);
    done += ch;
  }
  return frames;
}

function TypingPrompt() {
  const [shown, setShown] = useState('');
  const [fading, setFading] = useState(false);
  useEffect(() => {
    let alive = true;
    let timer = 0;
    const wait = (ms: number) => new Promise<void>((r) => { timer = window.setTimeout(r, ms); });
    (async () => {
      await wait(600);
      for (let i = 0; alive; i = (i + 1) % PROMPTS.length) {
        for (const f of typingFrames(PROMPTS[i])) {
          if (!alive) return;
          setShown(f);
          await wait(45 + Math.random() * 70);
        }
        await wait(2200);
        setFading(true);
        await wait(450);
        setShown('');
        setFading(false);
        await wait(400);
      }
    })();
    return () => { alive = false; window.clearTimeout(timer); };
  }, []);
  return (
    <div
      aria-label={shown}
      style={{
        position: 'absolute', left: PROMPT_X, top: PROMPT_Y, transform: 'translateY(-50%)',
        color: '#fff', fontSize: 32, fontWeight: 700, letterSpacing: -0.5, lineHeight: 1.2,
        whiteSpace: 'nowrap', pointerEvents: 'none',
        fontFamily: "Pretendard, 'Apple SD Gothic Neo', 'Noto Sans KR', sans-serif",
      }}
    >
      <span style={{ opacity: fading ? 0 : 1, transition: 'opacity 0.4s' }}>{shown}</span>
      <span style={{ display: 'inline-block', width: 2, height: 34, marginLeft: 3, verticalAlign: -5, background: '#fff', animation: 'djl-caret 1s steps(1) infinite' }} />
    </div>
  );
}

export default function LandingV2() {
  const nav = useNavigate();
  const [scale, setScale] = useState(() => window.innerWidth / W);
  useEffect(() => {
    const on = () => setScale(window.innerWidth / W);
    window.addEventListener('resize', on);
    return () => window.removeEventListener('resize', on);
  }, []);

  return (
    <div style={{ width: '100%', height: H * scale, overflow: 'hidden', background: '#fff' }}>
      <div style={{ width: W, height: H, position: 'relative', transform: `scale(${scale})`, transformOrigin: '0 0' }}>
        <img src={landing} alt="WEHAGO" draggable={false} style={{ display: 'block', width: W, height: H }} />
        <video
          src={heroVideo}
          autoPlay
          muted
          loop
          playsInline
          style={{
            position: 'absolute', left: 0, top: HERO.top, width: W, height: HERO.height, objectFit: 'fill', pointerEvents: 'none',
            WebkitMaskImage: 'linear-gradient(to right, #000 1600px, transparent 1660px), linear-gradient(to bottom, #000 776px, transparent 816px)',
            maskImage: 'linear-gradient(to right, #000 1600px, transparent 1660px), linear-gradient(to bottom, #000 776px, transparent 816px)',
            WebkitMaskComposite: 'source-in',
            maskComposite: 'intersect',
          }}
        />
        <TypingPrompt />
        {TO_LOGIN.map(([x, y, w, h], i) => (
          <div key={i} role="button" onClick={() => nav('/login')} style={{ position: 'absolute', left: x, top: y, width: w, height: h, cursor: 'pointer' }} />
        ))}
      </div>
    </div>
  );
}
