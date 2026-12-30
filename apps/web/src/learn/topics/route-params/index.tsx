import type { Topic } from '../../types';
import content from './content.md?raw';
import Bad from './Stuck.bad';
import Good from './Stuck.good';
import Demo from './Demo';

const topic: Topic = {
  content,
  demos: [
    {
      title: '번호에 따라 다른 주문',
      guide: '번호를 눌러 보세요. 라우트는 하나지만 주소의 숫자에 따라 내용이 달라집니다.',
      file: 'Demo.tsx',
      Component: Demo,
    },
  ],
  mistakes: [
    {
      title: '주소의 값을 state에 복사하기',
      why: '요청 사항을 적고 2번으로 옮겨 보세요. 잘못된 예는 계속 1번 테이블이고, 적던 글자도 남아 있습니다.',
      bad: { file: 'Stuck.bad.tsx', Component: Bad },
      good: { file: 'Stuck.good.tsx', Component: Good },
    },
  ],
  appFiles: [
    [
      'apps/web/src/features/products/ProductDetailPage.tsx',
      '번호로 상품을 찾고, 없으면 없는 화면을 보여 줍니다',
    ],
    ['apps/web/src/learn/TopicPage.tsx', '주제가 바뀌면 key로 새로 시작합니다'],
    [
      'apps/api/src/main/java/lab/cafe/order/OrderController.java',
      '서버도 주소의 번호를 받아 숫자인지 확인합니다',
    ],
  ],
};
export default topic;
