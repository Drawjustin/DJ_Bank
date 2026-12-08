import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

// public/ref/policy.html 내용이 바뀔 때마다 iframe 주소(?v=)도 바뀌게 해서 브라우저가 예전 파일을 쓰지 않게 한다
const refV = createHash('md5').update(readFileSync(new URL('./public/ref/policy.html', import.meta.url))).digest('hex').slice(0, 10);

export default defineConfig({
  // 상대 경로로 빌드해야 S3 하위 경로·미리보기 어디서든 동작
  base: './',
  plugins: [react()],
  define: { __REF_V__: JSON.stringify(refV) },
});
