import type { Topic } from '../../types';
import content from './content.md?raw';
import Bad from './HardColor.bad';
import Good from './HardColor.good';
import Demo from './Demo';

const topic: Topic = {
  content,
  demos: [
    {
      title: '숫자는 React가, 모양은 CSS가',
      guide: '막대를 움직여 보고, 바뀐 클래스 이름도 확인하세요.',
      file: 'Demo.tsx',
      more: ['Demo.module.css'],
      Component: Demo,
    },
  ],
  mistakes: [
    {
      title: '색을 직접 적기',
      why: '두 예제를 실행한 뒤 위쪽에서 화면 밝기를 "어둡게"로 바꿔 보세요. 잘못된 예의 글자가 잘 보이지 않습니다.',
      bad: { file: 'HardColor.bad.tsx', Component: Bad },
      good: { file: 'HardColor.good.tsx', Component: Good },
    },
  ],
  appFiles: [
    ['apps/web/src/styles/global.css', '색 변수와 다크 모드'],
    ['apps/web/src/features/orders/StatusBadge.module.css', 'data 속성으로 상태마다 다른 모양'],
    ['apps/web/src/features/theme/ThemeProvider.tsx', 'html에 테마 이름을 적습니다'],
  ],
};
export default topic;
