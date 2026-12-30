import { productListQuerySchema, type ProductListQuery } from '@react-lab/shared';
import { useMemo } from 'react';
import { useSearchParams } from 'react-router';

const DEFAULTS = productListQuerySchema.parse({});

/**
 * 검색 조건의 원본은 URL입니다. useState로 한 벌 더 두지 않습니다.
 * 그래서 새로고침해도 남고, 주소를 보내면 같은 화면이 열리고, 뒤로 가기도 저절로 됩니다.
 */
export function useProductFilters() {
  const [params, setParams] = useSearchParams();
  // 서버와 같은 스키마로 읽으므로 ?page=abc 같은 주소도 기본값으로 바뀝니다.
  const filters = useMemo(
    () => productListQuerySchema.parse(Object.fromEntries(params)),
    [params],
  );

  const change = (patch: Partial<ProductListQuery>, options?: { replace?: boolean }) => {
    // 조건이 바뀌면 1쪽으로 돌아갑니다. 5쪽을 보다 검색하면 결과가 1쪽뿐일 수 있습니다.
    const next = { ...filters, page: 1, ...patch };
    const search = new URLSearchParams();
    for (const [key, value] of Object.entries(next)) {
      // 기본값은 주소에 적지 않습니다. 주소가 짧아지고 같은 화면의 주소가 하나로 모입니다.
      if (value !== DEFAULTS[key as keyof ProductListQuery]) search.set(key, String(value));
    }
    setParams(search, { replace: options?.replace, preventScrollReset: patch.page === undefined });
  };

  return { filters, change };
}
