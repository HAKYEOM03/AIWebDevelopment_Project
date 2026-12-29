# 졸업 시험 플랫폼 (graduation-exam-platform)

한국성서대학교 졸업 시험 연습 웹 애플리케이션입니다.

## 기능

- 홈: 캐러셀, D-DAY, 공지사항
- 문제 풀이: 영어 연습문제(파트·세트별), 성경 문제은행 950문항(구약·신약, 객관식·암송), 랜덤 테스트·모의고사, OMR, 오답 복습 (컴퓨터는 준비중)
- 나의 연습문제 현황: 내가 자주 틀리는 파트·세트·문제
- 관리자: 연습문제 현황(파트·세트·문제별 오답률), 시험일·공지·소개 내용·잠금 관리, 시험별 관리자 등록

## 로컬 실행

터미널 두 개를 씁니다. `.env.local`은 `.env.local.example`을 복사해서 만듭니다.

```bash
npm install
node scripts/local-api.mjs   # 터미널 1: 개발용 API 서버 (.env.local에 API_PROXY_TARGET=http://localhost:5080)
npm run dev                  # 터미널 2: 화면
```

개발용 테스트 계정은 `scripts/TEST_ACCOUNTS.md`에 있습니다.

## 폴더 구성

```
src/pages/        화면 하나당 파일 하나
src/components/   화면을 이루는 부품 (stats, quiz, manage, home …)
src/hooks/        화면이 함께 쓰는 상태 로직
src/api/          서버 호출
src/utils/        계산·라벨 도우미
src/data/         문제와 고정 데이터
api/              Vercel 서버 함수 (api/_lib: 공통 모듈)
server/           학교 서버용 ASP.NET (server/README.md)
scripts/          개발용 API 서버
```

## 빌드와 배포

```bash
npm run build
```

`main` 브랜치에 push하면 Vercel이 자동으로 배포합니다. 통계·공지·설정은 Vercel에 연결한 Neon PostgreSQL에 저장합니다.
