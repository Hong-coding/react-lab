import type { Topic } from '../../types';
import content from './content.md?raw';
import Demo from './Demo';
import Bad from './Undefined.bad';
import Good from './Undefined.good';

const topic: Topic = {
  content,
  demos: [
    {
      title: '두 방식의 렌더 횟수 비교',
      guide:
        '두 칸에 글자를 쳐 보세요. 제어 입력은 한 글자마다 다시 그려지고, 비제어 입력은 보낼 때만 다시 그려집니다. 제어 쪽에 띄어쓰기를 넣으면 바로 사라집니다.',
      file: 'Demo.tsx',
      Component: Demo,
    },
  ],
  mistakes: [
    {
      title: 'value에 undefined 넣기',
      why: '글자를 치고 "지우기"를 누르세요. 잘못된 예는 값이 없다고 하면서 글자가 남아 있습니다.',
      bad: { file: 'Undefined.bad.tsx', Component: Bad },
      good: { file: 'Undefined.good.tsx', Component: Good },
    },
  ],
  appFiles: [
    ['apps/web/src/features/products/SearchBox.tsx', '치는 동안 반응해야 해서 제어 입력입니다'],
    ['apps/web/src/features/cart/CheckoutForm.tsx', '제출할 때만 읽어서 비제어 입력입니다'],
  ],
};
export default topic;
