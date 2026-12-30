import {
  PRODUCT_SORT_LABEL,
  PRODUCT_SORTS,
  type Product,
  type ProductSort,
} from '@react-lab/shared';
import { useQuery } from '@tanstack/react-query';
import { memo } from 'react';
import { Link } from 'react-router';
import { AppRenderBadge } from '@/devtools/RenderBadge';
import { useCurrentUser } from '@/features/auth/authQueries';
import { AddToCartButton } from '@/features/cart/AddToCartButton';
import { formatWon } from '@/shared/lib/format';
import { Empty, ErrorView, Loading } from '@/shared/ui/feedback';
import { Pagination } from '@/shared/ui/Pagination';
import { LikeButton } from './LikeButton';
import { ProductImage } from './ProductImage';
import styles from './ProductListPage.module.css';
import { categoriesQuery, productListQuery } from './productQueries';
import { SearchBox } from './SearchBox';
import { useProductFilters } from './useProductFilters';

export function ProductListPage() {
  const { filters, change } = useProductFilters();
  const user = useCurrentUser();
  const categories = useQuery(categoriesQuery);
  const products = useQuery(productListQuery(filters));

  return (
    <div className="stack">
      <title>상품 · 한빛 카페</title>
      <div className="row between">
        <h1>상품</h1>
        {user?.role === 'admin' && (
          <Link className="btn btn-primary" to="/products/new">
            상품 등록
          </Link>
        )}
      </div>

      <div className={styles.filters}>
        {/* 글자마다 방문 기록이 쌓이면 뒤로 가기를 여러 번 눌러야 하므로 replace로 바꿔 끼웁니다. */}
        <SearchBox value={filters.q} onSearch={(q) => change({ q }, { replace: true })} />
        <select
          className="input"
          aria-label="정렬"
          value={filters.sort}
          onChange={(e) => change({ sort: e.target.value as ProductSort })}
        >
          {PRODUCT_SORTS.map((sort) => (
            <option key={sort} value={sort}>
              {PRODUCT_SORT_LABEL[sort]}
            </option>
          ))}
        </select>
        <label className={styles.check}>
          <input
            type="checkbox"
            checked={filters.available}
            onChange={(e) => change({ available: e.target.checked })}
          />{' '}
          품절 빼고 보기
        </label>
      </div>
      <div className="row" role="group" aria-label="분류">
        {[{ slug: '', name: '전체' }, ...(categories.data ?? [])].map((c) => (
          <button
            key={c.slug}
            type="button"
            className="btn"
            aria-pressed={filters.category === c.slug}
            onClick={() => change({ category: c.slug })}
          >
            {c.name}
          </button>
        ))}
      </div>

      <AppRenderBadge
        name="ProductListPage"
        watch={{ filters, 목록: products.data, 요청중: products.isFetching }}
      />

      {products.isPending ? (
        <Loading label="상품을 불러오는 중입니다" />
      ) : products.isError ? (
        <ErrorView error={products.error} onRetry={() => void products.refetch()} />
      ) : products.data.items.length === 0 ? (
        <Empty title="조건에 맞는 상품이 없습니다">
          <button
            type="button"
            className="btn"
            onClick={() => change({ q: '', category: '', available: false })}
          >
            조건 지우기
          </button>
        </Empty>
      ) : (
        <>
          <p className="soft num" style={{ margin: 0 }} role="status">
            {products.data.total}개
          </p>
          {/* 이전 목록을 보여 주는 동안은 흐리게 해, 아직 새 결과가 아님을 알립니다. */}
          <ul className={styles.grid} data-stale={products.isPlaceholderData}>
            {products.data.items.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </ul>
          <Pagination
            page={products.data.page}
            totalPages={products.data.totalPages}
            onChange={(page) => change({ page })}
          />
        </>
      )}
    </div>
  );
}

/**
 * memo로 감싸 product가 그대로면 다시 그리지 않습니다. TanStack Query는 다시 받은 목록에서
 * 내용이 같은 항목의 참조를 유지해 주므로, 하트 하나를 눌러도 그 카드만 다시 그려집니다.
 */
const ProductCard = memo(function ProductCard({ product }: { product: Product }) {
  return (
    <li className={styles.card} data-sold-out={product.soldOut}>
      <Link to={`/products/${product.id}`} className={styles.link}>
        <ProductImage product={product} />
        <span className="soft">{product.categoryName}</span>
        <strong>{product.name}</strong>
      </Link>
      <span className="num">{formatWon(product.price)}</span>
      <div className="row between">
        <AddToCartButton product={product} />
        <LikeButton product={product} />
      </div>
      <AppRenderBadge name="카드" watch={{ product }} />
    </li>
  );
});
