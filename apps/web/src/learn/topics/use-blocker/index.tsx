import type { Topic } from '../../types';
import content from './content.md?raw';
import Bad from './OnlyUnload.bad';
import Good from './OnlyUnload.good';
import Demo from './Demo';

const topic: Topic = {
  content,
  demos: [
    {
      title: '쓰던 후기 지켜 주기',
      guide: '몇 글자 적고 "처음으로"나 ← 를 눌러 보세요. 비어 있을 때는 묻지 않고 바로 나갑니다.',
      file: 'Demo.tsx',
      Component: Demo,
    },
  ],
  mistakes: [
    {
      title: '탭 닫기만 막기',
      why: '글을 적고 "나가기"를 눌러 보세요. 잘못된 예는 말없이 사라집니다.',
      bad: { file: 'OnlyUnload.bad.tsx', Component: Bad },
      good: { file: 'OnlyUnload.good.tsx', Component: Good },
    },
  ],
  appFiles: [
    [
      'apps/web/src/features/products/ProductForm.tsx',
      '두 갈래를 모두 막고, 저장한 뒤에는 묻지 않습니다',
    ],
  ],
};
export default topic;
