import type { Topic } from '../../types';
import content from './content.md?raw';
import Bad from './Whole.bad';
import Good from './Whole.good';
import Demo from './Demo';

const topic: Topic = {
  content,
  demos: [
    {
      title: '고른 값만 따라 바뀌기',
      guide:
        '"한 잔 더"를 누르면 크기 배지는 가만히 있습니다. 새로고침해도 값이 남아 있는지도 확인해 보세요.',
      file: 'Demo.tsx',
      Component: Demo,
    },
  ],
  mistakes: [
    {
      title: '선택자 없이 스토어 통째로 쓰기',
      why: '방문 횟수는 화면에 나오지도 않는데 잘못된 예의 이름은 누를 때마다 다시 그려집니다.',
      bad: { file: 'Whole.bad.tsx', Component: Bad },
      good: { file: 'Whole.good.tsx', Component: Good },
    },
  ],
  appFiles: [
    ['apps/web/src/features/cart/cartStore.ts', 'persist로 저장하는 장바구니'],
    ['apps/web/src/shared/ui/toast.ts', 'React 밖에서 부르는 알림'],
    ['apps/web/src/devtools/labStore.ts', 'API 기록과 지연·오류 스위치'],
  ],
};
export default topic;
