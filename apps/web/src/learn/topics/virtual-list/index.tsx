import type { Topic } from '../../types';
import content from './content.md?raw';
import Bad from './All.bad';
import Good from './All.good';
import Demo from './Demo';

const topic: Topic = {
  content,
  demos: [
    {
      title: '만 줄처럼 보이는 스무 줄',
      guide:
        '빠르게 스크롤해 보세요. 그려진 줄 수는 거의 변하지 않습니다. 개발자 도구에서 요소를 열어 두고 스크롤하면 줄이 바뀌어 끼워지는 것도 보입니다.',
      file: 'Demo.tsx',
      Component: Demo,
    },
  ],
  mistakes: [
    {
      title: '긴 목록을 통째로 그리기',
      why: '실행할 때와 줄을 고를 때의 반응을 비교하세요. 컴퓨터가 빠르면 차이가 작을 수 있으니 개발자 도구의 Performance 탭에서 CPU를 느리게 해 보세요.',
      bad: { file: 'All.bad.tsx', Component: Bad },
      good: { file: 'All.good.tsx', Component: Good },
    },
  ],
  appFiles: [
    [
      'apps/web/src/features/orders/OrderListPage.tsx',
      '한 번에 15건씩 받으므로 가상 목록 없이도 충분합니다',
    ],
    ['apps/web/src/features/products/ProductListPage.tsx', '쪽을 나눠 한 번에 12개만 그립니다'],
  ],
};
export default topic;
