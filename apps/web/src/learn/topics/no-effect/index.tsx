import type { Topic } from '../../types';
import content from './content.md?raw';
import Demo from './Demo';
import Bad from './Derived.bad';
import Good from './Derived.good';

const topic: Topic = {
  content,
  demos: [
    {
      title: 'effect 없이 만든 손님 메모',
      guide:
        '메모를 적고 다른 손님을 눌러 보세요. 칸이 비워지고, 저장 여부도 맞게 나옵니다. 코드에 `useEffect`는 없습니다.',
      file: 'Demo.tsx',
      Component: Demo,
    },
  ],
  mistakes: [
    {
      title: '계산하면 되는 값을 effect로 맞추기',
      why: '글자를 하나 칠 때 배지의 횟수가 몇씩 늘어나는지 비교하세요. 잘못된 예는 두 번씩 그립니다.',
      bad: { file: 'Derived.bad.tsx', Component: Bad },
      good: { file: 'Derived.good.tsx', Component: Good },
    },
  ],
  appFiles: [
    [
      'apps/web/src/features/products/SearchBox.tsx',
      '바깥 값이 바뀐 것을 effect 없이 그리는 중에 맞춥니다',
    ],
    ['apps/web/src/features/products/ProductFormPage.tsx', 'key로 폼을 초기화합니다'],
  ],
};
export default topic;
