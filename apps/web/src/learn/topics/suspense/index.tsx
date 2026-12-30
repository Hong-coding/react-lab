import type { Topic } from '../../types';
import content from './content.md?raw';
import Bad from './OneFence.bad';
import Good from './OneFence.good';
import Demo from './Demo';

const topic: Topic = {
  content,
  demos: [
    {
      title: '기다림과 실패를 바깥에 맡기기',
      guide:
        '그대로 불러와 보고, 실패하게 한 뒤 다시 불러와 보세요. 실패할 때 콘솔에 남는 404는 일부러 낸 것입니다.',
      file: 'Demo.tsx',
      Component: Demo,
    },
  ],
  mistakes: [
    {
      title: '울타리 하나로 전부 감싸기',
      why: '실행하고 메뉴가 언제 나타나는지 비교하세요.',
      bad: { file: 'OneFence.bad.tsx', Component: Bad },
      good: { file: 'OneFence.good.tsx', Component: Good },
    },
  ],
  appFiles: [
    [
      'apps/web/src/features/dashboard/DashboardPage.tsx',
      'Suspense + ErrorBoundary + transition을 함께 씁니다',
    ],
    ['apps/web/src/shared/ui/ErrorBoundary.tsx', '이 저장소의 유일한 클래스 컴포넌트'],
    ['apps/web/src/learn/ui/SourceView.tsx', '소스 상자마다 따로 울타리를 둡니다'],
  ],
};
export default topic;
