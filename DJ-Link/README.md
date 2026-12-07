# DJ Link

제주은행 미래내일 일경험 프로젝트 · DJ Bank 정책자금·지원사업 맞춤 추천과 일정관리 서비스

```
DJ-Link/
├─ frontend/   React + Vite (피그마 01~07 화면)
├─ infra/      AWS 배포 스크립트 (S3 + CloudFront)
└─ scripts/    기업마당 데이터 수집 스크립트
```

## AWS에 화면 올리기 (맥 터미널)

준비: AWS CLI 설치(`brew install awscli`) → `aws configure` (리전 `ap-northeast-2`)

```bash
./infra/setup-frontend.sh    # 처음 한 번: 비공개 S3 버킷 + CloudFront 생성
./infra/deploy-frontend.sh   # 화면 바꿀 때마다: 빌드 → 업로드 → 캐시 갱신
```

- 마지막에 나오는 `https://xxxx.cloudfront.net` 이 접속 주소입니다 (처음엔 5~10분 걸림).
- S3는 외부 공개를 막고 CloudFront(OAC)로만 읽게 되어 있습니다.
- 비용: 이 정도 트래픽이면 무료 범위 안입니다. 첫날 AWS Budgets 월 $5 알림을 꼭 걸어 두세요.
- 다음 단계에서 같은 CloudFront에 `/data/*`(공고 JSON)와 `/api/*`(Lambda)를 붙입니다. 설계서 2.2절 참고.

## DJ Bank 지원사업 화면 (Figma '통합본(11/20금~)' 12/07 수정본)

- 주소: `#/dj/00` (홈) ~ `#/dj/13-2`. WEHAGO 메인의 DJ Bank 타일(`#/djbank`)을 누르면 `#/dj/00`으로 이동해요.
- 오른쪽 아래 **화면 목록** 버튼으로 모든 화면을 바로 열 수 있어요 (발표·시연용). `첫 팝업 다시 보기`로 00 홈의 WEHAGO 소식 팝업을 다시 띄워요.
- 모든 화면은 피그마에서 내보낸 이미지(`frontend/src/assets/dj/v2/s<코드>.webp`) + 클릭 영역으로 보여줘요.
  09 신청 현황 · 13 자금 비서는 본문(Content) · 사이드 메뉴 · 푸터 이미지를 합쳐 만들었어요.
- 화면 목록과 버튼 이동 경로(클릭 영역)는 `frontend/src/screens/dj/registry.ts` 에 화면별로 모여 있어요.
- 겹쳐 뜨는 동작 (`DjScreen.tsx`)
  - 00 홈: 처음 들어올 때 WEHAGO 소식 팝업
  - 상단 챗봇 아이콘: AI 챗봇(00-2) → 자주 묻는 질문 누르면 답변(00-4)
  - 05-0 ERP 불러오는 중: 2.5초 뒤 05로 자동 이동
  - 07 조건 시뮬레이터: 3초 뒤 카카오톡 알림 → 누르면 카카오톡 채팅창
- 이미지를 2배(@2x)로 다시 내보내면 같은 이름으로 덮어써도 돼요(화면 크기는 registry 의 w·h 기준이라 그대로 맞아요).
- 예전 코드 화면(`screens/dj/S*.tsx`)과 이미지(`assets/dj/screens/`, `assets/dj/i*.png`)는 지금 쓰지 않아요.
