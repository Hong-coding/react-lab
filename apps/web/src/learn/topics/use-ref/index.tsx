import type { Topic } from '../../types';
import content from './content.md?raw';
import Demo from './Demo';
import Bad from './Shown.bad';
import Good from './Shown.good';

const topic: Topic = {
  content,
  demos: [
    {
      title: 'ref의 두 가지 쓰임',
      guide:
        '위는 DOM을 직접 만지는 ref, 아래는 화면에 보이지 않는 타이머 번호를 기억하는 ref입니다.',
      file: 'Demo.tsx',
      Component: Demo,
    },
  ],
  mistakes: [
    {
      title: '화면에 보일 값을 ref에 두기',
      why: '좋아요를 여러 번 눌러 보세요. 잘못된 예도 값은 늘고 있지만 화면은 모릅니다.',
      bad: { file: 'Shown.bad.tsx', Component: Bad },
      good: { file: 'Shown.good.tsx', Component: Good },
    },
  ],
  appFiles: [
    ['apps/web/src/shared/ui/Modal.tsx', '창이 열리면 안으로 초점을 옮깁니다'],
    ['apps/web/src/shared/hooks/useInView.ts', '목록 바닥 요소를 지켜봅니다'],
    ['apps/web/src/devtools/RenderBadge.tsx', '렌더 횟수를 세되 렌더를 일으키지 않습니다'],
  ],
};
export default topic;
