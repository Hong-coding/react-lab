import type { Topic } from '../../types';
import content from './content.md?raw';
import Bad from './Leak.bad';
import Good from './Leak.good';
import Demo from './Demo';

const topic: Topic = {
  content,
  demos: [
    {
      title: '주문이 들어오는 순간',
      guide:
        '버튼을 누르거나, 다른 창에서 진짜로 주문해 보세요. 오른쪽 위 알림은 앱 전체가 듣는 다른 연결에서 온 것입니다.',
      file: 'Demo.tsx',
      Component: Demo,
    },
  ],
  mistakes: [
    {
      title: '구독을 끊지 않기',
      why: '방을 세 번 옮긴 뒤 소식을 하나 보내 보세요. 잘못된 예는 한 번에 여러 번 듣습니다.',
      bad: { file: 'Leak.bad.tsx', Component: Bad },
      good: { file: 'Leak.good.tsx', Component: Good },
    },
  ],
  appFiles: [
    ['apps/web/src/features/orders/useOrderStream.ts', '연결을 열고 닫고, 만료되면 다시 잇습니다'],
    ['apps/web/src/features/orders/OrderNotifier.tsx', '소식을 받아 무효화하고 알림을 띄웁니다'],
    [
      'apps/api/src/main/java/lab/cafe/order/OrderStream.java',
      '서버가 열린 연결마다 소식을 보내는 부분',
    ],
  ],
};
export default topic;
