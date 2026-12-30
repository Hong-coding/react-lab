import type { Topic } from '../../types';
import content from './content.md?raw';
import Bad from './Total.bad';
import Good from './Total.good';
import Demo from './Demo';

const topic: Topic = {
  content,
  demos: [
    {
      title: '여섯 개의 장바구니',
      guide:
        '각 칸에서 "아메리카노 담기"를 두 번씩 누르고 배지의 숫자를 비교하세요. 두 번째 누를 때 **종류**와 **배너**가 다시 그려지는지가 핵심입니다.',
      file: 'Demo.tsx',
      more: [
        'parts.tsx',
        'Local.tsx',
        'Lifted.tsx',
        'WithContext.tsx',
        'WithReducer.tsx',
        'WithZustand.tsx',
        'WithRedux.tsx',
      ],
      Component: Demo,
    },
  ],
  mistakes: [
    {
      title: '합계를 상태로 따로 두기',
      why: '"하나 더"를 몇 번 누른 뒤 "한 잔으로"를 눌러 보세요. 잘못된 예의 금액이 맞지 않습니다. 어떤 도구를 쓰든 생기는 실수입니다.',
      bad: { file: 'Total.bad.tsx', Component: Bad },
      good: { file: 'Total.good.tsx', Component: Good },
    },
  ],
  appFiles: [
    ['apps/web/src/features/cart/cartStore.ts', '실제 장바구니는 zustand입니다'],
    [
      'apps/web/src/features/cart/CartPage.tsx',
      '수량은 zustand, 가격은 서버 상태에서 읽어 합칩니다',
    ],
    ['apps/web/src/features/theme/ThemeProvider.tsx', '테마는 Context입니다'],
    ['apps/web/src/features/products/useProductFilters.ts', '검색 조건은 URL입니다'],
  ],
};
export default topic;
