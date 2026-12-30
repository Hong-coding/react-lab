import type { Topic } from '../../types';
import content from './content.md?raw';
import Bad from './DivButton.bad';
import Good from './DivButton.good';
import Demo from './Demo';

const topic: Topic = {
  content,
  demos: [
    {
      title: '화살표로 움직이는 탭',
      guide: 'Tab으로 들어가 ← → 를 눌러 보세요. 한 번 더 Tab을 누르면 묶음을 빠져나갑니다.',
      file: 'Demo.tsx',
      Component: Demo,
    },
  ],
  mistakes: [
    {
      title: 'div를 버튼처럼 쓰기',
      why: '마우스 없이 Tab과 Enter로 두 하트를 눌러 보세요. 잘못된 예에는 갈 수가 없습니다.',
      bad: { file: 'DivButton.bad.tsx', Component: Bad },
      good: { file: 'DivButton.good.tsx', Component: Good },
    },
  ],
  appFiles: [
    ['apps/web/src/shared/ui/Field.tsx', '라벨과 오류를 입력칸과 잇습니다'],
    ['apps/web/src/app/AppLayout.tsx', '본문으로 건너뛰기 링크'],
    ['apps/web/src/features/products/LikeButton.tsx', 'aria-pressed와 aria-label'],
  ],
};
export default topic;
