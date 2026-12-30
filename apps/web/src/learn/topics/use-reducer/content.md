## 용어

- **reducer**: "지금 상태"와 "일어난 일"을 받아 "다음 상태"를 돌려주는 함수입니다.
- **액션(action)**: 일어난 일을 적은 객체입니다. 보통 `{ type: '...' }` 모양입니다.
- **dispatch**: 액션을 reducer에게 보내는 함수입니다.

## 해설

### setState가 여기저기 흩어질 때 모읍니다

버튼마다 `setStatus`, `setError`, `setCups`를 조합해 부르면, 어느 한 곳에서 하나를 빠뜨렸을 때 "제조 중인데 완료됨" 같은 있을 수 없는 상태가 생깁니다. reducer는 **바뀌는 규칙을 한 함수에 모읍니다**. 화면은 "무슨 일이 일어났는지"만 알립니다.

### 상태를 유니언으로 적으면 불가능한 조합이 사라집니다

예제의 상태는 셋 중 하나입니다.

```tsx
type State =
  { step: 'waiting' } | { step: 'making'; cups: number } | { step: 'done'; cups: number };
```

기다리는 중에는 `cups`가 아예 없습니다. 타입스크립트가 `step`을 확인하기 전에는 `cups`를 못 읽게 막아 줍니다.

### reducer는 순수해야 합니다

같은 입력이면 같은 결과가 나와야 하고, 안에서 API를 부르거나 `Date.now()`를 쓰거나 받은 상태를 직접 고치면 안 됩니다. React는 확인하려고 reducer를 두 번 부르기도 합니다(StrictMode). 그런 일은 이벤트 핸들러에서 하고 결과만 액션에 담습니다.

### useState와 무엇이 다를까요

|                       | useState                 | useReducer            |
| --------------------- | ------------------------ | --------------------- |
| 어울리는 상태         | 서로 상관없는 값 한두 개 | 함께 움직이는 값 여럿 |
| 바꾸는 규칙이 있는 곳 | 핸들러마다               | reducer 한 곳         |
| 테스트                | 화면을 그려야 함         | 함수만 불러 보면 됨   |

## 과제

### "취소" 액션을 추가해 보세요

만드는 중에만 취소할 수 있고, 취소하면 처음으로 돌아갑니다.

#### 정답

```tsx
type Action = { type: 'start' } | { type: 'add-cup' } | { type: 'finish' } | { type: 'cancel' };

case 'cancel':
  return state.step === 'making' ? { step: 'waiting' } : state;
```

`Action` 유니언에만 추가하고 `case`를 빠뜨리면, 함수가 값을 돌려주지 않는 길이 생겨 타입 오류가 납니다.

### 다섯 잔을 넘지 못하게 해 보세요

#### 정답

화면이 아니라 reducer에서 막으면, 버튼이 어디에 몇 개 있든 규칙이 지켜집니다.

```tsx
case 'add-cup':
  return state.step === 'making' && state.cups < 5 ? { ...state, cups: state.cups + 1 } : state;
```
