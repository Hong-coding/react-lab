import { NavLink, Outlet } from 'react-router';
import { GROUPS, TOPICS } from './catalog';
import styles from './LearnLayout.module.css';
import { useProgressStore } from './progressStore';

export function LearnLayout() {
  const done = useProgressStore((s) => s.done);
  const list = (
    <nav aria-label="학습 주제">
      <NavLink to="/learn" end>
        학습 순서 보기
      </NavLink>
      {GROUPS.map((group) => (
        <section key={group.name}>
          <h2>{group.name}</h2>
          <ul>
            {group.topics.map((t) => (
              <li key={t.slug}>
                <NavLink to={t.slug}>
                  {t.title}
                  {done[t.slug] && <span aria-label="다 봄"> ✓</span>}
                </NavLink>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </nav>
  );
  return (
    <div className={styles.layout}>
      <aside className={styles.side}>{list}</aside>
      <details className={styles.mobile}>
        <summary>
          주제 {TOPICS.length}개 · {Object.keys(done).length}개 봄
        </summary>
        {list}
      </details>
      <div className={styles.content}>
        <Outlet />
      </div>
    </div>
  );
}
