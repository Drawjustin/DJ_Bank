# DJ Bank AI 챗봇 답변 서버

공고 상세(K-뷰티론)에서 DJ Bank AI 챗봇에 들어온 질문을 **공고 원문 PDF와 함께 Claude에 보내** 답을 받는 작은 서버예요. AWS Lambda(함수 URL) 하나로 돌아요.

- PDF에 적힌 내용만 근거로 답하고, 답변 아래 출처에 PDF 쪽수를 보여 줘요.
- PDF에 없는 내용을 물으면 "공고 PDF에 없는 내용이에요"라고 답해요.
- 서비스 이용 동의를 한 뒤에는 05 화면의 우리 회사 정보(예시 회사)를 함께 보내 조건을 대조해요.
- 서버가 응답하지 않거나 30초를 넘기면 화면은 예전처럼 준비된 답변을 보여 줘요.
- 서버 주소(`VITE_DJ_CHAT_URL`)가 없으면 화면은 서버를 부르지 않아요.

## 준비물 (저장소에 올리지 않아요)

| 파일 | 내용 |
| --- | --- |
| `server/chat/notice.pdf` | K-뷰티론 공고 원문 PDF (기업마당 공고 첨부 파일) |
| `infra/.anthropic.key` | Claude API 키 한 줄. 처음 배포할 때와 키를 바꿀 때만 필요하고, 배포 뒤에는 지워도 돼요. |

API 키는 Lambda 환경 변수에만 들어가요. 화면 코드나 저장소에 넣지 마세요. Claude 콘솔에서 이 키에 월 사용 한도를 걸어 두는 것을 권해요.

## 배포

```bash
./infra/deploy-chat.sh       # Lambda 만들기 또는 새 코드로 바꾸기, 마지막에 시험 질문 한 번
./infra/deploy-frontend.sh   # 화면에 서버 주소를 넣어 다시 배포
```

## 맥에서 바로 시험

```bash
cd server/chat
npm ci
node test.mjs                # 키 없이 도는 시험
ant auth login               # 또는 ANTHROPIC_API_KEY 환경 변수
node dev.mjs                 # http://localhost:8787
# 다른 터미널: frontend/.env.local 에 VITE_DJ_CHAT_URL=http://localhost:8787 을 적고 npm run dev
```

## 설정 (Lambda 환경 변수)

| 이름 | 기본값 | 뜻 |
| --- | --- | --- |
| `ANTHROPIC_API_KEY` | (필수) | Claude API 키 |
| `DJ_CHAT_MODEL` | `claude-opus-5-5` | 답변 모델 |
| `DJ_CHAT_EFFORT` | `low` | 답변에 들이는 생각의 깊이 (`low`, `medium`, `high`) |
| `DJ_CHAT_ORIGINS` | (배포 스크립트가 넣음) | 요청을 받아 줄 화면 주소 목록 |
| `DJ_CHAT_PER_MIN` | `20` | 1분에 받는 질문 수 제한 |
