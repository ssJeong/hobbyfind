# HobbyFind — 취미 탐색과 북마크

운동형·지능형·예술형의 고정 취미 18개를 탐색하고, 로그인한 회원이 관심 취미를 저장·해제하며 개인 통계를 확인하는 웹서비스입니다.

- 서비스: https://hobbyfind-ssjeong.vercel.app
- 저장소: https://github.com/ssJeong/hobbyfind
- 기준: [제공된 프로젝트 가이드](https://drive.google.com/drive/folders/1D873NCtUa8S9YGuyQKsjKcEqYlCY0tDu)

## 기술 구성

Next.js 15·React 19·TypeScript로 화면과 서버를 구성합니다. Supabase PostgreSQL에 사용자와 북마크를 저장하고 NextAuth 4로 세션을 관리합니다. 비밀번호는 bcryptjs로 단방향 해시 처리합니다. Tailwind·Radix 기반 컴포넌트와 Framer Motion을 사용하며 통계는 개수·비율·막대로 표현합니다.

## 로컬 실행

Node.js 22 이상을 사용합니다.

```sh
git clone https://github.com/ssJeong/hobbyfind.git
cd hobbyfind
npm ci
cp env.example .env.local
```

`.env.local`에 다음 다섯 설정의 실제 값을 입력합니다. 비밀값을 채팅·문서·저장소에 붙여 넣지 않습니다.

| 이름 | 값 |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase 프로젝트 주소 |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | 프로젝트의 공개 키 |
| `SUPABASE_SERVICE_ROLE_KEY` | 서버 전용 비밀 키 |
| `NEXTAUTH_URL` | 로컬은 `http://localhost:3000` |
| `NEXTAUTH_SECRET` | 무작위 인증 비밀값, 최소 32자 |

새 Supabase 키 형식도 지원하며 변수 이름은 가이드와의 호환을 위해 유지합니다. `.env*` 파일은 Git과 제출 압축 파일에서 제외합니다. `env.example`에는 예시값만 둡니다.

## 새 데이터베이스 준비

Supabase의 쿼리 편집기에서 **아래 세 파일을 순서대로 하나의 트랜잭션 안에서 실행**합니다. 첫 두 파일만 실행하고 끝내지 않습니다.

1. `supabase/migrations/0001_create_users_table.sql`
2. `supabase/migrations/0002_create_bookmarks_table.sql`
3. `supabase/migrations/0003_restrict_client_access.sql`

```sql
BEGIN;
-- 위 세 파일의 전체 내용을 순서대로 넣습니다.
COMMIT;
```

빈 데이터베이스용 초기 설정입니다. 운영 프로젝트에는 이미 적용되어 있으므로 반복 실행하지 않습니다. 기존 데이터를 유지하며 갱신할 때는 적용 이력과 제약조건을 먼저 확인합니다. 실패하면 트랜잭션을 `ROLLBACK;`으로 종료한 뒤 원인을 해결합니다.

공개 클라이언트에는 사용자·북마크 테이블 권한을 주지 않습니다. 서버가 세션에서 사용자 식별자를 확인하고 본인 자료만 조회·변경합니다. 초기 파일부터 공개 접근을 차단하며 세 번째 파일은 기존 정책 제거와 이메일 정규화 제약을 적용합니다.

```sh
npm run check:connection
npm run dev
```

접속 주소는 http://localhost:3000 입니다. 연결 검사는 비밀값을 출력하지 않고 서버 접근 성공과 공개 접근 차단을 확인합니다.

## 검사

```sh
npm test
npm run lint
npm run typecheck
npm run build
npm audit
```

테스트에는 가입일 세션 전달, 마지막 북마크 삭제 후 통계, 조회 실패·재시도, 삭제 실패 알림과 입력 검증이 포함됩니다. 테스트 결과는 실제 실행 결과로 판단하며, 문서에 명령이 있다는 이유만으로 통과한 것으로 보지 않습니다.

보안 경고 해소를 위해 입력 검증 라이브러리와 폼 연결 패키지를 함께 갱신했습니다. `package.json`의 `overrides`는 하위 패키지인 PostCSS·선택자 파서·파일 패턴 처리 패키지의 수정 버전을 지정합니다. 변경 시에는 설치·테스트·빌드를 함께 확인합니다.

## 배포

Vercel의 `ssjeong/hobbyfind-ssjeong` 프로젝트가 GitHub의 `main` 브랜치에 연결되어 있습니다. 이 브랜치에 푸시하면 자동 배포됩니다.

운영 환경에도 다섯 환경변수를 등록하고 `NEXTAUTH_URL`은 `https://hobbyfind-ssjeong.vercel.app`으로 설정합니다. 로컬과 운영의 인증 비밀값은 별도로 관리합니다. 환경변수 변경 후에는 다시 배포합니다. 미리보기 환경은 별도 설정이 필요하며 운영 설정이 자동 적용된다고 가정하지 않습니다.

## 문서와 제출

- [제품 요구사항](docs/prd.md)
- [정보 구조](docs/ia.md)
- [사용 사례](docs/usecase.md)
- [디자인 가이드](docs/design.md)
- [Supabase 설정](docs/supabase-setup.md)

제출 링크는 위의 GitHub 저장소와 실제 서비스 주소 두 가지입니다. 저장소가 비공개라면 평가자가 접근할 수 있도록 별도 권한이 필요합니다.

## 원본 출처와 라이선스

제공된 `HobbyFind.zip`과 취미 이미지를 바탕으로 구성·권한·검증·문서를 보완한 수강 프로젝트입니다. 원본 제작자는 임효정이며 원본 라이선스는 데이원컴퍼니에 귀속됩니다. 원본은 콜로소 과정의 파이널 프로젝트 가이드 자료로 제공됐습니다. 이 표기는 원본의 저작권 안내를 유지하기 위한 것으로, 현재 프로젝트 운영자와 원본 제작자를 구분합니다.
