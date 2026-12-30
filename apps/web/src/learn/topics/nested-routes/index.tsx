import type { Topic } from '../../types';
import content from './content.md?raw';
import Bad from './Repeat.bad';
import Good from './Repeat.good';
import Demo from './Demo';

const topic: Topic = {
  content,
  demos: [
    {
      title: '틀은 두고 안쪽만 바꾸기',
      guide:
        '메모를 적고 음료와 빵을 오가 보세요. 주소가 바뀌어도 메모는 남습니다. 이 예제는 화면 안의 작은 주소창에서 움직이므로 진짜 주소는 그대로입니다.',
      file: 'Demo.tsx',
      Component: Demo,
    },
  ],
  mistakes: [
    {
      title: '화면마다 틀을 다시 그리기',
      why: '메모를 적고 다른 화면으로 옮겨 보세요. 잘못된 예는 메모가 지워집니다.',
      bad: { file: 'Repeat.bad.tsx', Component: Bad },
      good: { file: 'Repeat.good.tsx', Component: Good },
    },
  ],
  appFiles: [
    ['apps/web/src/app/router.tsx', '앱 전체의 라우트 표'],
    ['apps/web/src/app/AppLayout.tsx', '모든 화면을 감싸는 틀과 Outlet'],
    ['apps/web/src/learn/LearnLayout.tsx', '지금 보고 있는 학습 화면의 틀'],
  ],
};
export default topic;
