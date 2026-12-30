## 용어

- **Suspense**: 안쪽이 아직 준비되지 않았을 때 대신 보여 줄 화면(fallback)을 정하는 컴포넌트입니다.
- **Error Boundary**: 안쪽에서 그리다가 난 오류를 잡아 대신 보여 줄 화면을 정하는 컴포넌트입니다.
- **useSuspenseQuery**: 값이 없으면 멈추고, 실패하면 오류를 던지는 `useQuery`입니다.

## 해설

### 컴포넌트가 "성공한 경우"만 다룹니다

`useQuery`는 `isPending`, `error`를 매번 확인해야 합니다. `useSuspenseQuery`를 쓰면 `data`는 항상 있습니다. 기다림은 바깥의 Suspense가, 실패는 Error Boundary가 맡습니다.

```tsx
<ErrorBoundary fallback={...}>
  <Suspense fallback={<Loading />}>
    <Memos />
  </Suspense>
</ErrorBoundary>
```

### 울타리의 크기가 곧 화면의 경험입니다

Suspense 하나로 화면 전체를 감싸면 가장 느린 하나 때문에 모두가 기다립니다. 조각마다 감싸면 먼저 온 것부터 보이지만, 너무 잘게 나누면 여기저기서 깜빡입니다. **함께 나타나야 자연스러운 것끼리** 묶습니다. 오류도 같습니다. 추천 상품이 실패했다고 주문 버튼까지 사라지면 안 됩니다.

### Error Boundary가 잡지 못하는 것

- 버튼을 눌렀을 때 실행되는 코드
- `setTimeout`이나 `await` 뒤의 코드
- Error Boundary 자신의 오류

그리는 중이 아니기 때문입니다. 이런 오류는 `try/catch`로 잡아 state나 알림으로 보여 줍니다.

### 다시 시도하려면 두 곳을 되돌립니다

경계의 "오류 상태"와 쿼리에 남은 "실패 기록"을 함께 지워야 합니다. 경계만 되돌리면 실패 기록이 그대로라 곧바로 또 오류가 납니다. TanStack Query의 `useQueryErrorResetBoundary`가 그 일을 돕습니다.

### 이름표가 바뀌면 다시 fallback이 보입니다

기간을 7일에서 30일로 바꾸면 새 값을 기다리느라 로딩 화면으로 돌아갑니다. [transition](/learn/transitions)으로 감싸면 이전 화면을 남겨 둡니다. 대시보드가 이 방식입니다.

### 같은 컴포넌트에서 두 번 부르면 폭포가 됩니다

`useSuspenseQuery`를 두 줄 쓰면 첫 줄에서 멈추므로 두 번째 요청은 나중에 시작됩니다. `useSuspenseQueries`로 함께 시작합니다.

## 과제

### 두 조각을 하나의 Suspense로 묶어 보세요

#### 정답

빠른 쪽도 느린 쪽을 기다려 함께 나타납니다. 아래 "잘못된 예"와 같은 모습입니다. 언제나 틀린 것은 아니고, 둘이 함께 보여야 뜻이 통하는 화면이라면 이쪽이 맞습니다.

### 오류 화면에 "다시 시도"를 눌러 보세요

"실패하게 하기"를 켜고 불러온 뒤, 끄고 다시 시도합니다.

#### 정답

`onReset`에서 쿼리의 실패 기록을 지우고 경계를 되돌리므로 새로 받아 성공합니다.
