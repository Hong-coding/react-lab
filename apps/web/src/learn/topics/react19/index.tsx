import type { Topic } from '../../types';
import content from './content.md?raw';
import Bad from './Optimistic.bad';
import Good from './Optimistic.good';
import Demo from './Demo';

const topic: Topic = {
  content,
  demos: [
    {
      title: '진짜 API에 저장하는 메모',
      guide:
        '체크를 눌러 보세요. 서버 응답을 0.8초 늦췄지만 체크는 바로 바뀝니다. API 확인 패널에서 오류를 100%로 켜고 다시 누르면 저절로 되돌아갑니다.',
      file: 'Demo.tsx',
      Component: Demo,
    },
  ],
  mistakes: [
    {
      title: 'useOptimistic을 액션 밖에서 쓰기',
      why: '하트를 눌러 보세요. 잘못된 예는 바로 되돌아갔다가 1초 뒤에야 바뀝니다. 고친 예는 누르자마자 바뀐 채로 있습니다.',
      bad: { file: 'Optimistic.bad.tsx', Component: Bad },
      good: { file: 'Optimistic.good.tsx', Component: Good },
    },
  ],
  appFiles: [
    ['apps/web/src/features/cart/CheckoutForm.tsx', 'useActionState로 만든 주문 폼'],
    ['apps/web/src/learn/ui/SourceView.tsx', 'use로 소스 파일을 읽습니다'],
    [
      'apps/web/src/features/products/productQueries.ts',
      '여러 화면에 보이는 하트는 useMutation으로 낙관적 업데이트를 합니다',
    ],
  ],
};
export default topic;
