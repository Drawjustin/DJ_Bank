#!/usr/bin/env bash
# DJ Link 챗봇 답변 서버 배포: AWS Lambda(함수 URL)를 만들거나 새 코드로 바꾼다.
# 사용법: ./infra/deploy-chat.sh            (맥 터미널, aws configure 완료 상태)
#
# 준비물 (둘 다 .gitignore에 있어서 저장소에 올라가지 않는다)
#   server/chat/notice.pdf   K-뷰티론 공고 원문 PDF (기업마당에서 내려받은 파일)
#   infra/.anthropic.key     Claude API 키 한 줄. 처음 만들 때와 키를 바꿀 때만 필요하고, 배포 뒤에는 지워도 된다.
#
# 키는 Lambda 환경 변수에만 들어간다. 화면(프론트엔드)과 저장소에는 넣지 않는다.
# 결과: infra/.chat.env 와 frontend/.env.local 에 답변 서버 주소를 적는다 (주소는 비밀이 아니다).
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
FRONT_ENV="$ROOT/infra/.frontend.env"
[[ -f "$FRONT_ENV" ]] || { echo "먼저 ./infra/setup-frontend.sh 를 실행하세요."; exit 1; }
source "$FRONT_ENV"

FN="${FN:-djlink-chat}"
ROLE="${ROLE:-djlink-chat-role}"
RUNTIME="nodejs22.x"
CHAT_DIR="$ROOT/server/chat"
KEY_FILE="$ROOT/infra/.anthropic.key"
OUT_ENV="$ROOT/infra/.chat.env"
ORIGINS="https://$DIST_DOMAIN,http://localhost:5173,http://localhost:4173"
export AWS_DEFAULT_REGION="$REGION"

[[ -f "$CHAT_DIR/notice.pdf" ]] || { echo "server/chat/notice.pdf 가 없어요. K-뷰티론 공고 원문 PDF를 이 이름으로 넣어 주세요."; exit 1; }
[[ "$(head -c 5 "$CHAT_DIR/notice.pdf")" == "%PDF-" ]] || { echo "server/chat/notice.pdf 가 PDF 파일이 아니에요."; exit 1; }

echo "▶ 1/6 꾸러미 만들기"
cd "$CHAT_DIR"
npm ci --omit=dev --silent
node test.mjs >/dev/null 2>&1 || { echo "server/chat 시험(node test.mjs)이 실패했어요."; exit 1; }
ZIP="$(mktemp -d)/chat.zip"
zip -qr "$ZIP" index.mjs package.json notice.pdf node_modules

echo "▶ 2/6 실행 역할 확인: $ROLE"
if ! ROLE_ARN=$(aws iam get-role --role-name "$ROLE" --query 'Role.Arn' --output text 2>/dev/null); then
  ROLE_ARN=$(aws iam create-role --role-name "$ROLE" --query 'Role.Arn' --output text \
    --assume-role-policy-document '{"Version":"2012-10-17","Statement":[{"Effect":"Allow","Principal":{"Service":"lambda.amazonaws.com"},"Action":"sts:AssumeRole"}]}')
  aws iam attach-role-policy --role-name "$ROLE" --policy-arn arn:aws:iam::aws:policy/service-role/AWSLambdaBasicExecutionRole
  echo "   역할을 새로 만들었어요. 적용될 때까지 10초 기다려요."
  sleep 10
fi

echo "▶ 3/6 Lambda 함수: $FN"
if aws lambda get-function --function-name "$FN" >/dev/null 2>&1; then
  aws lambda update-function-code --function-name "$FN" --zip-file "fileb://$ZIP" >/dev/null
  aws lambda wait function-updated --function-name "$FN"
else
  [[ -f "$KEY_FILE" ]] || { echo "처음 만들 때는 infra/.anthropic.key (Claude API 키 한 줄)가 필요해요."; exit 1; }
  aws lambda create-function --function-name "$FN" --runtime "$RUNTIME" --handler index.handler \
    --role "$ROLE_ARN" --timeout 60 --memory-size 512 --architectures arm64 --zip-file "fileb://$ZIP" >/dev/null
  aws lambda wait function-active --function-name "$FN"
fi
rm -f "$ZIP"

echo "▶ 4/6 설정 (API 키, 허용 주소)"
if [[ -f "$KEY_FILE" ]]; then
  # 키가 터미널 기록이나 명령줄에 남지 않도록, 나만 읽을 수 있는 임시 파일로 넘기고 바로 지운다
  CFG="$(umask 077; mktemp)"
  trap 'rm -f "$CFG"' EXIT
  python3 - "$KEY_FILE" "$FN" "$ORIGINS" > "$CFG" <<'PY'
import json, sys
key = open(sys.argv[1], encoding='utf-8').read().strip()
if not key.startswith('sk-ant-') or len(key.split()) != 1:
    sys.exit('infra/.anthropic.key 내용이 Claude API 키 모양이 아니에요 (sk-ant- 로 시작하는 한 줄).')
print(json.dumps({'FunctionName': sys.argv[2], 'Environment': {'Variables': {'ANTHROPIC_API_KEY': key, 'DJ_CHAT_ORIGINS': sys.argv[3]}}}))
PY
  aws lambda update-function-configuration --cli-input-json "file://$CFG" >/dev/null
  rm -f "$CFG"
  aws lambda wait function-updated --function-name "$FN"
  echo "   키를 Lambda에 넣었어요. infra/.anthropic.key 는 이제 지워도 돼요."
else
  echo "   infra/.anthropic.key 가 없어서 이미 들어 있는 키와 설정을 그대로 둬요."
fi
# 비용 보호: 동시에 3개까지만 실행 (새 계정은 이 설정이 안 될 수 있어 실패해도 넘어간다)
aws lambda put-function-concurrency --function-name "$FN" --reserved-concurrent-executions 3 >/dev/null 2>&1 \
  || echo "   동시 실행 제한은 이 계정에서 설정할 수 없어 건너뛰었어요."

echo "▶ 5/6 함수 URL"
CORS=$(python3 -c 'import json, sys; print(json.dumps({"AllowOrigins": sys.argv[1].split(","), "AllowMethods": ["GET", "POST"], "AllowHeaders": ["content-type"], "MaxAge": 86400}))' "$ORIGINS")
if aws lambda get-function-url-config --function-name "$FN" >/dev/null 2>&1; then
  aws lambda update-function-url-config --function-name "$FN" --auth-type NONE --cors "$CORS" >/dev/null
else
  aws lambda create-function-url-config --function-name "$FN" --auth-type NONE --cors "$CORS" >/dev/null
fi
# 함수 URL로 누구나 부를 수 있게 하는 허용 두 가지 (이미 있으면 넘어간다)
aws lambda add-permission --function-name "$FN" --statement-id UrlPolicyInvokeURL \
  --action lambda:InvokeFunctionUrl --principal "*" --function-url-auth-type NONE >/dev/null 2>&1 || true
aws lambda add-permission --function-name "$FN" --statement-id UrlPolicyInvokeFunction \
  --action lambda:InvokeFunction --principal "*" --invoked-via-function-url >/dev/null 2>&1 || true
URL=$(aws lambda get-function-url-config --function-name "$FN" --query FunctionUrl --output text)

echo "CHAT_URL=$URL" > "$OUT_ENV"
LOCAL="$ROOT/frontend/.env.local"
{ [[ -f "$LOCAL" ]] && grep -v '^VITE_DJ_CHAT_URL=' "$LOCAL" || true; echo "VITE_DJ_CHAT_URL=$URL"; } > "$LOCAL.tmp" && mv "$LOCAL.tmp" "$LOCAL"

echo "▶ 6/6 확인"
sleep 3
curl -fsS "$URL" && echo
echo "   시험 질문: 지원 한도가 얼마인가요? (실제 AI 호출이라 조금 과금돼요)"
curl -sS -X POST "$URL" -H "origin: https://$DIST_DOMAIN" -H "content-type: application/json" \
  -d '{"q":"지원 한도가 얼마인가요?"}' && echo

echo ""
echo "✅ 답변 서버 주소: $URL"
echo "   화면에 반영하려면 ./infra/deploy-frontend.sh 로 다시 배포하세요."
