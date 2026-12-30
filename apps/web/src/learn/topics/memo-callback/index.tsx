import type { Topic } from '../../types';
import content from './content.md?raw';
import Bad from './Memo.bad';
import Good from './Memo.good';
import Demo from './Demo';

const topic: Topic = {
  content,
  demos: [
    {
      title: '20만 건 다시 찾기',
      guide:
        '"상관없는 숫자"를 여러 번 누르며 계산 시점이 바뀌는지 보세요. `useMemo`를 켜면 같은 결과를 다시 씁니다.',
      file: 'Demo.tsx',
      Component: Demo,
    },
  ],
  mistakes: [
    {
      title: 'memo로 감쌌는데 매번 다시 그려질 때',
      why: '"상관없는 숫자"를 눌러 보세요. 잘못된 예의 배지에 `onSelect`와 `option`의 참조만 바뀌었다고 나옵니다.',
      bad: { file: 'Memo.bad.tsx', Component: Bad },
      good: { file: 'Memo.good.tsx', Component: Good },
    },
  ],
  appFiles: [
    [
      'apps/web/src/features/products/ProductListPage.tsx',
      'ProductCard를 memo로 감싸 바뀐 카드만 다시 그립니다',
    ],
    [
      'apps/web/src/features/products/useProductFilters.ts',
      '쿼리 키로 쓸 객체의 참조를 useMemo로 고정합니다',
    ],
  ],
};
export default topic;
