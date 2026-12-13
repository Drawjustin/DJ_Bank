// 키 없이 도는 시험: 가짜 Claude 응답으로 입력 검사, 대화 구성, 답변 해석을 확인한다.  node test.mjs
import assert from 'node:assert/strict';
import { createHandler, parseBody, buildMessages, readAnswer, SYSTEM } from './index.mjs';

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
assert.deepEqual(a, { text: '기업당 연간 **3억 원** 이내예요.', inPdf: true, needConsent: false, pages: [2, 4, 5] });
a = readAnswer([{ type: 'thinking', thinking: '', signature: '' }, { type: 'text', text: '[NOPDF]\n문의하신 내용은 공고 PDF에 없는 내용이에요.', citations: [cite(1, 2)] }]);
assert.deepEqual(a, { text: '문의하신 내용은 공고 PDF에 없는 내용이에요.', inPdf: false, needConsent: false, pages: [] });
a = readAnswer([{ type: 'text', text: '[PDF][CONSENT]\n대상은 중소기업이에요.', citations: null }]);
assert.equal(a.needConsent, true); assert.equal(a.inPdf, true);
assert.equal(readAnswer([{ type: 'text', text: '표시 없는 답', citations: null }]).text, '표시 없는 답');

// 처리기
let f = fake([{ type: 'text', text: '[PDF]\n네, 가능해요.', citations: [cite(1, 2)] }]);
let h = createHandler({ client: f, pdf: 'UERG' });
let r = await h(ev({ q: '신청 가능한가요?' }));
assert.equal(r.statusCode, 200);
assert.deepEqual(JSON.parse(r.body), { ok: true, text: '네, 가능해요.', inPdf: true, needConsent: false, pages: [1] });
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

console.log('OK');
