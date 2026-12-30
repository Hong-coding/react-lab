import { z } from 'zod';

export interface Category {
  id: number;
  slug: string;
  name: string;
}

export interface Product {
  id: number;
  name: string;
  categoryId: number;
  categorySlug: string;
  categoryName: string;
  price: number;
  description: string;
  imageUrl: string | null;
  soldOut: boolean;
  /** 로그인한 사용자의 즐겨찾기 여부. 로그인하지 않았으면 항상 false입니다. */
  liked: boolean;
  /** 수정할 때마다 1씩 오릅니다. 동시에 고친 사람이 있는지 이 값으로 알아냅니다. */
  version: number;
  updatedAt: string;
}

export const PRODUCT_SORTS = ['newest', 'name', 'price-asc', 'price-desc'] as const;
export type ProductSort = (typeof PRODUCT_SORTS)[number];

export const PRODUCT_SORT_LABEL: Record<ProductSort, string> = {
  newest: '새로 나온 순',
  name: '이름순',
  'price-asc': '낮은 가격순',
  'price-desc': '높은 가격순',
};

/**
 * 쿼리스트링은 전부 문자열로 옵니다. coerce로 숫자로 바꾸고, 이상한 값이면
 * catch로 기본값을 씁니다. 주소를 손으로 고쳐 넣었다고 화면이 깨지면 안 되기 때문입니다.
 */
export const productListQuerySchema = z.object({
  q: z.string().trim().max(50).catch(''),
  category: z.string().max(30).catch(''),
  sort: z.enum(PRODUCT_SORTS).catch('newest'),
  available: z.stringbool().catch(false),
  page: z.coerce.number().int().min(1).max(10_000).catch(1),
  pageSize: z.coerce.number().int().min(1).max(60).catch(12),
});
export type ProductListQuery = z.infer<typeof productListQuerySchema>;

/** 등록과 수정 폼이 함께 씁니다. 화면과 서버가 같은 규칙으로 검사합니다. */
export const productInputSchema = z.object({
  name: z.string().trim().min(1, '상품 이름을 입력해 주세요.').max(40, '40자까지 쓸 수 있습니다.'),
  categoryId: z.number({ error: '분류를 골라 주세요.' }).int().positive('분류를 골라 주세요.'),
  price: z
    .number({ error: '가격을 숫자로 입력해 주세요.' })
    .int('원 단위 정수로 입력해 주세요.')
    .min(0, '0원 이상이어야 합니다.')
    .max(1_000_000, '100만 원까지 입력할 수 있습니다.'),
  description: z.string().trim().max(500, '500자까지 쓸 수 있습니다.'),
  // 아무 주소나 받으면 외부 이미지를 심을 수 있으므로 우리 서버가 만든 경로만 허용합니다.
  imageUrl: z
    .string()
    .regex(/^\/api\/uploads\/[a-f0-9-]+\.(png|jpg|webp)$/, '올린 이미지만 쓸 수 있습니다.')
    .nullable(),
  soldOut: z.boolean(),
});
export type ProductInput = z.infer<typeof productInputSchema>;

export const productUpdateSchema = productInputSchema.extend({
  version: z.number().int().positive(),
});
export type ProductUpdateInput = z.infer<typeof productUpdateSchema>;

export const IMAGE_MAX_BYTES = 2 * 1024 * 1024;
export const IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/webp'] as const;
