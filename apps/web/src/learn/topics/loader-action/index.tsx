import type { Topic } from '../../types';
import content from './content.md?raw';
import Bad from './Waterfall.bad';
import Good from './Waterfall.good';
import Demo from './Demo';

const topic: Topic = {
  content,
  demos: [
    {
      title: 'loader로 읽고 action으로 저장하기',
      guide:
        '메모를 추가해 보세요. 새로 받으라는 코드가 없는데도 목록이 바뀝니다. 빈칸으로 보내면 서버의 검증 문구가 나옵니다.',
      file: 'Demo.tsx',
      Component: Demo,
    },
  ],
  mistakes: [
    {
      title: '요청이 줄줄이 이어지는 폭포',
      why: '요청마다 0.8초를 더해 차이를 키웠습니다. 두 예제를 실행하고 걸린 시간을 비교하세요.',
      bad: { file: 'Waterfall.bad.tsx', Component: Bad },
      good: { file: 'Waterfall.good.tsx', Component: Good },
    },
  ],
  appFiles: [
    ['apps/web/src/learn/TopicPage.tsx', 'loader로 주제 파일을 받고, 없으면 404를 던집니다'],
    ['apps/web/src/features/products/ProductListPage.tsx', '컴포넌트에서 useQuery로 가져옵니다'],
  ],
};
export default topic;
