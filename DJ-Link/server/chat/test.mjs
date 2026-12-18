// 키 없이 도는 시험: 가짜 Claude 응답으로 입력 검사, 대화 구성, 답변 해석을 확인한다.  node test.mjs
import assert from 'node:assert/strict';
import { createHandler, parseBody, buildMessages, readAnswer, SYSTEM, FILE_SYSTEM } from './index.mjs';

const ev = (body, method = 'POST', origin = '') => ({ requestContext: { http: { method } }, headers: { origin }, body: typeof body === 'string' ? body : JSON.stringify(body) });
const fake = (content, stop = 'end_turn') => {
  const calls = [];
  return { calls, beta: { messages: { create: async (p) => { calls.push(p); return { model: p.model, stop_reason: stop, content, usage: { input_tokens: 1, output_tokens: 1, cache_read_input_tokens: 0, cache_creation_input_tokens: 0 } }; } } } };
};
const cite = (s, e) => ({ type: 'page_location', cited_text: 'x', document_index: 0, document_title: null, file_id: null, start_page_number: s, end_page_number: e });

// 입력 검사
assert.equal(parseBody({}), null);
assert.equal(parseBody({ q: '   ' }), null);
assert.equal(parseBody({ q: 'a'.repeat(999) }).q.length, 300);
assert.deepEqual(parseBody({ q: 'q', company: ['업종: 화장품'] }).company, [], '동의 전에는 회사 정보를 버린다');
assert.deepEqual(parseBody({ q: 'q', consented: true, company: ['업종: 화장품', 3, ''] }).company, ['업종: 화장품']);
assert.equal(parseBody({ q: 'q', history: Array.from({ length: 9 }, (_, i) => ({ q: 'q' + i, a: 'a' + i })) }).history.length, 4);

// 대화 구성: PDF는 늘 첫 사용자 메시지, 회사 정보는 마지막 메시지에만
const msgs = buildMessages(parseBody({ q: '한도는요?', consented: true, company: ['상시근로자 수: 11명'], history: [{ q: '대상은요?', a: '중소기업이에요.' }, { q: '금리는요?', a: '문의하신 내용은 공고 PDF에 없는 내용이에요.', inPdf: false }] }), 'UERG');
assert.equal(msgs.length, 5);
assert.equal(msgs[0].content[0].type, 'document');
assert.deepEqual(msgs[0].content[0].cache_control, { type: 'ephemeral' });
assert.deepEqual(msgs[0].content[0].citations, { enabled: true });
assert.equal(msgs[0].content[1].text, '질문: 대상은요?');
assert.equal(msgs[1].content, '[PDF]\n중소기업이에요.');
assert.ok(msgs[3].content.startsWith('[NOPDF]\n'));
assert.equal(msgs[4].content, '<company>\n상시근로자 수: 11명\n</company>\n\n질문: 한도는요?');
const solo = buildMessages(parseBody({ q: '한도는요?' }), 'UERG');
assert.equal(solo.length, 1);
assert.equal(solo[0].content[1].text, '질문: 한도는요?');

// 답변 해석
let a = readAnswer([{ type: 'text', text: '[PDF]\n기업당 연간 ', citations: null }, { type: 'text', text: '**3억 원** 이내예요.', citations: [cite(2, 3), cite(4, 6)] }]);
assert.deepEqual(a, { text: '기업당 연간 **3억 원** 이내예요.', inPdf: true, inFile: false, needConsent: false, pages: [2, 4, 5] });
a = readAnswer([{ type: 'thinking', thinking: '', signature: '' }, { type: 'text', text: '[NOPDF]\n문의하신 내용은 공고 PDF에 없는 내용이에요.', citations: [cite(1, 2)] }]);
assert.deepEqual(a, { text: '문의하신 내용은 공고 PDF에 없는 내용이에요.', inPdf: false, inFile: false, needConsent: false, pages: [] });
a = readAnswer([{ type: 'text', text: '[PDF][CONSENT]\n대상은 중소기업이에요.', citations: null }]);
assert.equal(a.needConsent, true); assert.equal(a.inPdf, true);
assert.equal(readAnswer([{ type: 'text', text: '표시 없는 답', citations: null }]).text, '표시 없는 답');

// 처리기
let f = fake([{ type: 'text', text: '[PDF]\n네, 가능해요.', citations: [cite(1, 2)] }]);
let h = createHandler({ client: f, pdf: 'UERG' });
let r = await h(ev({ q: '신청 가능한가요?' }));
assert.equal(r.statusCode, 200);
assert.deepEqual(JSON.parse(r.body), { ok: true, text: '네, 가능해요.', inPdf: true, inFile: false, needConsent: false, pages: [1] });
assert.equal(f.calls[0].model, 'claude-opus-5-5');
assert.equal(f.calls[0].fallbacks, 'default');
assert.deepEqual(f.calls[0].betas, ['server-side-fallback-2026-07-01']);
assert.equal(f.calls[0].system, SYSTEM);
assert.ok(!('temperature' in f.calls[0]) && !('thinking' in f.calls[0]));
assert.equal((await h(ev('{'))).statusCode, 400);
assert.equal((await h(ev({ q: '' }))).statusCode, 400);
assert.equal((await h(ev({}, 'PUT'))).statusCode, 405);
assert.equal(JSON.parse((await h(ev('', 'GET'))).body).pdf, true);
assert.equal((await createHandler({ client: f, pdf: null })(ev('', 'GET'))).statusCode, 200);
r = await createHandler({ client: fake([], 'refusal'), pdf: 'UERG' })(ev({ q: 'q' }));
assert.deepEqual(JSON.parse(r.body), { ok: false, error: 'refusal' });
r = await createHandler({ client: { beta: { messages: { create: async () => { throw new Error('boom'); } } } }, pdf: 'UERG' })(ev({ q: 'q' }));
assert.equal(r.statusCode, 500);
assert.ok(!r.body.includes('boom'), '오류 내용은 밖으로 내보내지 않는다');

// 참조 파일
const NOTICE_T = '2026년 중소기업 K-뷰티론 정책자금 지원계획 공고';
const b64 = (t) => Buffer.from(t, 'utf8').toString('base64');
let pb = parseBody({ q: 'q', files: [{ name: '견적<서>.txt', type: 'text/plain', data: b64('견적 금액 1,200만 원') }, { name: 'x.exe', type: 'application/x-msdownload', data: 'AAAA' }, { name: 'p.png', type: 'image/png', data: 'not base64!' }, { name: 'a.pdf', type: 'application/pdf', data: 'JVBERi0=' }, { name: 'b.pdf', type: 'application/pdf', data: 'JVBERi0=' }] });
assert.deepEqual(pb.files.map((f) => f.name), ['견적서.txt', 'a.pdf', 'b.pdf'], '허용한 형식만 세 개까지 받고 이름의 꺾쇠는 뺀다');
assert.equal(parseBody({ q: 'q', files: [{ name: 'big.pdf', type: 'application/pdf', data: 'A'.repeat(4_000_004) }] }).files.length, 0, '너무 큰 파일은 버린다');
let fm = buildMessages(parseBody({ q: '이 견적이 한도 안인가요?', files: [{ name: '견적.txt', type: 'text/plain', data: b64('견적 1,200만 원') }, { name: '사진.png', type: 'image/png', data: 'iVBORw0=' }], history: [{ q: '한도는요?', a: '3억 원이에요.' }] }), 'UERG');
assert.equal(fm[0].content[0].title, NOTICE_T);
assert.equal(fm[0].content[1].type, 'document');
assert.deepEqual(fm[0].content[1].source, { type: 'text', media_type: 'text/plain', data: '견적 1,200만 원' });
assert.deepEqual(fm[0].content[1].citations, { enabled: true }, '공고 PDF와 함께면 파일 문서도 인용을 켠다');
assert.equal(fm[0].content[2].text, '<참조 파일 2: 사진.png>');
assert.equal(fm[0].content[3].type, 'image');
assert.deepEqual(fm[0].content[3].cache_control, { type: 'ephemeral' });
assert.equal(fm[0].content[4].text, '질문: 한도는요?');
assert.equal(fm[2].content, '질문: 이 견적이 한도 안인가요?');
// 공고 상세 밖: 공고 PDF 없이 파일만, 파일 쪽 글로 답한다
fm = buildMessages(parseBody({ q: '요약해 주세요', notice: false, bot: 'we', files: [{ name: 'a.pdf', type: 'application/pdf', data: 'JVBERi0=' }], history: [{ q: '뭐예요?', a: '없어요.', inPdf: false }] }), null);
assert.equal(fm[0].content[0].title, '참조 파일 1: a.pdf');
assert.ok(!('citations' in fm[0].content[0]));
assert.ok(fm[1].content.startsWith('[NOFILE]\n'));
a = readAnswer([{ type: 'text', text: '[NOPDF][FILE]\n첨부하신 파일에 따르면 1,200만 원이에요.', citations: [cite(1, 1), { ...cite(2, 2), document_index: 1 }] }]);
assert.deepEqual(a, { text: '첨부하신 파일에 따르면 1,200만 원이에요.', inPdf: false, inFile: true, needConsent: false, pages: [] });
a = readAnswer([{ type: 'text', text: '[PDF][FILE]\n네.', citations: [cite(3, 3), { ...cite(7, 7), document_index: 1 }] }]);
assert.deepEqual(a.pages, [3], '쪽수는 공고 PDF 것만');
a = readAnswer([{ type: 'text', text: '[NOFILE]\n찾지 못했어요.', citations: null }], false);
assert.equal(a.inPdf, false); assert.equal(a.inFile, false);
f = fake([{ type: 'text', text: '[FILE]\n요약이에요.', citations: null }]);
h = createHandler({ client: f, pdf: null });
r = await h(ev({ q: '요약', notice: false, bot: 'we', files: [{ name: 'a.txt', type: 'text/plain', data: b64('hi') }] }));
assert.deepEqual(JSON.parse(r.body), { ok: true, text: '요약이에요.', inPdf: true, inFile: true, needConsent: false, pages: [] });
assert.equal(f.calls[0].system, FILE_SYSTEM('WEHAGO의 AI 챗봇 "AI WE봇"'));
assert.equal((await h(ev({ q: '요약', notice: false }))).statusCode, 400, '파일 없이 공고 밖 질문은 받지 않는다');
assert.equal((await h(ev({ q: '요약' }))).statusCode, 503, '공고 질문인데 PDF가 없으면');

console.log('OK');
