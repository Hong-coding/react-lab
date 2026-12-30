import type { Page, Product } from '@react-lab/shared';
import { useEffect, useState } from 'react';

type State =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'success'; products: Product[] };

const CATEGORIES = { coffee: '커피', tea: '차', 'no/such': '없는 주소' };

/** 라이브러리도, 이 저장소의 api()도 쓰지 않고 fetch만으로 만들었습니다. */
function useProducts(category: string): State {
  // 어떤 분류의 결과인지 함께 기억합니다. 분류가 바뀌면 옛 결과는 저절로 "로딩"으로 취급됩니다.
  const [result, setResult] = useState<{ category: string; state: State }>();

  useEffect(() => {
    const controller = new AbortController();
    const finish = (state: State) => setResult({ category, state });

    const load = async () => {
      try {
        const url = category === 'no/such' ? '/api/nothing' : `/api/products?category=${category}`;
        const response = await fetch(url, { signal: controller.signal });
        // 404도 fetch에게는 성공입니다. 직접 확인해야 합니다.
        if (!response.ok) throw new Error(`서버가 ${response.status}(으)로 답했습니다.`);
        const page = (await response.json()) as Page<Product>;
        finish({ status: 'success', products: page.items });
      } catch (error) {
        // 취소는 우리가 시킨 일이므로 오류로 보여 주지 않습니다.
        if (controller.signal.aborted) return;
        finish({ status: 'error', message: error instanceof Error ? error.message : '실패' });
      }
    };
    void load();
    // 분류가 바뀌거나 화면을 떠나면 진행 중인 요청을 멈춥니다.
    return () => controller.abort();
  }, [category]);

  return result?.category === category ? result.state : { status: 'loading' };
}

export default function Demo() {
  const [category, setCategory] = useState('coffee');
  const state = useProducts(category);
  return (
    <div className="stack">
      <div className="row">
        {Object.entries(CATEGORIES).map(([slug, name]) => (
          <button
            key={slug}
            type="button"
            className="btn"
            aria-pressed={slug === category}
            onClick={() => setCategory(slug)}
          >
            {name}
          </button>
        ))}
      </div>
      {state.status === 'loading' && <p>불러오는 중입니다</p>}
      {state.status === 'error' && <p role="alert">{state.message}</p>}
      {state.status === 'success' && <p>{state.products.map((p) => p.name).join(', ')}</p>}
    </div>
  );
}
