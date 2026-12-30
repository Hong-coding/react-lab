import type { Topic } from '../../types';
import content from './content.md?raw';
import Bad from './Condition.bad';
import Good from './Condition.good';
import Demo from './Demo';

const topic: Topic = {
  content,
  demos: [
    {
      title: '브라우저에 남는 state와 기다렸다 찾기',
      guide:
        '별명을 적고 새로고침해 보세요. 아래 칸에서는 빠르게 여러 글자를 쳐도 검색은 멈췄을 때 한 번만 일어납니다.',
      file: 'Demo.tsx',
      more: ['useStoredState.ts'],
      Component: Demo,
    },
  ],
  mistakes: [
    {
      title: '조건문 안에서 훅 부르기',
      why: '"들어가기"를 눌러 보세요. 잘못된 예는 오류로 멈추고, 콘솔에도 이유가 나옵니다. 평소에는 ESLint의 `rules-of-hooks`가 실행 전에 막아 줍니다.',
      bad: { file: 'Condition.bad.tsx', Component: Bad },
      good: { file: 'Condition.good.tsx', Component: Good },
    },
  ],
  appFiles: [
    ['apps/web/src/shared/hooks/useDebouncedCallback.ts', '검색 입력에 쓰는 훅'],
    ['apps/web/src/shared/hooks/useInView.ts', '무한 스크롤에 쓰는 훅'],
    [
      'apps/web/src/features/products/useProductFilters.ts',
      '한 화면에서만 쓰지만 이름을 붙여 읽기 쉽게 했습니다',
    ],
  ],
};
export default topic;
