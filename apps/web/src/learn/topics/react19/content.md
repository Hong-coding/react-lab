## 용어

- **use**: Promise나 Context의 값을 꺼내는 함수입니다. Promise가 끝나지 않았으면 가장 가까운 `Suspense`가 대신 로딩을 보여 줍니다.
- **액션(Action)**: `<form action={함수}>`나 `startTransition`에 넘기는 비동기 함수입니다. 시작과 끝을 React가 알고 있습니다.
- **낙관적 업데이트**: 서버가 답하기 전에 성공했다고 치고 화면을 먼저 바꾸는 일입니다.

## 해설

### use: 기다리는 코드가 사라집니다

`isLoading`을 직접 다루지 않습니다. `use(promise)` 다음 줄에는 항상 값이 있습니다. 대신 지켜야 할 것이 하나 있습니다. **그릴 때마다 새 Promise를 만들면 안 됩니다.** 끝나서 다시 그리면 또 새 Promise라 영원히 기다리게 됩니다. 예제는 Promise를 state에 두고, 새로 읽을 때만 바꿉니다.

실제 서비스에서는 캐시와 무효화까지 필요하므로 TanStack Query의 `useSuspenseQuery`를 쓰는 편이 낫습니다. 이 저장소의 소스 보기 상자는 `use`를 직접 씁니다. 한 번 읽은 파일은 바뀌지 않기 때문입니다.

### useActionState: 폼의 결과와 진행 상태를 한 번에

```tsx
const [state, submit, isPending] = useActionState(액션, 처음상태);
```

액션은 `(이전 상태, FormData)`를 받아 다음 상태를 돌려줍니다. 성공하면 React가 폼을 비웁니다. 그래서 실패했을 때 쓰던 글자를 남기려면 돌려주는 상태에 담아 `defaultValue`로 다시 넣어야 합니다.

폼 안쪽의 컴포넌트가 "지금 보내는 중인지" 알고 싶을 때는 `react-dom`의 `useFormStatus`가 props 없이 알려 줍니다.

### useOptimistic: 액션이 끝날 때까지만 보이는 값

`setOptimistic`으로 바꾼 값은 **액션이 진행되는 동안에만** 유지됩니다. 끝나면 진짜 값으로 돌아갑니다. 성공했다면 그사이 진짜 값도 바뀌어 차이가 없고, 실패했다면 저절로 되돌아갑니다. 되돌리는 코드를 쓰지 않아도 됩니다.

### TanStack Query와 무엇을 고를까요

|             | useOptimistic               | useMutation + onMutate       |
| ----------- | --------------------------- | ---------------------------- |
| 바뀌는 곳   | 이 컴포넌트 안              | 캐시를 보는 모든 화면        |
| 되돌리기    | 자동                        | 직접 적음                    |
| 어울리는 곳 | 한 화면에서 끝나는 폼, 댓글 | 목록과 상세에 함께 보이는 값 |

## 과제

### 메모가 빈칸이면 서버에 보내지 않고 알려 주세요

#### 정답

액션 안에서 먼저 확인하고 상태를 돌려주면 됩니다.

```tsx
const text = String(form.get('text')).trim();
if (!text) return { error: '내용을 입력해 주세요.', text };
```

### useFormStatus로 버튼을 따로 떼어 내 보세요

#### 정답

`useFormStatus`는 자신을 감싼 **부모 form**의 상태를 읽습니다. 폼과 같은 컴포넌트에서 부르면 항상 `pending: false`입니다.

```tsx
import { useFormStatus } from 'react-dom';

function SubmitButton() {
  const { pending } = useFormStatus();
  return <button disabled={pending}>{pending ? '보내는 중' : '추가'}</button>;
}
```
