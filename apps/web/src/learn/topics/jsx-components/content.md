## 용어

- **컴포넌트**: 화면 조각을 돌려주는 함수입니다. 이름은 대문자로 시작합니다.
- **JSX**: 자바스크립트 안에 HTML처럼 쓰는 문법입니다. 빌드할 때 함수 호출로 바뀝니다.
- **props**: 부모가 자식에게 넘기는 값입니다. HTML 속성처럼 적습니다.
- **children**: 여는 태그와 닫는 태그 사이에 넣은 내용입니다. props의 하나입니다.

## 해설

### JSX는 HTML이 아니라 함수 호출입니다

아래 두 줄은 같은 뜻입니다.

```tsx
<Badge tone="new">새 메뉴</Badge>;
jsx(Badge, { tone: 'new', children: '새 메뉴' });
```

그래서 HTML과 다른 점이 몇 가지 생깁니다. `class`는 자바스크립트 예약어라 `className`으로 쓰고, 중괄호 `{ }` 안에는 **값이 되는 식**만 넣을 수 있습니다. `if` 문은 값이 아니라서 넣을 수 없고, `조건 ? A : B`는 넣을 수 있습니다.

### 이름의 첫 글자가 뜻을 바꿉니다

`<badge>`는 HTML 태그로, `<Badge>`는 우리가 만든 함수로 해석됩니다. 컴포넌트를 만들었는데 화면에 아무것도 나오지 않는다면 첫 글자를 확인해 보세요.

### props는 읽기만 합니다

props는 부모의 것입니다. 자식이 `props.price = 0`처럼 바꾸면 안 됩니다. 값을 바꾸고 싶으면 부모에게 부탁해야 하는데, 그 방법은 [상태 끌어올리기](/learn/lifting-state)에서 배웁니다. 같은 props를 받으면 항상 같은 화면을 돌려준다는 약속이 있어서 React가 마음 놓고 다시 그리거나 건너뛸 수 있습니다.

### children이 있으면 틀만 만들 수 있습니다

예제의 `Card`는 안에 무엇이 들어갈지 모릅니다. 테두리와 제목만 책임지고 나머지는 쓰는 쪽에 맡깁니다. "이것도 되고 저것도 되는" 컴포넌트를 만들려고 props를 열 개씩 늘리는 대신, children으로 자리를 비워 두는 편이 오래갑니다.

## 과제

### MenuItem에 설명을 추가해 보세요

`Demo.tsx`의 `MenuItem`에 `description`이라는 props를 더하고, 넘기지 않으면 아무것도 보이지 않게 합니다.

#### 정답

물음표를 붙이면 넘기지 않아도 되는 props가 됩니다.

```tsx
interface MenuItemProps {
  name: string;
  price: number;
  description?: string;
}

function MenuItem({ name, price, description }: MenuItemProps) {
  return (
    <li>
      {name} {formatWon(price)}
      {description && <small> {description}</small>}
    </li>
  );
}
```

### Card를 하나 더 써서 "디저트" 묶음을 만들어 보세요

#### 정답

Card 코드는 고칠 필요가 없습니다. 쓰는 쪽에서 내용만 바꿉니다.

```tsx
<Card title="디저트">
  <MenuItem name="푸딩" price={4200} />
</Card>
```
