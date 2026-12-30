# 주제 ↔ 화면 ↔ 파일 대응표

이 문서는 손으로 고치지 않습니다. 학습 주제를 바꾼 뒤 `npm test -w @react-lab/web -- -u`를 실행하면 다시 만들어집니다.
주제와 문서가 어긋나면 테스트가 실패합니다.

## 기초

| 주제 | 화면 | 예제 폴더 | 실제로 쓰인 파일 |
|---|---|---|---|
| JSX와 컴포넌트 | `/learn/jsx-components` | [jsx-components](../apps/web/src/learn/topics/jsx-components) | [`Field.tsx`](../apps/web/src/shared/ui/Field.tsx)<br>[`HomePage.tsx`](../apps/web/src/features/home/HomePage.tsx) |
| state와 이벤트 | `/learn/state-events` | [state-events](../apps/web/src/learn/topics/state-events) | [`SalesChart.tsx`](../apps/web/src/features/dashboard/SalesChart.tsx)<br>[`ProductDetailPage.tsx`](../apps/web/src/features/products/ProductDetailPage.tsx) |
| 조건부·목록 렌더링과 key | `/learn/conditional-lists` | [conditional-lists](../apps/web/src/learn/topics/conditional-lists) | [`ProductListPage.tsx`](../apps/web/src/features/products/ProductListPage.tsx)<br>[`ProductFormPage.tsx`](../apps/web/src/features/products/ProductFormPage.tsx) |
| 제어·비제어 입력 | `/learn/inputs` | [inputs](../apps/web/src/learn/topics/inputs) | [`SearchBox.tsx`](../apps/web/src/features/products/SearchBox.tsx)<br>[`CheckoutForm.tsx`](../apps/web/src/features/cart/CheckoutForm.tsx) |
| 컴포넌트 쪼개기와 상태 끌어올리기 | `/learn/lifting-state` | [lifting-state](../apps/web/src/learn/topics/lifting-state) | [`Pagination.tsx`](../apps/web/src/shared/ui/Pagination.tsx)<br>[`CartPage.tsx`](../apps/web/src/features/cart/CartPage.tsx) |

## 훅

| 주제 | 화면 | 예제 폴더 | 실제로 쓰인 파일 |
|---|---|---|---|
| useEffect | `/learn/use-effect` | [use-effect](../apps/web/src/learn/topics/use-effect) | [`useOrderStream.ts`](../apps/web/src/features/orders/useOrderStream.ts)<br>[`ThemeProvider.tsx`](../apps/web/src/features/theme/ThemeProvider.tsx) |
| useEffect가 필요 없을 때 | `/learn/no-effect` | [no-effect](../apps/web/src/learn/topics/no-effect) | [`SearchBox.tsx`](../apps/web/src/features/products/SearchBox.tsx)<br>[`ProductFormPage.tsx`](../apps/web/src/features/products/ProductFormPage.tsx) |
| useRef | `/learn/use-ref` | [use-ref](../apps/web/src/learn/topics/use-ref) | [`Modal.tsx`](../apps/web/src/shared/ui/Modal.tsx)<br>[`useInView.ts`](../apps/web/src/shared/hooks/useInView.ts)<br>[`RenderBadge.tsx`](../apps/web/src/devtools/RenderBadge.tsx) |
| useReducer | `/learn/use-reducer` | [use-reducer](../apps/web/src/learn/topics/use-reducer) | [`OrderStatus.java`](../apps/api/src/main/java/lab/cafe/order/OrderStatus.java)<br>[`OrderDetailPage.tsx`](../apps/web/src/features/orders/OrderDetailPage.tsx) |
| useContext | `/learn/use-context` | [use-context](../apps/web/src/learn/topics/use-context) | [`themeContext.ts`](../apps/web/src/features/theme/themeContext.ts)<br>[`ThemeProvider.tsx`](../apps/web/src/features/theme/ThemeProvider.tsx) |
| memo·useMemo·useCallback | `/learn/memo-callback` | [memo-callback](../apps/web/src/learn/topics/memo-callback) | [`ProductListPage.tsx`](../apps/web/src/features/products/ProductListPage.tsx)<br>[`useProductFilters.ts`](../apps/web/src/features/products/useProductFilters.ts) |
| useId | `/learn/use-id` | [use-id](../apps/web/src/learn/topics/use-id) | [`Field.tsx`](../apps/web/src/shared/ui/Field.tsx)<br>[`Modal.tsx`](../apps/web/src/shared/ui/Modal.tsx) |
| useTransition·useDeferredValue | `/learn/transitions` | [transitions](../apps/web/src/learn/topics/transitions) | [`DashboardPage.tsx`](../apps/web/src/features/dashboard/DashboardPage.tsx)<br>[`SearchBox.tsx`](../apps/web/src/features/products/SearchBox.tsx) |
| 커스텀 훅 | `/learn/custom-hooks` | [custom-hooks](../apps/web/src/learn/topics/custom-hooks) | [`useDebouncedCallback.ts`](../apps/web/src/shared/hooks/useDebouncedCallback.ts)<br>[`useInView.ts`](../apps/web/src/shared/hooks/useInView.ts)<br>[`useProductFilters.ts`](../apps/web/src/features/products/useProductFilters.ts) |
| React 19의 새 훅 | `/learn/react19` | [react19](../apps/web/src/learn/topics/react19) | [`CheckoutForm.tsx`](../apps/web/src/features/cart/CheckoutForm.tsx)<br>[`SourceView.tsx`](../apps/web/src/learn/ui/SourceView.tsx)<br>[`productQueries.ts`](../apps/web/src/features/products/productQueries.ts) |

## 상태 관리

| 주제 | 화면 | 예제 폴더 | 실제로 쓰인 파일 |
|---|---|---|---|
| 같은 장바구니, 여섯 가지 방법 | `/learn/state-compare` | [state-compare](../apps/web/src/learn/topics/state-compare) | [`cartStore.ts`](../apps/web/src/features/cart/cartStore.ts)<br>[`CartPage.tsx`](../apps/web/src/features/cart/CartPage.tsx)<br>[`ThemeProvider.tsx`](../apps/web/src/features/theme/ThemeProvider.tsx)<br>[`useProductFilters.ts`](../apps/web/src/features/products/useProductFilters.ts) |
| zustand 제대로 쓰기 | `/learn/zustand` | [zustand](../apps/web/src/learn/topics/zustand) | [`cartStore.ts`](../apps/web/src/features/cart/cartStore.ts)<br>[`toast.ts`](../apps/web/src/shared/ui/toast.ts)<br>[`labStore.ts`](../apps/web/src/devtools/labStore.ts) |
| 서버 상태는 다르다 | `/learn/server-state` | [server-state](../apps/web/src/learn/topics/server-state) | [`CartPage.tsx`](../apps/web/src/features/cart/CartPage.tsx)<br>[`authQueries.ts`](../apps/web/src/features/auth/authQueries.ts) |
| URL도 상태다 | `/learn/url-state` | [url-state](../apps/web/src/learn/topics/url-state) | [`useProductFilters.ts`](../apps/web/src/features/products/useProductFilters.ts)<br>[`OrderListPage.tsx`](../apps/web/src/features/orders/OrderListPage.tsx)<br>[`product.ts`](../packages/shared/src/product.ts) |

## 라우팅

| 주제 | 화면 | 예제 폴더 | 실제로 쓰인 파일 |
|---|---|---|---|
| 중첩 라우트와 레이아웃 | `/learn/nested-routes` | [nested-routes](../apps/web/src/learn/topics/nested-routes) | [`router.tsx`](../apps/web/src/app/router.tsx)<br>[`AppLayout.tsx`](../apps/web/src/app/AppLayout.tsx)<br>[`LearnLayout.tsx`](../apps/web/src/learn/LearnLayout.tsx) |
| 동적 파라미터 | `/learn/route-params` | [route-params](../apps/web/src/learn/topics/route-params) | [`ProductDetailPage.tsx`](../apps/web/src/features/products/ProductDetailPage.tsx)<br>[`TopicPage.tsx`](../apps/web/src/learn/TopicPage.tsx)<br>[`OrderController.java`](../apps/api/src/main/java/lab/cafe/order/OrderController.java) |
| 보호된 라우트 | `/learn/protected-routes` | [protected-routes](../apps/web/src/learn/topics/protected-routes) | [`RequireAuth.tsx`](../apps/web/src/features/auth/RequireAuth.tsx)<br>[`safeNext.ts`](../apps/web/src/features/auth/safeNext.ts)<br>[`SecurityConfig.java`](../apps/api/src/main/java/lab/cafe/config/SecurityConfig.java) |
| lazy 로딩과 오류 화면 | `/learn/lazy-errors` | [lazy-errors](../apps/web/src/learn/topics/lazy-errors) | [`router.tsx`](../apps/web/src/app/router.tsx)<br>[`RouteErrorPage.tsx`](../apps/web/src/app/RouteErrorPage.tsx)<br>[`AppLayout.tsx`](../apps/web/src/app/AppLayout.tsx) |
| loader·action 방식 | `/learn/loader-action` | [loader-action](../apps/web/src/learn/topics/loader-action) | [`TopicPage.tsx`](../apps/web/src/learn/TopicPage.tsx)<br>[`ProductListPage.tsx`](../apps/web/src/features/products/ProductListPage.tsx) |
| 이동 전 확인 | `/learn/use-blocker` | [use-blocker](../apps/web/src/learn/topics/use-blocker) | [`ProductForm.tsx`](../apps/web/src/features/products/ProductForm.tsx) |

## 서버 통신

| 주제 | 화면 | 예제 폴더 | 실제로 쓰인 파일 |
|---|---|---|---|
| fetch로 직접 만들기 | `/learn/fetch-basics` | [fetch-basics](../apps/web/src/learn/topics/fetch-basics) | [`client.ts`](../apps/web/src/shared/api/client.ts)<br>[`ApiExceptionHandler.java`](../apps/api/src/main/java/lab/cafe/common/ApiExceptionHandler.java) |
| TanStack Query 기초 | `/learn/query-basics` | [query-basics](../apps/web/src/learn/topics/query-basics) | [`productQueries.ts`](../apps/web/src/features/products/productQueries.ts)<br>[`queryClient.ts`](../apps/web/src/shared/api/queryClient.ts)<br>[`ProductListPage.tsx`](../apps/web/src/features/products/ProductListPage.tsx) |
| 저장과 낙관적 업데이트 | `/learn/mutations` | [mutations](../apps/web/src/learn/topics/mutations) | [`productQueries.ts`](../apps/web/src/features/products/productQueries.ts)<br>[`orderQueries.ts`](../apps/web/src/features/orders/orderQueries.ts) |
| 무한 스크롤 | `/learn/infinite-scroll` | [infinite-scroll](../apps/web/src/learn/topics/infinite-scroll) | [`OrderListPage.tsx`](../apps/web/src/features/orders/OrderListPage.tsx)<br>[`useInView.ts`](../apps/web/src/shared/hooks/useInView.ts)<br>[`OrderService.java`](../apps/api/src/main/java/lab/cafe/order/OrderService.java) |
| 로그인 유지와 토큰 갱신 | `/learn/token-refresh` | [token-refresh](../apps/web/src/learn/topics/token-refresh) | [`client.ts`](../apps/web/src/shared/api/client.ts)<br>[`AuthService.java`](../apps/api/src/main/java/lab/cafe/auth/AuthService.java)<br>[`TokenCookies.java`](../apps/api/src/main/java/lab/cafe/auth/TokenCookies.java) |
| 실시간 알림(SSE) | `/learn/realtime` | [realtime](../apps/web/src/learn/topics/realtime) | [`useOrderStream.ts`](../apps/web/src/features/orders/useOrderStream.ts)<br>[`OrderNotifier.tsx`](../apps/web/src/features/orders/OrderNotifier.tsx)<br>[`OrderStream.java`](../apps/api/src/main/java/lab/cafe/order/OrderStream.java) |

## 폼과 화면 품질

| 주제 | 화면 | 예제 폴더 | 실제로 쓰인 파일 |
|---|---|---|---|
| 폼과 검증 | `/learn/forms` | [forms](../apps/web/src/learn/topics/forms) | [`ProductForm.tsx`](../apps/web/src/features/products/ProductForm.tsx)<br>[`product.ts`](../packages/shared/src/product.ts)<br>[`ProductInput.java`](../apps/api/src/main/java/lab/cafe/product/ProductInput.java)<br>[`contract.test.ts`](../packages/shared/test/contract.test.ts) |
| Suspense와 Error Boundary | `/learn/suspense` | [suspense](../apps/web/src/learn/topics/suspense) | [`DashboardPage.tsx`](../apps/web/src/features/dashboard/DashboardPage.tsx)<br>[`ErrorBoundary.tsx`](../apps/web/src/shared/ui/ErrorBoundary.tsx)<br>[`SourceView.tsx`](../apps/web/src/learn/ui/SourceView.tsx) |
| 포털과 모달 | `/learn/portal-modal` | [portal-modal](../apps/web/src/learn/topics/portal-modal) | [`Modal.tsx`](../apps/web/src/shared/ui/Modal.tsx)<br>[`Toaster.tsx`](../apps/web/src/shared/ui/Toaster.tsx) |
| 접근성 | `/learn/accessibility` | [accessibility](../apps/web/src/learn/topics/accessibility) | [`Field.tsx`](../apps/web/src/shared/ui/Field.tsx)<br>[`AppLayout.tsx`](../apps/web/src/app/AppLayout.tsx)<br>[`LikeButton.tsx`](../apps/web/src/features/products/LikeButton.tsx) |
| 스타일링 | `/learn/styling` | [styling](../apps/web/src/learn/topics/styling) | [`global.css`](../apps/web/src/styles/global.css)<br>[`StatusBadge.module.css`](../apps/web/src/features/orders/StatusBadge.module.css)<br>[`ThemeProvider.tsx`](../apps/web/src/features/theme/ThemeProvider.tsx) |

## 성능

| 주제 | 화면 | 예제 폴더 | 실제로 쓰인 파일 |
|---|---|---|---|
| 가상 목록 | `/learn/virtual-list` | [virtual-list](../apps/web/src/learn/topics/virtual-list) | [`OrderListPage.tsx`](../apps/web/src/features/orders/OrderListPage.tsx)<br>[`ProductListPage.tsx`](../apps/web/src/features/products/ProductListPage.tsx) |
| Profiler와 React Compiler | `/learn/profiler-compiler` | [profiler-compiler](../apps/web/src/learn/topics/profiler-compiler) | [`vite.config.ts`](../apps/web/vite.config.ts)<br>[`SearchBox.tsx`](../apps/web/src/features/products/SearchBox.tsx) |

## 내보내기

| 주제 | 화면 | 예제 폴더 | 실제로 쓰인 파일 |
|---|---|---|---|
| 테스트 | `/learn/testing` | [testing](../apps/web/src/learn/topics/testing) | [`CupCounter.test.tsx`](../apps/web/test/CupCounter.test.tsx)<br>[`products.test.tsx`](../apps/web/test/products.test.tsx)<br>[`OrderTest.java`](../apps/api/src/test/java/lab/cafe/OrderTest.java)<br>[`order-flow.spec.ts`](../e2e/order-flow.spec.ts) |
| 빌드·환경 변수·배포 | `/learn/build-env` | [build-env](../apps/web/src/learn/topics/build-env) | [`vite.config.ts`](../apps/web/vite.config.ts)<br>[`application.yml`](../apps/api/src/main/resources/application.yml)<br>[`WebConfig.java`](../apps/api/src/main/java/lab/cafe/config/WebConfig.java) |
