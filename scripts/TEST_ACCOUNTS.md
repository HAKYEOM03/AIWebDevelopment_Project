# 개발용 테스트 계정

모든 개발 환경에서 테스트는 아래 두 계정만 씁니다. 배포 사이트(Vercel)에서는 통하지 않습니다.
실제 비밀번호나 비밀값이 아니며, 실제 학번(숫자)과 겹치지 않도록 숫자가 아닌 이름을 씁니다.

| 구분 | 아이디 | 비밀번호 | 설명 |
|---|---|---|---|
| 학생 | `test123` | `test123` | 졸업시험 신청 이력 4건 |
| 관리자 (총괄) | `admintest` | `admintest` | 모든 시험 관리 |

## 적용되는 곳
- **로컬 API 서버** (`node scripts/local-api.mjs`): 학생은 가짜 학교 응답을 쓰고, **그 외 학번은 모두 실제 학교 API**로 확인합니다.
  정의: `api/_lib/bibleApi.js`(학생), `scripts/local-api.mjs`(관리자)
- **ASP.NET 개발 서버** (`dotnet run`): 같은 계정. 정의: `server/ExamServer/Services/BibleApiClient.cs`(학생), `appsettings.Development.json`(관리자)
- **서버 없이 화면만 실행** (`npm run dev`, `.env.local`의 `VITE_DEV_TEST_ACCOUNTS=true`이고 API 서버가 없을 때만): 같은 계정.
