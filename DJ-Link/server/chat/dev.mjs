// 맥에서 화면(Vite)과 함께 시험할 때 쓰는 로컬 서버: node dev.mjs  (http://localhost:8787)
// 키는 터미널에서 ant auth login 으로 로그인해 두거나 ANTHROPIC_API_KEY 환경 변수로 준다. 파일에 적지 않는다.
// 같은 폴더에 notice.pdf (K-뷰티론 공고 원문)가 있어야 한다.
import http from 'node:http';
import { handler } from './index.mjs';

const PORT = Number(process.env.PORT || 8787);

http.createServer((req, res) => {
  const cors = { 'access-control-allow-origin': req.headers.origin ?? '*', 'access-control-allow-headers': 'content-type', 'access-control-allow-methods': 'GET,POST,OPTIONS' };
  if (req.method === 'OPTIONS') { res.writeHead(204, cors).end(); return; }
  /** @type {Buffer[]} */
  const chunks = [];
  req.on('data', (c) => chunks.push(c));
  req.on('end', async () => {
    const out = await handler({ requestContext: { http: { method: req.method } }, headers: req.headers, body: Buffer.concat(chunks).toString('utf8') });
    res.writeHead(out.statusCode, { ...out.headers, ...cors }).end(out.body);
  });
}).listen(PORT, () => console.log('DJ Link 챗봇 서버 (로컬): http://localhost:' + PORT));
