import type { Topic } from '../../types';
import content from './content.md?raw';
import Demo from './Demo';
import Bad from './Nested.bad';
import Good from './Nested.good';

const topic: Topic = {
  content,
  demos: [
    {
      title: '메뉴판을 컴포넌트로 나누기',
      guide:
        '화면의 메뉴판과 아래 코드를 맞춰 보세요. `MenuItem` 하나로 두 줄을 그렸고, 다른 점은 props뿐입니다.',
      file: 'Demo.tsx',
      Component: Demo,
    },
  ],
  mistakes: [
    {
      title: '컴포넌트 안에서 컴포넌트 만들기',
      why: '이름을 적은 뒤 수량 버튼을 눌러 보세요. 잘못된 예에서는 적은 이름이 사라집니다.',
      bad: { file: 'Nested.bad.tsx', Component: Bad },
      good: { file: 'Nested.good.tsx', Component: Good },
    },
  ],
  appFiles: [
    ['apps/web/src/shared/ui/Field.tsx', '라벨과 오류 자리만 맡고 입력칸은 children으로 받습니다'],
    ['apps/web/src/features/home/HomePage.tsx', '배열과 컴포넌트로 그린 첫 화면'],
  ],
};
export default topic;
