import type { Topic } from '../../types';
import content from './content.md?raw';
import Bad from './Clipped.bad';
import Good from './Clipped.good';
import Demo from './Demo';

const topic: Topic = {
  content,
  demos: [
    {
      title: '상자 밖에 그려지는 창',
      guide:
        '창을 열고 안쪽 버튼을 눌러 보세요. 화면에서는 상자 밖인데도 상자의 클릭 횟수가 올라갑니다. Tab과 Esc도 눌러 보세요.',
      file: 'Demo.tsx',
      Component: Demo,
    },
  ],
  mistakes: [
    {
      title: 'z-index로 해결하려 하기',
      why: '안내를 열어 보세요. 잘못된 예는 `position: fixed`에 `zIndex: 99999`인데도 잘립니다.',
      bad: { file: 'Clipped.bad.tsx', Component: Bad },
      good: { file: 'Clipped.good.tsx', Component: Good },
    },
  ],
  appFiles: [
    ['apps/web/src/shared/ui/Modal.tsx', '포털, 초점 이동과 가두기, Esc 처리'],
    ['apps/web/src/shared/ui/Toaster.tsx', '알림도 포털로 띄웁니다'],
  ],
};
export default topic;
