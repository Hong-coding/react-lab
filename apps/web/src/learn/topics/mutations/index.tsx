import type { Topic } from '../../types';
import content from './content.md?raw';
import Bad from './Forget.bad';
import Good from './Forget.good';
import Demo from './Demo';

const topic: Topic = {
  content,
  demos: [
    {
      title: '기다렸다 바꾸기와 먼저 바꾸기',
      guide:
        '두 버튼을 번갈아 눌러 반응 속도를 비교하세요. 그다음 실패하게 해 두고 "먼저 바꾸기"를 누르면 1초 뒤 원래대로 돌아옵니다. 이때 콘솔에 남는 404는 일부러 낸 것입니다.',
      file: 'Demo.tsx',
      Component: Demo,
    },
  ],
  mistakes: [
    {
      title: '저장하고 무효화를 잊기',
      why: '"추가"를 눌러 보세요. 잘못된 예는 저장됐다고 하면서 번호가 그대로입니다.',
      bad: { file: 'Forget.bad.tsx', Component: Bad },
      good: { file: 'Forget.good.tsx', Component: Good },
    },
  ],
  appFiles: [
    [
      'apps/web/src/features/products/productQueries.ts',
      'useToggleLike가 네 단계를 모두 보여 줍니다',
    ],
    [
      'apps/web/src/features/orders/orderQueries.ts',
      '주문은 낙관적으로 바꾸지 않고 응답을 기다립니다',
    ],
    ['apps/api/src/services/orderService.ts', '같은 주문이 두 번 와도 한 번만 저장합니다'],
  ],
};
export default topic;
