import type { Topic } from '../../types';
import content from './content.md?raw';
import Bad from './Twice.bad';
import Good from './Twice.good';
import Demo from './Demo';

const topic: Topic = {
  content,
  demos: [
    {
      title: '주소창과 함께 움직이는 메뉴',
      guide:
        '종류를 몇 번 바꾸고 작은 주소창의 ← 를 눌러 보세요. 직전 조건으로 돌아갑니다. 이름을 칠 때는 기록이 쌓이지 않습니다.',
      file: 'Demo.tsx',
      Component: Demo,
    },
  ],
  mistakes: [
    {
      title: '주소와 state에 두 벌 두기',
      why: '탭을 두세 번 바꾼 뒤 ← 를 눌러 보세요. 잘못된 예는 주소만 돌아가고 화면은 그대로입니다.',
      bad: { file: 'Twice.bad.tsx', Component: Bad },
      good: { file: 'Twice.good.tsx', Component: Good },
    },
  ],
  appFiles: [
    ['apps/web/src/features/products/useProductFilters.ts', '검색 조건을 주소에서 읽고 씁니다'],
    ['apps/web/src/features/orders/OrderListPage.tsx', '주문 상태 필터도 주소에 있습니다'],
    ['packages/shared/src/product.ts', '주소의 이상한 값을 기본값으로 바꾸는 스키마'],
  ],
};
export default topic;
