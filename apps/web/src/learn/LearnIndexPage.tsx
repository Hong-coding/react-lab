import { Link } from 'react-router';
import { GROUPS } from './catalog';
import { useProgressStore } from './progressStore';

export function LearnIndexPage() {
  const done = useProgressStore((s) => s.done);
  return (
    <div className="stack">
      <title>학습 · React Lab</title>
      <h1>위에서부터 차례로 보면 됩니다</h1>
      <p style={{ margin: 0 }}>
        각 주제에는 돌아가는 예제와 그 소스, 해설, 잘못된 예와 고친 예, 직접 해 볼 과제가 있습니다.
        소스는 저장소의 파일을 그대로 읽어 온 것이므로, 편집기에서 같은 파일을 고치면 이 화면도 바로
        바뀝니다.
      </p>
      {GROUPS.map((group) => (
        <section key={group.name} className="card">
          <h2 style={{ marginTop: 0 }}>{group.name}</h2>
          <ul style={{ margin: 0, paddingLeft: 20 }}>
            {group.topics.map((t) => (
              <li key={t.slug} style={{ marginBottom: 6 }}>
                <Link to={t.slug}>{t.title}</Link>
                {done[t.slug] && <span aria-label="다 봄"> ✓</span>}
                <span className="soft"> {t.summary}</span>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
