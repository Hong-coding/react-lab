import type { Topic } from '../../types';
import content from './content.md?raw';
import Bad from './Append.bad';
import Good from './Append.good';
import Demo from './Demo';

const topic: Topic = {
  content,
  demos: [
    {
      title: '내리면 이어지는 상품 목록',
      guide:
        '상자 안을 끝까지 내려 보세요. 묶음 수가 하나씩 늘고, 마지막에는 "모두 봤습니다"가 나옵니다.',
      file: 'Demo.tsx',
      Component: Demo,
    },
  ],
  mistakes: [
    {
      title: '받은 목록을 직접 이어 붙이기',
      why: '개발 모드에서 실행하면 잘못된 예는 처음부터 같은 상품이 두 번씩 보입니다. 빌드한 결과에서는 숨어 있다가 요청이 겹칠 때만 나타나 더 찾기 어렵습니다.',
      bad: { file: 'Append.bad.tsx', Component: Bad },
      good: { file: 'Append.good.tsx', Component: Good },
    },
  ],
  appFiles: [
    ['apps/web/src/features/orders/OrderListPage.tsx', '커서 방식의 무한 스크롤'],
    ['apps/web/src/shared/hooks/useInView.ts', '바닥을 알아채는 훅'],
    [
      'apps/api/src/main/java/lab/cafe/order/OrderService.java',
      '한 건 더 읽어 다음이 있는지 알아냅니다',
    ],
  ],
};
export default topic;
