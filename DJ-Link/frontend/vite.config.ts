import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

// public/ref/policy.html 내용이 바뀔 때마다 iframe 주소(?v=)도 바뀌게 해서 브라우저가 예전 파일을 쓰지 않게 한다
const refHtml = readFileSync(new URL('./public/ref/policy.html', import.meta.url));
const refV = createHash('md5').update(refHtml).digest('hex').slice(0, 10);

// 로그인 팝업 등의 '기업마당 공고 N건'은 policy.html에 든 최신 공고 데이터의 건수를 그대로 쓴다 (공고 데이터가 바뀌면 빌드 때 같이 바뀜)
const refData = refHtml.toString('utf8').match(/<script type="application\/json" id="data">([\s\S]*?)<\/script>/);
const noticeCount: number = refData ? JSON.parse(refData[1]).programs.length : 0;
if (!noticeCount) throw new Error('policy.html에서 공고 데이터를 찾지 못했어요');

export default defineConfig({
  // 상대 경로로 빌드해야 S3 하위 경로·미리보기 어디서든 동작
  base: './',
  plugins: [react()],
  define: { __REF_V__: JSON.stringify(refV), __NOTICE_COUNT__: JSON.stringify(noticeCount) },
});
