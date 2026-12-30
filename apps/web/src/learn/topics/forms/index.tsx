import type { Topic } from '../../types';
import content from './content.md?raw';
import Bad from './Early.bad';
import Good from './Early.good';
import Demo from './Demo';
import ByHand from './ByHand';

const topic: Topic = {
  content,
  demos: [
    {
      title: 'React Hook Form + zod',
      guide:
        '빈칸으로 예약해 보고, 오류가 난 칸을 고쳐 보세요. 글자를 치는 동안 배지 숫자가 얼마나 늘어나는지도 보세요.',
      file: 'Demo.tsx',
      Component: Demo,
    },
    {
      title: '직접 만든 폼',
      guide: '같은 일을 `useState`로 했습니다. 한 글자마다 폼 전체가 다시 그려집니다.',
      file: 'ByHand.tsx',
      Component: ByHand,
    },
  ],
  mistakes: [
    {
      title: '치자마자 오류 보여 주기',
      why: '이메일을 천천히 쳐 보세요. 잘못된 예는 첫 글자부터 나무랍니다.',
      bad: { file: 'Early.bad.tsx', Component: Bad },
      good: { file: 'Early.good.tsx', Component: Good },
    },
  ],
  appFiles: [
    [
      'apps/web/src/features/products/ProductForm.tsx',
      '파일 올리기, 서버 오류, 동시 수정까지 다루는 폼',
    ],
    ['packages/shared/src/product.ts', '화면의 규칙'],
    [
      'apps/api/src/main/java/lab/cafe/product/ProductInput.java',
      '서버가 자기 규칙으로 다시 검사합니다',
    ],
    ['packages/shared/test/contract.test.ts', '두 규칙이 어긋나면 실패하는 테스트'],
  ],
};
export default topic;
