# 단계별 과제와 정답

학습 화면의 과제가 예제 하나를 고치는 것이라면, 여기 과제는 **서비스에 기능을 더하는 것**입니다. 정답은 하나의 방법일 뿐이니 먼저 해 보고 비교하세요. 시작하기 전에 `git switch -c practice`로 연습용 브랜치를 만들어 두면 언제든 되돌릴 수 있습니다.

## 과제 1 — 상품 카드에 설명 보여 주기

상품 목록의 카드에 설명을 한 줄 보여 주세요. 설명이 없는 상품에는 빈 줄도 없어야 하고, 20자가 넘으면 잘라서 `…`을 붙입니다.

- 볼 파일: `apps/web/src/features/products/ProductListPage.tsx`
- 확인: 설명을 비운 상품을 하나 등록해 카드가 어색하지 않은지 봅니다.

<details>
<summary>정답</summary>

`ProductCard`의 이름 아래에 넣습니다. 자른 글은 계산하면 나오는 값이므로 state가 필요 없습니다.

```tsx
<strong>{product.name}</strong>
{product.description !== '' && <small className="soft">{shorten(product.description)}</small>}
```

```tsx
const shorten = (text: string) => (text.length > 20 ? `${text.slice(0, 20)}…` : text);
```

`product.description.length && ...`로 쓰면 빈 설명일 때 화면에 `0`이 나옵니다. 조건은 참/거짓으로 만드세요.

</details>

## 과제 2 — 한 번 닫으면 다시 나오지 않는 안내

첫 화면의 "처음이라면 이렇게 해 보세요" 상자에 닫기 버튼을 달고, 닫은 뒤에는 새로고침해도 나오지 않게 해 주세요. 저장하는 부분은 다른 곳에서도 쓸 수 있게 커스텀 훅으로 뺍니다.

- 볼 파일: `apps/web/src/features/home/HomePage.tsx`
- 확인: 닫기 → 새로고침 → 나오지 않음. 개발자 도구에서 저장된 값을 `엉뚱한 글자`로 바꿔도 화면이 멈추지 않아야 합니다.

<details>
<summary>정답</summary>

`apps/web/src/shared/hooks/useLocalStorage.ts`

```ts
import { useEffect, useState } from 'react';

export function useLocalStorage<T>(key: string, initial: T) {
  // 함수로 넘기면 처음 한 번만 읽습니다.
  const [value, setValue] = useState<T>(() => {
    try {
      const saved = localStorage.getItem(key);
      return saved === null ? initial : (JSON.parse(saved) as T);
    } catch {
      // 사람이 고쳤거나 옛 버전이 남긴 값일 수 있습니다. 믿지 않고 처음 값으로 시작합니다.
      return initial;
    }
  });
  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(value));
  }, [key, value]);
  return [value, setValue] as const;
}
```

`HomePage`에서는 이렇게 씁니다.

```tsx
const [hidden, setHidden] = useLocalStorage('react-lab:hide-guide', false);
```

```tsx
{!hidden && (
  <section className="card">
    {/* 원래 내용 */}
    <button type="button" className="btn" onClick={() => setHidden(true)}>
      다시 보지 않기
    </button>
  </section>
)}
```

`localStorage`는 React 바깥에 있으므로 effect가 맞는 자리입니다.

</details>

## 과제 3 — 장바구니에서 뺀 상품 되돌리기

장바구니에서 "빼기"를 누르면 위쪽에 "○○을(를) 뺐습니다. 되돌리기"가 나오고, 누르면 수량까지 그대로 돌아오게 해 주세요.

- 볼 파일: `apps/web/src/features/cart/CartPage.tsx`
- 먼저 생각할 것: "방금 뺀 상품"은 어디에 두어야 할까요? 스토어에 넣어야 할까요?

<details>
<summary>정답</summary>

이 화면에서만, 잠깐만 쓰는 값이므로 `CartPage`의 지역 state입니다. 빼기는 `CartRow`가 하고 안내는 `CartPage`가 보여 주므로 공통 부모로 끌어올린 셈입니다.

```tsx
const [removed, setRemoved] = useState<CartLine>();
const { add, setQuantity } = useCartStore.getState();
```

`CartRow`에 `onRemoved` props를 더하고, 빼기 버튼에서 `remove(line.productId)` 다음에 `onRemoved(line)`을 부릅니다. `CartPage`에서는 `onRemoved={setRemoved}`로 넘깁니다.

```tsx
const undo = removed && (
  <p className="notice" role="status">
    상품을 뺐습니다.{' '}
    <button
      type="button"
      className="btn"
      onClick={() => {
        add(removed.productId);
        setQuantity(removed.productId, removed.quantity);
        setRemoved(undefined);
      }}
    >
      되돌리기
    </button>
  </p>
);
```

마지막 상품을 빼면 "장바구니가 비어 있습니다" 화면으로 **먼저 return**합니다. 그곳에도 `{undo}`를 넣어야 합니다. 훅은 조건부 return보다 위에 있어야 한다는 것도 함께 확인하세요.

</details>

## 과제 4 — 영수증 화면 추가하기

`/orders/3/receipt`에서 주문 내용을 영수증처럼 보여 주는 화면을 만들고, 주문 상세에 링크를 달아 주세요. 로그인한 사람만 볼 수 있어야 합니다.

- 볼 파일: `apps/web/src/app/router.tsx`, `apps/web/src/features/orders/OrderDetailPage.tsx`
- 확인: 상세에서 링크로 들어갈 때 API 확인 패널에 새 요청이 **나타나지 않아야** 합니다. 왜 그럴까요?

<details>
<summary>정답</summary>

`apps/web/src/features/orders/ReceiptPage.tsx`

```tsx
import { useQuery } from '@tanstack/react-query';
import { Link, useParams } from 'react-router';
import { formatDateTime, formatWon } from '@/shared/lib/format';
import { ErrorView, Loading } from '@/shared/ui/feedback';
import { orderQuery } from './orderQueries';

export function ReceiptPage() {
  const { orderId } = useParams();
  const { data: order, isPending, error } = useQuery(orderQuery(Number(orderId)));
  if (isPending) return <Loading />;
  if (error) return <ErrorView error={error} />;
  return (
    <div className="card stack" style={{ maxWidth: 360, margin: '0 auto' }}>
      <h1>영수증</h1>
      <span className="num">
        {order.orderNo} · {formatDateTime(order.createdAt)}
      </span>
      <ul>
        {order.items.map((item) => (
          <li key={item.id}>
            {item.productName} × {item.quantity} = {formatWon(item.unitPrice * item.quantity)}
          </li>
        ))}
      </ul>
      <strong className="num">합계 {formatWon(order.total)}</strong>
      <Link to={`/orders/${order.id}`}>주문으로 돌아가기</Link>
    </div>
  );
}
```

`router.tsx`에서 `orders/:orderId`와 같은 자리, 즉 `<RequireAuth />` 안에 넣습니다. 밖에 두면 로그인 확인을 지나칩니다.

```tsx
{
  path: 'orders/:orderId/receipt',
  lazy: async () => ({
    Component: (await import('@/features/orders/ReceiptPage')).ReceiptPage,
  }),
},
```

새 요청이 없는 까닭은 상세 화면과 **같은 `queryKey`**를 쓰기 때문입니다. 30초 안이라 신선한 값으로 보고 캐시를 그대로 씁니다.

</details>

## 과제 5 — 주문 메모 고치기(화면부터 DB까지)

주문 상세에서 요청 사항을 고칠 수 있게 해 주세요. **접수 상태일 때만** 됩니다. 이미 만들기 시작한 뒤에 바뀌면 직원이 못 보기 때문입니다.

안쪽에서 바깥쪽으로 만들면 길을 잃지 않습니다: 입력 규칙 → SQL → 업무 규칙 → 주소 → 화면. Java 파일은 모두 `apps/api/src/main/java/lab/cafe/order/`, SQL은 `apps/api/src/main/resources/mapper/`에 있습니다.

- 확인: 화면에서 버튼을 숨기는 것만으로는 부족합니다. 제조 중인 주문의 메모를 API로 직접 바꾸려 해도 거절돼야 합니다.

<details>
<summary>정답</summary>

**① 입력 규칙** — `order` 폴더에 `OrderMemoInput.java`를 만듭니다. 길이는 `OrderCreateInput`의 메모와 같습니다.

```java
package lab.cafe.order;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record OrderMemoInput(
        @NotNull(message = "메모가 없으면 빈 글자를 보내 주세요.")
        @Size(max = 100, message = "100자까지 쓸 수 있습니다.")
        String memo) {

    public OrderMemoInput {
        memo = memo == null ? null : memo.strip();
    }
}
```

**② SQL** — `OrderMapper.xml`. 상태 조건을 `WHERE`에 함께 넣어, 확인하고 저장하는 사이에 다른 사람이 상태를 바꿔도 안전하게 합니다.

```xml
<update id="updateMemo">
  UPDATE orders SET memo = #{memo} WHERE id = #{id} AND status = 'RECEIVED'
</update>
```

짝이 되는 메서드를 `OrderMapper.java`에 더합니다. 돌려주는 숫자는 바뀐 줄 수입니다.

```java
int updateMemo(@Param("id") long id, @Param("memo") String memo);
```

**③ 업무 규칙** — `OrderService.java`

```java
@Transactional
public OrderDetail changeMemo(long id, String memo) {
    get(id); // 없는 주문이면 여기서 404가 됩니다.
    if (orders.updateMemo(id, memo) == 0) {
        throw AppException.conflict("접수 상태일 때만 요청 사항을 고칠 수 있습니다.");
    }
    return get(id);
}
```

**④ 주소** — `OrderController.java`. 로그인 확인은 `SecurityConfig`의 `/api/**` 규칙이 이미 해 줍니다.

```java
@PatchMapping("/{id}/memo")
OrderDetail changeMemo(@PathVariable long id, @Valid @RequestBody OrderMemoInput input) {
    return orders.changeMemo(id, input.memo());
}
```

API가 바뀌었으니 `npm run api:types`로 명세와 타입을 다시 만듭니다. 잊으면 `npm test`가 알려 줍니다.

**⑤ 뮤테이션** — `apps/web/src/features/orders/orderQueries.ts`. 응답에 새 주문이 통째로 있으니 상세 캐시를 바로 채웁니다. 목록에는 메모가 나오지 않으므로 무효화하지 않습니다.

```ts
export function useChangeMemo(id: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (memo: string) =>
      api<OrderDetail>(`/orders/${id}/memo`, { method: 'PATCH', body: { memo } }),
    onSuccess: (order) => queryClient.setQueryData(orderQuery(id).queryKey, order),
    // 그사이 제조가 시작됐다면(409) 최신 상태를 받아 입력칸을 치웁니다.
    onError: () => queryClient.invalidateQueries({ queryKey: orderQuery(id).queryKey }),
  });
}
```

**⑥ 화면** — `OrderDetailPage.tsx`. 칸이 하나뿐이라 비제어 입력과 FormData로 충분합니다.

```tsx
function MemoForm({ order }: { order: OrderDetail }) {
  const change = useChangeMemo(order.id);
  return (
    <form
      className="row"
      onSubmit={(event) => {
        event.preventDefault();
        change.mutate(String(new FormData(event.currentTarget).get('memo') ?? ''));
      }}
    >
      <input
        className="input"
        name="memo"
        aria-label="요청 사항"
        defaultValue={order.memo}
        maxLength={100}
      />
      <button type="submit" className="btn" disabled={change.isPending}>
        저장
      </button>
      {change.isSuccess && <span role="status">저장했습니다.</span>}
      {change.isError && <span role="alert">{change.error.message}</span>}
    </form>
  );
}
```

`{order.memo && <p>…</p>}`를 다음으로 바꿉니다.

```tsx
{order.status === 'received' ? (
  <MemoForm order={order} />
) : (
  order.memo && <p>요청 사항: {order.memo}</p>
)}
```

</details>

## 과제 6 — 과제 5를 테스트로 지키기

"제조가 시작되면 메모를 고칠 수 없다"가 나중에 실수로 깨지지 않도록 API 테스트를 써 주세요. 다 쓴 뒤에는 ②의 `AND status = 'RECEIVED'`를 지워 **테스트가 정말 실패하는지** 꼭 확인합니다.

- 볼 파일: `apps/api/src/test/java/lab/cafe/OrderTest.java`

<details>
<summary>정답</summary>

`OrderTest` 클래스 안에 넣습니다. `npm test -w @react-lab/api -- -Dtest=OrderTest`로 이 파일만 돌릴 수 있습니다.

```java
@Test
@DisplayName("접수 상태일 때만 메모를 고칠 수 있다")
void memo() throws Exception {
    var staff = browsers.loginAs("STAFF");
    String url = "/api/orders/" + staff.post("/api/orders", newOrder()).body().get("id").asLong();

    var saved = staff.patch(url + "/memo", Map.of("memo", "얼음 적게")).expect(200).body();
    assertThat(saved.get("memo").asString()).isEqualTo("얼음 적게");
    staff.patch(url + "/memo", Map.of("memo", "가".repeat(101))).expect(400);

    staff.patch(url + "/status", Map.of("status", "making")).expect(200);
    staff.patch(url + "/memo", Map.of("memo", "얼음 많이")).expect(409);
}
```

일부러 고장 냈을 때 실패하지 않는 테스트는 아무것도 지키지 못합니다.

</details>
