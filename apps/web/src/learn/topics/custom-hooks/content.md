## 용어

- **커스텀 훅**: 다른 훅을 쓰는 함수입니다. 이름을 `use`로 시작합니다.
- **훅의 규칙**: 훅은 컴포넌트나 다른 훅의 **맨 위**에서, 항상 같은 순서로 불러야 합니다.

## 해설

### 화면이 아니라 로직을 나눠 씁니다

컴포넌트는 화면을 다시 쓰는 방법이고, 커스텀 훅은 **state가 있는 로직**을 다시 쓰는 방법입니다. 예제의 `useStoredState`는 `useState`와 똑같이 쓰지만 값을 브라우저에 저장합니다. 쓰는 쪽은 저장을 어떻게 하는지 몰라도 됩니다.

### 훅을 함께 쓴다고 state를 함께 쓰는 것은 아닙니다

같은 훅을 두 컴포넌트에서 부르면 state가 **각각** 생깁니다. 값을 함께 쓰고 싶다면 끌어올리거나, Context나 zustand를 써야 합니다.

### 왜 순서가 중요할까요

React는 훅을 이름이 아니라 **부른 순서**로 기억합니다. "첫 번째 useState는 이 값, 두 번째는 저 값"입니다. `if` 안에서 부르면 어떤 때는 하나가 빠져 뒤가 모두 밀립니다. 조건은 훅 안쪽으로 넣거나, 조건부로 그릴 컴포넌트를 따로 만듭니다. 예외는 `use`뿐입니다.

### 최신 함수를 ref에 담는 이유

`useDebouncedCallback`은 넘겨받은 함수를 ref에 담아 둡니다. 0.3초 뒤에 타이머가 울릴 때 **그때의** 함수를 불러야 하기 때문입니다. 넘겨받은 순간의 함수를 부르면 그 사이 바뀐 state를 보지 못합니다.

### 언제 만들까요

- 같은 `useState + useEffect` 묶음을 두 번째로 쓸 때
- 한 번만 쓰더라도 이름을 붙이면 컴포넌트가 읽기 쉬워질 때(`useProductFilters`)

훅을 쓰지 않는 평범한 계산이라면 `use`를 붙이지 말고 보통 함수로 둡니다.

## 과제

### useToggle을 만들어 보세요

`const [on, toggle] = useToggle(false)`처럼 쓸 수 있어야 합니다.

#### 정답

```tsx
function useToggle(initial: boolean): [boolean, () => void] {
  const [on, setOn] = useState(initial);
  const toggle = useCallback(() => setOn((v) => !v), []);
  return [on, toggle];
}
```

### useStoredState를 두 탭에서 맞춰 보세요

#### 정답

다른 탭이 저장하면 `storage` 이벤트가 옵니다. 바깥 값을 구독하는 일이므로 effect가 맞습니다.

```tsx
useEffect(() => {
  const sync = (e: StorageEvent) => {
    if (e.key === key && e.newValue !== null) setValue(e.newValue);
  };
  window.addEventListener('storage', sync);
  return () => window.removeEventListener('storage', sync);
}, [key]);
```
