import { Link } from 'react-router';
import styles from './HomePage.module.css';

const PATHS = [
  {
    to: '/products',
    title: '서비스로 써 보기',
    text: '상품을 찾아 담고 주문합니다. 모든 데이터는 실제 API와 DB에서 옵니다.',
    action: '상품 보러 가기',
  },
  {
    to: '/learn',
    title: '주제별로 배우기',
    text: '돌아가는 예제와 그 소스를 나란히 보고, 잘못된 예와 고친 예를 직접 비교합니다.',
    action: '학습 화면 열기',
  },
] as const;

export function HomePage() {
  return (
    <div className="stack">
      <title>한빛 카페 · React Lab</title>
      <section className={styles.hero}>
        <h1>화면에서 보고, 코드에서 읽고, 고쳐 봅니다</h1>
        <p>
          한빛 카페는 화면부터 데이터베이스까지 실제로 움직이는 주문 서비스입니다. 이 서비스의
          코드가 그대로 React 교재입니다.
        </p>
      </section>
      <div className={styles.paths}>
        {PATHS.map((p) => (
          <section key={p.to} className="card">
            <h2>{p.title}</h2>
            <p>{p.text}</p>
            <Link className="btn btn-primary" to={p.to}>
              {p.action}
            </Link>
          </section>
        ))}
      </div>
      <section className="card">
        <h2>처음이라면 이렇게 해 보세요</h2>
        <ol>
          <li>
            오른쪽 아래 <strong>API 확인</strong> 버튼을 눌러 패널을 열어 둡니다.
          </li>
          <li>
            상품 화면에서 검색해 봅니다. 요청이 언제 몇 번 가는지, 주소가 어떻게 바뀌는지 보입니다.
          </li>
          <li>
            패널에서 지연을 1000ms로 바꾸고 다시 검색합니다. 이전 목록이 흐려진 채 남아 있는 이유는{' '}
            <Link to="/learn/query-basics">TanStack Query 기초</Link>에서 설명합니다.
          </li>
        </ol>
      </section>
    </div>
  );
}
