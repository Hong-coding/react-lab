import { dashboardQuerySchema, type DashboardSummary } from '@react-lab/shared';
import {
  queryOptions,
  useQueryErrorResetBoundary,
  useSuspenseQuery,
} from '@tanstack/react-query';
import { Suspense, useTransition } from 'react';
import { useSearchParams } from 'react-router';
import { api } from '@/shared/api/client';
import { formatWon } from '@/shared/lib/format';
import { ErrorBoundary } from '@/shared/ui/ErrorBoundary';
import { ErrorView, Loading } from '@/shared/ui/feedback';
import styles from './DashboardPage.module.css';
import { SalesChart } from './SalesChart';

const RANGES = [7, 14, 30];

const dashboardQuery = (days: number) =>
  queryOptions({
    queryKey: ['dashboard', days],
    queryFn: ({ signal }) =>
      api<DashboardSummary>('/dashboard/summary', { query: { days }, signal }),
  });

/**
 * 다른 화면과 달리 Suspense 방식으로 만들었습니다.
 * 로딩은 Suspense가, 오류는 ErrorBoundary가 맡아서 Summary는 "데이터가 있는 경우"만 그립니다.
 */
export function DashboardPage() {
  const [params, setParams] = useSearchParams();
  const { days } = dashboardQuerySchema.parse(Object.fromEntries(params));
  const { reset } = useQueryErrorResetBoundary();
  // 기간을 바꾸는 일을 transition으로 표시하면 로딩 화면으로 갈아 끼우지 않고 이전 내용을 둡니다.
  const [isPending, startTransition] = useTransition();

  return (
    <div className="stack">
      <title>대시보드 · 한빛 카페</title>
      <div className="row between">
        <h1>대시보드</h1>
        <div className="row" role="group" aria-label="기간">
          {RANGES.map((range) => (
            <button
              key={range}
              type="button"
              className="btn"
              aria-pressed={days === range}
              onClick={() => startTransition(() => setParams({ days: String(range) }))}
            >
              최근 {range}일
            </button>
          ))}
        </div>
      </div>
      <ErrorBoundary
        onReset={reset}
        fallback={(error, retry) => <ErrorView error={error} onRetry={retry} />}
      >
        <Suspense fallback={<Loading label="매출을 모으는 중입니다" />}>
          <div style={{ opacity: isPending ? 0.5 : 1 }}>
            <Summary days={days} />
          </div>
        </Suspense>
      </ErrorBoundary>
    </div>
  );
}

function Summary({ days }: { days: number }) {
  const { data } = useSuspenseQuery(dashboardQuery(days));
  const maxQuantity = Math.max(1, ...data.topProducts.map((p) => p.quantity));
  return (
    <div className="stack">
      <dl className={styles.tiles}>
        <Tile label="매출" value={formatWon(data.totalSales)} />
        <Tile label="주문" value={`${data.orderCount}건`} />
        <Tile label="주문당 평균" value={formatWon(data.averageOrder)} />
        <Tile label="취소" value={`${data.cancelledCount}건`} />
      </dl>
      <section className="card">
        <h2 className={styles.title}>날짜별 매출</h2>
        <SalesChart daily={data.daily} />
      </section>
      <section className="card">
        <h2 className={styles.title}>많이 팔린 상품</h2>
        {data.topProducts.length === 0 && <p className="soft">이 기간에 판매가 없습니다.</p>}
        <ol className={styles.top}>
          {data.topProducts.map((p) => (
            <li key={p.productId}>
              <span>{p.name}</span>
              <span className={styles.bar}>
                <span style={{ width: `${(p.quantity / maxQuantity) * 100}%` }} />
              </span>
              <span className="num">{p.quantity}개</span>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}

function Tile({ label, value }: { label: string; value: string }) {
  return (
    <div className="card">
      <dt className="soft">{label}</dt>
      <dd className="num">{value}</dd>
    </div>
  );
}
