import type { Topic } from '../../types';
import content from './content.md?raw';
import Demo from './Demo';
import Bad from './Key.bad';
import Good from './Key.good';

const topic: Topic = {
  content,
  demos: [
    {
      title: '찾은 것만 보여 주고, 없으면 없다고 말하기',
      guide: '글자를 넣어 목록이 줄어드는 것과, 결과가 없을 때 다른 문장이 나오는 것을 확인하세요.',
      file: 'Demo.tsx',
      Component: Demo,
    },
  ],
  mistakes: [
    {
      title: '순번을 key로 쓰기',
      why: '"하늘" 옆에 메모를 적고 "맨 앞에 손님 추가"를 누르세요. 잘못된 예에서는 메모가 새 손님 옆으로 옮겨 갑니다.',
      bad: { file: 'Key.bad.tsx', Component: Bad },
      good: { file: 'Key.good.tsx', Component: Good },
    },
  ],
  appFiles: [
    [
      'apps/web/src/features/products/ProductListPage.tsx',
      '로딩 → 오류 → 빈 결과 → 목록 순서의 조건부 렌더링',
    ],
    ['apps/web/src/features/products/ProductFormPage.tsx', 'key를 바꿔 폼을 새로 시작하게 합니다'],
  ],
};
export default topic;
