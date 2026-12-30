import type { components } from './api-types.gen';

/**
 * 서버의 응답과 요청 타입입니다. 손으로 적지 않고 Java record에서 만든 명세를 가져다 씁니다.
 * 서버가 항목 이름을 바꾸면 이 타입도 바뀌어, 고쳐야 할 화면을 컴파일러가 찾아 줍니다.
 */
type Schemas = components['schemas'];

export type ApiErrorBody = Schemas['ApiErrorBody'];
export type ApiErrorCode = Schemas['ApiErrorCode'];

export type User = Schemas['User'];
export type Role = Schemas['Role'];
export type LoginInput = Schemas['LoginInput'];

export type Category = Schemas['Category'];
export type Product = Schemas['Product'];
export type ProductSort = Schemas['ProductSort'];
/** 등록과 수정이 함께 쓰는 입력입니다. version은 수정할 때만 필요해 따로 뺐습니다. */
export type ProductInput = Omit<Schemas['ProductInput'], 'version'>;
export type ProductUpdateInput = ProductInput & { version: number };

export type OrderStatus = Schemas['OrderStatus'];
export type OrderSummary = Schemas['OrderSummary'];
export type OrderDetail = Schemas['OrderDetail'];
export type OrderItem = Schemas['OrderItem'];
export type OrderStatusLog = Schemas['OrderStatusLog'];
export type OrderCreateInput = Schemas['OrderCreateInput'];
export type OrderEvent = Schemas['OrderEvent'];

export type DashboardSummary = Schemas['DashboardSummary'];

export type Memo = Schemas['Memo'];
export type MemoInput = Schemas['MemoInput'];
export type MemoPatch = Schemas['MemoPatch'];

/** 페이지 번호 방식의 응답입니다. 명세에는 상품용(PageProduct)만 있어, 담긴 것만 갈아 끼웁니다. */
export type Page<T> = Omit<Schemas['PageProduct'], 'items'> & { items: T[] };
/** 커서 방식의 응답입니다. */
export type CursorPage<T> = Omit<Schemas['OrderPage'], 'items'> & { items: T[] };
