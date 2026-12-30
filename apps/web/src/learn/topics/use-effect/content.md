## 용어

- **effect**: 화면을 그린 뒤에 실행하는 일입니다. React 바깥의 것과 맞출 때 씁니다.
- **의존성 배열**: `useEffect`의 두 번째 인자입니다. 여기 적은 값이 바뀌면 다시 실행합니다.
- **정리 함수(cleanup)**: effect가 돌려주는 함수입니다. 다시 실행하기 직전과 화면에서 사라질 때 불립니다.
- **마운트 / 언마운트**: 컴포넌트가 화면에 처음 나타나는 일 / 사라지는 일입니다.

## 해설

### effect는 "그린 뒤에 할 일"이 아니라 "맞추기"입니다

타이머, 브라우저 이벤트, 웹소켓처럼 React가 모르는 것들이 있습니다. effect는 "지금 props와 state라면 바깥은 이런 모습이어야 한다"를 적는 자리입니다. 예제의 시계는 "켜져 있으면 1초마다 울리는 타이머가 하나 있어야 한다"를 적었습니다.

### 의존성 배열은 고르는 것이 아니라 정해지는 것입니다

effect 안에서 쓴 props, state, 그것들로 만든 함수는 모두 적어야 합니다. 빼먹으면 옛 값을 계속 봅니다. ESLint의 `exhaustive-deps` 규칙이 빠진 것을 알려 줍니다.

| 적은 모양         | 실행 시점                         |
| ----------------- | --------------------------------- |
| 배열 없음         | 그릴 때마다                       |
| `[]`              | 처음 나타날 때                    |
| `[running, step]` | 처음, 그리고 둘 중 하나가 바뀔 때 |

### 정리는 켜기의 거울입니다

`setInterval`에는 `clearInterval`, `addEventListener`에는 `removeEventListener`, 연결에는 끊기가 짝입니다. 예제의 기록을 보면 `step`을 바꿀 때 **옛 것을 정리하고 새 것을 켜는** 순서가 보입니다.

### 개발 모드에서 두 번 실행되는 이유

`StrictMode`는 개발 중에만 "켜기 → 정리 → 켜기"를 한 번 연습합니다. 정리를 빠뜨렸다면 여기서 바로 티가 납니다. 두 번 실행된다고 `StrictMode`를 끄지 말고 정리 함수를 고쳐야 합니다. 빌드한 결과에서는 한 번만 실행됩니다.

### 최신 값을 읽고 싶지만 다시 켜고 싶지는 않다면

React 19.2부터 있는 `useEffectEvent`는 effect 안에서 최신 값을 읽는 함수를 만들어 줍니다. 의존성에 넣지 않아도 됩니다. 이 저장소의 공용 훅은 같은 일을 하는 오래된 방식(ref에 최신 함수를 담기)으로 되어 있으니 [커스텀 훅](/learn/custom-hooks)에서 비교해 보세요.

## 과제

### 창 크기를 보여 주는 컴포넌트를 만들어 보세요

#### 정답

```tsx
function WindowWidth() {
  const [width, setWidth] = useState(window.innerWidth);
  useEffect(() => {
    const update = () => setWidth(window.innerWidth);
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);
  return <p>{width}px</p>;
}
```

`setWidth`는 React가 항상 같은 함수를 주기로 약속했으므로 의존성에 적지 않아도 됩니다.

### 시계에서 정리 함수를 지우고 무슨 일이 생기는지 보세요

#### 정답

간격을 바꿀 때마다 타이머가 하나씩 늘어 숫자가 점점 빨리 올라갑니다. 화면을 떠나도 계속 돕니다. 아래 "자주 하는 실수"가 바로 그 모습입니다.
