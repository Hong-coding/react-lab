import type { DashboardSummary } from '@react-lab/shared';
import { useState } from 'react';
import { formatWon } from '@/shared/lib/format';
import styles from './SalesChart.module.css';

type Day = DashboardSummary['daily'][number];

/** 막대 하나짜리 그래프라 라이브러리 없이 HTML과 CSS로 그렸습니다. */
export function SalesChart({ daily }: { daily: Day[] }) {
  const [active, setActive] = useState<Day | null>(null);
  const [asTable, setAsTable] = useState(false);
  const top = niceCeil(Math.max(1, ...daily.map((d) => d.sales)));
  // 날짜가 많으면 글자가 겹치므로 몇 칸마다 하나씩만 적습니다.
  const step = Math.ceil(daily.length / 7);

  return (
    <div className="stack">
      <div className="row between">
        <span className="num soft" role="status">
          {active
            ? `${shortDate(active.date)} · ${formatWon(active.sales)} · ${active.orders}건`
            : '막대에 올리거나 Tab으로 옮기면 값이 보입니다'}
        </span>
        <button type="button" className="btn" onClick={() => setAsTable(!asTable)}>
          {asTable ? '그래프로 보기' : '표로 보기'}
        </button>
      </div>
      {asTable ? (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>날짜</th>
                <th>매출</th>
                <th>주문</th>
              </tr>
            </thead>
            <tbody>
              {daily.map((d) => (
                <tr key={d.date}>
                  <td className="num">{d.date}</td>
                  <td className="num">{formatWon(d.sales)}</td>
                  <td className="num">{d.orders}건</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className={styles.chart}>
          <span className={styles.axis}>{compactWon(top)}</span>
          <span className={styles.axisMiddle}>{compactWon(top / 2)}</span>
          <ol className={styles.plot}>
            {daily.map((d, i) => (
              <li key={d.date}>
                <button
                  type="button"
                  className={styles.slot}
                  aria-label={`${d.date} 매출 ${formatWon(d.sales)}, 주문 ${d.orders}건`}
                  onMouseEnter={() => setActive(d)}
                  onMouseLeave={() => setActive(null)}
                  onFocus={() => setActive(d)}
                  onBlur={() => setActive(null)}
                >
                  <span style={{ height: `${(d.sales / top) * 100}%` }} />
                </button>
                <span className={styles.date}>{i % step === 0 ? shortDate(d.date) : ''}</span>
              </li>
            ))}
          </ol>
        </div>
      )}
    </div>
  );
}

const shortDate = (date: string) => `${Number(date.slice(5, 7))}/${Number(date.slice(8))}`;
const compactWon = (value: number) =>
  value >= 10_000 ? `${Math.round(value / 1000) / 10}만` : String(Math.round(value));

/** 축 끝을 1, 2, 5 단위로 올려 읽기 쉬운 숫자로 맞춥니다. */
function niceCeil(value: number): number {
  const unit = 10 ** Math.floor(Math.log10(value));
  return ([1, 2, 5, 10].find((m) => m * unit >= value) ?? 10) * unit;
}
