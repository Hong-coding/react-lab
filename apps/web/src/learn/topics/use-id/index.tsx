import type { Topic } from '../../types';
import content from './content.md?raw';
import Bad from './Fixed.bad';
import Good from './Fixed.good';
import Demo from './Demo';

const topic: Topic = {
  content,
  demos: [
    {
      title: '같은 컴포넌트를 두 번 써도 겹치지 않기',
      guide: '라벨 글자를 눌러 보세요. 각각 자기 입력칸으로 초점이 갑니다.',
      file: 'Demo.tsx',
      Component: Demo,
    },
  ],
  mistakes: [
    {
      title: 'id를 글자로 박아 두기',
      why: '두 예제 모두 "소식을 받겠습니다"라는 **글자**를 눌러 보세요. 잘못된 예에서는 엉뚱하게 위 칸이 켜집니다.',
      bad: { file: 'Fixed.bad.tsx', Component: Bad },
      good: { file: 'Fixed.good.tsx', Component: Good },
    },
  ],
  appFiles: [
    ['apps/web/src/shared/ui/Field.tsx', '라벨·도움말·오류를 useId 하나로 잇습니다'],
    ['apps/web/src/shared/ui/Modal.tsx', '창의 제목을 aria-labelledby로 잇습니다'],
  ],
};
export default topic;
