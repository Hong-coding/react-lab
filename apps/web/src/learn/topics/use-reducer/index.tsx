import type { Topic } from '../../types';
import content from './content.md?raw';
import Bad from './Flags.bad';
import Good from './Flags.good';
import Demo from './Demo';

const topic: Topic = {
  content,
  demos: [
    {
      title: '음료 만들기 순서',
      guide:
        '버튼을 아무 순서로나 눌러 보세요. 시작하기 전에 "한 잔 추가"나 "완성"을 눌러도 아무 일이 없습니다.',
      file: 'Demo.tsx',
      Component: Demo,
    },
  ],
  mistakes: [
    {
      title: '얽힌 상태를 여러 useState로 나누기',
      why: '결제 → 실패 → 결제 → 성공 순서로 눌러 보세요. 잘못된 예는 "결제하는 중", 오류, "결제했습니다"가 한꺼번에 보입니다.',
      bad: { file: 'Flags.bad.tsx', Component: Bad },
      good: { file: 'Flags.good.tsx', Component: Good },
    },
  ],
  appFiles: [
    [
      'apps/api/src/main/java/lab/cafe/order/OrderStatus.java',
      '주문 상태의 이동 규칙을 한 곳에 모읍니다',
    ],
    [
      'apps/web/src/features/orders/OrderDetailPage.tsx',
      '서버가 그 규칙으로 고른 nextStatuses만큼 버튼을 그립니다',
    ],
  ],
};
export default topic;
