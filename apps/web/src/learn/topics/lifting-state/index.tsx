import type { Topic } from '../../types';
import content from './content.md?raw';
import Bad from './CopyProp.bad';
import Good from './CopyProp.good';
import Demo from './Demo';

const topic: Topic = {
  content,
  demos: [
    {
      title: '수량을 바꾸면 합계가 따라오기',
      guide:
        '더하기와 빼기를 눌러 보세요. 수량과 합계는 서로 다른 컴포넌트지만 같은 state를 봅니다.',
      file: 'Demo.tsx',
      Component: Demo,
    },
  ],
  mistakes: [
    {
      title: 'props를 state로 복사하기',
      why: '할인 버튼을 눌러 보세요. 잘못된 예는 처음 받은 가격에 멈춰 있습니다.',
      bad: { file: 'CopyProp.bad.tsx', Component: Bad },
      good: { file: 'CopyProp.good.tsx', Component: Good },
    },
  ],
  appFiles: [
    ['apps/web/src/shared/ui/Pagination.tsx', '현재 쪽을 기억하지 않고 부모에게 알리기만 합니다'],
    ['apps/web/src/features/cart/CartPage.tsx', '합계를 state로 두지 않고 계산합니다'],
  ],
};
export default topic;
