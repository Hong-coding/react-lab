import type { Topic } from '../../types';
import content from './content.md?raw';
import Demo from './Demo';
import Bad from './Mutate.bad';
import Good from './Mutate.good';

const topic: Topic = {
  content,
  demos: [
    {
      title: '세 번 더했는데 왜 1만 늘까요',
      guide:
        '두 버튼을 번갈아 눌러 숫자가 얼마나 늘어나는지 보세요. 노란 배지는 그 컴포넌트가 몇 번, 왜 다시 그려졌는지 알려 줍니다.',
      file: 'Demo.tsx',
      Component: Demo,
    },
  ],
  mistakes: [
    {
      title: 'state 배열을 직접 고치기',
      why: '버튼을 여러 번 눌러 보세요. 잘못된 예는 값이 들어가도 화면이 그대로입니다.',
      bad: { file: 'Mutate.bad.tsx', Component: Bad },
      good: { file: 'Mutate.good.tsx', Component: Good },
    },
  ],
  appFiles: [
    [
      'apps/web/src/features/dashboard/SalesChart.tsx',
      '가리킨 막대와 표 보기 여부를 state로 둡니다',
    ],
    ['apps/web/src/features/products/ProductDetailPage.tsx', '삭제 확인 창을 여닫는 state'],
  ],
};
export default topic;
