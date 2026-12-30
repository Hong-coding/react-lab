import type { Topic } from '../../types';
import content from './content.md?raw';
import Bad from './Inside.bad';
import Good from './Inside.good';
import Demo from './Demo';

const topic: Topic = {
  content,
  demos: [
    {
      title: '따로 내려받는 화면과 고장 난 화면',
      guide:
        '통계를 눌러 보세요. 내려받는 동안 이전 화면이 남아 있고, 두 번째부터는 바로 열립니다. 고장 난 화면을 열어도 메뉴는 그대로입니다. 이때 콘솔에 남는 오류는 예제가 일부러 낸 것입니다.',
      file: 'Demo.tsx',
      more: ['StatsPage.tsx'],
      Component: Demo,
    },
  ],
  mistakes: [
    {
      title: '컴포넌트 안에서 lazy 부르기',
      why: '숫자를 여러 번 눌러 보세요. 잘못된 예는 누를 때마다 메모칸이 사라지고 "불러오는 중"이 나옵니다. 차이가 잘 보이도록 내려받는 데 0.7초가 걸리게 했습니다.',
      bad: { file: 'Inside.bad.tsx', Component: Bad },
      good: { file: 'Inside.good.tsx', Component: Good },
    },
  ],
  appFiles: [
    ['apps/web/src/app/router.tsx', '화면마다 lazy로 나눕니다'],
    ['apps/web/src/app/RouteErrorPage.tsx', '앱 전체의 오류 화면과 404'],
    [
      'apps/web/src/app/AppLayout.tsx',
      '개발 도구를 React.lazy로 나누고, 이동 중 표시를 보여 줍니다',
    ],
  ],
};
export default topic;
