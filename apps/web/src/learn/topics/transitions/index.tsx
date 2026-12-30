import type { Topic } from '../../types';
import content from './content.md?raw';
import Bad from './Input.bad';
import Good from './Input.good';
import Demo from './Demo';
import Tabs from './Tabs';

const topic: Topic = {
  content,
  demos: [
    {
      title: '느린 목록 거르기',
      guide:
        '먼저 그대로 빠르게 쳐 보고, 체크한 뒤 다시 쳐 보세요. 입력칸이 멈추는 느낌이 사라집니다. 목록은 일부러 느리게 만들었습니다.',
      file: 'Demo.tsx',
      Component: Demo,
    },
    {
      title: '느린 탭을 열다가 마음 바꾸기',
      guide:
        '"기록"을 누르고 바로 "문의"를 눌러 보세요. 느린 화면을 그리던 일이 버려지고 문의가 바로 열립니다.',
      file: 'Tabs.tsx',
      Component: Tabs,
    },
  ],
  mistakes: [
    {
      title: '입력칸의 값을 transition으로 바꾸기',
      why: '빠른 컴퓨터에서는 차이가 작을 수 있습니다. 규칙만은 분명합니다. 사용자가 직접 치는 값은 미루지 않습니다.',
      bad: { file: 'Input.bad.tsx', Component: Bad },
      good: { file: 'Input.good.tsx', Component: Good },
    },
  ],
  appFiles: [
    [
      'apps/web/src/features/dashboard/DashboardPage.tsx',
      '기간을 바꿀 때 이전 그래프를 흐리게 남겨 둡니다',
    ],
    [
      'apps/web/src/features/products/SearchBox.tsx',
      '서버 요청을 줄여야 해서 여기서는 디바운스를 썼습니다',
    ],
  ],
};
export default topic;
