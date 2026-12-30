# 구조와 요청 흐름

이 문서는 "버튼을 누르면 무슨 일이 어떤 파일에서 일어나는가"를 설명합니다. 코드를 읽기 전에 한 번, 읽다가 길을 잃었을 때 다시 한 번 보시면 됩니다.

## 1. 전체 구조

```mermaid
flowchart LR
  subgraph 브라우저
    UI[React 화면<br/>apps/web] --> Q[TanStack Query<br/>서버 상태 캐시]
    UI --> Z[zustand<br/>장바구니·화면 설정]
    UI --> U[URL<br/>검색·정렬·페이지]
    Q --> C[api client<br/>fetch 한 곳]
  end
  C -->|/api| P[Vite 프록시<br/>개발 때만]
  P --> F
  subgraph API 서버
    F[필터<br/>출처·로그인 확인] --> R[Controller<br/>주소·입력 검증]
    R --> S[Service<br/>업무 규칙]
    S --> D[Mapper<br/>SQL]
  end
  D --> DB[(H2 파일)]
  S -. 새 주문 알림 SSE .-> UI
  R -. API 명세에서 타입 생성 .-> SH[packages/shared<br/>타입·폼 스키마]
  SH -.-> C
```

| 폴더              | 하는 일                                                                   |
| ----------------- | ------------------------------------------------------------------------- |
| `packages/shared` | 서버의 API 명세, 거기서 만든 TypeScript 타입, 폼에 쓰는 zod 스키마입니다. |
| `apps/api`        | Spring Boot 서버입니다. Controller → Service → Mapper로 나눕니다.         |
| `apps/web`        | React 앱입니다. `features/`는 서비스 화면, `learn/`은 학습 화면입니다.    |
| `scripts`         | Java를 찾아 API 서버를 켜고 끄는 스크립트입니다.                          |
| `e2e`             | 실제 브라우저로 핵심 흐름을 확인하는 Playwright 테스트입니다.             |

### `apps/web/src` 안쪽

| 폴더               | 기준                                                                        |
| ------------------ | --------------------------------------------------------------------------- |
| `app/`             | 앱을 조립하는 곳입니다. 라우터, 전역 Provider, 레이아웃이 있습니다.         |
| `features/<기능>/` | 상품·장바구니·주문처럼 **업무 기능 단위**로 화면, 훅, API 함수를 모읍니다.  |
| `shared/`          | 어느 기능에도 속하지 않는 공용 부품입니다(API 클라이언트, UI, 훅).          |
| `devtools/`        | API 확인 패널과 렌더 횟수 표시처럼 학습을 돕는 도구입니다.                  |
| `learn/`           | 주제별 실습입니다. `topics/<주제>/` 하나가 `/learn/<주제>` 화면 하나입니다. |

의존 방향은 `app → features → shared` 한쪽입니다. `shared`가 `features`를 가져다 쓰기 시작하면 공용 부품 하나를 고칠 때 어디가 깨질지 알 수 없게 됩니다.

### `apps/api` 안쪽

화면의 `features/`처럼 **업무 기능 단위**(`product`, `order`, `auth` …)로 묶고, 그 안에서 역할을 나눕니다.

| 파일                     | 하는 일                                                               | 하지 않는 일   |
| ------------------------ | --------------------------------------------------------------------- | -------------- |
| `…Controller.java`       | 주소와 메서드를 잇고, 입력을 검사해 서비스로 넘깁니다                 | 업무 판단, SQL |
| `…Service.java`          | "제조 중이면 취소할 수 있다" 같은 규칙을 판단하고 트랜잭션을 묶습니다 | HTTP를 아는 일 |
| `…Mapper.java` + `….xml` | SQL을 실행합니다. 인터페이스의 메서드 이름과 XML의 `id`가 짝입니다    | 규칙 판단      |
| `…Input.java`            | 받아들이는 값의 모양과 규칙입니다                                     |                |
| `common/`, `config/`     | 오류 응답, 보안, 파일 내보내기처럼 모든 기능이 함께 쓰는 부분입니다   |                |
| `dev/`                   | 지연·오류 스위치처럼 개발 모드에서만 켜지는 부분입니다                |                |

### 화면과 서버는 타입을 어떻게 맞추나요

언어가 달라 같은 파일을 쓸 수 없으므로, 서버를 기준으로 만들어 냅니다.

```mermaid
flowchart LR
  A[Java record<br/>ProductInput 등] -->|springdoc| B[openapi.json]
  B -->|openapi-typescript| C[api-types.gen.ts]
  C --> D[화면 코드]
  B -. 길이·범위 비교 .- E[zod 폼 스키마]
```

- Java 쪽을 고치면 `npm run api:types`를 실행합니다. 이름이 바뀌었다면 고쳐야 할 화면을 `npm run typecheck`가 찾아 줍니다.
- 실행을 잊으면 `npm test`가 실패합니다. 서버와 명세, 명세와 타입, 명세와 zod 규칙을 차례로 비교하기 때문입니다.
- zod와 Bean Validation이 따로 있는 이유는 `/learn/forms`에 있습니다. 화면의 검사는 빠른 안내이고, 서버의 검사가 진짜 문입니다.

## 2. 요청 하나의 흐름 — 상품 검색

```mermaid
sequenceDiagram
  participant 사용자
  participant URL as 주소(URL)
  participant 화면 as ProductListPage
  participant 캐시 as TanStack Query
  participant 클라이언트 as api client
  participant 서버 as Spring Boot
  participant DB as H2
  사용자->>화면: 검색어 "라떼" 입력
  화면->>URL: ?q=라떼 로 바꿈
  URL-->>화면: 바뀐 주소로 다시 그림
  화면->>캐시: ['products', {q:'라떼'}] 있나요?
  alt 신선한 값이 있음
    캐시-->>화면: 바로 돌려줌(요청 없음)
  else 없거나 오래됨
    캐시->>클라이언트: queryFn 실행
    클라이언트->>서버: GET /api/products?q=라떼
    서버->>서버: 쿼리 값 확인(이상하면 기본값)
    서버->>DB: SELECT ... WHERE name LIKE ?
    DB-->>서버: 행
    서버-->>클라이언트: JSON
    클라이언트-->>캐시: 저장
    캐시-->>화면: 새 값으로 다시 그림
  end
```

| 단계            | 파일                                                             |
| --------------- | ---------------------------------------------------------------- |
| 화면            | `apps/web/src/features/products/ProductListPage.tsx`             |
| URL ↔ 검색 조건 | `apps/web/src/features/products/useProductFilters.ts`            |
| 쿼리 정의       | `apps/web/src/features/products/productQueries.ts`               |
| fetch           | `apps/web/src/shared/api/client.ts`                              |
| Controller      | `apps/api/src/main/java/lab/cafe/product/ProductController.java` |
| 업무 규칙       | `apps/api/src/main/java/lab/cafe/product/ProductService.java`    |
| SQL             | `apps/api/src/main/resources/mapper/ProductMapper.xml`           |

이 파일들의 실제 내용은 `/learn/fetch-basics`의 "화면에서 DB까지 따라가기"에서 차례로 펼쳐 볼 수 있습니다. 주문을 저장하는 흐름은 `/learn/mutations`에 있습니다.

## 3. API 명세

개발 서버를 켜면 <http://localhost:4190/swagger-ui.html>에서 항목 하나하나까지 볼 수 있습니다. 아래는 한눈에 보는 요약입니다.

오류 응답은 항상 같은 모양입니다: `{ "error": { "code": "...", "message": "...", "fields": { "name": "..." } } }`. 모양이 하나라서 화면의 오류 처리도 한 곳에서 끝납니다.

| 메서드       | 주소                      | 권한              | 설명                                                               |
| ------------ | ------------------------- | ----------------- | ------------------------------------------------------------------ |
| GET          | `/api/health`             | 없음              | 서버가 살아 있는지 확인                                            |
| POST         | `/api/auth/login`         | 없음              | 로그인. 토큰은 httpOnly 쿠키로 내려감                              |
| POST         | `/api/auth/refresh`       | 갱신 쿠키         | 접근 토큰 다시 받기                                                |
| POST         | `/api/auth/logout`        | 없음              | 세션 삭제                                                          |
| GET          | `/api/auth/me`            | 없음              | 내 정보. 로그인한 적이 없으면 내용 없이 204, 토큰이 만료됐으면 401 |
| GET          | `/api/categories`         | 없음              | 분류 목록                                                          |
| GET          | `/api/products`           | 없음              | 목록. `q, category, sort, available, page, pageSize`               |
| GET          | `/api/products/:id`       | 없음              | 상세                                                               |
| POST         | `/api/products`           | 관리자            | 등록                                                               |
| PUT          | `/api/products/:id`       | 관리자            | 수정. `version`이 다르면 409                                       |
| DELETE       | `/api/products/:id`       | 관리자            | 삭제(숨김 처리)                                                    |
| PUT / DELETE | `/api/products/:id/like`  | 로그인            | 즐겨찾기 켜기·끄기                                                 |
| POST         | `/api/uploads/images`     | 관리자            | 이미지 올리기(PNG·JPEG·WebP, 2MB)                                  |
| GET          | `/api/orders`             | 로그인            | 목록. `status, cursor, limit`                                      |
| POST         | `/api/orders`             | 로그인            | 주문하기. `clientRequestId`로 중복 방지                            |
| GET          | `/api/orders/:id`         | 로그인            | 상세와 상태 이력                                                   |
| PATCH        | `/api/orders/:id/status`  | 로그인            | 상태 변경                                                          |
| GET          | `/api/orders/stream`      | 로그인            | 실시간 알림(SSE)                                                   |
| GET          | `/api/dashboard/summary`  | 관리자            | 집계. `days`                                                       |
| GET·POST     | `/api/lab/memos`          | 없음              | 학습 화면 실습용 메모                                              |
| PATCH·DELETE | `/api/lab/memos/:id`      | 없음              | 〃                                                                 |
| POST         | `/api/dev/expire-access`  | 로그인, 개발 모드 | 접근 토큰을 지금 만료시킴                                          |
| POST         | `/api/dev/simulate-order` | 로그인, 개발 모드 | 다른 단말에서 주문이 들어온 것처럼 만듦                            |

개발 모드에서는 요청 헤더 `X-Lab-Delay`(밀리초)와 `X-Lab-Fail-Rate`(0~1)로 지연과 오류를 일으킬 수 있습니다. 서버 전체 설정이 아니라 **요청마다 붙는 헤더**라서, 내 탭에서 켠 오류가 다른 탭에 번지지 않습니다.

## 4. DB 스키마

```mermaid
erDiagram
  users ||--o{ sessions : "로그인"
  users ||--o{ orders : "접수"
  users ||--o{ product_likes : "즐겨찾기"
  categories ||--o{ products : "분류"
  products ||--o{ product_likes : ""
  products ||--o{ order_items : "주문됨"
  orders ||--|{ order_items : "품목"
  orders ||--|{ order_status_logs : "상태 이력"
```

정의는 `apps/api/src/main/resources/db/migration/V1__schema.sql`에 있습니다. Flyway가 서버를 켤 때 아직 실행하지 않은 파일만 번호 순서대로 실행합니다. 이미 실행한 파일은 고치지 않고 `V4__...sql`처럼 새 파일을 더합니다. 눈여겨볼 곳은 세 군데입니다.

- `order_items`에 상품 이름과 가격을 **복사해** 둡니다. 나중에 상품 가격이 바뀌어도 지난 주문 금액이 바뀌면 안 되기 때문입니다.
- `products.version`은 두 사람이 같은 상품을 동시에 고칠 때 나중 사람이 앞사람의 수정을 모르고 덮어쓰는 일을 막습니다.
- 금액은 모두 원 단위 **정수**입니다. 실수로 저장하면 `0.1 + 0.2` 같은 오차가 생깁니다.

## 5. 보안을 이렇게 한 이유

| 한 일                                            | 이유                                                                                                                                         | 파일                                                             |
| ------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| 토큰을 httpOnly 쿠키에 둠                        | `localStorage`에 두면 페이지에 끼어든 스크립트(XSS)가 읽어 갈 수 있습니다. httpOnly 쿠키는 자바스크립트에서 보이지 않습니다.                 | `apps/api/src/main/java/lab/cafe/auth/TokenCookies.java`         |
| `SameSite=Lax` + Origin 확인                     | 쿠키는 자동으로 붙으므로 다른 사이트가 몰래 요청을 보내는 공격(CSRF)을 따로 막아야 합니다.                                                   | `apps/api/src/main/java/lab/cafe/config/RequestGuardFilter.java` |
| 토큰을 무작위 문자열로 만들고 DB에는 해시만 저장 | 서명 비밀키를 관리할 필요가 없고, 로그아웃하면 바로 무효가 됩니다. DB가 새도 토큰 원문은 없습니다.                                           | `apps/api/src/main/java/lab/cafe/auth/AuthService.java`          |
| 비밀번호는 BCrypt 해시                           | 일부러 느린 계산이라 유출돼도 되짚기 어렵습니다. 사람마다 다른 소금(salt)을 섞습니다.                                                        | `apps/api/src/main/java/lab/cafe/config/SecurityConfig.java`     |
| 로그인 연속 실패 제한                            | 비밀번호를 무작정 대입하는 시도를 늦춥니다.                                                                                                  | `apps/api/src/main/java/lab/cafe/auth/LoginThrottle.java`        |
| 서버에서 다시 검증                               | 화면의 검증은 편의입니다. 주소만 알면 누구나 화면 없이 요청을 보낼 수 있습니다.                                                              | `apps/api/src/main/java/lab/cafe/product/ProductInput.java`      |
| 주문 금액은 서버가 계산                          | 화면이 보낸 금액을 믿으면 0원 주문이 가능해집니다.                                                                                           | `apps/api/src/main/java/lab/cafe/order/OrderService.java`        |
| SQL 파라미터 바인딩                              | MyBatis의 `#{ }`는 값을 따로 넘깁니다. `${ }`는 글자를 그대로 이어 붙여 SQL 인젝션이 되므로 쓰지 않습니다. 정렬은 정해 둔 목록에서 고릅니다. | `apps/api/src/main/resources/mapper/ProductMapper.xml`           |
| 업로드 내용 확인                                 | 확장자와 형식 표시는 보내는 쪽이 속일 수 있어 파일 앞부분 바이트를 직접 봅니다.                                                              | `apps/api/src/main/java/lab/cafe/upload/UploadService.java`      |
| 로그에 본문·쿠키를 남기지 않음                   | 비밀번호와 토큰이 로그 파일로 새는 일이 흔합니다.                                                                                            | `apps/api/src/main/java/lab/cafe/config/RequestLogFilter.java`   |

### Spring Security의 CSRF 기능을 끈 이유

Spring Security는 CSRF 토큰을 확인하는 기능을 기본으로 켜 둡니다. 이 저장소는 그것을 끄고 두 가지로 대신합니다.

1. 쿠키에 `SameSite=Lax`를 붙입니다. 다른 사이트가 보낸 `POST`에는 브라우저가 쿠키를 싣지 않습니다.
2. 값을 바꾸는 요청은 `Origin` 헤더가 우리 화면인지 확인합니다. 이 헤더는 브라우저가 붙이며 페이지의 코드가 바꿀 수 없습니다.

화면과 API가 한 주소에 있고 JSON만 주고받는 앱이라 이 방법이 단순합니다. **대책 없이 끄기만 하면 안 됩니다.** 오래된 브라우저까지 지원하거나 HTML 폼을 직접 보내는 서비스라면 토큰 방식을 쓰세요. Spring에서는 `csrf(csrf -> csrf.spa())`로 켜고, 화면은 `XSRF-TOKEN` 쿠키의 값을 `X-XSRF-TOKEN` 헤더에 담아 보냅니다.

실제 서비스로 내보낼 때는 여기에 HTTPS(`Secure` 쿠키), 여러 서버가 공유하는 요청 제한, 백업이 더 필요합니다.
